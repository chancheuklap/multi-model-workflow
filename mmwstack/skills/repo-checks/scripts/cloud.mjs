import { execFileSync, spawnSync } from 'node:child_process';
import { accessSync, constants, existsSync, lstatSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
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

function run() {
  const [separator, command, ...args] = process.argv.slice(2);
  if (separator !== '--' || !command) throw new Error('Usage: node cloud.mjs -- <command> [args...]');
  verifyEntries();
  const scratch = mkdtempSync(join(tmpdir(), 'mmw-cloud-'));
  try {
    activateHooks(scratch);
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
