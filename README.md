# Ceylon 1802

A multiplayer text adventure for the browser, set on the island of Ceylon in the year 1802:
the cinnamon coast newly under the British Crown, the Kingdom of Kandy still unconquered in
the hills, and between them gem pits, pearl banks, elephant country and the dead cities of the
old kings.

It is played by typing, on a phone or a desktop. Everything a player does is tracked in the
world: what is in each hand, what is worn, what is in the pack and in the chest at home.

- **A world to walk**: eleven regions, 298 places, 275 people with their own dialogue, memory
  and daily round, 105 kinds of creature, and the roads, carriers and sea passages that join
  them. Six ports are linked by sea, and the players of a server can build the ship that
  sails between all of them.
- **Things to do**: 188 quests with choices that stick, puzzles and riddles, games of chance
  and skill, bounties, building projects, and 49 competitions and events on a turning
  calendar.
- **Trades**: fishing, hunting, mining and gemming, gem cutting, jewellery, gunsmithing,
  farming, foraging, cooking, tent and camp building, pearl diving and more: 40 skills, 317
  recipes, 763 items.
- **Hands and packs**: each hand holds one thing. Things are picked up, dropped, swapped
  between hands, put in and taken out of bags, pouches and chests that open, close and lock,
  tied into bundles and untied again.
- **Other players**: chat channels, parties, trade, duels and marked PvP ground, shared
  projects, and an economy of shops, back rooms for a merchant's friends, pawnbrokers,
  trading outposts and banks. Cheap goods sell only by the tied bundle.
- **A living world**: a director moves markets, rumours, bounties and events with what players
  do. Optionally an AI model (Claude or OpenAI) lets people answer what nobody wrote a reply
  for, and helps the director. The game is complete without it.
- **By invitation**: a player joins on a one-time link from another player.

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

Every player has an **invitations page**: *Invite a friend* under the character list, or in the
menu under their name at the top right of the game, which opens it without leaving the game. The
same menu holds *Account* (e-mail, password, signing out), *Settings* (text size; light, dark or
matching the device) and *Leave the Game*.

In the game, the ⚡ beside the command box opens a drawer with a compass and every command, with
a search box. The arrow keys walk north, south, east and west while the command box is empty, and
a number pad also walks the diagonals (7, 9, 1, 3) and up and down (+ and −); Shift with Up or Down
pages back through what you typed.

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

`npm run build` makes `dist/` afresh each time and puts it in place only when the whole build
has succeeded, so it is safe to run over an older build on a live server: nothing stale is left
behind, and a build that fails leaves the last good one alone. It needs little memory. Node 20
or newer is expected; the game has also been run and tested on Node 18.

### Coming from version 1

A server that ran the first version of the game needs nothing done by hand. On its first start
the new server finds the old database, copies it to `ceylon.db.bak-v1-<date>` beside it, and
upgrades it in place: accounts keep their passwords; characters keep their level, attributes
and skills, land where newcomers land, wear what they wore and hold what they held, with the
rest in their pack or, if it would not fit, in a strongbox at any bank; old money becomes
challis at four coppers to one. Invitations already sent still open if they are less than
`INVITE_DAYS` old. The old world itself is not carried over: it now lives in the code.

Version 1 published its default passwords in its source. If the keeper password is still that
default it is replaced on first start, by `ADMIN_PASSWORD` if set, otherwise by a random one
printed once in the server's log; the seeded `admin@ceylon1802.local` game account, if it
still has its published password, is locked until a keeper gives it a new one.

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
  shown again; only its last characters are displayed. *Test the connection* checks it. With
  a key, people answer in character what nobody wrote a reply for, and a storyteller moves
  the world on every twelve minutes while players are about; whatever it proposes is checked
  against the world before it is applied. Without one, the built-in director does that work.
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

- `npm test` runs everything below against an in-memory database, in about ten seconds.
- `npm run typecheck` checks the types of the server and the tests; the build does not.
- `npm run validate` checks the world as data: dangling references, unreachable rooms, one-way
  exits, two things under one name. Add `-- --all` to list warnings too.
- `npm run catalog -- items rope` looks up content ids.
- `npm run play` types a script of commands as a player, with no browser or server.
- `npm run balance` plays out fights with the real combat engine and reports who wins.

### What the tests cover

- **The server** (`test/http.test.ts`): sign-up, invitations, play over the WebSocket, and
  the whole keeper API.
- **Play-throughs** (`test/scripts/*.txt`): fourteen sessions typed by a scripted player and
  checked line by line: arrival, hands and containers, a first quest, a fight in the godowns,
  darkness and defeat, the trades, farm, bank and games, two players together, combat and
  hunting, buying and selling, travel, leaving and coming back, events, and the director.
- **Weather** (`test/weather.test.ts`): a storm is waited for, and no boat puts out in it.
- **Coming from version 1** (`test/legacy.test.ts`): a database in the old layout, filled as the
  old server filled one, is upgraded; every account, character, skill and carried thing is
  accounted for, and an upgraded character walks in and uses what it carries.
- **The build** (`test/build.test.ts`): nothing of an older build survives a new one, and a
  build that fails changes nothing.
- **The AI paths** (`test/ai.test.ts`): the keeper's key and limits, a person answering in
  their own voice, and the storyteller's plan being applied to the world. The real SDKs make
  real requests, but to a stand-in for the provider's API on a spare port: no key is used and
  nothing is spent. What a real model will write is the one thing this cannot show.
- **The whole world** (`test/world-*.test.ts`): every room is looked at by day and by night,
  with each detail and feature in it; every person is found, greeted and asked about
  everything they know; every item is held and used; every creature is fought and, where it
  has one, skinned; every gathering place is worked; every recipe is made; every event is
  begun, scored in and ended with its prizes given out, and every competition is shown to be
  winnable where it is held; and every item, ingredient and creature is shown to have
  somewhere it comes from.

### Writing a play-through

A script is a text file of commands, one to a line, as a player would type them. Lines
beginning `!` set the stage, and `#` begins a comment:

```
!seed 1802
!spawn Anula deckhand
!goto colombo_pettah
!hour 10
!give coconut 7
bundle
!expect a bundle of 7 coconuts
sell bundle
!absent You sell
```

- `!seed <n>` on the first line makes the run repeat itself exactly: seeded dice and a clock
  that moves only when the script moves it. Every script under `test/scripts/` starts so.
- `!expect <text>` and `!absent <text>` check what the step before showed, to the character
  typing or (with `[Name] ` in front) to anyone else in the script.
- `!spawn <Name> [background] [admin]`, `!as <Name>`, `!goto <room>`, `!give <item> [n]`,
  `!skill`, `!level`, `!coins`, `!seasoned <level>` (a fighter of that level, equipped),
  `!hour`, `!wait <seconds>`, `!fight`, `!rounds`, `!random <0..1>` (fix every roll),
  `!relog`, `!worldflag`, `!director`. The full list heads `test/script.ts`.

`npm run play -- my_script.txt` prints the session; it exits with an error if an expectation
is not met or the engine logs one. Drop the file in `test/scripts/` and `npm test` plays it
from then on.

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
| Uva, the Hills of the Wind | 30–45 |

Colombo, Galle, Hambantota, Trincomalee, Jaffna and Mannar are joined by sea, each passage
sold by a skipper on the quay (`TRAVEL`). At Dodanduwa a yathra dhoni stands half built on the
slip: when the players of a server have finished her between them, she carries passengers
round the whole island.

## Security notes

- Passwords are stored as bcrypt hashes; session tokens only as SHA-256 hashes.
- The client runs under a strict Content-Security-Policy with no inline script or style, and
  no third-party resources.
- Sign-in, registration, invitation codes and the keeper password are rate-limited.
- `ceylon.db` and `.env` are in `.gitignore`. Never commit either.
