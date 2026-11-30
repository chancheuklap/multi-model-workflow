#!/usr/bin/env node
import { existsSync, realpathSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import {
  isMainModule, loadSelectorMap, normalizeRelPath, parseSelectorCli, patternsMatch, walkRepoFiles,
} from './_shared.mjs';

const ignoreDirs = new Set(['.git', 'node_modules', 'dist']);
const defaultInclude = ['**/*.{test,spec}.{ts,tsx,js,mjs}'];

function isRegularFile(path) {
  try { return statSync(path).isFile(); }
  catch { return false; }
}

function resolveVitestNode(root) {
  const req = createRequire(join(root, 'package.json'));
  return req.resolve('vitest/node');
}

export async function selectVitestTests(files, options = {}) {
  const rawRoot = resolve(options.root ?? process.cwd());
  const root = existsSync(rawRoot) ? realpathSync(rawRoot) : rawRoot;
  const includeGlobs = options.include?.length ? options.include : defaultInclude;
  const excludeGlobs = options.exclude ?? [];
  const ignoreGlobs = options.ignoreGlobs ?? [];
  const isIncluded = patternsMatch(includeGlobs);
  const isExcluded = patternsMatch(excludeGlobs);
  const isIgnored = patternsMatch(ignoreGlobs);
  const isAllowedTest = path => isIncluded(path) && !isExcluded(path);
  const { edges: mapEdges, prefixes: mapPrefixes } = loadSelectorMap(options.map, root);

  const allTests = walkRepoFiles(root, ['.'], ignoreDirs).filter(isAllowedTest).sort();
  const inputFiles = [...new Set((files ?? []).map(f => normalizeRelPath(f, root)).filter(Boolean))];
  const selected = new Set();
  const related = [];

  for (const file of inputFiles) {
    if (isIgnored(file)) continue;
    for (const mapped of mapEdges.get(file) ?? []) {
      if (isAllowedTest(mapped) && isRegularFile(join(root, mapped))) selected.add(mapped);
    }
    for (const { prefix, tests } of mapPrefixes) {
      if (!file.startsWith(prefix)) continue;
      for (const mapped of tests) {
        if (isAllowedTest(mapped) && isRegularFile(join(root, mapped))) selected.add(mapped);
      }
    }
    if (isIncluded(file)) {
      if (!isExcluded(file) && isRegularFile(join(root, file))) selected.add(file);
      continue;
    }
    const abs = join(root, file);
    if (isRegularFile(abs)) related.push(realpathSync(abs));
  }

  if (!related.length) return [...selected].sort();

  let vitestNodePath;
  try { vitestNodePath = resolveVitestNode(root); }
  catch { return allTests; }

  const origStdoutWrite = process.stdout.write.bind(process.stdout);
  let vitest;
  try {
    process.stdout.write = () => true;
    const { createVitest } = await import(pathToFileURL(vitestNodePath).href);
    const vitestOptions = {
      root,
      watch: false,
      related,
      passWithNoTests: true,
      silent: true,
      reporters: [],
    };
    if (options.config) vitestOptions.config = resolve(root, options.config);
    vitest = await createVitest('test', vitestOptions);
    const specs = typeof vitest.getRelevantTestSpecifications === 'function'
      ? await vitest.getRelevantTestSpecifications([])
      : await vitest.listFiles([]);
    for (const spec of specs) {
      const moduleId = typeof spec === 'string' ? spec : (spec?.moduleId ?? spec?.[1]);
      const rel = normalizeRelPath(moduleId, root);
      if (rel && isAllowedTest(rel) && isRegularFile(join(root, rel))) selected.add(rel);
    }
  } catch {
    return allTests;
  } finally {
    try { await vitest?.close?.(); } catch {}
    process.stdout.write = origStdoutWrite;
  }

  return [...selected].sort();
}

if (isMainModule(import.meta.url)) {
  try {
    const { options, files } = parseSelectorCli(
      process.argv.slice(2),
      ['--include', '--exclude', '--ignore-glob'],
      ['--root', '--config', '--map'],
    );
    const result = await selectVitestTests(files, {
      root: options['--root'],
      config: options['--config'],
      include: options['--include'],
      exclude: options['--exclude'],
      ignoreGlobs: options['--ignore-glob'],
      map: options['--map'],
    });
    process.stdout.write(`${JSON.stringify(result)}\n`);
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 2;
  }
}
