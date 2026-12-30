import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { chmodSync, mkdirSync, readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { cleanConfig, fixture } from './fixture.mjs';

const nodeSelectorCli = fileURLToPath(new URL('../selectors/node-test.mjs', import.meta.url));
const vitestSelectorCli = fileURLToPath(new URL('../selectors/vitest.mjs', import.meta.url));
const quote = value => `'${value.replaceAll("'", "'\\''")}'`;
const command = source => `${quote(process.execPath)} -e ${quote(source)}`;

function writeTree(root, files) {
  for (const [rel, body] of Object.entries(files)) {
    const full = join(root, rel);
    mkdirSync(join(full, '..'), { recursive: true });
    writeFileSync(full, body);
  }
}

function runSelector(cliPath, args, expectedStatus = 0) {
  const res = spawnSync(process.execPath, [cliPath, ...args], { encoding: 'utf8', timeout: 15_000 });
  assert.ifError(res.error);
  assert.equal(res.status, expectedStatus, res.stdout + res.stderr);
  return expectedStatus === 0 ? JSON.parse(res.stdout) : res;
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

test('node-test selector CLI resolves static, re-export, dynamic, new URL, --map, ignores comments/strings, falls back, and rejects unknown flags', t => {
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
    'lib/ignored-comment.mjs': 'export const c = 1;\n',
    'lib/ignored-block.mjs': 'export const b = 2;\n',
    'lib/ignored-string.mjs': 'export const s = 3;\n',
    'lib/leaf.mjs': 'export const leaf = 1;\n',
    'lib/dyn.mjs': 'export const dyn = 2;\n',
    'lib/orphan.mjs': 'export const orphan = 3;\n',
    'lib/special.txt': 'special\n',
    'templates/tpl.txt': 'hello\n',
    'docs/readme.md': 'docs\n',
    'data/rules/r1.json': '{}\n',
    'selector-map.json': JSON.stringify({
      edges: { 'lib/special.txt': ['test/other.test.mjs'] },
      prefixes: [{ prefix: 'data/rules/', tests: ['test/other.test.mjs'] }],
    }),
    'test/cli.test.mjs': 'import { readFileSync } from "node:fs";\nconst u = new URL("../bin/cli", import.meta.url);\nconsole.log(u, readFileSync);\n',
    'test/ignored.test.mjs': 'import "../lib/ignored-comment.mjs";\nimport "../lib/ignored-block.mjs";\nimport "../lib/ignored-string.mjs";\n',
    'test/other.test.mjs': 'export const ok = true;\n',
    'test/skip.e2e.mjs': 'export const e2e = true;\n',
  });
  chmodSync(join(root, 'bin/cli'), 0o755);

  const baseArgs = [
    '--root', root,
    '--scan-dir', 'bin',
    '--scan-dir', 'lib',
    '--scan-dir', 'test',
    '--test-glob', 'test/*.test.mjs',
    '--ignore-glob', '**/*.e2e.mjs',
    '--ignore-glob', 'docs/**',
    '--map', 'selector-map.json',
    '--',
  ];
  const select = (...files) => runSelector(nodeSelectorCli, [...baseArgs, ...files]);

  assert.deepEqual(select('test/other.test.mjs'), ['test/other.test.mjs']);
  assert.deepEqual(select('test/deleted.test.mjs'), []);
  assert.deepEqual(select('test/skip.e2e.mjs', 'docs/readme.md'), []);
  assert.deepEqual(select('lib/leaf.mjs'), ['test/cli.test.mjs']);
  assert.deepEqual(select('lib/dyn.mjs'), ['test/cli.test.mjs']);
  assert.deepEqual(select('templates/tpl.txt'), ['test/cli.test.mjs']);
  assert.deepEqual(select('lib/special.txt'), ['test/other.test.mjs']);
  assert.deepEqual(select('data/rules/r1.json'), ['test/other.test.mjs']);
  assert.deepEqual(select('lib/ignored-comment.mjs'), ['test/ignored.test.mjs']);
  assert.deepEqual(select('lib/ignored-block.mjs'), ['test/ignored.test.mjs']);
  assert.deepEqual(select('lib/ignored-string.mjs'), ['test/ignored.test.mjs']);
  assert.deepEqual(select('lib/orphan.mjs'), ['test/cli.test.mjs', 'test/ignored.test.mjs', 'test/other.test.mjs']);

  const badFlag = runSelector(nodeSelectorCli, ['--root', root, '--bogus', 'value', '--', 'lib/leaf.mjs'], 2);
  assert.match(badFlag.stderr, /Unknown flag --bogus/);
});

test('node-test selector CLI scans and resolves TypeScript .ts and .mts modules and falls back on orphan .ts files', t => {
  const root = realpathSync(fixture(t).repo);
  writeTree(root, {
    'src/types.ts': 'export type Node = { id: string };\n',
    'src/dir/index.ts': 'export const tag = "dir";\n',
    'src/core.ts': 'import type { Node } from "./types";\nimport { tag } from "./dir";\nexport function make(id: string): Node { return { id: id + tag }; }\n',
    'src/helper.mts': 'export { make } from "./core.ts";\n',
    'src/orphan.ts': 'export const unused = 1;\n',
    'test/core.test.ts': 'import { make } from "../src/helper.mts";\nconsole.log(make("a"));\n',
    'test/other.test.ts': 'export const ok = true;\n',
  });

  const baseArgs = [
    '--root', root,
    '--scan-dir', 'src',
    '--scan-dir', 'test',
    '--test-glob', 'test/*.test.ts',
    '--',
  ];
  const select = (...files) => runSelector(nodeSelectorCli, [...baseArgs, ...files]);

  assert.deepEqual(select('test/other.test.ts'), ['test/other.test.ts']);
  assert.deepEqual(select('src/types.ts'), ['test/core.test.ts']);
  assert.deepEqual(select('src/dir/index.ts'), ['test/core.test.ts']);
  assert.deepEqual(select('src/core.ts'), ['test/core.test.ts']);
  assert.deepEqual(select('src/helper.mts'), ['test/core.test.ts']);
  assert.deepEqual(select('src/orphan.ts'), ['test/core.test.ts', 'test/other.test.ts']);
});

test('vitest selector CLI handles v4/v2 APIs, missing or throwing vitest fallback, --config, exclusions, --map, stdout noise, and unknown flags', t => {
  const root = realpathSync(fixture(t).repo);
  writeTree(root, {
    'src/unit.ts': 'export const u = 1;\n',
    'src/unused.ts': 'export const unused = 1;\n',
    'src/unit.test.ts': 'import { u } from "./unit.ts";\nexport default u;\n',
    'src/other.test.ts': 'export const ok = 1;\n',
    'src/api.integration.spec.ts': 'export const api = 1;\n',
    'config/rules.json': '{}\n',
    'config/extra/rule.json': '{}\n',
    'vitest.unit.config.ts': 'export default {};\n',
    'selector-map.json': JSON.stringify({
      edges: { 'config/rules.json': ['src/other.test.ts'] },
      prefixes: [{ prefix: 'config/extra/', tests: ['src/other.test.ts'] }],
    }),
    'README.txt': 'ignored\n',
    'dist/built.test.ts': 'ignored\n',
  });

  const baseArgs = [
    '--root', root,
    '--include', '**/*.{test,spec}.{ts,tsx,js,mjs}',
    '--exclude', '**/*.integration.spec.ts',
    '--ignore-glob', 'README.txt',
    '--map', 'selector-map.json',
    '--config', 'vitest.unit.config.ts',
    '--',
  ];
  const select = (...files) => runSelector(vitestSelectorCli, [...baseArgs, ...files]);

  assert.deepEqual(select('src/unit.ts'), ['src/other.test.ts', 'src/unit.test.ts']);
  assert.deepEqual(select('README.txt'), []);
  assert.deepEqual(select('src/api.integration.spec.ts'), []);
  assert.deepEqual(select('src/deleted.test.ts'), []);

  const callRecord = join(root, '.vitest-call.json');
  writeTree(root, {
    'node_modules/vitest/package.json': JSON.stringify({
      name: 'vitest',
      type: 'module',
      exports: { './node': './node.mjs' },
    }),
    'node_modules/vitest/node.mjs': [
      'import { writeFileSync } from "node:fs";',
      'import { join } from "node:path";',
      'export async function createVitest(mode, options) {',
      `  writeFileSync(${JSON.stringify(callRecord)}, JSON.stringify({ mode, config: options.config }));`,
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

  assert.deepEqual(select('src/unit.ts'), ['src/unit.test.ts']);
  assert.deepEqual(JSON.parse(readFileSync(callRecord, 'utf8')), {
    mode: 'test',
    config: join(root, 'vitest.unit.config.ts'),
  });
  assert.deepEqual(select('src/unused.ts'), []);
  assert.deepEqual(select('config/rules.json'), ['src/other.test.ts']);
  assert.deepEqual(select('config/extra/rule.json'), ['src/other.test.ts']);
  assert.deepEqual(select('src/other.test.ts'), ['src/other.test.ts']);

  writeFileSync(join(root, 'node_modules/vitest/node.mjs'), [
    'import { join } from "node:path";',
    'export async function createVitest(mode, options) {',
    '  console.log("noisy vitest v2 banner");',
    '  return {',
    '    async listFiles() {',
    '      return [',
    '        [{ name: "unit" }, join(options.root, "src/unit.test.ts")],',
    '        [{ name: "integration" }, join(options.root, "src/api.integration.spec.ts")],',
    '      ];',
    '    },',
    '    async close() {},',
    '  };',
    '}',
  ].join('\n'));
  assert.deepEqual(select('src/unit.ts'), ['src/unit.test.ts']);

  writeFileSync(join(root, 'node_modules/vitest/node.mjs'), 'export async function createVitest() { throw new Error("boom"); }\n');
  assert.deepEqual(select('src/unit.ts'), ['src/other.test.ts', 'src/unit.test.ts']);

  const badFlag = runSelector(vitestSelectorCli, ['--root', root, '--bogus', 'value', '--', 'src/unit.ts'], 2);
  assert.match(badFlag.stderr, /Unknown flag --bogus/);
});
