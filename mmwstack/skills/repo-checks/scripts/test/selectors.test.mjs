import assert from 'node:assert/strict';
import { chmodSync, mkdirSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import { cleanConfig, fixture } from './fixture.mjs';
import { selectNodeTests } from '../selectors/node-test.mjs';
import { selectVitestTests } from '../selectors/vitest.mjs';

const quote = value => `'${value.replaceAll("'", "'\\''")}'`;
const command = source => `${quote(process.execPath)} -e ${quote(source)}`;

function writeTree(root, files) {
  for (const [rel, body] of Object.entries(files)) {
    const full = join(root, rel);
    mkdirSync(join(full, '..'), { recursive: true });
    writeFileSync(full, body);
  }
}

test('MMW_REPO_CHECKS_DIR is passed to check.select and node-test selector narrows inside engine', t => {
  const f = fixture(t);
  const c = cleanConfig();
  c.checks[0] = {
    id: 'unit',
    inputs: ['settings/**'],
    sources: ['src/**'],
    tests: ['test/*.test.mjs'],
    select: 'node "$MMW_REPO_CHECKS_DIR/selectors/node-test.mjs" --scan-dir src --scan-dir test --test-glob \'test/*.test.mjs\' -- {files}',
    run: `${command('console.log(JSON.stringify(process.argv.slice(1)))')} -- {tests}`,
    run_all: command('console.log("whole")'),
    ci: false,
    ci_reason: 'Local selector test.',
  };
  f.config(c);
  f.write('src/a.mjs', 'export const a = 1;\n');
  f.write('src/b.mjs', 'export const b = 2;\n');
  f.write('test/a.test.mjs', 'import { a } from "../src/a.mjs";\nconsole.log(a);\n');
  f.write('test/b.test.mjs', 'import { b } from "../src/b.mjs";\nconsole.log(b);\n');
  f.commit('Setup selector fixture');
  f.git('push', 'origin', 'main');
  f.git('switch', '-c', 'feat');

  f.write('src/a.mjs', 'export const a = 2;\n');
  const res = f.cli('--json');
  assert.equal(res.status, 0, res.stdout + res.stderr);
  const facts = JSON.parse(res.stdout);
  assert.deepEqual(facts.selection.map(s => [s.check.id, s.scope]), [
    ['unit', { kind: 'narrowed', files: ['src/a.mjs'], tests: ['test/a.test.mjs'] }],
  ]);
});

test('selectNodeTests resolves static, re-export, dynamic, new URL, --map, ignores comments/strings, and falls back', t => {
  const root = realpathSync(fixture(t).repo);
  writeTree(root, {
    'bin/cli': '#!/usr/bin/env node\nimport { helper } from "../lib/helper.mjs";\nconsole.log(helper());\n',
    'lib/helper.mjs': [
      '// import "./ignored-comment.mjs";',
      '/* export * from "./ignored-block.mjs"; */',
      'const fake = "import \'./ignored-string.mjs\'";',
      'const re = /[\'"]/;',
      'export { leaf } from "./leaf.mjs";',
      'export async function load() { return import("./dyn.mjs"); }',
      'export const tpl = new URL("../templates/tpl.txt", import.meta.url);',
      'export function helper() { return fake + re.source; }',
    ].join('\n'),
    'lib/leaf.mjs': 'export const leaf = 1;\n',
    'lib/dyn.mjs': 'export const dyn = 2;\n',
    'lib/orphan.mjs': 'export const orphan = 3;\n',
    'templates/tpl.txt': 'hello\n',
    'docs/readme.md': 'docs\n',
    'data/rules/r1.json': '{}\n',
    'test/cli.test.mjs': 'import { readFileSync } from "node:fs";\nconst u = new URL("../bin/cli", import.meta.url);\nconsole.log(u, readFileSync);\n',
    'test/other.test.mjs': 'export const ok = true;\n',
    'test/skip.e2e.mjs': 'export const e2e = true;\n',
  });
  chmodSync(join(root, 'bin/cli'), 0o755);

  const map = {
    edges: { 'lib/special.txt': ['test/other.test.mjs'] },
    prefixes: [{ prefix: 'data/rules/', tests: ['test/other.test.mjs'] }],
  };
  writeFileSync(join(root, 'lib/special.txt'), 'special\n');

  const opts = {
    root,
    scanDirs: ['bin', 'lib', 'test'],
    testGlobs: ['test/*.test.mjs'],
    ignoreGlobs: ['**/*.e2e.mjs', 'docs/**'],
    map,
  };

  assert.deepEqual(selectNodeTests(['test/other.test.mjs'], opts), ['test/other.test.mjs']);
  assert.deepEqual(selectNodeTests(['test/deleted.test.mjs'], opts), []);
  assert.deepEqual(selectNodeTests(['test/skip.e2e.mjs', 'docs/readme.md'], opts), []);
  assert.deepEqual(selectNodeTests(['lib/leaf.mjs'], opts), ['test/cli.test.mjs']);
  assert.deepEqual(selectNodeTests(['lib/dyn.mjs'], opts), ['test/cli.test.mjs']);
  assert.deepEqual(selectNodeTests(['templates/tpl.txt'], opts), ['test/cli.test.mjs']);
  assert.deepEqual(selectNodeTests(['lib/special.txt'], opts), ['test/other.test.mjs']);
  assert.deepEqual(selectNodeTests(['data/rules/r1.json'], opts), ['test/other.test.mjs']);
  assert.deepEqual(selectNodeTests(['lib/orphan.mjs'], opts), ['test/cli.test.mjs', 'test/other.test.mjs']);
});

test('selectVitestTests handles vitest v4/v2 APIs, missing vitest fallback, exclusions, --map, and stdout noise', async t => {
  const root = realpathSync(fixture(t).repo);
  writeTree(root, {
    'src/unit.ts': 'export const u = 1;\n',
    'src/unused.ts': 'export const unused = 1;\n',
    'src/unit.test.ts': 'import { u } from "./unit.ts";\nexport default u;\n',
    'src/other.test.ts': 'export const ok = 1;\n',
    'src/api.integration.spec.ts': 'export const api = 1;\n',
    'config/rules.json': '{}\n',
    'README.txt': 'ignored\n',
    'dist/built.test.ts': 'ignored\n',
  });

  const opts = {
    root,
    include: ['**/*.{test,spec}.{ts,tsx,js,mjs}'],
    exclude: ['**/*.integration.spec.ts'],
    ignoreGlobs: ['README.txt'],
    map: { edges: { 'config/rules.json': ['src/other.test.ts'] }, prefixes: [] },
  };

  assert.deepEqual(await selectVitestTests(['src/unit.ts'], opts), ['src/other.test.ts', 'src/unit.test.ts']);
  assert.deepEqual(await selectVitestTests(['README.txt'], opts), []);
  assert.deepEqual(await selectVitestTests(['src/api.integration.spec.ts'], opts), []);
  assert.deepEqual(await selectVitestTests(['src/deleted.test.ts'], opts), []);

  writeTree(root, {
    'node_modules/vitest/package.json': JSON.stringify({
      name: 'vitest',
      type: 'module',
      exports: { './node': './node.mjs' },
    }),
    'node_modules/vitest/node.mjs': [
      'import { join } from "node:path";',
      'export async function createVitest(mode, options) {',
      '  console.log("noisy vitest banner");',
      '  return {',
      '    async getRelevantTestSpecifications() {',
      '      if (options.related.some(p => p.endsWith("src/unit.ts"))) {',
      '        return [{ moduleId: join(options.root, "src/unit.test.ts") }, { moduleId: join(options.root, "src/api.integration.spec.ts") }];',
      '      }',
      '      return [];',
      '    },',
      '    async close() {},',
      '  };',
      '}',
    ].join('\n'),
  });

  assert.deepEqual(await selectVitestTests(['src/unit.ts'], opts), ['src/unit.test.ts']);
  assert.deepEqual(await selectVitestTests(['src/unused.ts'], opts), []);
  assert.deepEqual(await selectVitestTests(['config/rules.json'], opts), ['src/other.test.ts']);
  assert.deepEqual(await selectVitestTests(['src/other.test.ts'], opts), ['src/other.test.ts']);

  writeFileSync(join(root, 'node_modules/vitest/node.mjs'), [
    'import { join } from "node:path";',
    'export async function createVitest(mode, options) {',
    '  return {',
    '    async listFiles() {',
    '      return [{ moduleId: join(options.root, "src/unit.test.ts") }];',
    '    },',
    '    async close() {},',
    '  };',
    '}',
  ].join('\n'));
  // Note: ESM module cache in same process caches URL; test v2 and throwing fallback via CLI subprocess!
  const { spawnSync } = await import('node:child_process');
  const selectorCli = new URL('../selectors/vitest.mjs', import.meta.url).pathname;
  const v2Res = spawnSync(process.execPath, [
    selectorCli, '--root', root, '--exclude', '**/*.integration.spec.ts', '--', 'src/unit.ts',
  ], { encoding: 'utf8' });
  assert.equal(v2Res.status, 0, v2Res.stderr);
  assert.deepEqual(JSON.parse(v2Res.stdout), ['src/unit.test.ts']);

  writeFileSync(join(root, 'node_modules/vitest/node.mjs'), 'export async function createVitest() { throw new Error("boom"); }\n');
  const errRes = spawnSync(process.execPath, [
    selectorCli, '--root', root, '--exclude', '**/*.integration.spec.ts', '--', 'src/unit.ts',
  ], { encoding: 'utf8' });
  assert.equal(errRes.status, 0, errRes.stderr);
  assert.deepEqual(JSON.parse(errRes.stdout), ['src/other.test.ts', 'src/unit.test.ts']);
});
