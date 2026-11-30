import { execFileSync } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const repository = 'https://github.com/cheeseburgerer1/PolyTrack-0.6.3-Ranked.git';
const revision = '05a3cae4569ae079f533d4cef0eb11c6fa0f0616';
const output = fileURLToPath(new URL('../racing/', import.meta.url));

function buildRacing() {
  const source = mkdtempSync(join(tmpdir(), 'lsite-racing-'));
  try {
    console.log(`Fetching PolyTrack Ranked ${revision}.`);
    const run = (command, args) => execFileSync(command, args, { cwd: source, stdio: 'inherit' });
    run('git', ['init', '--quiet']);
    run('git', ['fetch', '--no-tags', '--depth=1', repository, revision]);
    run('git', ['checkout', '--quiet', '--detach', revision]);
    run(process.execPath, ['build-lsite.mjs']);

    const built = join(source, 'lsite-build');
    const index = join(built, 'index.html');
    const html = readFileSync(index, 'utf8');
    const previousBackLink = 'id="lsite-back" href="https://lsite-plus.onrender.com/#games"';
    if (!html.includes(previousBackLink)) throw new Error('The PolyTrack back link changed.');
    writeFileSync(index, html.replace(previousBackLink, 'id="lsite-back" href="../#games"'));

    cpSync(built, output, { recursive: true });
    console.log('PolyTrack Ranked is ready at /racing/.');
  } finally {
    rmSync(source, { recursive: true, force: true });
  }
}

// Render installs dependencies before publishing the static site.
if (!process.argv.includes('--render-install') || process.env.RENDER === 'true') {
  buildRacing();
}
