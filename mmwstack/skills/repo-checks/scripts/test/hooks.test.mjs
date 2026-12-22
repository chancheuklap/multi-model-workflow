import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { chmodSync, copyFileSync, existsSync, globSync, mkdirSync, readFileSync, readdirSync, statSync, symlinkSync, unlinkSync, writeFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import { cleanConfig, fixture } from './fixture.mjs';

const quote = value => `'${value.replaceAll("'", "'\\''")}'`;
const command = source => `${quote(process.execPath)} -e ${quote(source)}`;
const output = result => result.stdout + result.stderr;
const zero = '0'.repeat(40);
function realGit(f, ...args) {
  const result = spawnSync('git', args, { cwd: f.repo, env: f.env, encoding: 'utf8', timeout: 15_000 });
  assert.ifError(result.error);
  return result;
}
function enableHooks(f) { f.git('config', 'core.hooksPath', '.githooks'); }
function setup(t) {
  const f = fixture(t);
  const c = cleanConfig();
  c.checks = ['unit', 'build'].map(id => ({
    ...c.checks[0], id, inputs: [`src/${id}/**`],
    run: command(`console.log("${id} checked")`),
  }));
  f.config(c);
  f.commit('Configure push checks');
  f.git('push', 'origin', 'main');
  f.git('switch', '-c', 'feature');
  return { f, c };
}
function line(f, ref = 'feature', head = f.git('rev-parse', 'HEAD'), old = zero) {
  return `refs/heads/${ref} ${head} refs/heads/${ref} ${old}\n`;
}
function push(f, input = line(f), json = true) {
  const result = f.invoke(['--push', ...(json ? ['--json'] : [])], { input });
  assert.equal(result.status, 0, output(result));
  return json ? JSON.parse(result.stdout) : result.stdout;
}
function records(f) {
  const root = join(f.repo, '.git/repo-checks');
  return readdirSync(root).flatMap(name => {
    const folder = join(root, name, 'records');
    return existsSync(folder) ? readdirSync(folder).map(file => JSON.parse(readFileSync(join(folder, file)))) : [];
  });
}
function audits(f, repo = f.repo) {
  const common = f.git('-C', repo, 'rev-parse', '--git-common-dir');
  const base = join(resolve(repo, common), 'repo-checks');
  if (!existsSync(base)) return [];
  return readdirSync(base).flatMap(name => {
    const path = join(base, name, 'audit.jsonl');
    return existsSync(path) ? readFileSync(path, 'utf8').trimEnd().split('\n').map(JSON.parse) : [];
  });
}
function prekConfig(f, format = 'yaml') {
  const entry = command('const fs=require("node:fs"); for(const p of process.argv.slice(1)) if(fs.readFileSync(p,"utf8").includes("PLANTED_LINT")){console.error("planted lint error: "+p);process.exit(1)}') + ' --';
  if (format === 'toml') {
    f.write('prek.toml', `[[repos]]
repo = "local"
[[repos.hooks]]
id = "toy-lint"
name = "Toy planted lint"
language = "system"
entry = ${JSON.stringify(entry)}
files = '\\.js$'
`);
    return;
  }
  f.write('.pre-commit-config.yaml', `repos:
  - repo: local
    hooks:
      - id: toy-lint
        name: Toy planted lint
        language: system
        entry: ${JSON.stringify(entry)}
        files: '\\.js$'
`);
}
function requirePrek(t) {
  const result = spawnSync('prek', ['--version'], { encoding: 'utf8' });
  if (result.error?.code === 'ENOENT') {
    t.skip('Install real prek: brew install prek (or uv tool install prek).');
    return false;
  }
  assert.equal(result.status, 0, result.stderr);
  t.diagnostic(result.stdout.trim());
  return true;
}
async function until(predicate, timeout = 5000) {
  const deadline = Date.now() + timeout;
  while (!predicate()) {
    assert.ok(Date.now() < deadline, 'Observable hook condition timed out');
    await new Promise(resolve => setTimeout(resolve, 20));
  }
}

for (const format of ['yaml', 'toml']) test(`a real commit uses real prek ${format} and names the failing planted lint hook`, t => {
  if (!requirePrek(t)) return;
  const f = fixture(t);
  prekConfig(f, format);
  f.commit('Add toy prek config');
  enableHooks(f);
  f.write('src/error.js', 'PLANTED_LINT\n');
  f.git('add', 'src/error.js');
  const before = f.git('rev-parse', 'HEAD');
  const denied = realGit(f, 'commit', '-m', 'Must not commit');
  assert.equal(denied.status, 1, output(denied));
  assert.match(output(denied), /toy-lint|Toy planted lint/);
  assert.match(output(denied), /planted lint error/);
  assert.equal(f.git('rev-parse', 'HEAD'), before);
  f.write('src/error.js', 'clean\n');
  f.git('add', 'src/error.js');
  const allowed = realGit(f, 'commit', '-m', 'Clean commit');
  assert.equal(allowed.status, 0, output(allowed));
});

for (const linked of [false, true]) for (const args of [['-a'], ['src/input.js']]) {
  test(`a real ${linked ? 'linked' : 'main'}-worktree commit ${args.join(' ')} preserves the index for real prek`, t => {
    if (!requirePrek(t)) return;
    const f = fixture(t);
    prekConfig(f);
    f.write('src/input.js', 'original\n');
    f.commit('Add tracked input and prek config');
    const repo = linked ? join(f.root, 'linked') : f.repo;
    if (linked) f.git('worktree', 'add', '-b', 'linked', repo);
    enableHooks(f);
    const before = f.git('-C', repo, 'rev-parse', 'HEAD');
    f.write(linked ? '../linked/src/input.js' : 'src/input.js', 'clean change\n');
    const result = realGit({ ...f, repo }, 'commit', ...args, '-m', 'Commit clean tracked change');
    t.diagnostic(output(result).trim());
    assert.equal(result.status, 0, output(result));
    assert.match(output(result), /Toy planted lint.*Passed/);
    assert.notEqual(f.git('-C', repo, 'rev-parse', 'HEAD'), before);
    assert.equal(f.git('-C', repo, 'show', 'HEAD:src/input.js'), 'clean change');
  });
}

for (const format of ['yaml', 'toml']) test(`a missing prek refuses a real commit with ${format} and names installation; no config is a no-op`, t => {
  const f = fixture(t);
  assert.equal(f.cli('--staged').status, 0);
  unlinkSync(join(f.repo, '.agents/checks.json'));
  assert.equal(f.cli('--staged').status, 0, 'Commit runs do not read Check Config');
  const bin = join(f.home, 'minimal-bin');
  mkdirSync(bin);
  symlinkSync(process.execPath, join(bin, 'node'));
  const gitPath = spawnSync('which', ['git'], { encoding: 'utf8' }).stdout.trim();
  symlinkSync(gitPath, join(bin, 'git'));
  f.env.PATH = bin;
  prekConfig(f, format);
  f.write('src/error.js', 'PLANTED_LINT\n');
  f.git('add', '--all');
  enableHooks(f);
  const result = realGit(f, 'commit', '-m', 'Missing prek');
  assert.equal(result.status, 1, output(result));
  assert.match(output(result), /Install prek: brew install prek/);
  assert.equal(f.cli('--staged').status, 2);
  f.env.MMW_REPO_CHECKS_ENGINE = join(f.home, 'absent.mjs');
  assert.equal(f.cli('--staged').status, 2);
  const fallback = realGit(f, 'commit', '-m', 'Fallback missing prek');
  assert.equal(fallback.status, 1, output(fallback));
  assert.match(output(fallback), /Install prek: brew install prek/);
});

for (const staged of [false, true]) test(`push uses committed config while manual runs use ${staged ? 'staged' : 'unstaged'} current config`, t => {
  const { f, c } = setup(t);
  f.write('src/unit/a.js', 'committed\n');
  f.commit();
  assert.equal(f.cli().status, 0);
  const clean = push(f);
  assert.equal(clean.results[0].reused, true);
  c.checks = c.checks.filter(check => check.id !== 'unit');
  c.inert.push('src/unit/**');
  f.config(c);
  if (staged) f.git('add', '.agents/checks.json');
  const manual = JSON.parse(f.cli('--json').stdout);
  assert.deepEqual(manual.selection.map(item => item.check.id), []);
  const dirty = push(f);
  assert.deepEqual(dirty.changed_paths, clean.changed_paths);
  assert.deepEqual(dirty.selection.map(item => item.check.id), ['unit']);
  assert.equal(dirty.push.dirty, true);
  assert.equal(dirty.reuse_eligible, false);
  assert.equal(dirty.results[0].reused, false);
  assert.equal(dirty.results[0].reusable, false);
  f.write('.agents/checks.json', '{"integration":');
  const invalidLocal = push(f);
  assert.deepEqual(invalidLocal.selection.map(item => item.check.id), ['unit']);
});

test('an actual branch push requires an available valid committed config', t => {
  const { f } = setup(t);
  const current = readFileSync(join(f.repo, '.agents/checks.json'));
  for (const body of [null, '{"integration":']) {
    if (body === null) unlinkSync(join(f.repo, '.agents/checks.json'));
    else f.write('.agents/checks.json', body);
    f.commit();
    f.write('.agents/checks.json', current);
    const result = f.invoke(['--push'], { input: line(f) });
    assert.equal(result.status, 2, output(result));
    assert.match(output(result), /REQUEST .*HEAD:.*checks\.json/);
  }
});

test('push selects committed ranges only, prints DIRTY, and never looks up or writes reusable passes', t => {
  const { f } = setup(t);
  f.write('src/unit/a.js', 'committed\n');
  f.commit();
  assert.equal(f.cli().status, 0);
  assert.match(push(f, line(f), false), /PASS unit [\d.]+s \(reused\)/);
  f.write('src/build/untracked.js', 'untracked must not widen\n');
  f.write('README.md', 'unstaged inert\n');
  f.write('staged-unknown', 'staged must not widen\n');
  f.git('add', 'staged-unknown');
  const facts = push(f);
  assert.deepEqual(facts.changed_paths, ['src/unit/a.js']);
  assert.deepEqual(facts.selection.map(x => x.check.id), ['unit']);
  assert.equal(facts.push.dirty, true);
  assert.equal(facts.reuse_eligible, false);
  assert.equal(facts.results[0].reused, false);
  assert.equal(facts.results[0].reusable, false);
  assert.match(push(f, line(f), false), /^DIRTY$/m);
  assert.deepEqual(facts.push.ranges[0], {
    ref: 'refs/heads/feature', head: f.git('rev-parse', 'HEAD'),
    remote_ref: 'refs/heads/feature', remote_head: zero, base: f.git('rev-parse', 'origin/main'),
  });
  assert.ok(Number.isFinite(Date.parse(facts.time)));
});

test('a push with a non-HEAD tip disables both reuse lookup and reusable proof', t => {
  const { f } = setup(t);
  f.write('src/unit/a.js', 'committed\n');
  f.commit();
  const tip = f.git('rev-parse', 'HEAD');
  f.git('branch', 'pushed-tip', tip);
  f.write('README.md', 'different HEAD\n');
  f.commit();
  assert.equal(f.cli('--all').status, 0);
  const facts = push(f, line(f, 'pushed-tip', tip));
  assert.equal(facts.identity.dirty, false);
  assert.equal(facts.push.dirty, true);
  assert.deepEqual(facts.changed_paths, ['src/unit/a.js']);
  assert.equal(facts.results[0].reused, false);
  assert.equal(facts.results[0].reusable, false);
  assert.equal(facts.reuse_eligible, false);
});

test('a real push is refused for a selected failing check and accepts an inert commit', t => {
  const { f, c } = setup(t);
  c.checks[0].run = command('console.error("planted push failure");process.exit(1)');
  f.config(c);
  f.commit('Configure failure');
  f.git('push', 'origin', 'HEAD:main');
  f.write('src/unit/a.js', 'committed\n');
  f.commit();
  enableHooks(f);
  const denied = realGit(f, 'push', 'origin', 'HEAD:refs/heads/refused');
  assert.notEqual(denied.status, 0, output(denied));
  assert.match(output(denied), /FAIL unit/);
  assert.match(output(denied), /planted push failure/);
  assert.equal(f.git('--git-dir', join(f.root, 'origin.git'), 'for-each-ref', '--format=%(refname)', 'refs/heads/refused'), '');
  f.git('switch', '-c', 'inert', 'origin/main');
  f.write('README.md', 'Only inert committed bytes\n');
  f.commit();
  const allowed = realGit(f, 'push', 'origin', 'inert');
  assert.equal(allowed.status, 0, output(allowed));
  assert.match(output(allowed), /SUMMARY nothing selected/);
});

test('a real linked-worktree push removes Git repository variables from check commands', t => {
  const f = fixture(t);
  const c = cleanConfig();
  c.checks[0].run = command('console.log(JSON.stringify(["GIT_DIR","GIT_WORK_TREE","GIT_INDEX_FILE","GIT_COMMON_DIR"].filter(key=>Object.hasOwn(process.env,key))))');
  f.config(c);
  f.commit('Configure environment check');
  f.git('push', 'origin', 'main');
  f.write('src/input.js', 'selected\n');
  f.commit();
  const linked = join(f.root, 'linked');
  f.git('worktree', 'add', '-b', 'linked', linked);
  enableHooks(f);
  const gitDir = f.git('-C', linked, 'rev-parse', '--absolute-git-dir');
  const env = { ...f.env, GIT_DIR: gitDir, GIT_WORK_TREE: linked,
    GIT_INDEX_FILE: join(gitDir, 'index'), GIT_COMMON_DIR: join(f.repo, '.git') };
  const result = realGit({ ...f, repo: linked, env }, 'push', 'origin', 'linked');
  assert.equal(result.status, 0, output(result));
  assert.match(output(result), /PASS unit/);
  const paths = globSync(join(f.repo, '.git/repo-checks/*/records/*.json'));
  assert.equal(paths.length, 1, output(result));
  const saved = JSON.parse(readFileSync(paths[0], 'utf8'));
  assert.equal(saved.mode, 'push');
  const log = readFileSync(saved.results[0].log, 'utf8');
  t.diagnostic(log.trim());
  assert.deepEqual(JSON.parse(log), []);
});

test('an actual pre-push check has no hook context and its nested manual failure remains 70', t => {
  const f = fixture(t);
  const c = cleanConfig();
  const evidence = join(f.home, 'command-environment.json');
  c.checks[0].run = command(`const fs=require("node:fs");const result=require("node:child_process").spawnSync("./scripts/check",["--all"],{env:{...process.env,MMW_REPO_CHECKS_ENGINE:"/nonexistent"},encoding:"utf8"});const facts={hook:process.env.MMW_REPO_CHECKS_HOOK??null,status:result.status};fs.writeFileSync(${JSON.stringify(evidence)},JSON.stringify(facts));console.log(JSON.stringify(facts));process.exitCode=facts.hook===null&&facts.status===70?0:1`);
  f.config(c);
  f.commit('Configure nested check');
  f.git('push', 'origin', 'main');
  f.write('src/input.js', 'selected\n');
  f.commit();
  const manual = f.invoke(['--all'], { env: { ...f.env, MMW_REPO_CHECKS_ENGINE: '/nonexistent' } });
  assert.equal(manual.status, 70, output(manual));
  enableHooks(f);
  const result = realGit(f, 'push', 'origin', 'HEAD:refs/heads/nested');
  t.diagnostic(output(result).trim());
  assert.equal(result.status, 0, output(result));
  assert.deepEqual(JSON.parse(readFileSync(evidence)), { hook: null, status: 70 });
  const saved = records(f).at(-1);
  assert.match(readFileSync(saved.results[0].log, 'utf8'), /"hook":null,"status":70/);
});

test('a real linked-worktree push creating a bare repository leaves the main checkout usable', t => {
  const f = fixture(t);
  const c = cleanConfig();
  const bare = join(f.root, 'check-bare.git');
  mkdirSync(bare);
  c.checks[0].run = `cd ${quote(bare)} && git init --bare --template= && git config core.bare`;
  f.config(c);
  f.commit('Configure bare repository check');
  f.git('push', 'origin', 'main');
  f.write('src/input.js', 'selected\n');
  f.commit();
  const linked = join(f.root, 'linked');
  f.git('worktree', 'add', '-b', 'linked', linked);
  const tip = f.git('-C', linked, 'rev-parse', 'HEAD');
  assert.equal(f.git('config', '--get', 'core.bare'), 'false');
  enableHooks(f);
  const result = realGit({ ...f, repo: linked }, 'push', 'origin', 'linked');
  const coreBare = realGit(f, 'config', '--get', 'core.bare');
  const status = realGit(f, 'status', '--porcelain');
  t.diagnostic(`main core.bare=${coreBare.stdout.trim()} status_exit=${status.status} push_exit=${result.status}`);
  t.diagnostic(output(status).trim());
  t.diagnostic(output(result).trim());
  assert.equal(coreBare.stdout.trim(), 'false');
  assert.equal(status.status, 0, output(status));
  assert.equal(result.status, 0, output(result));
  assert.match(output(result), /PASS unit/);
  assert.equal(f.git('--git-dir', join(f.root, 'origin.git'), 'rev-parse', 'refs/heads/linked'), tip);
});

test('a real multi-branch push unions merge-base ranges rather than remote old SHAs', t => {
  const { f } = setup(t);
  f.write('src/unit/a.js', 'unit branch\n');
  f.commit();
  const unit = f.git('rev-parse', 'HEAD');
  f.git('branch', 'unit-branch');
  f.git('switch', '-c', 'build-branch', 'origin/main');
  f.write('src/build/b.js', 'build branch\n');
  f.commit();
  const build = f.git('rev-parse', 'HEAD');
  const facts = push(f, line(f, 'unit-branch', unit, unit) + line(f, 'build-branch', build, build));
  assert.deepEqual(facts.changed_paths, ['src/build/b.js', 'src/unit/a.js']);
  assert.deepEqual(facts.selection.map(x => x.check.id), ['unit', 'build']);
  assert.ok(facts.results.every(x => !x.reusable && !x.reused));
  enableHooks(f);
  const result = realGit(f, 'push', 'origin', 'unit-branch', 'build-branch');
  assert.equal(result.status, 0, output(result));
  assert.match(output(result), /SELECT unit/);
  assert.match(output(result), /SELECT build/);
  assert.match(output(result), /^DIRTY$/m);
});

test('empty, deletion and tag pushes do not fetch or run checks', t => {
  const { f } = setup(t);
  f.write('src/unit/a.js', 'selected if inspected\n');
  f.commit();
  f.git('push', 'origin', 'HEAD:refs/heads/deleted');
  f.write('.agents/checks.json', '{"integration":');
  const marker = join(f.home, 'fetch-ran');
  const uploadpack = join(f.home, 'uploadpack');
  f.write('../home/uploadpack', `#!/bin/sh\ntouch ${quote(marker)}\nexit 1\n`);
  chmodSync(uploadpack, 0o755);
  f.git('config', 'remote.origin.uploadpack', uploadpack);
  for (const input of ['', line(f, 'deleted', zero), `refs/tags/v1 ${f.git('rev-parse', 'HEAD')} refs/tags/v1 ${zero}\n`]) {
    const facts = push(f, input);
    assert.deepEqual(facts.selection, []);
    assert.deepEqual(facts.results, []);
    assert.equal(facts.push.ranges.length, 0);
    assert.equal(existsSync(marker), false);
  }
  enableHooks(f);
  f.git('tag', 'v1');
  for (const args of [['push', 'origin', ':refs/heads/deleted'], ['push', 'origin', 'v1']]) {
    const result = realGit(f, ...args);
    assert.equal(result.status, 0, output(result));
    assert.match(output(result), /SUMMARY nothing selected/);
    assert.doesNotMatch(output(result), /SELECT |BASE |DIRTY/);
  }
  assert.equal(existsSync(marker), false);
});

test('empty push stdin needs neither committed config nor engine schema', t => {
  const f = fixture(t);
  unlinkSync(join(f.repo, '.agents/checks.json'));
  f.commit();
  const engine = join(f.home, 'without-schema.mjs');
  copyFileSync(new URL('../check.mjs', import.meta.url), engine);
  f.env.MMW_REPO_CHECKS_ENGINE = engine;
  const result = f.invoke(['--push'], { input: '' });
  assert.equal(result.status, 0, output(result));
  assert.equal(result.stdout, 'SUMMARY nothing selected\n');
});

test('MMW_CHECKS_SKIP prints the exact reason and appends one JSON line per real hook invocation', t => {
  const f = fixture(t);
  enableHooks(f);
  f.env.MMW_CHECKS_SKIP = 'repair "red"\ncheck';
  f.write('.agents/checks.json', 'invalid config deliberately bypassed');
  f.git('add', '--all');
  const commit = realGit(f, 'commit', '-m', 'Audited bypass');
  assert.equal(commit.status, 0, output(commit));
  assert.ok(output(commit).includes(`SKIPPED BY REASON ${f.env.MMW_CHECKS_SKIP}`));
  const pushed = realGit(f, 'push', 'origin', 'HEAD:refs/heads/bypassed');
  assert.equal(pushed.status, 0, output(pushed));
  assert.ok(output(pushed).includes(`SKIPPED BY REASON ${f.env.MMW_CHECKS_SKIP}`));
  const records = audits(f);
  assert.equal(records.length, 2);
  assert.deepEqual(records.map(x => x.hook), ['pre-commit', 'pre-push']);
  for (const record of records) {
    assert.equal(record.type, 'bypass');
    assert.equal(record.reason, f.env.MMW_CHECKS_SKIP);
    assert.ok(Number.isFinite(Date.parse(record.time)));
    assert.deepEqual(Object.keys(record).sort(), ['hook', 'reason', 'time', 'type']);
  }
});

test('the manual entry reports an incomplete engine module installation as exit 70', t => {
  const f = fixture(t);
  const engine = join(f.home, 'incomplete.mjs');
  f.write('../home/incomplete.mjs', 'import "./absent-dependency.mjs";\n');
  f.env.MMW_REPO_CHECKS_ENGINE = engine;
  const result = f.cli('--help');
  assert.equal(result.status, 70, output(result));
  assert.match(result.stderr, /absent-dependency/);
});

test('internal engine error returns 70 directly; the real push reports, allows and audits once', t => {
  const { f } = setup(t);
  const engine = join(f.home, 'broken.mjs');
  copyFileSync(new URL('../check.mjs', import.meta.url), engine);
  f.env.MMW_REPO_CHECKS_ENGINE = engine;
  const direct = f.cli('--all', '--json');
  assert.equal(direct.status, 70, output(direct));
  assert.equal(JSON.parse(direct.stdout).exit_code, 70);
  enableHooks(f);
  const pushed = realGit(f, 'push', 'origin', 'HEAD:refs/heads/internal-error');
  assert.equal(pushed.status, 0, output(pushed));
  assert.match(output(pushed), /engine failed \(70\); allowing pre-push/);
  const records = audits(f);
  assert.equal(records.length, 1);
  assert.equal(records[0].type, 'engine-failure');
  assert.equal(records[0].exit_code, 70);
  assert.equal(records[0].hook, 'pre-push');
  assert.ok(Number.isFinite(Date.parse(records[0].time)));
  assert.match(records[0].reason, /engine failed/);
});

test('both canonical hooks deny only 1 and 2 and allow every other exit and killed engines', t => {
  const f = fixture(t);
  const engine = join(f.home, 'override.mjs');
  f.env.MMW_REPO_CHECKS_ENGINE = engine;
  for (const hook of ['pre-commit', 'pre-push']) {
    for (const code of [0, 1, 2, 3, 70, 127, 130, 143, 255]) {
      f.write('../home/override.mjs', `process.exit(${code});\n`);
      const result = spawnSync(join(f.repo, '.githooks', hook), [], {
        cwd: f.repo, env: f.env, encoding: 'utf8', input: '', timeout: 5000,
      });
      assert.equal(result.status, [1, 2].includes(code) ? code : 0, `${hook} ${code}: ${output(result)}`);
    }
    for (const signal of ['SIGKILL', 'SIGTERM']) {
      f.write('../home/override.mjs', `process.kill(process.pid, "${signal}");\n`);
      const result = spawnSync(join(f.repo, '.githooks', hook), [], {
        cwd: f.repo, env: f.env, encoding: 'utf8', input: '', timeout: 5000,
      });
      assert.equal(result.status, 0, `${hook} ${signal}: ${output(result)}`);
      assert.match(output(result), new RegExp(`engine failed \\(${signal}\\)`));
    }
  }
  assert.equal(audits(f).length, 16);
});

for (const format of ['yaml', 'toml']) test(`missing engine falls back to real prek ${format} for commits and reports and allows a real push`, t => {
  if (!requirePrek(t)) return;
  const f = fixture(t);
  prekConfig(f, format);
  f.commit('Add fallback config');
  enableHooks(f);
  f.env.MMW_REPO_CHECKS_ENGINE = join(f.home, 'absent.mjs');
  f.write('src/error.js', 'PLANTED_LINT\n');
  f.git('add', '--all');
  const denied = realGit(f, 'commit', '-m', 'Fallback must refuse');
  assert.equal(denied.status, 1, output(denied));
  assert.match(output(denied), /toy-lint|Toy planted lint/);
  assert.match(output(denied), /planted lint error/);
  assert.equal(f.cli().status, 70);
  const pushed = realGit(f, 'push', 'origin', 'HEAD:refs/heads/missing-engine');
  assert.equal(pushed.status, 0, output(pushed));
  assert.match(output(pushed), /engine missing/);
  assert.equal(audits(f).length, 1);
});

test('missing engine honors a reasoned bypass before failing real prek on commit and push, auditing once each', t => {
  if (!requirePrek(t)) return;
  const f = fixture(t);
  prekConfig(f);
  f.commit('Configure failing real prek');
  f.write('src/error.js', 'PLANTED_LINT\n');
  f.git('add', '--all');
  enableHooks(f);
  f.env.MMW_REPO_CHECKS_ENGINE = join(f.home, 'absent.mjs');
  const denied = realGit(f, 'commit', '-m', 'Prove fallback fails');
  assert.equal(denied.status, 1, output(denied));
  assert.match(output(denied), /planted lint error/);
  f.env.MMW_CHECKS_SKIP = 'repair "missing"\nengine';
  f.write('.agents/checks.json', 'invalid config bypassed');
  f.git('add', '--all');
  for (const args of [
    ['commit', '-m', 'Bypass missing engine'],
    ['push', 'origin', 'HEAD:refs/heads/missing-bypass'],
  ]) {
    const result = realGit(f, ...args);
    assert.equal(result.status, 0, output(result));
    assert.ok(output(result).includes(`SKIPPED BY REASON ${f.env.MMW_CHECKS_SKIP}`));
    assert.doesNotMatch(output(result), /planted lint error|engine missing|engine failed/);
  }
  const records = audits(f);
  assert.equal(records.length, 2);
  assert.deepEqual(records.map(record => record.hook), ['pre-commit', 'pre-push']);
  for (const record of records) {
    assert.deepEqual(Object.keys(record).sort(), ['hook', 'reason', 'time', 'type']);
    assert.equal(record.type, 'bypass');
    assert.equal(record.reason, f.env.MMW_CHECKS_SKIP);
    assert.ok(Number.isFinite(Date.parse(record.time)));
  }
  const manual = f.cli('--push');
  assert.equal(manual.status, 0, output(manual));
  assert.equal(audits(f).length, 3);
  assert.equal(audits(f)[2].hook, 'pre-push');
  for (const args of [['--help'], ['report'], ['selftest'], ['replay', '42']]) {
    const result = f.cli(...args);
    assert.equal(result.status, 70, output(result));
    assert.doesNotMatch(output(result), /SKIPPED BY REASON/);
  }
  assert.equal(audits(f).length, 3);
});

test('the shim resolves its default installed engine and honors the engine override', t => {
  const f = fixture(t);
  const folder = join(f.home, '.agents/skills/repo-checks/scripts');
  mkdirSync(folder, { recursive: true });
  copyFileSync(new URL('../check.mjs', import.meta.url), join(folder, 'check.mjs'));
  copyFileSync(new URL('../checks.schema.json', import.meta.url), join(folder, 'checks.schema.json'));
  delete f.env.MMW_REPO_CHECKS_ENGINE;
  assert.match(f.cli('--help').stdout, /Usage: scripts\/check/);
  f.write('../home/override.mjs', 'console.log("override "+process.argv.slice(2).join(" "));\n');
  f.env.MMW_REPO_CHECKS_ENGINE = join(f.home, 'override.mjs');
  const result = f.cli('--staged');
  assert.equal(result.status, 0);
  assert.equal(result.stdout, 'override --staged\n');
});

test('linked worktrees write bypass JSONL in their own common-directory subfolder', t => {
  const f = fixture(t);
  const linked = join(f.root, 'linked');
  f.git('worktree', 'add', '-b', 'linked', linked, 'HEAD');
  const invoke = repo => spawnSync(join(repo, 'scripts/check'), ['--staged'], {
    cwd: repo, env: { ...f.env, MMW_CHECKS_SKIP: 'worktree audit proof' }, encoding: 'utf8',
  });
  for (const repo of [f.repo, linked]) {
    const result = invoke(repo);
    assert.equal(result.status, 0, output(result));
    assert.match(result.stdout, /SKIPPED BY REASON worktree audit proof/);
  }
  const common = resolve(linked, f.git('-C', linked, 'rev-parse', '--git-common-dir'));
  const folders = readdirSync(join(common, 'repo-checks'));
  assert.equal(folders.length, 2);
  for (const folder of folders) {
    const lines = readFileSync(join(common, 'repo-checks', folder, 'audit.jsonl'), 'utf8').trimEnd().split('\n');
    assert.equal(lines.length, 1);
    assert.equal(JSON.parse(lines[0]).hook, 'pre-commit');
  }
});

for (const [stream, pushMode] of [['stdout', false], ['stderr', false], ['stdout', true]]) {
  test(`closed ${stream} preserves a failing ${pushMode ? 'real push' : 'direct --all'} result`, async t => {
    const f = fixture(t, stream === 'stderr' ? [
      '--import', 'data:text/javascript,console.log=(...args)=>console.error(...args)',
    ] : []);
    const release = join(f.home, 'reader-closed');
    const c = cleanConfig();
    c.checks[0].run = command(`const fs=require("node:fs");const timer=setInterval(()=>{if(fs.existsSync(${JSON.stringify(release)})){clearInterval(timer);console.error("planted closed-output failure");process.exitCode=1}},10)`);
    f.config(c);
    f.commit('Configure closed-output failure');
    f.git('push', 'origin', 'main');
    f.write('src/input.js', 'selected\n');
    f.commit('Select failing check');
    enableHooks(f);
    const gitPath = spawnSync('which', ['git'], { encoding: 'utf8' }).stdout.trim();
    const active = pushMode
      ? f.start(['push', 'origin', 'HEAD:refs/heads/refused'], { entry: relative(f.repo, gitPath) })
      : f.start(['--all']);
    t.after(() => { if (active.child.exitCode === null) active.child.kill('SIGKILL'); });
    await active.until(/SELECT unit/);
    await new Promise(resolveClose => {
      const pipe = active.child[stream];
      pipe.once('close', resolveClose);
      pipe.destroy();
    });
    writeFileSync(release, 'closed\n');
    const result = await active.done;
    const saved = records(f).filter(record => record.mode === (pushMode ? 'push' : 'run')).at(-1);
    const remote = pushMode ? f.git('--git-dir', join(f.root, 'origin.git'), 'for-each-ref',
      '--format=%(refname)', 'refs/heads/refused') : null;
    t.diagnostic(JSON.stringify({ stream, push: pushMode, status: result.status, signal: result.signal, remote, exit_code: saved?.exit_code,
      check_status: saved?.results[0]?.status, check_exit: saved?.results[0]?.attempts[0]?.exit_code }));
    assert.equal(result.status, 1, output(result));
    assert.equal(saved.exit_code, 1);
    assert.equal(saved.results[0].status, 'failed');
    assert.equal(saved.results[0].attempts[0].exit_code, 1);
    if (pushMode) assert.equal(remote, '');
  });
}

test('plain cp -p installs executable templates without chmod', t => {
  const f = fixture(t);
  for (const [template, entry] of [['check', 'scripts/check'], ['pre-commit', '.githooks/pre-commit'], ['pre-push', '.githooks/pre-push']]) {
    unlinkSync(join(f.repo, entry));
    const copied = spawnSync('/bin/cp', ['-p', fileURLToPath(new URL(`../../templates/${template}`, import.meta.url)), join(f.repo, entry)], { encoding: 'utf8' });
    assert.equal(copied.status, 0, copied.stderr);
    assert.equal(statSync(join(f.repo, entry)).mode & 0o111, 0o111, entry);
  }
  const help = f.cli('--help');
  assert.equal(help.status, 0, output(help));
  assert.match(help.stdout, /Usage: scripts\/check/);
});

test('a GUI PATH without Node allows real commit and push with a warning but manual checks return 70', t => {
  const f = fixture(t);
  const minimalBin = join(f.home, 'no-node-bin');
  mkdirSync(minimalBin);
  const gitPath = spawnSync('which', ['git'], { encoding: 'utf8' }).stdout.trim();
  symlinkSync(gitPath, join(minimalBin, 'git'));
  assert.notEqual(spawnSync('/bin/sh', ['-c', 'command -v node'], { env: { PATH: minimalBin } }).status, 0);
  enableHooks(f);
  f.write('README.md', 'Minimal GUI PATH\n');
  f.git('add', '--all');
  f.env.PATH = minimalBin;
  const direct = f.cli('--all');
  assert.equal(direct.status, 70, output(direct));
  assert.match(direct.stderr, /repo-checks .*unavailable/i);
  for (const args of [['commit', '-m', 'GUI commit'], ['push', 'origin', 'HEAD:refs/heads/gui']]) {
    const result = realGit(f, ...args);
    assert.equal(result.status, 0, output(result));
    assert.match(result.stderr, /repo-checks .*unavailable/i);
  }
  assert.equal(f.git('--git-dir', join(f.root, 'origin.git'), 'rev-parse', 'refs/heads/gui'), f.git('rev-parse', 'HEAD'));
});

for (const signal of ['SIGINT', 'SIGTERM']) {
  test(`${signal} through pre-push hook stops descendants and never retries`, async t => {
    const { f, c } = setup(t);
    const pids = join(f.home, 'pids.json');
    const attempts = join(f.home, 'attempts');
    c.checks[0].retry = 1;
    c.checks[0].run = command(`const fs=require("node:fs");fs.appendFileSync(${JSON.stringify(attempts)},"attempt\\n");const child=require("node:child_process").spawn(process.execPath,["-e","setInterval(()=>{},1000)"],{stdio:"ignore"});fs.writeFileSync(${JSON.stringify(pids)},JSON.stringify([process.pid,child.pid]));setInterval(()=>{},1000)`);
    f.config(c);
    f.commit();
    const active = f.start([], { entry: '.githooks/pre-push', input: line(f) });
    await until(() => existsSync(pids));
    active.child.kill(signal);
    assert.equal((await active.done).status, 0);
    const children = JSON.parse(readFileSync(pids));
    const alive = pid => { try { process.kill(pid, 0); return true; } catch (error) { if (error.code !== 'ESRCH') throw error; return false; } };
    await until(() => children.every(pid => !alive(pid)));
    assert.equal(readFileSync(attempts, 'utf8'), 'attempt\n');
  });
}

function setupStackedPush(t) {
  const { f, c } = setup(t);
  f.git('switch', '-c', 'project/foo', 'origin/main');
  c.affects_all.push('global.lock');
  f.config(c);
  f.write('src/build/b.js', 'project parent change\n');
  f.commit('Parent project branch change');
  f.git('push', '-u', 'origin', 'project/foo');
  f.git('switch', '-c', 'feat/child', 'project/foo');
  f.git('config', 'branch.feat/child.mmw-base', 'project/foo');
  f.write('src/unit/a.js', 'child change\n');
  f.commit('Child stacked change');
  return { f, c };
}

test('stacked branch push diffs against origin/<mmw-base>, avoids widening, and reuses manual pass', t => {
  const { f } = setupStackedPush(t);
  const manual = f.cli('--json');
  assert.equal(manual.status, 0, output(manual));
  const manualFacts = JSON.parse(manual.stdout);
  assert.deepEqual(manualFacts.selection.map(x => x.check.id), ['unit']);

  const facts = push(f, line(f, 'feat/child'));
  assert.equal(facts.push.ranges[0].base, f.git('rev-parse', 'origin/project/foo'));
  assert.equal(facts.push.ranges[0].base_ref, 'refs/remotes/origin/project/foo');
  assert.deepEqual(facts.changed_paths, ['src/unit/a.js']);
  assert.equal(facts.events.some(x => x.type === 'WIDEN'), false);
  assert.deepEqual(facts.selection.map(x => x.check.id), ['unit']);
  assert.equal(facts.results[0].reused, true);

  const headRefFacts = push(f, `HEAD ${f.git('rev-parse', 'HEAD')} refs/heads/feat/child ${zero}\n`);
  assert.equal(headRefFacts.push.ranges[0].base_ref, 'refs/remotes/origin/project/foo');
  assert.deepEqual(headRefFacts.selection.map(x => x.check.id), ['unit']);

  enableHooks(f);
  const realPush = realGit(f, 'push', 'origin', 'feat/child');
  assert.equal(realPush.status, 0, output(realPush));
  assert.match(output(realPush), /PASS unit [\d.]+s \(reused\)/);
  assert.doesNotMatch(output(realPush), /WIDEN|SELECT build/);

  f.git('switch', 'project/foo');
  const nextConfig = JSON.parse(readFileSync(join(f.repo, '.agents/checks.json'), 'utf8'));
  nextConfig.checks[0] = {
    ...nextConfig.checks[0],
    inputs: [],
    sources: ['src/unit/**'],
    tests: ['test/unit/**'],
    select: command('console.log(JSON.stringify(["test/unit/a.test.mjs"]))'),
    run: `${command('console.log(JSON.stringify(process.argv.slice(1)))')} -- {tests}`,
    run_all: command('console.log("whole")'),
  };
  f.config(nextConfig);
  f.write('test/unit/a.test.mjs', 'test fixture\n');
  f.commit('Configure narrowed check on project branch');
  f.git('push', 'origin', 'project/foo');
  f.git('switch', '-c', 'feat/narrowed', 'project/foo');
  f.git('config', 'branch.feat/narrowed.mmw-base', 'project/foo');
  f.write('src/unit/narrow.js', 'narrowed stacked change\n');
  f.commit('Narrowed stacked change');
  const narrowedManual = JSON.parse(f.cli('--json').stdout);
  assert.deepEqual(narrowedManual.selection.map(x => [x.check.id, x.scope]), [
    ['unit', { kind: 'narrowed', files: ['src/unit/narrow.js'], tests: ['test/unit/a.test.mjs'] }],
  ]);
  const narrowedPush = push(f, line(f, 'feat/narrowed'));
  assert.deepEqual(narrowedPush.selection.map(x => [x.check.id, x.scope]), narrowedManual.selection.map(x => [x.check.id, x.scope]));
  assert.equal(narrowedPush.results[0].reused, true);
});

test('pushing project/foo itself diffs against origin/main even if mmw-base equals self', t => {
  const { f } = setupStackedPush(t);
  f.git('switch', 'project/foo');
  for (const selfBase of [null, 'project/foo']) {
    if (selfBase) f.git('config', 'branch.project/foo.mmw-base', selfBase);
    const facts = push(f, line(f, 'project/foo'));
    assert.equal(facts.push.ranges[0].base, f.git('rev-parse', 'origin/main'));
    assert.equal(Object.hasOwn(facts.push.ranges[0], 'base_ref'), false);
    assert.ok(facts.changed_paths.includes('.agents/checks.json'));
    assert.ok(facts.events.some(x => x.type === 'WIDEN'));
    assert.deepEqual(facts.selection.map(x => x.check.id), ['unit', 'build']);
  }
});

test('stacked branch push falls back to origin/main when origin/<mmw-base> is deleted or rebased past', t => {
  const { f } = setupStackedPush(t);
  f.git('push', 'origin', ':project/foo');
  const deletedFacts = push(f, line(f, 'feat/child'));
  assert.equal(deletedFacts.push.ranges[0].base, f.git('rev-parse', 'origin/main'));
  assert.equal(Object.hasOwn(deletedFacts.push.ranges[0], 'base_ref'), false);
  assert.ok(deletedFacts.changed_paths.includes('.agents/checks.json'));
  assert.deepEqual(deletedFacts.selection.map(x => x.check.id), ['unit', 'build']);

  const { f: fRebased } = setupStackedPush(t);
  fRebased.git('switch', 'main');
  fRebased.write('README.md', 'main advanced\n');
  fRebased.commit('Advance main');
  fRebased.git('push', 'origin', 'main');
  fRebased.git('switch', 'feat/child');
  fRebased.git('reset', '--hard', 'origin/main');
  fRebased.write('src/unit/a.js', 'rebased change\n');
  fRebased.commit('Rebased child');
  const rebasedFacts = push(fRebased, line(fRebased, 'feat/child'));
  assert.equal(rebasedFacts.push.ranges[0].base, fRebased.git('rev-parse', 'origin/main'));
  assert.equal(Object.hasOwn(rebasedFacts.push.ranges[0], 'base_ref'), false);
  assert.deepEqual(rebasedFacts.changed_paths, ['src/unit/a.js']);
  assert.deepEqual(rebasedFacts.selection.map(x => x.check.id), ['unit']);
});

test('multi-branch push resolves each branch base independently and deduplicates remote fetches', t => {
  const { f } = setupStackedPush(t);
  const childA = f.git('rev-parse', 'HEAD');
  f.git('switch', '-c', 'feat/child-b', 'project/foo');
  f.git('config', 'branch.feat/child-b.mmw-base', 'project/foo');
  f.write('src/unit/b.js', 'second stacked branch\n');
  f.commit('Second stacked branch');
  const childB = f.git('rev-parse', 'HEAD');
  f.git('switch', '-c', 'feat/independent', 'origin/main');
  f.write('src/build/other.js', 'independent branch\n');
  f.commit('Independent branch');
  const independent = f.git('rev-parse', 'HEAD');
  f.git('config', 'branch.feat/bad.mmw-base', '../bad');
  f.git('branch', 'feat/bad', independent);

  const fetchLog = join(f.home, 'fetch.log');
  const realUploadPack = spawnSync('which', ['git-upload-pack'], { encoding: 'utf8' }).stdout.trim();
  const wrapper = join(f.home, 'uploadpack-log');
  f.write('../home/uploadpack-log', `#!/bin/sh\necho "$@" >> ${quote(fetchLog)}\nexec ${quote(realUploadPack)} "$@"\n`);
  chmodSync(wrapper, 0o755);
  f.git('config', 'remote.origin.uploadpack', wrapper);

  const stdin = line(f, 'feat/child', childA) + line(f, 'feat/child-b', childB) + line(f, 'feat/independent', independent);
  const facts = push(f, stdin);
  assert.equal(facts.push.ranges.length, 3);
  assert.equal(facts.push.ranges[0].base, f.git('rev-parse', 'origin/project/foo'));
  assert.equal(facts.push.ranges[0].base_ref, 'refs/remotes/origin/project/foo');
  assert.equal(facts.push.ranges[1].base, f.git('rev-parse', 'origin/project/foo'));
  assert.equal(facts.push.ranges[1].base_ref, 'refs/remotes/origin/project/foo');
  assert.equal(facts.push.ranges[2].base, f.git('rev-parse', 'origin/main'));
  assert.equal(Object.hasOwn(facts.push.ranges[2], 'base_ref'), false);
  assert.deepEqual(facts.changed_paths, ['src/build/other.js', 'src/unit/a.js', 'src/unit/b.js']);
  assert.equal(facts.events.some(x => x.type === 'WIDEN'), false);
  assert.equal(readFileSync(fetchLog, 'utf8').trimEnd().split('\n').length, 2);

  for (const bad of ['HEAD', '../bad', 'missing/branch']) {
    f.git('config', 'branch.feat/bad.mmw-base', bad);
    const badFacts = push(f, line(f, 'feat/bad', independent));
    assert.equal(badFacts.push.ranges[0].base, f.git('rev-parse', 'origin/main'));
    assert.equal(Object.hasOwn(badFacts.push.ranges[0], 'base_ref'), false);
  }
});

test('push uses semantic checks.json diff across each range base commit', t => {
  const { f, c } = setup(t);
  c.inert.push('docs/**');
  f.config(c);
  f.commit('Inert-only config change');
  const inertFacts = push(f);
  assert.deepEqual(inertFacts.selection, []);
  assert.equal(inertFacts.events.some(x => x.type === 'WIDEN'), false);

  f.git('switch', '-c', 'branch-a', 'origin/main');
  f.write('src/build/a.js', 'build branch\n');
  f.commit('Branch A touches build');
  const tipA = f.git('rev-parse', 'HEAD');

  f.git('switch', '-c', 'branch-b', 'origin/main');
  c.checks[0].timeout_s = 321;
  f.config(c);
  f.commit('Branch B modifies unit check');
  const tipB = f.git('rev-parse', 'HEAD');

  const multi = push(f, line(f, 'branch-a', tipA) + line(f, 'branch-b', tipB));
  assert.equal(multi.events.some(x => x.type === 'WIDEN'), false);
  assert.deepEqual(multi.selection.map(x => [x.check.id, x.reason]), [
    ['unit', 'config .agents/checks.json'],
    ['build', 'inputs src/build/a.js'],
  ]);
});
