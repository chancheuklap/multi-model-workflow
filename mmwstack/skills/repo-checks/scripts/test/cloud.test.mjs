import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { chmodSync, copyFileSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import { cleanConfig, fixture } from './fixture.mjs';

function cloudFixture(t) {
  const f = fixture(t);
  f.git('config', '--unset', 'core.hooksPath');
  const runtime = join(f.root, 'plugin scripts');
  mkdirSync(runtime);
  for (const file of ['check.mjs', 'checks.schema.json', 'cloud.mjs', 'cloud-toolchain.mjs']) {
    copyFileSync(new URL('../' + file, import.meta.url), join(runtime, file));
  }
  const templates = Object.fromEntries(['check', 'pre-commit', 'pre-push'].map(name =>
    [name, readFileSync(new URL('../../templates/' + name, import.meta.url), 'utf8')]));
  writeFileSync(join(runtime, 'templates.json'), JSON.stringify(templates));
  for (const path of ['scripts/check', '.githooks/pre-commit', '.githooks/pre-push']) chmodSync(join(f.repo, path), 0o700);
  function cloud(...args) {
    const result = spawnSync(process.execPath, [join(runtime, 'cloud.mjs'), '--', ...args], {
      cwd: f.repo, encoding: 'utf8', timeout: 20000,
      env: { ...f.env, MMW_REPO_CHECKS_ENGINE: '/missing/old/check.mjs' },
    });
    assert.ifError(result.error);
    return result;
  }
  return { ...f, cloud, runtime };
}

test('Cloud activates owner-only Git hooks for one checkout without changing local checks or permissions', t => {
  const f = cloudFixture(t);
  const config = () => readFileSync(join(f.repo, '.git/config'), 'utf8');
  const before = config();
  const local = () => JSON.parse(f.cli('ensure', '--check', '--json').stdout).pending.map(p => p.kind);
  assert.deepEqual(local(), ['hooks-path', 'hook-executable', 'hook-executable']);
  const checked = f.cloud('./scripts/check', 'ensure', '--check', '--json');
  assert.equal(checked.status, 0, checked.stdout + checked.stderr);
  assert.deepEqual(JSON.parse(checked.stdout).pending, []);
  const nested = join(f.root, 'other');
  f.git('init', '--template=', nested);
  const probe = f.cloud('bash', '-ec', 'test "$MMW_CODEX_CLOUD" = 1; test "$MMW_REPO_CHECKS_ENGINE" = "$1"; test "$(git config core.hooksPath)" = .githooks; ! git -C "$2" config --get core.hooksPath', 'probe', join(f.runtime, 'check.mjs'), nested);
  assert.equal(probe.status, 0, probe.stderr);
  assert.equal(f.cloud('bash', '-c', 'exit 75').status, 75);
  assert.equal(config(), before);
  assert.deepEqual(local(), ['hooks-path', 'hook-executable', 'hook-executable']);
  for (const name of ['pre-commit', 'pre-push']) assert.equal(statSync(join(f.repo, '.githooks', name)).mode & 0o777, 0o700);
});

test('Cloud protects custom hook paths, missing execute permission and altered templates', t => {
  const f = cloudFixture(t);
  f.git('config', 'core.hooksPath', 'owned-hooks');
  const probe = () => f.cloud('node', '-e', 'console.log("started")');
  assert.match(probe().stderr, /core.hooksPath/);
  f.git('config', '--unset', 'core.hooksPath');
  const hook = join(f.repo, '.githooks/pre-push');
  chmodSync(hook, 0o600);
  assert.notEqual(probe().status, 0);
  chmodSync(hook, 0o700);
  f.write('.githooks/pre-push', 'changed');
  assert.match(probe().stderr, /pre-push/);
});

test('Cloud leaves an existing default hook in control', t => {
  const f = cloudFixture(t);
  f.write('.git/hooks/pre-commit', '#!/bin/sh\nexit 1\n');
  chmodSync(join(f.repo, '.git/hooks/pre-commit'), 0o700);
  const result = f.cloud('git', 'commit', '--allow-empty', '-m', 'Blocked');
  assert.equal(result.status, 2);
  assert.match(result.stderr, /existing Git hook/);
  assert.equal(f.git('rev-parse', 'HEAD'), f.git('rev-parse', 'origin/main'));
});

test('Git invokes the real Cloud hooks and blocks failed commits and pushes', t => {
  const f = cloudFixture(t);
  const cfg = cleanConfig();
  cfg.inert.push('.pre-commit-config.yaml');
  cfg.checks[0].run = 'echo cloud-push-check >&2; exit 1';
  f.config(cfg);
  f.write('.pre-commit-config.yaml', 'repos: []\n');
  f.write('src/probe.js', 'sample');
  f.git('add', '--all');
  const bin = join(f.root, 'mock-bin');
  mkdirSync(bin);
  const prek = join(bin, 'prek');
  writeFileSync(prek, '#!/bin/sh\necho cloud-staged-check >&2\nexit 1\n', { mode: 0o700 });
  f.env.MMW_CLOUD_TOOLCHAIN = join(f.root, 'tools.json');
  writeFileSync(f.env.MMW_CLOUD_TOOLCHAIN, JSON.stringify({ path: [bin] }));
  const before = f.git('rev-parse', 'HEAD');
  const rejected = f.cloud('git', 'commit', '-m', 'Rejected');
  assert.notEqual(rejected.status, 0);
  assert.match(rejected.stdout + rejected.stderr, /cloud-staged-check/);
  assert.equal(f.git('rev-parse', 'HEAD'), before);
  writeFileSync(prek, '#!/bin/sh\nexit 0\n');
  const commit = f.cloud('git', 'commit', '-m', 'Accepted');
  assert.equal(commit.status, 0, commit.stderr);
  const push = f.cloud('git', 'push', 'origin', 'main');
  assert.notEqual(push.status, 0);
  assert.match(push.stdout + push.stderr, /cloud-push-check/);
  assert.equal(f.git('rev-parse', 'origin/main'), before);
});

test('Cloud restores environment tools in fresh commands and nested launches', t => {
  const f = cloudFixture(t);
  const bin = join(f.root, 'tool bin');
  mkdirSync(bin);
  writeFileSync(join(bin, 'probe'), '#!/bin/sh\necho "$CARGO_HOME:$RUSTUP_TOOLCHAIN"\n', { mode: 0o700 });
  const manifest = join(f.root, 'toolchain.json');
  f.env.MMW_CLOUD_TOOLCHAIN = manifest;
  f.env.RUSTUP_TOOLCHAIN = 'pinned';
  delete f.env.CARGO_HOME;
  writeFileSync(manifest, JSON.stringify({ path: [bin], env: { CARGO_HOME: f.home, RUSTUP_TOOLCHAIN: 'default' } }));
  const before = f.env.PATH;
  for (const command of [['probe'], ['sh', '-c', 'probe'], ['node', join(f.runtime, 'cloud.mjs'), '--', 'probe']]) {
    const result = f.cloud(...command);
    assert.equal(result.status, 0, result.stderr);
    assert.equal(result.stdout.trim(), f.home + ':pinned');
  }
  f.env.PATH = bin + ':' + before;
  assert.equal(f.cloud('printenv', 'PATH').stdout.trim(), f.env.PATH);
  f.env.PATH = before;
  assert.equal(spawnSync('probe', [], { env: f.env }).error.code, 'ENOENT');
});

test('Cloud reruns a passing check when its effective toolchain changes', t => {
  const f = cloudFixture(t);
  const config = cleanConfig();
  config.checks[0].run = 'echo "$RUSTUP_TOOLCHAIN"; probe';
  f.config(config);
  f.commit();

  for (const name of ['first', 'second']) {
    const dir = join(f.root, name);
    mkdirSync(dir);
    writeFileSync(join(dir, 'probe'), '#!/bin/sh\necho ' + name + '\n', { mode: 0o700 });
  }
  const manifest = join(f.root, 'toolchain.json');
  f.env.MMW_CLOUD_TOOLCHAIN = manifest;
  delete f.env.RUSTUP_TOOLCHAIN;
  function toolchain(dir, channel) {
    writeFileSync(manifest, JSON.stringify({ path: [join(f.root, dir)], env: { RUSTUP_TOOLCHAIN: channel } }));
  }
  function check() {
    const result = f.cloud('./scripts/check', '--all', '--json');
    assert.equal(result.status, 0, result.stdout + result.stderr);
    return JSON.parse(result.stdout).results[0];
  }
  function assertExecuted(channel, dir) {
    const result = check();
    assert.equal(result.reused, false);
    assert.deepEqual(result.tail, [channel, dir]);
  }

  toolchain('first', 'stable');
  assertExecuted('stable', 'first');
  assert.equal(check().reused, true);
  toolchain('first', 'nightly');
  assertExecuted('nightly', 'first');
  toolchain('second', 'nightly');
  assertExecuted('nightly', 'second');
  assert.equal(check().reused, true);
});

test('Cloud rejects malformed or project-controlled toolchain settings before launch', t => {
  const f = cloudFixture(t);
  const file = join(f.root, 'toolchain.json');
  f.env.MMW_CLOUD_TOOLCHAIN = file;
  for (const spec of [
    { path: ['.'] }, { path: [f.repo] }, { path: [f.home + ':/tmp'] },
    { env: { GIT_CONFIG_COUNT: '0' } }, { env: { NODE_OPTIONS: '--help' } },
    { env: { RUSTUP_HOME: 42 } }, { paths: [f.home] }, null,
  ]) {
    writeFileSync(file, JSON.stringify(spec));
    const result = f.cloud('echo', 'started');
    assert.equal(result.status, 2, JSON.stringify(spec));
    assert.match(result.stderr, /toolchain/);
    assert.equal(result.stdout, '');
  }
  f.env.MMW_CLOUD_TOOLCHAIN = join(f.repo, 'toolchain.json');
  f.write('toolchain.json', JSON.stringify({ path: [f.home] }));
  assert.equal(f.cloud('echo', 'started').status, 2);
});

test('Cloud replay compares the launched toolchain and project deadline with original execution', t => {
  const f = cloudFixture(t);
  const config = cleanConfig();
  config.checks[0].run = 'sleep 0.25';
  config.checks[0].timeout_s = 0.1;
  f.config(config);
  f.write('.agents/checks.cloud.json', JSON.stringify({ timeout_s: { unit: 5 } }));
  f.commit();
  const base = f.git('rev-parse', 'HEAD');
  f.git('push', 'origin', 'main');
  f.write('src/main.js', 'change');
  f.commit();
  f.env.MMW_CLOUD_TOOLCHAIN = join(f.root, 'toolchain.json');
  delete f.env.RUSTUP_TOOLCHAIN;
  const cloud = (args, status = 0) => {
    const result = f.cloud('./scripts/check', ...args, '--json');
    assert.equal(result.status, status, result.stdout + result.stderr);
    return JSON.parse(result.stdout);
  };
  writeFileSync(f.env.MMW_CLOUD_TOOLCHAIN, JSON.stringify({ env: { RUSTUP_TOOLCHAIN: 'first' } }));
  assert.equal(cloud([]).results[0].timeout_s, 5);
  const range = ['replay', '--range', `${base}..HEAD`];
  const exported = cloud([...range, '--export-evidence']);
  assert.deepEqual(exported.evidence.covered.map(({ id, timeout_s }) => [id, timeout_s]), [['unit', 5]]);
  const bundle = join(f.root, 'evidence.json');
  writeFileSync(bundle, JSON.stringify(exported.evidence_bundle));
  writeFileSync(f.env.MMW_CLOUD_TOOLCHAIN, JSON.stringify({ env: { RUSTUP_TOOLCHAIN: 'second' } }));
  const replay = cloud([...range, '--evidence', bundle]);
  assert.deepEqual(replay.evidence.rerun, ['unit']);
  assert.deepEqual(replay.selection, exported.selection);
  const local = f.cli('--json');
  assert.equal(local.status, 1, local.stdout + local.stderr);
  assert.equal(JSON.parse(local.stdout).results[0].attempts[0].reason, 'timeout');

  f.write('.agents/checks.cloud.json', JSON.stringify({ timeout_s: { unit: 0.1 } }));
  f.commit();
  const timedOut = cloud([], 1);
  assert.equal(timedOut.results[0].attempts[0].reason, 'timeout');
  assert.equal(timedOut.results[0].timeout_s, 0.1);
  const reducedDeadline = cloud([...range, '--export-evidence']);
  assert.deepEqual(reducedDeadline.evidence.rerun, ['unit']);
  assert.equal(reducedDeadline.selection[0].timeout_s, 0.1);
  assert.ok(reducedDeadline.evidence_bundle.records.some(record => record.results[0]?.attempts[0]?.timed_out));
});
