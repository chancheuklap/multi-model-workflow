import { execFileSync, spawnSync } from 'node:child_process';
import { accessSync, constants, existsSync, lstatSync, mkdtempSync, readFileSync, readdirSync, realpathSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { delimiter, isAbsolute, join, sep } from 'node:path';
import { constants as osConstants, tmpdir } from 'node:os';

const engine = join(import.meta.dirname, 'check.mjs');
const env = { ...process.env, MMW_CODEX_CLOUD: '1', MMW_REPO_CHECKS_ENGINE: engine };
const git = (...args) => execFileSync('git', args, { env, encoding: 'utf8' }).trimEnd();

function verifyEntries() {
  if (git('rev-parse', '--show-prefix') || !existsSync('.agents/checks.json')) {
    throw new Error('Run at the root of a project with repo-checks installed.');
  }
  const templates = JSON.parse(readFileSync(join(import.meta.dirname, 'templates.json'), 'utf8'));
  for (const dir of ['scripts', '.githooks']) {
    if (!lstatSync(dir).isDirectory()) throw new Error(`Expected a project directory: ${dir}`);
  }
  for (const name of ['check', 'pre-commit', 'pre-push']) {
    const file = name === 'check' ? 'scripts/check' : '.githooks/' + name;
    if (!lstatSync(file).isFile() || readFileSync(file, 'utf8') !== templates[name]) {
      throw new Error(`${file} differs from the plugin template`);
    }
    accessSync(file, constants.X_OK);
  }
  accessSync(engine, constants.R_OK);
  accessSync(join(import.meta.dirname, 'checks.schema.json'), constants.R_OK);
}

function activateHooks(scratch) {
  const existing = spawnSync('git', ['config', '--get', 'core.hooksPath'], { encoding: 'utf8', env });
  if (existing.status === 0 && existing.stdout.trimEnd() === '.githooks') return;
  if (existing.status !== 1) throw new Error('Cannot replace the configured core.hooksPath.');
  const hooks = git('rev-parse', '--git-path', 'hooks');
  if (existsSync(hooks)) {
    for (const file of readdirSync(hooks)) {
      if (!file.endsWith('.sample') && (lstatSync(join(hooks, file)).mode & 0o111)) {
        throw new Error(`Preserve the existing Git hook: ${file}`);
      }
    }
  }
  const path = join(scratch, 'gitconfig');
  writeFileSync(path, '[core]\n\thooksPath = .githooks\n');
  const index = Number(env.GIT_CONFIG_COUNT ?? 0);
  const gitDir = git('rev-parse', '--absolute-git-dir').replace(/[\\*?\[\]]/g, '\\$&');
  env.GIT_CONFIG_COUNT = String(index + 1);
  env['GIT_CONFIG_KEY_' + index] = 'includeIf.gitdir:' + gitDir + '.path';
  env['GIT_CONFIG_VALUE_' + index] = path;
  if (git('config', '--get', 'core.hooksPath') !== '.githooks') throw new Error('Git hook activation failed.');
}

function activateToolchain() {
  const file = env.MMW_CLOUD_TOOLCHAIN ?? '/workspace/.mmw/toolchain.json';
  if (env.MMW_CLOUD_TOOLCHAIN === undefined && !existsSync(file)) return;
  const root = realpathSync('.');
  const external = path => {
    if (typeof path !== 'string' || !isAbsolute(path) || path.includes(delimiter)) return false;
    const resolved = realpathSync(path);
    return resolved !== root && !resolved.startsWith(root + sep);
  };
  const allowed = new Set([
    'CARGO_HOME', 'RUSTUP_HOME', 'RUSTUP_TOOLCHAIN', 'UV_CACHE_DIR', 'UV_SYSTEM_CERTS',
    'XDG_CACHE_HOME', 'VIRTUAL_ENV', 'JAVA_HOME', 'GOPATH', 'GOCACHE', 'PNPM_HOME',
  ]);
  try {
    if (!external(file) || !lstatSync(file).isFile()) throw new Error('Expected a file outside the checkout');
    const spec = JSON.parse(readFileSync(file, 'utf8'));
    const record = value => value !== null && typeof value === 'object' && !Array.isArray(value);
    if (!record(spec)) throw new Error('Expected an object');
    const { path = [], env: vars = {} } = spec;
    if (Object.keys(spec).some(key => !['path', 'env'].includes(key)) ||
        !Array.isArray(path) || !path.every(dir => external(dir) && statSync(dir).isDirectory()) ||
        !record(vars)) throw new Error('Invalid path or env');
    for (const [key, value] of Object.entries(vars)) {
      if (!allowed.has(key) || typeof value !== 'string' || !value || value.includes('\0')) {
        throw new Error('Invalid tool setting: ' + key);
      }
      env[key] ??= value;
    }
    if (path.length) {
      const bins = new Set(path);
      const inherited = (env.PATH ?? '').split(delimiter).filter(dir => !bins.has(dir));
      env.PATH = [...bins, ...inherited].join(delimiter);
    }
  } catch (error) {
    throw new Error('Invalid toolchain ' + file + ': ' + error.message);
  }
}

function run() {
  const [separator, command, ...args] = process.argv.slice(2);
  if (separator !== '--' || !command) throw new Error('Usage: node cloud.mjs -- <command> [args...]');
  verifyEntries();
  const scratch = mkdtempSync(join(tmpdir(), 'mmw-cloud-'));
  try {
    activateHooks(scratch);
    activateToolchain();
    const result = spawnSync(command, args, { env, stdio: 'inherit' });
    if (result.error) throw result.error;
    return result.status ?? 128 + osConstants.signals[result.signal];
  } finally {
    rmSync(scratch, { recursive: true, force: true });
  }
}

try {
  process.exitCode = run();
} catch (error) {
  console.error('repo-checks Cloud: ' + error.message);
  process.exitCode = 2;
}
