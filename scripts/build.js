#!/usr/bin/env node
/**
 * Builds the server and the client into a fresh folder, and puts it in place of dist/ only once
 * the whole build has succeeded.
 *
 * Nothing from an earlier build is ever left behind: a stale dist/server/engine/commands.js would
 * be loaded in preference to the commands/ folder that replaced it, and the game would start and
 * then answer nothing. And a build that fails leaves the last good one where it was.
 *
 * The server is compiled one file at a time, with the options of tsconfig.server.json. That keeps
 * the build small enough for a machine with little memory (compiling the whole program at once
 * wants several hundred megabytes), and it checks no types: `npm run typecheck` does that.
 *
 * usage: node scripts/build.js [project folder]   (this project, unless another is named)
 */
const fs = require('fs');
const path = require('path');
const ts = require('typescript');

const root = path.resolve(process.argv[2] ?? path.join(__dirname, '..'));
const next = path.join(root, 'dist.next');
const live = path.join(root, 'dist');
const old = path.join(root, 'dist.old');

function fail(message) {
  fs.rmSync(next, { recursive: true, force: true });
  console.error(`[build] ${message}`);
  console.error(`[build] Nothing was changed: ${fs.existsSync(live) ? 'dist/ still holds the previous build' : 'there is no dist/'}.`);
  process.exit(1);
}

function compileServer(outDir) {
  const configPath = path.join(root, 'tsconfig.server.json');
  const read = ts.readConfigFile(configPath, ts.sys.readFile);
  if (read.error) fail(ts.flattenDiagnosticMessageText(read.error.messageText, '\n'));
  const config = ts.parseJsonConfigFileContent(read.config, ts.sys, root);
  if (config.errors.length) fail(config.errors.map(e => ts.flattenDiagnosticMessageText(e.messageText, '\n')).join('\n'));
  const rootDir = config.options.rootDir ?? path.join(root, 'server');
  const compilerOptions = { ...config.options, isolatedModules: true, declaration: false, noEmit: false };

  let count = 0;
  for (const file of config.fileNames) {
    if (file.endsWith('.d.ts')) continue;
    const rel = path.relative(rootDir, file);
    const target = path.join(outDir, rel).replace(/\.ts$/, '.js');
    const out = ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions, fileName: file, reportDiagnostics: true });
    const errors = (out.diagnostics ?? []).filter(d => d.category === ts.DiagnosticCategory.Error);
    if (errors.length) {
      fail(errors.map(d => {
        const at = d.file && d.start !== undefined ? d.file.getLineAndCharacterOfPosition(d.start) : null;
        return `${path.relative(root, file)}${at ? `:${at.line + 1}:${at.character + 1}` : ''} ${ts.flattenDiagnosticMessageText(d.messageText, '\n')}`;
      }).join('\n'));
    }
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, out.outputText);
    if (out.sourceMapText) fs.writeFileSync(`${target}.map`, out.sourceMapText);
    count++;
  }
  return count;
}

fs.rmSync(next, { recursive: true, force: true });
const files = compileServer(path.join(next, 'server'));
if (!fs.existsSync(path.join(next, 'server', 'index.js'))) fail('The build wrote no server/index.js.');
fs.cpSync(path.join(root, 'client', 'public'), path.join(next, 'client'), { recursive: true });

fs.rmSync(old, { recursive: true, force: true });
try {
  if (fs.existsSync(live)) fs.renameSync(live, old);
  fs.renameSync(next, live);
} catch (e) {
  // Put the previous build back if it was moved aside and the new one could not take its place.
  if (!fs.existsSync(live) && fs.existsSync(old)) fs.renameSync(old, live);
  fail(`The new build could not be put in place (${e.code ?? e.message}).`);
}
fs.rmSync(old, { recursive: true, force: true });
console.log(`[build] dist/ rebuilt: ${files} server files and the client.`);
