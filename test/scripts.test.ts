import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';

/**
 * The scripted play-throughs in test/scripts: each is a session at the keyboard, typed by a
 * scripted player and checked line by line against what the game must answer. Every script
 * runs in a process of its own (a fresh world in memory), seeded so that it plays out the same
 * every time. To watch one:
 *
 *   npm run play -- test/scripts/02-hands-and-containers.txt
 */

const dir = path.join(__dirname, 'scripts');
const scripts = fs.readdirSync(dir).filter(f => f.endsWith('.txt')).sort();

function play(file: string): Promise<{ code: number; out: string }> {
  return new Promise(resolve => {
    execFile(process.execPath, ['--import', 'tsx', path.join(__dirname, 'play.ts'), path.join(dir, file)],
      { cwd: path.join(__dirname, '..'), maxBuffer: 64 * 1024 * 1024, timeout: 300_000, env: { ...process.env, TEST_PACKS: '' } },
      (err, stdout, stderr) => resolve({ code: err ? (typeof err.code === 'number' ? err.code : 1) : 0, out: `${stdout}${stderr}` }));
  });
}

test('there are scripts to play', () => {
  assert.ok(scripts.length >= 5, `only ${scripts.length} scripts found in ${dir}`);
});

for (const file of scripts) {
  test(`play-through: ${file.replace(/\.txt$/, '')}`, { concurrency: true }, async () => {
    const first = fs.readFileSync(path.join(dir, file), 'utf8').split('\n').map(l => l.trim()).find(l => l && !l.startsWith('#')) ?? '';
    assert.match(first, /^!seed \d+/, `${file} must begin with "!seed <n>" so that it plays out the same every time`);
    const { code, out } = await play(file);
    // What went wrong is at the foot of the transcript: unmet expectations and engine errors are listed there.
    const foot = out.trim().split('\n').slice(-40).join('\n');
    assert.equal(code, 0, `${file} did not play out as expected:\n${foot}`);
  });
}
