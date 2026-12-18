import type { Player } from '../state';

/** The table of player commands. Command modules register themselves here on import. */

export type CmdFn = (p: Player, arg: string, verb: string) => void;

export interface CmdOpts {
  /** Help category. */
  cat?: string;
  /** One-line usage shown by HELP and COMMANDS. */
  usage?: string;
  /** May be used while unconscious. */
  down?: boolean;
  /** May be used while busy with timed work. */
  busy?: boolean;
  /** May be used while asleep. */
  asleep?: boolean;
  /** Shorthand for down + busy + asleep: talking, looking things up. */
  free?: boolean;
  admin?: boolean;
  /** Must be typed in full (no abbreviation). */
  exact?: boolean;
}

export interface Cmd { name: string; names: string[]; run: CmdFn; opts: CmdOpts }

const byName = new Map<string, Cmd>();
const ordered: Cmd[] = [];

export function register(names: string | string[], run: CmdFn, opts: CmdOpts = {}): void {
  const list = Array.isArray(names) ? names : [names];
  const cmd: Cmd = { name: list[0], names: list, run, opts };
  ordered.push(cmd);
  for (const n of list) {
    if (byName.has(n)) throw new Error(`Command "${n}" registered twice`);
    byName.set(n, cmd);
  }
}

/** Exact name first; otherwise the earliest-registered command that the word abbreviates. */
export function findCommand(verb: string): Cmd | undefined {
  const exact = byName.get(verb);
  if (exact) return exact;
  if (verb.length < 3) return undefined;
  for (const cmd of ordered) {
    if (cmd.opts.exact || cmd.opts.admin) continue;
    if (cmd.names.some(n => n.startsWith(verb))) return cmd;
  }
  return undefined;
}

export function allCommands(): Cmd[] {
  return ordered;
}
