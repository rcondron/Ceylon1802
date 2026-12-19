/**
 * Test environment. Imported before anything from the server so that the database opens
 * in memory and the engine's test shortcuts (no real-time waits) are switched on.
 */
process.env.NODE_ENV = 'test';
process.env.DB_PATH = ':memory:';
process.env.ADMIN_PASSWORD = 'keeper-test-password';
process.env.OPEN_REGISTRATION = '1';
delete process.env.ANTHROPIC_API_KEY;
delete process.env.OPENAI_API_KEY;
// The tests run on the whole world. TEST_PACKS narrows it, for trying one region with `npm run play`.
if (process.env.TEST_PACKS) process.env.CONTENT_PACKS = process.env.TEST_PACKS; else delete process.env.CONTENT_PACKS;
