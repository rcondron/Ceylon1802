import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'fs';
import os from 'os';
import path from 'path';
import test from 'node:test';

/**
 * The server that runs the game builds it in place, over whatever the last build left. These
 * tests hold the build script to the two things that makes necessary: nothing of an older build
 * survives a new one, and a build that fails leaves the last good one alone.
 */

const script = path.join(__dirname, '..', 'scripts', 'build.js');
const project = fs.mkdtempSync(path.join(os.tmpdir(), 'ceylon-build-'));
process.on('exit', () => { fs.rmSync(project, { recursive: true, force: true }); });

const write = (rel: string, text: string): void => {
  fs.mkdirSync(path.dirname(path.join(project, rel)), { recursive: true });
  fs.writeFileSync(path.join(project, rel), text);
};
const has = (rel: string): boolean => fs.existsSync(path.join(project, rel));
const build = (): { status: number | null; out: string } => {
  const r = spawnSync(process.execPath, [script, project], { encoding: 'utf8' });
  return { status: r.status, out: `${r.stdout}${r.stderr}` };
};

write('tsconfig.server.json', JSON.stringify({
  compilerOptions: { target: 'ES2022', module: 'commonjs', outDir: 'dist/server', rootDir: 'server', strict: true, esModuleInterop: true, sourceMap: true },
  include: ['server/**/*.ts'],
}));
write('server/index.ts', "import { answer } from './engine/commands';\nexport const said: string = answer('look');\n");
write('server/engine/commands/index.ts', "export function answer(input: string): string { return `new: ${input}`; }\n");
write('client/public/index.html', '<!doctype html><title>new</title>');

test('a build leaves nothing of the build before it', () => {
  // What an earlier version left behind: a commands.js where there is now a commands/ folder, and a page since removed.
  write('dist/server/engine/commands.js', "exports.answer = () => 'old';\n");
  write('dist/server/engine/GameState.js', 'exports.old = true;\n');
  write('dist/client/invite.html', 'old');

  const r = build();
  assert.equal(r.status, 0, r.out);
  assert.ok(!has('dist/server/engine/commands.js'), 'the old commands.js would be loaded in place of the commands/ folder');
  assert.ok(!has('dist/server/engine/GameState.js'));
  assert.ok(!has('dist/client/invite.html'));
  assert.ok(has('dist/server/engine/commands/index.js'));
  assert.ok(has('dist/server/index.js.map'));
  assert.equal(fs.readFileSync(path.join(project, 'dist/client/index.html'), 'utf8'), '<!doctype html><title>new</title>');
  // What the server would load is the new code.
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  assert.equal(require(path.join(project, 'dist/server/index.js')).said, 'new: look');
  assert.ok(!has('dist.next') && !has('dist.old'), 'the build should clear away its working folders');
});

test('a build that fails leaves the last good build where it was', () => {
  const before = fs.readFileSync(path.join(project, 'dist/server/index.js'), 'utf8');
  write('server/index.ts', "import { answer } from './engine/commands';\nexport const said: string = answer('look';\n");
  write('client/public/index.html', '<!doctype html><title>newer</title>');

  const r = build();
  assert.equal(r.status, 1, r.out);
  assert.match(r.out, /server[\\/]index\.ts:2/, 'the message should say where the fault is');
  assert.match(r.out, /dist\/ still holds the previous build/);
  assert.equal(fs.readFileSync(path.join(project, 'dist/server/index.js'), 'utf8'), before);
  assert.equal(fs.readFileSync(path.join(project, 'dist/client/index.html'), 'utf8'), '<!doctype html><title>new</title>');
  assert.ok(!has('dist.next') && !has('dist.old'));
});
