import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const checkout = fileURLToPath(new URL('../', import.meta.url));
const repository = 'https://github.com/Ophie-CC/KuroCat-fork.git';
const forkOrigin = /^(?:https:\/\/github\.com\/|git@github\.com:|ssh:\/\/git@github\.com\/)Ophie-CC\/KuroCat-fork(?:\.git)?\/?$/i;

function git(...args) {
  const result = spawnSync('git', args, {
    cwd: checkout,
    encoding: 'utf8',
    env: { ...process.env, GIT_TERMINAL_PROMPT: '0' },
    timeout: 120_000,
    windowsHide: true,
  });
  if (result.error) throw result.error;
  if (result.status !== 0) {
    throw new Error(result.stderr.trim() || `git ${args[0]} failed (${result.status ?? result.signal})`);
  }
  return result.stdout.trim();
}

function syncCheckout() {
  if (!existsSync(new URL('../.git', import.meta.url))) {
    throw new Error('Open a Git clone of Ophie-CC/KuroCat-fork to sync the source.');
  }
  if (!forkOrigin.test(git('remote', 'get-url', 'origin'))) {
    throw new Error('The origin remote must point to Ophie-CC/KuroCat-fork.');
  }
  if (git('branch', '--show-current') !== 'main') {
    throw new Error('Switch to the main branch before syncing.');
  }
  if (git('status', '--porcelain=v1', '--untracked-files=normal')) {
    throw new Error('Commit or stash local changes before syncing.');
  }

  const before = git('rev-parse', 'HEAD');
  git('pull', '--ff-only', '--no-rebase', '--no-tags', '--no-recurse-submodules', repository, 'refs/heads/main');
  const after = git('rev-parse', 'HEAD');
  return before === after ? 'unchanged' : 'updated';
}

try {
  console.log(syncCheckout());
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
