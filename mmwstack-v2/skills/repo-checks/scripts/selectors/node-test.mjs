#!/usr/bin/env node
import { closeSync, existsSync, openSync, readSync, readFileSync, realpathSync, statSync } from 'node:fs';
import { join, posix, resolve } from 'node:path';
import {
  isMainModule, loadSelectorMap, normalizeRelPath, parseSelectorCli, patternsMatch, walkRepoFiles,
} from './_shared.mjs';

const ignoreDirs = new Set(['.git', 'node_modules']);
const regexFollowingIds = new Set([
  'return', 'throw', 'case', 'default', 'delete', 'void', 'typeof',
  'in', 'instanceof', 'new', 'yield', 'await', 'of', 'else', 'do',
]);
const statementBoundaryIds = new Set([
  'import', 'export', 'const', 'let', 'var', 'function', 'class',
  'if', 'for', 'while', 'return', 'try', 'switch',
]);

function isNodeScript(absPath, relPath) {
  if (relPath.endsWith('.mjs') || relPath.endsWith('.js') || relPath.endsWith('.ts') || relPath.endsWith('.mts')) return true;
  if (posix.basename(relPath).includes('.')) return false;
  let fd;
  try {
    fd = openSync(absPath, 'r');
    const buf = Buffer.allocUnsafe(96);
    const bytes = readSync(fd, buf, 0, buf.length, 0);
    const head = buf.subarray(0, bytes).toString('utf8');
    return /^#![^\n]*\bnode\b/.test(head);
  } catch {
    return false;
  } finally {
    if (fd !== undefined) closeSync(fd);
  }
}

function tokenizeJs(source) {
  const tokens = [];
  const templateBraceDepths = [];
  let canStartRegex = true;
  let i = 0;

  const readQuoted = quote => {
    let value = '';
    i++;
    while (i < source.length) {
      const ch = source[i++];
      if (ch === '\\') {
        if (i < source.length) value += source[i++];
        continue;
      }
      if (ch === quote) break;
      value += ch;
    }
    return value;
  };

  const scanTemplate = () => {
    while (i < source.length) {
      const ch = source[i++];
      if (ch === '\\') { i++; continue; }
      if (ch === '`') return;
      if (ch === '$' && source[i] === '{') {
        i++;
        templateBraceDepths.push(1);
        canStartRegex = true;
        return;
      }
    }
  };

  while (i < source.length) {
    const ch = source[i];
    if (ch === ' ' || ch === '\t' || ch === '\r' || ch === '\n') { i++; continue; }
    if (ch === '/' && source[i + 1] === '/') {
      i += 2;
      while (i < source.length && source[i] !== '\n') i++;
      continue;
    }
    if (ch === '/' && source[i + 1] === '*') {
      i += 2;
      while (i < source.length && !(source[i] === '*' && source[i + 1] === '/')) i++;
      i += 2;
      continue;
    }
    if (ch === '/' && canStartRegex) {
      i++;
      let inClass = false;
      while (i < source.length) {
        const rc = source[i++];
        if (rc === '\\') { i++; continue; }
        if (rc === '\n') break;
        if (rc === '[') inClass = true;
        else if (rc === ']') inClass = false;
        else if (rc === '/' && !inClass) break;
      }
      while (i < source.length && /[a-z]/i.test(source[i])) i++;
      tokens.push({ type: 'regex' });
      canStartRegex = false;
      continue;
    }
    if (ch === '\'' || ch === '"') {
      tokens.push({ type: 'str', value: readQuoted(ch) });
      canStartRegex = false;
      continue;
    }
    if (ch === '`') {
      i++;
      scanTemplate();
      canStartRegex = false;
      continue;
    }
    if (/[A-Za-z_$]/.test(ch)) {
      const start = i++;
      while (i < source.length && /[A-Za-z0-9_$]/.test(source[i])) i++;
      const value = source.slice(start, i);
      tokens.push({ type: 'id', value });
      canStartRegex = regexFollowingIds.has(value);
      continue;
    }
    if (/[0-9]/.test(ch)) {
      while (i < source.length && /[0-9a-zA-Z_.]/.test(source[i])) i++;
      tokens.push({ type: 'num' });
      canStartRegex = false;
      continue;
    }
    if (ch === '{' && templateBraceDepths.length) {
      templateBraceDepths[templateBraceDepths.length - 1]++;
      tokens.push({ type: 'punct', value: '{' });
      canStartRegex = true;
      i++;
      continue;
    }
    if (ch === '}' && templateBraceDepths.length) {
      templateBraceDepths[templateBraceDepths.length - 1]--;
      if (templateBraceDepths[templateBraceDepths.length - 1] === 0) {
        templateBraceDepths.pop();
        i++;
        scanTemplate();
        canStartRegex = false;
        continue;
      }
    }
    if ((ch === '+' && source[i + 1] === '+') || (ch === '-' && source[i + 1] === '-')) {
      tokens.push({ type: 'punct', value: source.slice(i, i + 2) });
      i += 2;
      canStartRegex = false;
      continue;
    }
    if (ch === '=' && source[i + 1] === '>') {
      tokens.push({ type: 'punct', value: '=>' });
      i += 2;
      canStartRegex = true;
      continue;
    }
    tokens.push({ type: 'punct', value: ch });
    canStartRegex = !')]}.'.includes(ch);
    i++;
  }
  return tokens;
}

function extractRelativeSpecifiers(source) {
  const tokens = tokenizeJs(source);
  const specs = [];
  for (let i = 0; i < tokens.length; i++) {
    const tok = tokens[i];
    const prev = tokens[i - 1];
    if (tok.type === 'id' && tok.value === 'import' && prev?.value !== '.') {
      const next = tokens[i + 1];
      if (next?.type === 'punct' && next.value === '(') {
        const arg = tokens[i + 2];
        const after = tokens[i + 3];
        if (arg?.type === 'str' && after?.type === 'punct' && (after.value === ')' || after.value === ',')) {
          specs.push(arg.value);
        }
        continue;
      }
      if (next?.type === 'str') { specs.push(next.value); continue; }
    }
    if (tok.type === 'id' && tok.value === 'new' &&
        tokens[i + 1]?.type === 'id' && tokens[i + 1].value === 'URL' &&
        tokens[i + 2]?.value === '(' && tokens[i + 3]?.type === 'str' &&
        tokens[i + 4]?.value === ',' &&
        tokens[i + 5]?.type === 'id' && tokens[i + 5].value === 'import' &&
        tokens[i + 6]?.value === '.' &&
        tokens[i + 7]?.type === 'id' && tokens[i + 7].value === 'meta' &&
        tokens[i + 8]?.value === '.' &&
        tokens[i + 9]?.type === 'id' && tokens[i + 9].value === 'url') {
      specs.push(tokens[i + 3].value);
      continue;
    }
    if (tok.type === 'id' && (tok.value === 'import' || tok.value === 'export') && prev?.value !== '.') {
      let depth = 0;
      for (let j = i + 1; j < tokens.length; j++) {
        const cur = tokens[j];
        if (cur.type === 'punct') {
          if (cur.value === '{' || cur.value === '(') depth++;
          else if (cur.value === '}' || cur.value === ')') depth = Math.max(0, depth - 1);
          else if (cur.value === ';' && depth === 0) break;
        } else if (cur.type === 'id') {
          if (cur.value === 'from' && tokens[j - 1]?.value !== '.' && tokens[j + 1]?.type === 'str') {
            specs.push(tokens[j + 1].value);
            break;
          }
          if (depth === 0 && statementBoundaryIds.has(cur.value) && j > i + 1) break;
        }
      }
    }
  }
  return specs.filter(spec => spec.startsWith('./') || spec.startsWith('../'));
}

function isRegularFile(path) {
  try { return statSync(path).isFile(); }
  catch { return false; }
}

function resolveRelativeTarget(root, importerRel, spec) {
  const base = posix.normalize(posix.join(posix.dirname(importerRel), spec));
  if (!base || base === '..' || base.startsWith('../')) return null;
  for (const candidate of [
    base,
    `${base}.mjs`,
    `${base}.js`,
    `${base}.ts`,
    `${base}.mts`,
    `${base}/index.mjs`,
    `${base}/index.js`,
    `${base}/index.ts`,
    `${base}/index.mts`,
  ]) {
    if (isRegularFile(join(root, candidate))) return candidate;
  }
  return null;
}

function selectNodeTests(files, options = {}) {
  const rawRoot = resolve(options.root ?? process.cwd());
  const root = existsSync(rawRoot) ? realpathSync(rawRoot) : rawRoot;
  const testGlobs = options.testGlobs?.length ? options.testGlobs : ['**/*.test.mjs'];
  const scanDirs = options.scanDirs?.length ? options.scanDirs : ['.'];
  const ignoreGlobs = options.ignoreGlobs ?? [];
  const isTest = patternsMatch(testGlobs);
  const isIgnored = patternsMatch(ignoreGlobs);
  const { edges: mapEdges, prefixes: mapPrefixes } = loadSelectorMap(options.map, root);

  const allTests = walkRepoFiles(root, ['.'], ignoreDirs).filter(isTest).sort();
  const scannedCandidates = new Set([
    ...walkRepoFiles(root, scanDirs, ignoreDirs),
    ...allTests,
  ]);

  const reverseDeps = new Map();
  for (const rel of scannedCandidates) {
    const abs = join(root, rel);
    if (!isNodeScript(abs, rel)) continue;
    let source;
    try { source = readFileSync(abs, 'utf8'); }
    catch { continue; }
    for (const spec of extractRelativeSpecifiers(source)) {
      const target = resolveRelativeTarget(root, rel, spec);
      if (!target) continue;
      if (!reverseDeps.has(target)) reverseDeps.set(target, new Set());
      reverseDeps.get(target).add(rel);
    }
  }

  const inputFiles = [...new Set((files ?? []).map(f => normalizeRelPath(f, root)).filter(Boolean))];
  const selected = new Set();
  let needFallback = false;

  for (const file of inputFiles) {
    if (isIgnored(file)) continue;
    const found = new Set();
    const visited = new Set();
    const queue = [file];
    while (queue.length) {
      const current = queue.shift();
      if (visited.has(current)) continue;
      visited.add(current);
      if (isTest(current) && isRegularFile(join(root, current))) found.add(current);
      for (const dependent of reverseDeps.get(current) ?? []) {
        if (!visited.has(dependent)) queue.push(dependent);
      }
      for (const mapped of mapEdges.get(current) ?? []) {
        if (!visited.has(mapped)) queue.push(mapped);
      }
      for (const { prefix, tests } of mapPrefixes) {
        if (current.startsWith(prefix)) {
          for (const mapped of tests) if (!visited.has(mapped)) queue.push(mapped);
        }
      }
    }
    if (!found.size && !isTest(file)) needFallback = true;
    for (const testFile of found) selected.add(testFile);
  }

  return needFallback ? allTests : [...selected].sort();
}

if (isMainModule(import.meta.url)) {
  try {
    const { options, files } = parseSelectorCli(
      process.argv.slice(2),
      ['--test-glob', '--scan-dir', '--ignore-glob'],
      ['--root', '--map'],
    );
    const result = selectNodeTests(files, {
      root: options['--root'],
      testGlobs: options['--test-glob'],
      scanDirs: options['--scan-dir'],
      ignoreGlobs: options['--ignore-glob'],
      map: options['--map'],
    });
    process.stdout.write(`${JSON.stringify(result)}\n`);
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 2;
  }
}
