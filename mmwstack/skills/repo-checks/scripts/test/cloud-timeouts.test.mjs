import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { cleanConfig, fixture } from './fixture.mjs';

const policyPath = '.agents/checks.cloud.json';

function run(f, args, { cloud = '1', status = 0, input } = {}) {
  const result = f.invoke([...args, '--json'], {
    env: { ...f.env, MMW_CODEX_CLOUD: cloud }, input,
  });
  const facts = JSON.parse(result.stdout);
  assert.equal(result.status, status, result.stdout + result.stderr);
  assert.equal(facts.exit_code, status);
  return facts;
}

function policy(f, timeout_s) {
  f.write(policyPath, JSON.stringify({ timeout_s }));
}

test('Cloud extends a real check deadline and records the applied timeout', t => {
  const f = fixture(t);
  const config = cleanConfig();
  config.inert.push(policyPath);
  Object.assign(config.checks[0], {
    run: "node -e 'setTimeout(() => console.log(process.env.MMW_CHECK_TIMEOUT_S), 750)'",
    timeout_s: 0.25,
  });
  config.checks.push({
    ...config.checks[0], id: 'default', run: 'echo "${MMW_CHECK_TIMEOUT_S-unset}"', timeout_s: undefined,
  });
  f.config(config);
  policy(f, { unit: 4200 });
  f.commit();
  f.env.MMW_CHECK_TIMEOUT_S = '19';

  const cloud = run(f, ['--all']);
  assert.deepEqual(cloud.results.map(result => [result.id, result.timeout_s, result.status]), [
    ['unit', 4200, 'passed'],
    ['default', 600, 'passed'],
  ]);
  assert.deepEqual(cloud.results[0].tail, ['4200']);
  assert.deepEqual(cloud.results[1].tail, ['unset']);
  assert.equal(JSON.parse(readFileSync(cloud.storage.record)).results[0].timeout_s, 4200);

  for (const flag of ['', 'true']) {
    const local = run(f, ['--all', '--only', 'unit'], { cloud: flag, status: 1 });
    assert.equal(local.results[0].timeout_s, 0.25);
    assert.equal(local.results[0].attempts[0].reason, 'timeout');
  }
});

test('Cloud rejects malformed sidecars before running checks and local checks ignore them', t => {
  const f = fixture(t);
  const config = cleanConfig();
  config.checks[0].run = 'echo ran';
  config.inert.push(policyPath);
  f.config(config);
  const cases = [
    ['{', /checks\.cloud\.json/],
    ['{}', /timeout_s.*required/],
    ['{"timeout_s":[]}', /timeout_s.*object/],
    ['{"timeout_s":{},"skip":true}', /skip.*unknown/],
    ['{"timeout_s":{"unknown":4200}}', /unknown check id "unknown"/i],
    ['{"timeout_s":{"unit":"4200"}}', /timeout_s\.unit.*number/],
    ['{"timeout_s":{"unit":0}}', /timeout_s\.unit.*exceed/],
    ['{"timeout_s":{"unit":-1}}', /timeout_s\.unit.*exceed/],
    ['{"timeout_s":{"unit":1e999}}', /timeout_s\.unit.*maximum/],
  ];
  for (const [body, diagnostic] of cases) {
    f.write(policyPath, body);
    const facts = run(f, ['--all', '--base', 'HEAD'], { status: 2 });
    assert.deepEqual(facts.results, []);
    assert.match(facts.events.find(event => event.type === 'ERROR')?.message ?? '', diagnostic);
  }
  const local = run(f, ['--all', '--base', 'HEAD'], { cloud: '' });
  assert.deepEqual(local.results[0].tail, ['ran']);
});

test('Cloud policy edits select changed checks and pre-push uses the committed sidecar for execution', t => {
  const f = fixture(t);
  const config = cleanConfig();
  config.inert.push(policyPath);
  config.checks[0].run = 'echo "${MMW_CHECK_TIMEOUT_S-unset}"';
  config.checks.push({ ...config.checks[0], id: 'unchanged' });
  f.config(config);
  policy(f, { unit: 17, unchanged: 20 });
  f.commit();
  f.git('push', 'origin', 'main');
  const base = f.git('rev-parse', 'HEAD');

  policy(f, { unit: 18, unchanged: 20 });
  f.commit();
  const head = f.git('rev-parse', 'HEAD');
  policy(f, { unit: 30, unchanged: 20 });
  assert.deepEqual(run(f, [], { cloud: '' }).selection, []);
  const manual = run(f, []);
  assert.deepEqual(manual.selection.map(item => [item.check.id, item.scope.kind]), [['unit', 'whole']]);
  assert.deepEqual(manual.results[0].tail, ['30']);
  assert.equal(manual.results[0].timeout_s, 30);

  const push = run(f, ['--push'], { input: `refs/heads/main ${head} refs/heads/main ${base}\n` });
  assert.equal(push.push.dirty, true);
  assert.deepEqual(push.results.map(item => [item.id, item.timeout_s, item.tail]), [['unit', 18, ['18']]]);

  f.git('rm', '-f', policyPath);
  const removed = run(f, []);
  assert.deepEqual(removed.results.map(item => [item.id, item.timeout_s, item.tail]), [
    ['unit', 600, ['unset']],
    ['unchanged', 600, ['unset']],
  ]);
});

test('Cloud widens a policy repair when the timeout id is missing from the base Check Config', t => {
  const f = fixture(t);
  const config = cleanConfig();
  config.inert.push(policyPath);
  config.checks[0].run = 'echo unit';
  config.checks.push({ ...config.checks[0], id: 'other', run: 'echo other' });
  f.config(config);
  policy(f, { typo: 17 });
  f.commit();
  f.git('push', 'origin', 'main');

  policy(f, {});
  function assertWidened(ids) {
    const repaired = run(f, []);
    assert.deepEqual(repaired.selection.map(item => [item.check.id, item.scope.kind]),
      ids.map(id => [id, 'whole']));
    assert.ok(repaired.events.some(event => event.type === 'WIDEN' && event.path === policyPath));
  }
  assertWidened(['unit', 'other']);

  config.checks.push({ ...config.checks[0], id: 'typo', run: 'echo typo' });
  f.config(config);
  assertWidened(['unit', 'other', 'typo']);
});

test('Cloud keeps reusable passes within the same execution policy across commits', t => {
  const f = fixture(t);
  const config = cleanConfig();
  config.inert.push(policyPath);
  config.checks[0].run = 'echo unit';
  config.checks.push({ ...config.checks[0], id: 'other', inputs: ['other/**'], run: 'echo other' });
  f.config(config);
  f.commit();
  f.git('push', 'origin', 'main');

  f.write('src/unit.txt', 'changed input');
  f.commit();
  assert.equal(run(f, [], { cloud: '' }).results[0].reused, false);
  assert.equal(run(f, []).results[0].reused, false);
  assert.equal(run(f, []).results[0].reused, true);

  policy(f, { other: 5 });
  f.commit();
  const changed = run(f, []);
  assert.deepEqual(changed.results.map(result => [result.id, result.reused, result.timeout_s]), [
    ['unit', false, 600],
    ['other', false, 5],
  ]);
  assert.deepEqual(run(f, []).results.map(result => [result.id, result.reused, result.timeout_s]), [
    ['unit', true, 600],
    ['other', true, 5],
  ]);
});
