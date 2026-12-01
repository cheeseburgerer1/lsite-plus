import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const repository = 'https://github.com/cheeseburgerer1/PolyTrack-0.6.3-Ranked.git';
const revision = '05a3cae4569ae079f533d4cef0eb11c6fa0f0616';
const output = fileURLToPath(new URL('../racing/', import.meta.url));

function buildRacing() {
  const outputIndex = join(output, 'index.html');
  const buildHash = createHash('sha256').update(readFileSync(new URL(import.meta.url))).digest('hex');
  const revisionMarker = `<!-- lsite racing build: ${buildHash} -->`;
  if (existsSync(outputIndex) && readFileSync(outputIndex, 'utf8').startsWith(revisionMarker)) return;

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
    // ../cloak.js: Hide tab + Esc Esc panic key work in PolyTrack too
    writeFileSync(index, html.replace(previousBackLink, 'id="lsite-back" href="../#games"').replace(/<\/body>/i, '<script src="../cloak.js"></script></body>'));

    // Practice history uses the stored-data normalizer without collecting control events.
    const controls = readFileSync(join(source, 'tools', 'control-usage.mjs'), 'utf8');
    const menus = controls.match(/^const menus=[^\r\n]+;$/m)?.[0];
    const normalize = controls.match(/^export function normalizeControlUsage\(value\)\{[\s\S]*?^\}/m)?.[0];
    if (!menus || !normalize) throw new Error('The PolyTrack practice-history normalizer changed.');
    writeFileSync(join(built, 'tools', 'control-usage.mjs'), `${menus}\n${normalize}\n`);

    cpSync(built, output, { recursive: true });
    writeFileSync(outputIndex, `${revisionMarker}\n${readFileSync(outputIndex, 'utf8')}`);
    console.log('PolyTrack Ranked is ready at /racing/.');
  } finally {
    rmSync(source, { recursive: true, force: true });
  }
}

// Render installs dependencies before publishing the static site.
if (!process.argv.includes('--render-install') || process.env.RENDER === 'true') {
  buildRacing();
}
