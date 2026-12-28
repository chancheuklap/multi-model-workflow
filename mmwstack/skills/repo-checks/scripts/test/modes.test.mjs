import assert from 'node:assert/strict';
import test from 'node:test';
import { execFileSync, spawnSync } from 'node:child_process';
import { chmodSync, copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, statSync, utimesSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { cleanConfig, fixture } from './fixture.mjs';

const engine = new URL('../check.mjs', import.meta.url);
const quote = value => `'${value.replaceAll("'", "'\\''")}'`;
const command = source => `${quote(process.execPath)} -e ${quote(source)}`;
const daysAgo = days => new Date(Date.now() - days * 86400000).toISOString();

function json(f, args, status = 0, options = {}) {
  const result = f.invoke([...args, '--json'], options);
  assert.equal(result.status, status, result.stdout + result.stderr);
  assert.equal(result.stderr, '');
  const facts = JSON.parse(result.stdout);
  assert.equal(facts.exit_code, status);
  assert.equal(facts.ok, status === 0);
  return facts;
}

function setup(t) {
  const f = fixture(t);
  const c = cleanConfig();
  c.checks = ['unit', 'build'].map(id => ({
    id, run: 'touch CHECK_RAN', inputs: [`src/${id}/**`], tests: [],
    ci: false, ci_reason: 'Local fixture check.',
  }));
  c.prepare = { run: 'touch PREPARE_RAN', stamps: ['.agents/checks.json'] };
  f.config(c);
  f.commit('Configure replay fixture');
  f.git('push', 'origin', 'main');
  return { f, c };
}

function records(f, name, entries, audits = []) {
  const folder = join(f.repo, '.git/repo-checks', name);
  mkdirSync(join(folder, 'records'), { recursive: true });
  entries.forEach((entry, i) => writeFileSync(join(folder, 'records', `${i}.json`), JSON.stringify(entry)));
  if (audits.length) writeFileSync(join(folder, 'audit.jsonl'), audits.map(record => JSON.stringify(record)).join('\n') + '\n');
  return folder;
}

function runRecord(overrides = {}) {
  return { mode: 'run', time: daysAgo(1), exit_code: 0, ok: true, results: [], ...overrides };
}

function execution(id, seconds, timeout_s = 600, extra = {}) {
  return { id, seconds, timeout_s, status: 'passed', attempts: [{ exit_code: 0 }], reused: false, recovered: false, ...extra };
}

function snapshot(folder) {
  return readdirSync(folder, { recursive: true }).filter(path => statSync(join(folder, path)).isFile()).sort()
    .map(path => [path, statSync(join(folder, path)).mtimeMs, readFileSync(join(folder, path), 'utf8')]);
}

test('report on empty history returns stable zero facts without a Check Config', t => {
  const f = fixture(t);
  rmSync(join(f.repo, '.agents/checks.json'));
  f.env.MMW_CHECKS_SKIP = 'Report must not bypass or write';
  const facts = json(f, ['report']);
  assert.deepEqual(facts, {
    mode: 'report', ok: true, exit_code: 0,
    runs: { total: 0, passed: 0, failed: 0, blocked: 0, internal_error: 0 },
    bypasses: { count: 0, latest_reason: null, records: [] },
    engine_failures: { count: 0, records: [] },
    retry_recoveries: 0, slow: [], flaky: [], passed_push_commits: [],
    selection_health: {
      non_all_runs: 0, widened_runs: 0, widen_rate: 0,
      top_widen_paths: [], whole_degraded_checks: [], heavy_whole_only_checks: [],
    },
    findings: [],
  });
  const text = f.cli('report');
  assert.equal(text.status, 0, text.stderr);
  assert.match(text.stdout, /RUNS 0 total, 0 passed, 0 failed, 0 blocked, 0 internal errors/);
  assert.match(text.stdout, /BYPASSES 0 in 14 days; latest reason: none/);
  assert.equal(existsSync(join(f.repo, '.git/repo-checks')), false);
});

test('report counts fixture history, bypass reasons, recovery and slow checks without changing history', t => {
  const f = fixture(t);
  const head = f.git('rev-parse', 'HEAD');
  records(f, 'one', [
    runRecord({ results: [execution('unit', 301, 600, { recovered: true })] }),
    runRecord({ mode: 'push', identity: { head, dirty: false }, push: { dirty: false, ranges: [{ head }] } }),
    runRecord({ exit_code: 1, ok: false }),
    runRecord({ exit_code: 2, ok: false }),
    runRecord({ exit_code: 70, ok: false }),
  ], [
    { type: 'bypass', time: daysAgo(1), reason: 'Repair a wrong check', hook: 'pre-push' },
    { type: 'engine-failure', time: daysAgo(1), reason: 'Engine exited 70', hook: 'pre-commit', exit_code: 70 },
    { type: 'bypass', time: daysAgo(15), reason: 'Old bypass', hook: 'pre-push' },
  ]);
  const folder = join(f.repo, '.git/repo-checks');
  const before = snapshot(folder);
  f.write('.agents/checks.json', 'invalid current config');
  const facts = json(f, ['report']);
  assert.equal(facts.mode, 'report');
  assert.deepEqual(facts.runs, { total: 5, passed: 2, failed: 1, blocked: 1, internal_error: 1 });
  assert.equal(facts.bypasses.count, 1);
  assert.equal(facts.bypasses.latest_reason, 'Repair a wrong check');
  assert.equal(facts.bypasses.records[0].hook, 'pre-push');
  assert.equal(facts.engine_failures.count, 1);
  assert.equal(facts.engine_failures.records[0].exit_code, 70);
  assert.equal(facts.retry_recoveries, 1);
  assert.deepEqual(facts.slow, [{ id: 'unit', samples: 1, p90_s: 301, timeout_s: 600 }]);
  assert.deepEqual(facts.flaky, []);
  assert.deepEqual(facts.passed_push_commits, [head]);
  const text = f.cli('report');
  assert.equal(text.status, 0, text.stderr);
  assert.match(text.stdout, /BYPASS .*pre-push: Repair a wrong check/);
  assert.match(text.stdout, /RETRY_RECOVERIES 1 in 14 days/);
  assert.match(text.stdout, /SLOW unit p90=301s over last 1 executions > half timeout 600s/);
  assert.match(text.stdout, new RegExp(`PASSED_PUSH ${head}`));
  assert.deepEqual(snapshot(folder), before);
});

test('report joins worktree history and uses 14-day recoveries and last 20 actual executions', t => {
  const f = fixture(t);
  const first = records(f, 'first', [
    runRecord({ time: daysAgo(30), results: [execution('old-slow', 500)] }),
    ...Array.from({ length: 20 }, (_, i) => runRecord({
      time: daysAgo(25 - i), results: [execution('old-slow', 1)],
    })),
    runRecord({ time: daysAgo(15), results: [execution('flaky', 1, 600, { recovered: true })] }),
    runRecord({ time: daysAgo(10), results: [execution('flaky', 1, 600, { recovered: true })] }),
  ], [{ type: 'bypass', time: daysAgo(10), reason: 'Earlier reason', hook: 'pre-commit' }]);
  records(f, 'second', [
    runRecord({ results: [execution('flaky', 1, 600, { recovered: true })] }),
    runRecord({ results: [execution('flaky', 999, 600, { recovered: true, reused: true, attempts: [] })] }),
    runRecord({ results: [execution('skipped', 999, 600, { status: 'skipped', attempts: [] })] }),
    runRecord({ results: [execution('blocked', 999, 600, { status: 'blocked', attempts: [] })] }),
    ...Array.from({ length: 20 }, (_, i) => runRecord({ results: [execution('rank', i < 18 ? 5 : 9, 10)] })),
    runRecord({ results: [execution('above', 5.01, 10)] }),
  ], [{ type: 'bypass', time: daysAgo(1), reason: 'Latest reason', hook: 'pre-push' }]);
  const legacy = runRecord({ results: [execution('legacy', 301)] });
  delete legacy.time;
  delete legacy.results[0].timeout_s;
  const legacyPath = join(first, 'records/legacy.json');
  writeFileSync(legacyPath, JSON.stringify(legacy));
  const yesterday = new Date(daysAgo(1));
  utimesSync(legacyPath, yesterday, yesterday);
  const facts = json(f, ['report']);
  assert.equal(facts.runs.total, 49);
  assert.equal(facts.bypasses.count, 2);
  assert.equal(facts.bypasses.latest_reason, 'Latest reason');
  assert.equal(facts.retry_recoveries, 2);
  assert.deepEqual(facts.flaky, [{ id: 'flaky', recoveries: 2 }]);
  assert.deepEqual(facts.slow, [
    { id: 'above', samples: 1, p90_s: 5.01, timeout_s: 10 },
    { id: 'legacy', samples: 1, p90_s: 301, timeout_s: 600 },
  ]);
  assert.match(f.cli('report').stdout, /FLAKY flaky 2 recoveries in 14 days \(threshold 2\)/);
});

test('report lists only clean matching-head successful pushes, deduplicated across worktrees', t => {
  const f = fixture(t);
  const head = f.git('rev-parse', 'HEAD');
  const other = 'a'.repeat(40);
  const valid = runRecord({
    mode: 'push', identity: { head, dirty: false }, identity_after: { head, dirty: false },
    push: { dirty: false, ranges: [{ head }] },
  });
  records(f, 'main', [
    valid, { ...valid, exit_code: 1, ok: false },
    { ...valid, push: { ...valid.push, dirty: true } },
    { ...valid, identity: { head, dirty: true } },
    { ...valid, identity_after: { head, dirty: true } },
    { ...valid, identity_after: { head: other, dirty: false } },
    { ...valid, push: { dirty: false, ranges: [{ head: other }] } },
    { ...valid, mode: 'run', identity: { head: other, dirty: false } },
  ]);
  records(f, 'linked', [valid]);
  assert.deepEqual(json(f, ['report']).passed_push_commits, [head]);
  const linked = join(f.root, 'linked');
  f.git('worktree', 'add', '-b', 'linked', linked, 'HEAD');
  assert.deepEqual(json(f, ['report'], 0, { cwd: linked }).passed_push_commits, [head]);
});

test('real saved executions include effective timeouts and feed report across linked worktrees', t => {
  const f = fixture(t);
  const c = cleanConfig();
  c.checks[0].run = command('console.log("executed")');
  c.checks[0].timeout_s = 17;
  f.config(c);
  f.commit();
  const base = f.git('rev-parse', 'HEAD');
  f.write('src/new.js', 'change\n');
  f.commit();
  const run = json(f, ['--base', base]);
  assert.equal(run.results[0].timeout_s, 17);
  assert.equal(JSON.parse(readFileSync(run.storage.record)).results[0].timeout_s, 17);
  const head = f.git('rev-parse', 'HEAD');
  const push = json(f, ['--push'], 0, { input: `refs/heads/main ${head} refs/heads/main ${base}\n` });
  assert.equal(push.results[0].reused, true);
  const linked = join(f.root, 'linked');
  f.git('worktree', 'add', '-b', 'linked', linked, 'HEAD');
  const other = json(f, ['--base', base], 0, { cwd: linked });
  assert.notEqual(other.storage.worktree_dir, run.storage.worktree_dir);
  const facts = json(f, ['report'], 0, { cwd: linked });
  assert.deepEqual(facts.runs, { total: 3, passed: 3, failed: 0, blocked: 0, internal_error: 0 });
  assert.deepEqual(facts.passed_push_commits, [head]);
});

test('range replay uses committed range and current config, with no network, preparation, checks or history writes', t => {
  const { f, c } = setup(t);
  const base = f.git('rev-parse', 'HEAD');
  f.write('src/unit/new.js', 'change\n');
  f.commit();
  const head = f.git('rev-parse', 'HEAD');
  f.write('src/build/dirty.js', 'ignored worktree edit\n');
  f.env.MMW_CHECKS_SKIP = 'Replay is not a bypass';
  const gh = join(f.home, 'gh');
  writeFileSync(gh, '#!/bin/sh\necho "gh must not run" >&2\nexit 99\n');
  chmodSync(gh, 0o755);
  const upload = join(f.home, 'upload');
  writeFileSync(upload, '#!/bin/sh\ntouch "$HOME/FETCH_RAN"\nexit 99\n');
  chmodSync(upload, 0o755);
  f.git('config', 'remote.origin.uploadpack', upload);
  let result = f.cli('replay', '--range', `${base}..${head}`);
  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.match(result.stdout, /^SELECT unit inputs src\/unit\/new.js$/m);
  assert.match(result.stdout, /^SUMMARY 1 selected \(replay; no checks run\)$/m);
  c.checks[0].inputs = [];
  c.checks[1].inputs.push('src/unit/**');
  f.config(c);
  result = f.cli('replay', '--range', `${base}..${head}`);
  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.match(result.stdout, /^SELECT build inputs src\/unit\/new.js$/m);
  assert.doesNotMatch(result.stdout, /PASS|SKIP|DIRTY|SELECT unit/);
  for (const path of ['CHECK_RAN', 'PREPARE_RAN', '.git/repo-checks']) assert.equal(existsSync(join(f.repo, path)), false, path);
  assert.equal(existsSync(join(f.home, 'FETCH_RAN')), false);
});

test('range replay preserves inert, unclassified, widen and rename selection behavior', t => {
  const { f } = setup(t);
  f.write('src/unit/old.js', 'preserved\n');
  f.commit();
  const base = f.git('rev-parse', 'HEAD');
  f.write('README.md', 'inert\n');
  f.commit();
  assert.equal(f.cli('replay', '--range', `${base}..HEAD`).stdout, 'SUMMARY nothing selected\n');
  const inert = f.git('rev-parse', 'HEAD');
  f.write('src/build/seed.js', 'seed\n');
  f.git('mv', 'src/unit/old.js', 'src/build/new.js');
  f.commit();
  const rename = f.cli('replay', '--range', `${inert}..HEAD`);
  assert.equal(rename.status, 0, rename.stderr);
  assert.match(rename.stdout, /^SELECT unit inputs src\/unit\/old.js$/m);
  assert.match(rename.stdout, /^SELECT build inputs src\/build\/new.js$/m);
  const beforeUnknown = f.git('rev-parse', 'HEAD');
  f.write('unknown.txt', 'unclassified\n');
  f.commit();
  const widened = f.cli('replay', '--range', `${beforeUnknown}..HEAD`);
  assert.equal(widened.status, 0, widened.stderr);
  assert.match(widened.stdout, /^UNCLASSIFIED unknown.txt$/m);
  assert.match(widened.stdout, /^WIDEN UNCLASSIFIED unknown.txt$/m);
  assert.equal((widened.stdout.match(/^SELECT /gm) ?? []).length, 2);
});

test('range replay reports the actual selector output without running either test set', t => {
  const { f, c } = setup(t);
  Object.assign(c.checks[0], {
    inputs: [], sources: ['src/unit/**'], tests: ['test/**'],
    select: command('const name = require("node:fs").readFileSync(process.env.HOME + "/selection", "utf8"); console.log(JSON.stringify(["test/" + name + ".test.mjs"]))'),
  });
  f.config(c);
  f.commit();
  const base = f.git('rev-parse', 'HEAD');
  f.write('src/unit/new.js', 'source\n');
  f.commit();
  const range = ['replay', '--range', `${base}..HEAD`];
  writeFileSync(join(f.home, 'selection'), 'first');
  const first = json(f, range).selection[0];
  writeFileSync(join(f.home, 'selection'), 'second');
  const second = json(f, range).selection[0];
  assert.equal(first.reason, second.reason);
  assert.deepEqual(first.files, ['src/unit/new.js']);
  assert.deepEqual(first.tests, ['test/first.test.mjs']);
  assert.deepEqual(second.tests, ['test/second.test.mjs']);
  assert.equal(existsSync(join(f.repo, 'CHECK_RAN')), false);
  assert.equal(existsSync(join(f.repo, '.git/repo-checks')), false);
});

test('independent replay carries nine original passes into a fresh checkout and reruns one', t => {
  const f = fixture(t);
  const config = cleanConfig();
  config.checks = Array.from({ length: 10 }, (_, index) => ({
    ...config.checks[0], id: `check-${index}`, inputs: [`src/${index}/**`],
    tests: [], run: command(`${index === 4 ? 'require("./src/4/bundle.cjs"); ' : ''}require("node:fs").appendFileSync(process.env.HOME + "/calls", "${index}")`),
  }));
  f.config(config);
  f.commit();
  const base = f.git('rev-parse', 'HEAD');
  f.git('push', 'origin', 'main');
  f.git('switch', '-c', 'feature');
  for (let index = 0; index < 10; index++) f.write(`src/${index}/main.js`, 'initial');
  f.write('src/4/bundle.cjs', 'module.exports = require("./dependency.cjs")');
  f.write('src/4/dependency.cjs', 'module.exports = "initial"');
  f.commit();
  const original = json(f, []);
  assert.equal(original.summary.passed, 10);
  const exported = json(f, ['replay', '--range', `${base}..HEAD`, '--export-evidence']);
  const bundle = join(f.root, 'evidence.json');
  writeFileSync(bundle, JSON.stringify(exported.evidence_bundle));
  f.write('src/4/dependency.cjs', 'module.exports = "initial "');
  f.commit();
  const current = f.git('rev-parse', 'HEAD');
  const fresh = join(f.root, 'independent');
  execFileSync('git', ['clone', '--quiet', '--no-local', f.repo, fresh], { env: f.env });
  renameSync(f.repo, join(f.root, 'inaccessible'));
  assert.equal(existsSync(original.storage.record), false);
  assert.doesNotMatch(readFileSync(bundle, 'utf8'), new RegExp(f.repo));
  const independent = {
    invoke: args => spawnSync(join(fresh, 'scripts/check'), args, { cwd: fresh, env: f.env, encoding: 'utf8' }),
  };
  const args = ['replay', '--range', `${base}..${current}`, '--evidence', bundle];
  const replay = json(independent, args);
  assert.deepEqual(replay.evidence.rerun, ['check-4']);
  assert.deepEqual(replay.evidence.covered.map(item => item.id), config.checks.map(check => check.id).filter(id => id !== 'check-4'));
  assert.ok(replay.evidence.covered.every(item => item.head === original.identity.head && item.record));
  const calls = join(f.home, 'calls');
  assert.equal(readFileSync(calls, 'utf8').length, 10);
  const rerun = json(independent, ['--base', base, '--only', replay.evidence.rerun.join(',')]);
  assert.deepEqual(rerun.results.map(result => [result.id, result.status]), [['check-4', 'passed']]);
  assert.equal(readFileSync(calls, 'utf8').at(-1), '4');
});

test('independent replay rejects mismatched engine, configuration, environment and selected tests', t => {
  const f = fixture(t);
  const config = cleanConfig();
  Object.assign(config.checks[0], {
    inputs: [], sources: ['src/**'], needs: ['env:REPO_CHECKS_FIXTURE'],
    select: command('const names = require("node:fs").readFileSync(process.env.HOME + "/selection", "utf8").split(","); console.log(JSON.stringify(names.map(name => "test/" + name + ".test.mjs")))'),
  });
  f.env.REPO_CHECKS_FIXTURE = 'original';
  f.config(config);
  for (const name of ['a', 'b']) f.write(`test/${name}.test.mjs`, '');
  f.commit();
  const base = f.git('rev-parse', 'HEAD');
  f.git('push', 'origin', 'main');
  f.write('src/main.js', 'change');
  f.commit();
  const head = f.git('rev-parse', 'HEAD');
  const range = ['replay', '--range', `${base}..${head}`];
  const bundle = join(f.root, 'bundle.json');
  writeFileSync(join(f.home, 'selection'), 'a,b');
  assert.equal(json(f, []).results[0].reused, false);
  const exported = json(f, [...range, '--export-evidence']);
  writeFileSync(bundle, JSON.stringify(exported.evidence_bundle));
  const replay = [...range, '--evidence', bundle];
  assert.deepEqual(json(f, replay).evidence.rerun, []);
  assert.deepEqual(json(f, replay, 0, { env: { ...f.env, REPO_CHECKS_FIXTURE: 'different' } }).evidence.rerun, ['unit']);
  const alternate = join(f.home, 'check.mjs');
  writeFileSync(alternate, readFileSync(engine, 'utf8') + '\n');
  copyFileSync(new URL('../checks.schema.json', import.meta.url), join(f.home, 'checks.schema.json'));
  assert.deepEqual(json(f, replay, 0, { env: { ...f.env, MMW_REPO_CHECKS_ENGINE: alternate } }).evidence.rerun, ['unit']);
  writeFileSync(join(f.home, 'selection'), 'a');
  const reduced = json(f, replay);
  assert.deepEqual(reduced.evidence.rerun, ['unit']);
  assert.deepEqual(reduced.coverage_changes, [{ id: 'unit', kind: 'selected-tests-removed', tests: ['test/b.test.mjs'] }]);
  config.inert.push('notes/**');
  f.config(config);
  assert.equal(json(f, replay, 2).events.at(-1).rule, 'request');
  f.commit();
  assert.equal(json(f, replay, 2).events.at(-1).rule, 'request');
  const currentRange = ['replay', '--range', `${base}..HEAD`, '--evidence', bundle];
  assert.deepEqual(json(f, currentRange).evidence.rerun, ['unit']);
});

for (const differentBase of [false, true]) test(
  `a newer overlapping failure from ${differentBase ? 'a different base' : 'the same base'} blocks reuse`, t => {
    const f = fixture(t);
    const config = cleanConfig();
    Object.assign(config.checks[0], {
      inputs: ['inputs/**'], sources: ['src/**'], select: command('console.log(JSON.stringify(["test/a.test.mjs"]))'),
      run: 'node {tests}', run_all: 'node test/a.test.mjs',
    });
    const { ci, ci_reason } = config.checks[0];
    config.checks.push(
      { id: 'retained', inputs: ['retained/**'], tests: [], run: 'true', ci, ci_reason },
      { id: 'unrelated', inputs: ['unrelated/**'], tests: [], run: 'exit 1', ci, ci_reason },
    );
    config.inert.push('.gitignore', 'test/**');
    f.config(config);
    f.write('.gitignore', 'force-test-failure\n');
    f.write('test/a.test.mjs', 'import {existsSync} from "node:fs"; if (existsSync("force-test-failure")) process.exit(1);');
    f.commit();
    const base = f.git('rev-parse', 'HEAD');
    f.git('push', 'origin', 'main');
    if (differentBase) {
      f.write('inputs/force-whole', 'input before the source change');
      f.commit();
    }
    const failureBase = f.git('rev-parse', 'HEAD');
    f.write('src/main.js', 'change');
    f.write('retained/main.js', 'independent change');
    f.commit();
    const before = json(f, differentBase ? [] : ['--all', '--only', 'unit,retained']);
    assert.equal(before.results[0].coverage.kind, 'whole');
    const range = ['replay', '--range', `${base}..HEAD`, '--export-evidence'];
    const unrelated = json(f, ['--all', '--only', 'unrelated'], 1);
    assert.equal(unrelated.results[0].status, 'failed');
    assert.deepEqual(json(f, range).evidence.covered.map(item => item.id), ['unit', 'retained']);

    const hidden = join(f.root, 'whole.json');
    renameSync(before.storage.record, hidden);
    f.write('force-test-failure', '');
    const failed = json(f, ['--base', failureBase], 1);
    assert.equal(failed.results[0].coverage.kind, 'narrowed');
    renameSync(hidden, before.storage.record);
    assert.deepEqual(json(f, range).evidence.rerun, ['unit']);

    if (differentBase) {
      f.write('README.md', 'Inert follow-up.');
      f.commit();
      const descendant = json(f, range);
      assert.deepEqual(descendant.evidence.rerun, ['unit']);
      assert.deepEqual(descendant.evidence.covered.map(item => item.id), ['retained']);
      const fresh = json(f, [], 1);
      assert.deepEqual(fresh.results.map(item => [item.id, item.reused, item.status]), [
        ['unit', false, 'failed'], ['retained', true, 'passed'],
      ]);
      rmSync(fresh.storage.record);
    }

    rmSync(join(f.repo, 'force-test-failure'));
    const after = json(f, ['--all', '--only', 'unit,retained']);
    assert.equal(after.results[0].reused, false);
    const push = f.invoke(['--push', '--json'], {
      input: `refs/heads/main ${after.identity.head} refs/heads/main ${base}\n`,
    });
    assert.equal(push.status, 0, push.stdout + push.stderr);
    assert.equal(JSON.parse(push.stdout).results[0].reused_from.record, after.storage.record);
  });

test('an amended commit retains a later failure for the same tree', t => {
  const f = fixture(t);
  const config = cleanConfig();
  const { ci, ci_reason } = config.checks[0];
  config.checks.push({ id: 'control', inputs: ['src/**'], tests: [], run: 'true', ci, ci_reason });
  Object.assign(config.checks[0], {
    inputs: ['inputs/**'], sources: ['src/**'], select: command('console.log(JSON.stringify(["test/service.test.mjs"]))'),
    run: 'node {tests}', run_all: 'node test/service.test.mjs',
  });
  const calls = join(f.home, 'calls');
  const serviceDown = join(f.home, 'service-down');
  f.config(config);
  f.write('test/service.test.mjs', `import {appendFileSync, existsSync} from 'node:fs';
    appendFileSync(${JSON.stringify(calls)}, '.');
    if (existsSync(${JSON.stringify(serviceDown)})) process.exitCode = 1;`);
  f.commit();
  const base = f.git('rev-parse', 'HEAD');
  f.git('push', 'origin', 'main');
  f.write('src/subject.js', 'change');
  f.commit();
  json(f, []);
  f.write('README.md', 'Explain delivery');
  f.commit();
  writeFileSync(serviceDown, '');
  const failed = json(f, ['--all'], 1);
  const replay = ['replay', '--range', `${base}..HEAD`, '--export-evidence'];
  assert.deepEqual(json(f, replay).evidence.rerun, ['unit']);
  f.git('commit', '--amend', '-m', 'Clarify delivery');
  const amended = json(f, replay);
  assert.notEqual(amended.identity.head, failed.identity.head);
  assert.equal(amended.identity.tree, failed.identity.tree);
  assert.deepEqual(amended.evidence.rerun, ['unit']);
  assert.deepEqual(amended.evidence.covered.map(item => item.id), ['control']);
  const push = { input: `refs/heads/main ${amended.identity.head} refs/heads/main ${base}\n` };
  assert.deepEqual(json(f, ['--push'], 1, push).results.map(item => [item.id, item.status, item.reused]), [
    ['unit', 'failed', false], ['control', 'passed', true],
  ]);
  assert.equal(readFileSync(calls, 'utf8').length, 3);
  assert.deepEqual(json(f, [], 1).results.map(item => [item.id, item.status, item.reused]), [
    ['unit', 'failed', false], ['control', 'passed', true],
  ]);
  assert.equal(readFileSync(calls, 'utf8').length, 4);
  rmSync(serviceDown);
  assert.deepEqual(json(f, []).results.map(item => [item.id, item.status, item.reused]), [
    ['unit', 'passed', false], ['control', 'passed', true],
  ]);
  assert.equal(readFileSync(calls, 'utf8').length, 5);
});

test('an independent rerun executes despite an older local pass', t => {
  const f = fixture(t);
  const config = cleanConfig();
  const { ci, ci_reason } = config.checks[0];
  config.checks.push({ id: 'control', inputs: ['src/**'], tests: [], run: 'true', ci, ci_reason });
  const calls = join(f.home, 'calls');
  const serviceDown = join(f.home, 'service-down');
  config.checks[0].run = command(`const fs = require('node:fs');
    fs.appendFileSync(${JSON.stringify(calls)}, '.');
    if (fs.existsSync(${JSON.stringify(serviceDown)})) process.exitCode = 1;`);
  f.config(config);
  f.commit();
  const base = f.git('rev-parse', 'HEAD');
  f.git('push', 'origin', 'main');
  f.write('src/subject.js', 'change');
  f.commit();
  const head = f.git('rev-parse', 'HEAD');
  const checkout = join(f.root, 'other');
  execFileSync('git', ['clone', '--quiet', '--no-local', f.repo, checkout], { env: f.env });
  const other = {
    invoke: args => spawnSync(join(checkout, 'scripts/check'), args, { cwd: checkout, env: f.env, encoding: 'utf8' }),
  };
  const range = ['replay', '--range', `${base}..${head}`];
  const bundle = join(f.root, 'bundle.json');
  json(f, ['--base', base]);
  writeFileSync(serviceDown, '');
  json(other, ['--base', base], 1);
  writeFileSync(bundle, JSON.stringify(json(other, [...range, '--export-evidence']).evidence_bundle));
  const replay = json(f, [...range, '--evidence', bundle]);
  assert.deepEqual(replay.evidence.rerun, ['unit']);
  assert.deepEqual(replay.evidence.covered.map(item => item.id), ['control']);
  const args = ['--base', base, '--only', replay.evidence.rerun.join(','), '--fresh'];
  assert.deepEqual(json(f, args, 1).results.map(item => [item.id, item.status, item.reused, item.attempts.length]), [
    ['unit', 'failed', false, 1],
  ]);
  assert.equal(readFileSync(calls, 'utf8').length, 3);
  rmSync(serviceDown);
  assert.deepEqual(json(f, args).results.map(item => [item.id, item.status, item.reused]), [
    ['unit', 'passed', false],
  ]);
  assert.equal(readFileSync(calls, 'utf8').length, 4);
  assert.deepEqual(json(f, [...range, '--evidence', bundle]).evidence.rerun, []);
});

test('skip, deferral and reuse with a missing original supply no evidence', t => {
  const f = fixture(t);
  const config = cleanConfig();
  Object.assign(config.checks[0], {
    needs: ['path:ready'],
    run: command('const fs = require("node:fs"); if (fs.existsSync(process.env.HOME + "/defer")) fs.writeFileSync(process.env.MMW_REPO_CHECKS_DEFERRED_MARKER, "deferred");'),
  });
  f.config(config);
  f.write('.gitignore', 'ready\n');
  config.inert.push('.gitignore');
  f.config(config);
  f.commit();
  const base = f.git('rev-parse', 'HEAD');
  f.git('push', 'origin', 'main');
  f.write('src/main.js', 'change');
  f.commit();
  const range = ['replay', '--range', `${base}..HEAD`, '--export-evidence'];
  assert.equal(json(f, [], 2).results[0].status, 'skipped');
  assert.deepEqual(json(f, range).evidence.rerun, ['unit']);
  f.write('ready', '');
  const defer = join(f.home, 'defer');
  writeFileSync(defer, '');
  assert.equal(json(f, []).results[0].deferred, true);
  assert.deepEqual(json(f, range).evidence.rerun, ['unit']);
  rmSync(defer);
  const original = json(f, []);
  const reused = json(f, []);
  assert.equal(reused.results[0].reused_from.record, original.storage.record);
  const proven = json(f, range);
  assert.equal(proven.evidence.covered[0].record, original.storage.record.split('/').at(-1));
  rmSync(join(f.repo, 'ready'));
  assert.deepEqual(json(f, range).evidence.rerun, ['unit']);
  f.write('ready', '');
  rmSync(original.storage.record);
  assert.deepEqual(json(f, range).evidence.rerun, ['unit']);
  assert.equal(json(f, []).results[0].reused, false);
});

test('replay surfaces removed checks and test coverage from the base', t => {
  const { f, c } = setup(t);
  for (const name of ['a', 'b']) f.write(`test/${name}.test.mjs`, '');
  c.checks[0].tests = ['test/*.test.mjs'];
  f.config(c);
  f.commit();
  const base = f.git('rev-parse', 'HEAD');
  c.checks[0].tests = ['test/a.test.mjs'];
  c.checks.pop();
  f.config(c);
  f.commit();
  const replay = json(f, ['replay', '--range', `${base}..HEAD`]);
  assert.deepEqual(replay.coverage_changes, [
    { id: 'unit', kind: 'removed-tests', tests: ['test/b.test.mjs'] },
    { id: 'unit', kind: 'definition-changed', fields: ['tests'] },
    { id: 'build', kind: 'removed-check' },
  ]);
});

test('PR replay assembles paginated PR files with renames using current config and no side effects', t => {
  const { f } = setup(t);
  f.write('integration-only.txt', 'later integration change must not widen\n');
  f.commit();
  f.git('push', 'origin', 'main');
  const gh = join(f.home, 'gh');
  const pages = [
    [{ filename: 'src/unit/pr.js', status: 'added' }],
    [{ filename: 'src/build/renamed.js', previous_filename: 'src/unit/old.js', status: 'renamed' }],
  ];
  writeFileSync(gh, `#!/bin/sh
printf '%s\\n' "$*" >> "$HOME/gh-args"
case "$*" in
  'pr view 42 --json state') printf '%s\\n' '{"state":"MERGED"}' ;;
  'api --paginate --slurp repos/{owner}/{repo}/pulls/42/files') printf '%s\\n' '${JSON.stringify(pages)}' ;;
  *) echo "Unexpected gh command: $*" >&2; exit 99 ;;
esac
`);
  chmodSync(gh, 0o755);
  const result = f.cli('replay', '42');
  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.equal(readFileSync(join(f.home, 'gh-args'), 'utf8'),
    'pr view 42 --json state\napi --paginate --slurp repos/{owner}/{repo}/pulls/42/files\n');
  assert.deepEqual(result.stdout.split('\n').filter(line => line.startsWith('SELECT ')), [
    'SELECT unit inputs src/unit/old.js', 'SELECT build inputs src/build/renamed.js',
  ]);
  assert.match(result.stdout, /^SUMMARY 2 selected \(replay; no checks run\)$/m);
  for (const path of ['CHECK_RAN', 'PREPARE_RAN', '.git/repo-checks']) {
    assert.equal(existsSync(join(f.repo, path)), false);
  }
  const c = cleanConfig();
  c.inert.push('src/unit/old.js', 'src/build/renamed.js');
  c.checks[0].inputs = ['src/unit/pr.js'];
  f.config(c);
  assert.match(f.cli('replay', '42').stdout, /^SELECT unit inputs src\/unit\/pr.js$/m);
});

test('replay rejects invalid ranges, unmerged or unreadable PRs, and invalid current config with request exit 2', t => {
  const { f } = setup(t);
  for (const args of [[], ['--range'], ['--range', 'HEAD...HEAD'], ['--range', 'HEAD..'], ['--range', 'missing..HEAD'], ['0'], ['--all']]) {
    const result = f.cli('replay', ...args);
    assert.equal(result.status, 2, JSON.stringify(args) + result.stdout + result.stderr);
    assert.match(result.stdout, /USAGE|REQUEST/);
    assert.doesNotMatch(result.stdout, /SUMMARY/);
  }
  const gh = join(f.home, 'gh');
  writeFileSync(gh, '#!/bin/sh\nprintf \'%s\\n\' \'{"state":"OPEN"}\'\n');
  chmodSync(gh, 0o755);
  let result = f.cli('replay', '42');
  assert.equal(result.status, 2, result.stdout + result.stderr);
  assert.match(result.stdout, /PR 42 is not merged/);
  writeFileSync(gh, '#!/bin/sh\nprintf \'%s\\n\' \'not-json\'\n');
  result = f.cli('replay', '42');
  assert.equal(result.status, 2, result.stdout + result.stderr);
  assert.match(result.stdout, /Cannot read merged PR 42/);
  writeFileSync(gh, `#!/bin/sh
case "$*" in
  'pr view 42 --json state') printf '%s\\n' '{"state":"MERGED"}' ;;
  *) echo "gh api error" >&2; exit 1 ;;
esac
`);
  result = f.cli('replay', '42');
  assert.equal(result.status, 2, result.stdout + result.stderr);
  assert.match(result.stdout, /Cannot read merged PR 42 files/);
  f.write('.agents/checks.json', 'bad JSON');
  result = f.cli('replay', '--range', 'HEAD..HEAD');
  assert.equal(result.status, 2, result.stdout + result.stderr);
  assert.match(result.stdout, /checks.json/);
});

test('selftest runs the installed engine through its canonical entry outside git and cleans its own fixture', t => {
  const f = fixture(t);
  const temp = join(f.root, 'selftest-temp');
  mkdirSync(temp);
  f.env.TMPDIR = temp;
  f.env.MMW_CHECKS_SKIP = 'Selftest still must test';
  const facts = json(f, ['selftest'], 0, { cwd: f.home });
  assert.equal(facts.mode, 'selftest');
  assert.deepEqual(facts.assertions, ['fixture', 'engine-run', 'selection', 'check-pass', 'check-log'].map(name => ({ name, ok: true })));
  assert.deepEqual(facts.findings, []);
  assert.deepEqual(readdirSync(temp), []);
  const text = f.invoke(['selftest'], { cwd: f.home });
  assert.equal(text.status, 0, text.stdout + text.stderr);
  assert.match(text.stdout, /^SELFTEST PASS selection$/m);
  assert.match(text.stdout, /^SELFTEST PASS check-log$/m);
  assert.deepEqual(readdirSync(temp), []);
  assert.equal(existsSync(join(f.repo, '.git/repo-checks')), false);
});

test('selftest names a failed selection assertion when the entry template returns wrong selection', t => {
  const f = fixture(t);
  const scripts = join(f.home, 'installed/scripts');
  const templates = join(f.home, 'installed/templates');
  mkdirSync(scripts, { recursive: true });
  mkdirSync(templates);
  const copy = join(scripts, 'check.mjs');
  copyFileSync(engine, copy);
  copyFileSync(new URL('../checks.schema.json', import.meta.url), join(scripts, 'checks.schema.json'));
  const stubTemplate = join(templates, 'check');
  writeFileSync(stubTemplate, '#!/bin/sh\nprintf \'%s\\n\' \'{"selection":[],"results":[],"summary":{"passed":0}}\'\n');
  chmodSync(stubTemplate, 0o755);
  f.env.MMW_REPO_CHECKS_ENGINE = copy;
  const facts = json(f, ['selftest'], 1, { cwd: f.home });
  assert.equal(facts.mode, 'selftest');
  assert.equal(facts.assertions.find(item => item.name === 'selection').ok, false);
  assert.match(facts.assertions.find(item => item.name === 'selection').message, /Expected only unit; selected/);
  const text = f.cli('selftest');
  assert.equal(text.status, 1, text.stdout + text.stderr);
  assert.match(text.stdout, /SELFTEST FAIL selection/);
});

test('selftest succeeds with no user Git configuration and creates none', t => {
  const f = fixture(t);
  f.env.GIT_CONFIG_GLOBAL = join(f.home, 'absent.gitconfig');
  f.env.GIT_CONFIG_NOSYSTEM = '1';
  const facts = json(f, ['selftest'], 0, { cwd: f.home });
  assert.equal(facts.ok, true);
  assert.equal(existsSync(f.env.GIT_CONFIG_GLOBAL), false);
});

test('new modes reject extra options as mode-specific JSON facts, and report errors do not assume events', t => {
  const f = fixture(t);
  for (const mode of ['report', 'selftest']) {
    for (const arg of ['--all', '--check', 'extra']) {
      const facts = json(f, [mode, arg], 2);
      assert.equal(facts.mode, mode);
      assert.equal(facts.findings[0].rule, 'usage');
    }
  }
  const replay = json(f, ['replay', '--range', 'HEAD...HEAD'], 2);
  assert.equal(replay.mode, 'replay');
  assert.equal(replay.events[0].rule, 'usage');
  const outside = json(f, ['report'], 70, { cwd: f.home });
  assert.equal(outside.mode, 'report');
  assert.equal(outside.findings[0].rule, 'engine');
});

test('report computes selection_health over 14-day non-all runs and current config', t => {
  const f = fixture(t);
  const c = cleanConfig();
  c.checks = [
    {
      id: 'narrowed', run: command('console.log("narrow")'), run_all: command('console.log("whole")'),
      inputs: ['cfg/**'], sources: ['src/n/**'], tests: ['test/n/*.test.mjs'],
      select: command('console.log("[]")'), ci: false, ci_reason: 'Local check.',
    },
    {
      id: 'healthy', run: command('console.log("healthy")'), run_all: command('console.log("whole")'),
      inputs: ['cfg/**'], sources: ['src/h/**'], tests: ['test/h/*.test.mjs'],
      select: command('console.log("[]")'), ci: false, ci_reason: 'Local check.',
    },
    {
      id: 'heavy', run: command('console.log("heavy")'),
      inputs: ['src/heavy/**'], tests: ['test/heavy/*.test.mjs'],
      ci: false, ci_reason: 'Local check.',
    },
    {
      id: 'no-tests-heavy', run: command('console.log("notests")'),
      inputs: ['src/notests/**'], tests: [],
      ci: false, ci_reason: 'Local check.',
    },
  ];
  f.config(c);

  const widen = path => ({ type: 'WIDEN', reason: `affects_all ${path}`, path });
  const sel = (id, kind) => ({ check: { id }, reason: 'test', scope: { kind } });

  records(f, 'main', [
    runRecord({
      request: { scope: 'all', only: null, base: null },
      events: [widen('.agents/checks.json')],
      selection: [sel('narrowed', 'whole')],
    }),
    runRecord({
      time: daysAgo(15),
      request: { scope: 'changed', only: null, base: null },
      events: [widen('.agents/checks.json')],
      selection: [sel('narrowed', 'whole')],
    }),
    runRecord({
      request: { scope: 'changed', only: null, base: null },
      events: [widen('a.lock'), widen('a.lock'), widen('b.lock'), widen('c.lock')],
      selection: [sel('narrowed', 'whole'), sel('healthy', 'whole')],
      results: [execution('heavy', 35), execution('no-tests-heavy', 45)],
    }),
    runRecord({
      request: { scope: 'changed', only: null, base: null },
      events: [widen('a.lock'), widen('d.lock'), widen('e.lock'), widen('f.lock')],
      selection: [sel('narrowed', 'whole'), sel('healthy', 'narrowed')],
      results: [execution('heavy', 31), execution('no-tests-heavy', 41)],
    }),
    runRecord({
      request: { scope: 'changed', only: null, base: null },
      events: [],
      selection: [sel('narrowed', 'whole'), sel('healthy', 'narrowed')],
      results: [execution('heavy', 10)],
    }),
    runRecord({
      events: [],
      selection: [sel('narrowed', 'narrowed'), sel('healthy', 'narrowed')],
    }),
  ]);

  const facts = json(f, ['report']);
  assert.deepEqual(facts.selection_health, {
    non_all_runs: 4,
    widened_runs: 2,
    widen_rate: 0.5,
    top_widen_paths: [
      { path: 'a.lock', count: 2 },
      { path: 'b.lock', count: 1 },
      { path: 'c.lock', count: 1 },
      { path: 'd.lock', count: 1 },
      { path: 'e.lock', count: 1 },
    ],
    whole_degraded_checks: [
      { id: 'narrowed', whole: 3, narrowed: 1, ratio: 0.75 },
    ],
    heavy_whole_only_checks: [
      { id: 'heavy', p90_s: 35, samples: 3 },
    ],
  });

  const text = f.cli('report');
  assert.equal(text.status, 0, text.stderr);
  assert.match(text.stdout, /^SELECTION_HEALTH non_all=4 widened=2 widen_rate=0\.5$/m);
  assert.match(text.stdout, /^WIDEN_PATH a\.lock \(2\)$/m);
  assert.match(text.stdout, /^WHOLE_DEGRADED narrowed whole=3 narrowed=1 ratio=0\.75$/m);
  assert.match(text.stdout, /^HEAVY_WHOLE_ONLY heavy p90=35s over last 3 executions$/m);

  f.write('.agents/checks.json', 'broken json');
  const degraded = json(f, ['report']);
  assert.equal(degraded.selection_health.non_all_runs, 4);
  assert.equal(degraded.selection_health.widened_runs, 2);
  assert.deepEqual(degraded.selection_health.whole_degraded_checks, []);
  assert.deepEqual(degraded.selection_health.heavy_whole_only_checks, []);
});

test('report ignores pre-select whole run snapshots when computing whole_degraded_checks', t => {
  const f = fixture(t);
  const c = cleanConfig();
  c.checks = [
    {
      id: 'migrated',
      run: command('console.log("narrowed")'),
      run_all: command('console.log("whole")'),
      inputs: ['cfg/**'],
      sources: ['src/**'],
      tests: ['test/*.test.mjs'],
      select: command('console.log("[]")'),
      ci: false,
      ci_reason: 'Local check.',
    },
  ];
  f.config(c);

  const preSelectWhole = {
    check: {
      id: 'migrated',
      run: command('console.log("whole")'),
      inputs: ['src/**'],
      tests: ['test/*.test.mjs'],
      ci: false,
      ci_reason: 'Local check.',
    },
    reason: 'inputs src/a.mjs',
    scope: { kind: 'whole' },
  };
  records(f, 'main', [
    runRecord({ request: { scope: 'changed', only: null, base: null }, selection: [preSelectWhole] }),
    runRecord({ request: { scope: 'changed', only: null, base: null }, selection: [preSelectWhole] }),
    runRecord({ request: { scope: 'changed', only: null, base: null }, selection: [preSelectWhole] }),
    runRecord({ request: { scope: 'changed', only: null, base: null }, selection: [preSelectWhole] }),
  ]);

  const facts = json(f, ['report']);
  assert.deepEqual(facts.selection_health.whole_degraded_checks, []);
  assert.deepEqual(facts.selection_health.heavy_whole_only_checks, []);
});

test('report ignores config-triggered and reused whole runs when computing whole_degraded_checks', t => {
  const f = fixture(t);
  const c = cleanConfig();
  c.checks = [
    {
      id: 'narrowed',
      run: command('console.log("narrowed")'),
      run_all: command('console.log("whole")'),
      inputs: ['cfg/**'],
      sources: ['src/**'],
      tests: ['test/*.test.mjs'],
      select: command('console.log("[]")'),
      ci: false,
      ci_reason: 'Local check.',
    },
  ];
  f.config(c);

  const activeCheck = c.checks[0];
  const configWhole = { check: activeCheck, reason: 'config .agents/checks.json', scope: { kind: 'whole' } };
  const inputWhole = { check: activeCheck, reason: 'inputs cfg/a.json', scope: { kind: 'whole' } };
  const reusedResult = { id: 'narrowed', ok: true, reused: true, seconds: 0, timeout_s: 600, attempts: [] };

  records(f, 'main', [
    runRecord({ request: { scope: 'changed', only: null, base: null }, selection: [configWhole], results: [execution('narrowed', 2)] }),
    runRecord({ request: { scope: 'changed', only: null, base: null }, selection: [configWhole], results: [reusedResult] }),
    runRecord({ request: { scope: 'changed', only: null, base: null }, selection: [configWhole], results: [reusedResult] }),
    runRecord({ request: { scope: 'changed', only: null, base: null }, selection: [configWhole], results: [reusedResult] }),
    runRecord({ request: { scope: 'changed', only: null, base: null }, selection: [inputWhole], results: [execution('narrowed', 2)] }),
    runRecord({ request: { scope: 'changed', only: null, base: null }, selection: [inputWhole], results: [reusedResult] }),
    runRecord({ request: { scope: 'changed', only: null, base: null }, selection: [inputWhole], results: [reusedResult] }),
    runRecord({ request: { scope: 'changed', only: null, base: null }, selection: [inputWhole], results: [reusedResult] }),
  ]);

  const facts = json(f, ['report']);
  assert.deepEqual(facts.selection_health.whole_degraded_checks, []);
});
