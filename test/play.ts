import fs from 'fs';
import { runScript } from './script';

/**
 * Try the game from the command line, without a browser or a server:
 *
 *   npm run play -- script.txt          run the lines of a file
 *   echo "look" | npm run play          or read them from standard input
 *
 * The script language is described in test/script.ts. The exit code is 1 if the engine
 * reported an error or one of the script's expectations was not met.
 */

const file = process.argv[2];
const result = runScript(fs.readFileSync(file ?? 0, 'utf8'), line => console.log(line));

if (result.failed.length) {
  console.log(`\n${result.failed.length} expectation(s) were not met:`);
  for (const f of result.failed) console.log(`  ${f}`);
  process.exitCode = 1;
}
if (result.errors.length) {
  console.log(`\n${result.errors.length} engine error(s) were reported:`);
  for (const e of result.errors) console.log(`  ${e.split('\n')[0]}`);
  process.exitCode = 1;
}
process.exit();
