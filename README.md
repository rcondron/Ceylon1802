# Ceylon 1802

A multiplayer text adventure for the browser, set on the island of Ceylon in the year 1802:
the cinnamon coast newly under the British Crown, the Kingdom of Kandy still unconquered in
the hills, and between them gem pits, pearl banks, elephant country and the dead cities of the
old kings.

It is played by typing, on a phone or a desktop. Everything a player does is tracked in the
world: what is in each hand, what is worn, what is in the pack and in the chest at home.

- **A world to walk**: ten regions, 269 places, 250 people with their own dialogue, memory and
  daily round, 99 kinds of creature, and the roads and passages that join them.
- **Things to do**: 165 quests with choices that stick, puzzles and riddles, games of chance
  and skill, bounties, building projects, competitions and events on a turning calendar.
- **Trades**: fishing, hunting, mining and gemming, gem cutting, jewellery, gunsmithing,
  farming, foraging, cooking, tent and camp building, pearl diving and more: 40 skills, 313
  recipes, 741 items.
- **Other players**: chat channels, parties, trade, duels and marked PvP ground, shared
  projects, and an economy of shops, back rooms, pawnbrokers, trading outposts and banks.
- **A living world**: a director moves markets, rumours, bounties and events with what players
  do. Optionally an AI model (Claude or OpenAI) lets people answer what nobody wrote a reply
  for, and helps the director. The game is complete without it.

## Quick start

Node.js 20 or newer.

```bash
npm install
```

```bash
npm run dev
```

Open <http://localhost:3002>. The first start creates the database (`ceylon.db`) and prints
the **keeper password** once: it opens the keeper's page at `/admin`. Set `ADMIN_PASSWORD`
beforehand to choose it yourself.

### Getting the first player in

New accounts are **by invitation only**. On a new island nobody plays yet, so the first
invitation comes from the keeper:

1. Open `/admin` and sign in with the keeper password.
2. Go to **People → Invitations** and press **Invite**. Leave the address empty to get a link
   for whoever you hand it to, or enter an e-mail address to make the invitation for that
   address alone.
3. Open the link, choose an e-mail and password, and make a character.

From then on, players invite their friends themselves (below). To let anyone register without
an invitation, start the server with `OPEN_REGISTRATION=1`.

## Invitations

Every player has an **account screen**: *Account and invitations* under the character list, or
*Invite a friend* in the game's side panel (☰), which opens without leaving the game.

- **Invite a friend** makes a link of the form `https://your-site/join/<code>`. The same code
  also works as `https://your-site/join?code=<code>`.
- A link makes **one account, once**, and runs out after 14 days if nobody uses it.
- The link can be **copied**, handed to the phone's **share sheet**, or sent by **e-mail**,
  **text message**, **WhatsApp** or **Telegram** with the message already written.
- A player may have five links waiting at a time, and can withdraw one that should not be used.
- The account screen shows which friends came and the character each plays. Nobody sees
  another player's e-mail address.
- A player who is in the game when their link is taken up is told so.
- Links made by a player who is later blocked or removed stop working.

Keepers see every invitation and who invited whom under **People → Invitations**, and can
withdraw any of them.

| Setting | Default | |
|---|---|---|
| `BASE_URL` | the address the player is using | The public address put into links, e.g. `https://ceylon1802.com`. Set it in production. |
| `INVITE_LIMIT` | `5` | Unused links one player may have at a time. `0` leaves inviting to the keepers. |
| `INVITE_DAYS` | `14` | Days before an unused link runs out. |
| `OPEN_REGISTRATION` | off | `1` lets anyone make an account without an invitation. |

Copying to the clipboard and the phone's share sheet are only offered by browsers on a secure
address (`https://`, or `localhost` while developing). On plain `http://` the link is still
shown in full to be copied by hand, and the e-mail, text and chat buttons still work.

## Running it for real

```bash
npm run build
```

```bash
npm start
```

The server is one Node process with one SQLite file. Put it behind a reverse proxy that
terminates HTTPS and passes WebSocket upgrades for `/ws`, and set at least:

```bash
BASE_URL=https://ceylon1802.com TRUST_PROXY=1 ADMIN_PASSWORD='a long passphrase' npm start
```

Settings are read from the environment. To keep them in a file, write them to `.env` (never
committed) and start with `node --env-file=.env dist/server/index.js`.

| Variable | Default | |
|---|---|---|
| `PORT` | `3002` | Port to listen on. |
| `DB_PATH` | `./ceylon.db` | The SQLite database. Back it up; it holds every account and character. |
| `BASE_URL` | | Public address, used in invitation links. |
| `TRUST_PROXY` | | Set to `1` (the number of proxies in front) so rate limits see the visitor's address and not the proxy's. |
| `ADMIN_PASSWORD` | random, printed once | The keeper password on first start. Change it later on the keeper's page, or with `npm run seed -- --reset-admin`. |
| `OPEN_REGISTRATION`, `INVITE_LIMIT`, `INVITE_DAYS` | | See *Invitations*. |
| `SESSION_DAYS` | `30` | How long a player stays signed in. |
| `ADMIN_SESSION_HOURS` | `12` | How long a keeper stays signed in. |
| `GAME_MINUTE_SECONDS` | `2.5` | Real seconds to one game minute (2.5 makes a game day of one hour). |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` | | A mail server, used only to e-mail a keeper's invitation made out to an address. Without one, the keeper copies the link. |
| `ANTHROPIC_API_KEY`, `OPENAI_API_KEY` | | AI keys, if you would rather not store them through the keeper's page. |
| `CONTENT_PACKS` | all | Load only some regions, e.g. `colombo,galle`. For development. |

The database is created and upgraded on start. `npm run seed` does the same without starting
the game. Before copying `ceylon.db` by hand, stop the server, or use **Server → Back up the
database now** on the keeper's page.

## The keeper's page

`/admin`, behind the keeper password:

- **Overview**: the island today, an announcement to everyone in the game, and who is in the
  game now (a keeper can remove a player from it).
- **People**: invitations, accounts (block, new password, make keeper, delete) and characters.
- **Moderation**: reports from players, and a record of what has been said.
- **World**: every definition (rooms, people, items, quests…) can be read, edited, added and
  reverted without a restart; an edit that would break the world is refused.
- **Living world**: events running and coming up, rumours, bounties, markets, the chronicle and
  the director.
- **AI**: choose Anthropic (Claude) or OpenAI, paste an API key, pick a model, and set what it
  may be used for and how many calls a day. The key is stored in the database and is never
  shown again; only its last characters are displayed. *Test the connection* checks it.
- **Server**: database backup, keeper password, and a record of what keepers have done.

Accounts marked as keepers also get the `@` commands inside the game (teleport, grant items,
start events).

## Developing

```bash
npm test
```

```bash
npm run typecheck
```

```bash
npm run validate
```

```bash
npm run play -- my_script.txt
```

```bash
npm run balance -- 12
```

- `npm test` runs the HTTP and WebSocket tests against an in-memory database: sign-up,
  invitations, play over the socket, and the whole keeper API.
- `npm run validate` checks the world: dangling references, unreachable rooms, one-way exits.
- `npm run catalog -- items rope` looks up content ids.
- `npm run play` types a script of commands as a player, with no browser or server; lines
  beginning `!` steer the harness (`!spawn`, `!goto`, `!give`, `!hour`…). See `test/play.ts`.
- `npm run balance` plays out fights with the real combat engine and reports who wins.

```
client/public/    the browser client and the keeper's page: plain HTML, CSS and JavaScript, no build step
server/           Express, the WebSocket, accounts, invitations, the database
server/engine/    the game: commands, combat, items and hands, people, quests, trades, events, AI
server/content/   the world, as plain TypeScript objects: core/ is shared, regions/ holds one region per file
test/             the tests, the scripted player and the balance report
docs/CONTENT.md   how to write rooms, people, quests and the rest
```

To add to the world, read [docs/CONTENT.md](docs/CONTENT.md).

## The island so far

| Region | Levels |
|---|---|
| Colombo | 1–5 |
| Negombo and the Cinnamon Coast | 3–8 |
| The Kelani Valley | 5–10 |
| Galle and the Southern Coast | 8–15 |
| Ratnapura and the Gem Country | 10–18 |
| The Pearl Coast and Jaffnapatam | 12–22 |
| Kandy and the King's Country | 15–25 |
| Bintenne, the Vedda Country | 18–28 |
| Rajarata, the Country of the Dead Cities | 20–30 |
| Ruhuna, the Dry South | 25–35 |

The high country of Uva (levels 30–45) is not written yet; the roads that will lead there end
at its passes.

## Security notes

- Passwords are stored as bcrypt hashes; session tokens only as SHA-256 hashes.
- The client runs under a strict Content-Security-Policy with no inline script or style, and
  no third-party resources.
- Sign-in, registration, invitation codes and the keeper password are rate-limited.
- `ceylon.db` and `.env` are in `.gitignore`. Never commit either.
