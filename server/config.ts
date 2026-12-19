import path from 'path';

function int(name: string, fallback: number): number {
  const raw = process.env[name];
  if (!raw) return fallback;
  const n = parseInt(raw, 10);
  return Number.isFinite(n) ? n : fallback;
}

export const config = {
  port: int('PORT', 3002),
  dbPath: process.env.DB_PATH || path.join(process.cwd(), 'ceylon.db'),
  /** Public address of the game, used in invitation links (otherwise the address the request came to). */
  baseUrl: process.env.BASE_URL || '',
  /** First-run admin password. If unset a random one is generated and printed once. */
  adminPassword: process.env.ADMIN_PASSWORD || '',
  /** Player session lifetime in days. */
  sessionDays: int('SESSION_DAYS', 30),
  /** Admin session lifetime in hours. */
  adminSessionHours: int('ADMIN_SESSION_HOURS', 12),
  /** Real seconds per game minute (2.5 → one game day per real hour). */
  secondsPerGameMinute: Number(process.env.GAME_MINUTE_SECONDS) || 2.5,
  /** Set to "1" to let anyone register without an invite. */
  openRegistration: process.env.OPEN_REGISTRATION === '1',
  /** Days an invitation stays good. */
  inviteDays: Math.min(365, Math.max(1, int('INVITE_DAYS', 14))),
  /** How many unused invitation links one player may have waiting at a time. 0 leaves inviting to the keepers. */
  inviteLimit: Math.min(100, Math.max(0, int('INVITE_LIMIT', 5))),
  /** Optional environment overrides for AI keys (otherwise set in the admin page). */
  anthropicKey: process.env.ANTHROPIC_API_KEY || '',
  openaiKey: process.env.OPENAI_API_KEY || '',
  /**
   * Set when the server sits behind a reverse proxy, so that rate limits see the visitor's address
   * and not the proxy's: a number of hops ("1") or any value Express accepts for "trust proxy".
   */
  trustProxy: process.env.TRUST_PROXY || '',
  isTest: process.env.NODE_ENV === 'test',
};
