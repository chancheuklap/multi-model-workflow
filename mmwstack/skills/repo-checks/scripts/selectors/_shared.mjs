import { existsSync, readFileSync, readdirSync, realpathSync } from 'node:fs';
import { isAbsolute, join, posix, relative, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

function globSource(pattern) {
  let source = '';
  for (let i = 0; i < pattern.length; i++) {
    const char = pattern[i];
    if (char === '{') {
      let depth = 1;
      let end = i + 1;
      let start = end;
      const parts = [];
      for (; end < pattern.length && depth; end++) {
        if (pattern[end] === '{') depth++;
        if (pattern[end] === '}') depth--;
        if ((pattern[end] === ',' && depth === 1) || depth === 0) {
          parts.push(pattern.slice(start, end));
          start = end + 1;
        }
      }
      if (depth === 0 && parts.length > 1) {
        source += `(?:${parts.map(globSource).join('|')})`;
        i = end - 1;
        continue;
      }
    }
    if (char === '*') {
      const start = i;
      while (pattern[i + 1] === '*') i++;
      const globstar = i > start && (start === 0 || pattern[start - 1] === '/') &&
        (i + 1 === pattern.length || pattern[i + 1] === '/');
      if (globstar && pattern[i + 1] === '/') {
        source += '(?:[^/]+/)*';
        i++;
      } else source += globstar ? '.*' : '[^/]*';
    } else if (char === '?') source += '[^/]';
    else if (char === '[' && pattern.indexOf(']', i + 1) > i + 1) {
      const end = pattern.indexOf(']', i + 1);
      let range = pattern.slice(i + 1, end);
      if (range.startsWith('!')) range = `^${range.slice(1)}`;
      source += `(?!/)[${range}]`;
      i = end;
    } else source += char.replace(/[\\^$.*+?()[\]{}|]/g, '\\$&');
  }
  return source;
}

const globCache = new Map();
export function compileGlob(pattern) {
  if (!globCache.has(pattern)) globCache.set(pattern, new RegExp(`^(?:${globSource(pattern)})$`, 's'));
  return globCache.get(pattern);
}

export function patternsMatch(patterns) {
  const compiled = patterns.map(compileGlob);
  return path => compiled.some(pattern => pattern.test(path));
}

export function normalizeRelPath(file, root) {
  if (typeof file !== 'string' || !file) return null;
  let rel = file;
  if (isAbsolute(file)) rel = relative(root, file);
  rel = rel.replaceAll('\\', '/').replace(/^\.\//, '');
  if (!rel || rel === '.' || rel.startsWith('../') || rel === '..') return null;
  return posix.normalize(rel);
}

export function walkRepoFiles(root, dirs, ignoreDirs) {
  const results = [];
  const seenDirs = new Set();
  for (const dir of dirs) {
    const startRel = dir === '.' ? '' : normalizeRelPath(dir, root);
    if (startRel === null && dir !== '.') continue;
    const startAbs = startRel ? join(root, startRel) : root;
    if (!existsSync(startAbs)) continue;
    const stack = [{ abs: startAbs, rel: startRel }];
    while (stack.length) {
      const { abs, rel } = stack.pop();
      if (seenDirs.has(abs)) continue;
      seenDirs.add(abs);
      let entries;
      try { entries = readdirSync(abs, { withFileTypes: true }); }
      catch { continue; }
      for (const entry of entries) {
        const entryRel = rel ? `${rel}/${entry.name}` : entry.name;
        if (entry.isDirectory()) {
          if (!ignoreDirs.has(entry.name)) stack.push({ abs: join(abs, entry.name), rel: entryRel });
        } else if (entry.isFile()) {
          results.push(entryRel);
        }
      }
    }
  }
  return results;
}

export function loadSelectorMap(mapInput, root) {
  if (!mapInput) return { edges: new Map(), prefixes: [] };
  let raw = mapInput;
  if (typeof mapInput === 'string') {
    const candidate = isAbsolute(mapInput) ? mapInput
      : existsSync(resolve(mapInput)) ? resolve(mapInput) : resolve(root, mapInput);
    raw = JSON.parse(readFileSync(candidate, 'utf8'));
  }
  const edges = new Map();
  for (const [key, targets] of Object.entries(raw.edges ?? {})) {
    const normKey = normalizeRelPath(key, root);
    if (!normKey || !Array.isArray(targets)) continue;
    edges.set(normKey, targets.map(t => normalizeRelPath(t, root)).filter(Boolean));
  }
  const prefixes = [];
  for (const item of raw.prefixes ?? []) {
    if (!item || typeof item.prefix !== 'string' || !Array.isArray(item.tests)) continue;
    const prefix = item.prefix.replaceAll('\\', '/').replace(/^\.\//, '');
    if (!prefix) continue;
    prefixes.push({
      prefix,
      tests: item.tests.map(t => normalizeRelPath(t, root)).filter(Boolean),
    });
  }
  return { edges, prefixes };
}

export function parseSelectorCli(argv, repeatableFlags, singleFlags) {
  const options = {};
  for (const key of repeatableFlags) options[key] = [];
  const files = [];
  let positionalOnly = false;
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (positionalOnly) { files.push(arg); continue; }
    if (arg === '--') { positionalOnly = true; continue; }
    if (!arg.startsWith('-')) { files.push(arg); continue; }
    const eq = arg.indexOf('=');
    const flag = eq >= 0 ? arg.slice(0, eq) : arg;
    const value = eq >= 0 ? arg.slice(eq + 1) : argv[++i];
    if (value === undefined) throw new Error(`Missing value for ${flag}`);
    if (repeatableFlags.includes(flag)) options[flag].push(value);
    else if (singleFlags.includes(flag)) options[flag] = value;
    else throw new Error(`Unknown flag ${flag}`);
  }
  return { options, files };
}

export function isMainModule(metaUrl) {
  if (!process.argv[1]) return false;
  try { return metaUrl === pathToFileURL(realpathSync(process.argv[1])).href; }
  catch { return false; }
}
