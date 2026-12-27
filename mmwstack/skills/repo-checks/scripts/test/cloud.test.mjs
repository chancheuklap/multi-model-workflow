import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { chmodSync, copyFileSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import { cleanConfig, fixture } from './fixture.mjs';

function cloudFixture(t) {
  const f = fixture(t);
  f.git('config', '--unset', 'core.hooksPath');
  delete f.env.MMW_CODEX_CLOUD;
  const runtime = join(f.root, 'plugin scripts');
  mkdirSync(runtime);
  for (const file of ['check.mjs', 'checks.schema.json', 'cloud.mjs']) {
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
  f.env.PATH = bin + ':' + f.env.PATH;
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
