# Writing the world

Everything a player meets in Ceylon 1802 — rooms, people, creatures, items, quests, recipes,
events — is a plain TypeScript object in `server/content/`. Nothing in the engine knows the name
of a single room. This guide is for adding to that world.

```
server/content/
  core/        shared by every region: skills, factions, the item catalogue, the bestiary,
               gathering nodes, fishing and forage tables, recipes, crops, riddles, events, help
  regions/     one region per file (plus helper files beside it); each exports `pack`
  travel.ts    the roads and passages that join the regions, and the people who run them
  kit.ts       small builders: item(), weapon(), wear(), food(), tool(), box(), fixture(), topic()…
```

The shapes of all definitions are in `server/engine/types.ts`, with a comment on every field. It
is the reference; this page is about conventions and the mistakes the compiler cannot catch.
`server/content/regions/colombo*.ts` is the worked example for everything below.

## Tools

```bash
npm run validate                           # the whole world: dangling ids, one-way exits, bad shapes
```

```bash
CONTENT_PACKS=galle npm run validate       # core plus one region (several: galle,colombo)
```

```bash
npm run validate -- --all                  # list the warnings as well as the errors
```

```bash
npm run catalog -- items rope              # look up ids: any kinds, any words to filter by
```

```bash
TEST_PACKS=galle npm run play -- my_script.txt   # walk through it as a player, no browser needed
```

`npm run play` reads one command per line. Lines beginning with `!` steer the test harness
(`!goto room_id`, `!give item_id 3`, `!skill fishing 30`, `!level 12`, `!coins 500`, `!hour 21`,
`!wait 600`, `!fight`, `!random 0.99`, `!spawn Name`, `!as Name`); the full list is at the top of
`test/play.ts`. With `TEST_PACKS` set, a new character starts in the first room of the first
region loaded. **Play what you write.** The validator proves that ids join up; only playing
shows that a quest can be finished, that a puzzle can be solved from the clues on the page, and
that a sentence reads properly once the engine has put a name in front of it.

The admin page can edit any definition live (stored as overrides in the database). Use that to
tune a running game; write new regions in code.

## Ids

- `lower_snake_case`, 2–64 characters.
- Everything a region defines carries the region's prefix: `galle_rampart`, `galle_lacemaker`,
  `galle_wreck_quest`, `galle_moonstone_ring`. Core ids have no prefix.
- Look before you define: the core catalogue already has 550-odd items, 60 creatures and 60
  gathering nodes. Reuse them (`npm run catalog -- items`, `-- creatures`, `-- nodes`).
- A region refers only to itself, to core, and to Colombo. Roads to other regions belong in
  `travel.ts`.

## Money, levels and numbers

- Prices are in **challis**. 12 challis = 1 fanam, 12 fanams = 1 rix-dollar (144 challis).
  A day's unskilled wage is about 8 challis; a meal 2–4; a plain knife 14; a musket about 2,000.
- A region has a level band (`level: [8, 15]`). Its creatures, quests and prices sit in that band.
- Creatures: copy the proportions of a core creature of the same level
  (`npm run catalog -- creatures`). Roughly: hp ≈ 10 + 8 × level for ordinary animals, half as
  much again for big ones; attack about `[level/2 + 1, level + 5]`; xp ≈ 7–10 × level, bosses
  5–8 times that.
- Quest rewards: xp ≈ 60–90 × level for a side quest, about double for a long chain's last step;
  coins ≈ 10–20 × level. Do not hand out weapons better than the region's shops sell.
- Skill checks: chance = 50 + (rank + attribute bonus − difficulty) × 2.5, kept within 5–96%.
  A difficulty equal to the expected rank is a coin toss; ten under is comfortable.
- Game time runs at one game day per real hour. Crops ripen in real minutes.

## Rooms

- `title` is a place name in title case. `desc` is two to five sentences in the present tense,
  second person only where needed, and ends by saying which way the exits lead in words
  ("The road runs on north toward the ferry"). Give outdoor rooms a `descNight`.
- Put a noun in the description → give it a line in `details` so LOOK AT answers. Players look
  at everything.
- Exits come in pairs. A one-way drop or a secret way back needs a reason and an `ExitDef`
  with `msg`. Gate a dangerous road with `if` + `blocked` so that the refusal explains itself.
- `flags`: towns and interiors where new players stand are `safe`; temples are `sacred`;
  shops and houses are `indoors`. `pvp` marks lawless country where players may attack each
  other — use it sparingly, say so in the description, and never on a road people must take.
- `terrain` decides what FORAGE and SNARE find unless you set `forage`. Water you can fish
  needs `fish: '<table>'` (and usually the `water` flag).
- `spawns`: wild rooms want two or three kinds of creature; a road wants few. Passive and
  skittish animals make a place feel alive without mobbing anybody. Territorial and pack
  animals do not start fights in a room where an NPC stands, so a quest-giver's clearing is safe
  — but do not rely on that for a room people must cross.
- `nodes` put gathering in a room (`mine`, `chop`, `pan`, `dive`, `peel`…). Every vocation a
  region teaches needs somewhere to practise it at the rank the region's players have.
- `features` are scenery you can act on: `read`, `actions` (pull, push, turn, pray, dig…),
  `sequence` puzzles and `answer` riddles. A puzzle must be solvable from clues in the world:
  an inscription, a song an NPC sings, the order of statues in another room.
- `fixtures` are containers and furniture: chests (locked, with `key` or `pick`), cupboards,
  workbenches. `stations` are what crafting needs: fire, forge, loom, workbench, kiln, still,
  tanning_vat, gunbench.
- `discover: ['Title', xp]` gives a journal entry for places worth finding.

## People

A good NPC has a job, an opinion, a worry and a secret, and knows something about three other
people nearby.

- `name` is how they are known once met; `short` is what a stranger sees and is **appearance
  only**, with no comma clause: `'a clay-spattered potter with arms grey to the elbow'`.
- `doing` is a **predicate** that follows the name: `'is mending a net'`, `'sits counting beads'`.
- Set `pronoun` (`he`/`she`/`they`) on everyone.
- A player may not take a name that is a word of an NPC's name, so do not name people "Will"
  or "Grace".
- `greeting` and topic `text` take variants: `[{ if: { questDone: 'x' }, text: '…' }, { text: '…' }]`.
  Use them. People should notice what the player has done, the time of day, a festival, their
  standing with the faction.
- Topics: 8–15 per major NPC. `keys: 'work|job|trade'` — the first key is the label. Always
  include who they are, their work, the place, two or three neighbours by name, and local
  rumour. Use `leads` to chain topics and `hidden: true` for things that must be asked about
  by name after a hint elsewhere. Topics can `do` effects: start quests, give items, teach
  recipes, set flags.
- `barks` are things said unprompted; `react` covers a drawn weapon, night, a returning friend.
- `gifts` raise affinity; `affinity` conditions open topics, prices and favours.
- `schedule` moves people through the day (work, market, tavern, home). A shop is shut when its
  keeper is away. `room: ''` means asleep or absent.
- `shop`, `services.train`, `services.heal`, `services.inn`, `services.bank`,
  `services.transport`, `services.recipes`, `services.game` are the standard trades.
- `persona`, `knowledge` and `secrets` feed the optional AI conversation. Write them as if
  briefing an actor: voice, attitudes, what they know, what they will never say. They cost
  nothing when no AI key is set.

Write people of the island as people: Sinhalese, Tamils, Moors, Malays, Burghers, Veddas,
Chetties, Kaffirs and Europeans all lived here in 1802, with their own trades, faiths and
humour. No caricature, no dialect spelling, no "natives". Religion is treated with respect:
temples, mosques, kovils and churches are `sacred`.

## Quests

- `offer` is the giver speaking; `desc` is the journal; `complete` is what they say at the end.
- Objectives are typed (`kill`, `have`, `deliver`, `talk`, `visit`, `craft`, `catch`, `gather`,
  `flag`, `use`, `discover`, `win`, `sell`, `skill`). `after` hides a step until another is done;
  `done` narrates the moment a step completes.
- Anything the player must carry or use that they could not reasonably own: `grant` it.
- Prefer quests that teach a system (fish this water, cut this stone, win a hand of pancha)
  and quests with a choice: `flag` objectives advanced from topics let an NPC conversation
  decide the ending. Set a flag for the choice and let other people react to it.
- Chain with `next`. Mark the long story `main`, trade lessons `vocation`, and repeatable
  errands `daily` with `repeat` seconds.

## Creatures

- `behavior`: `passive` (never starts a fight), `skittish` (bolts), `territorial` (warns, then
  attacks if you stay), `aggressive`, `pack` (calls its fellows), `boss`.
- Small game is `nocorpse: true` and drops its meat directly; larger animals leave a carcass
  to SKIN (`skin`). Vermin and crop-raiders are `passive`.
- Elephants and other revered animals are `protected`, with the reason as the text.
- Human enemies are bandits, deserters, smugglers and pirates — never a people.

## Items

Use the builders in `kit.ts`. A few rules they cannot enforce:

- `name` has no article; set `article` when "a/an" is wrong: `article: 'a pair of'`, `'some'`.
- `tags` are how recipes, shops and quests find things (`tag:fish`, `tag:gem`). Reuse the
  existing tags (`npm run catalog -- items <tag>`).
- Unique finds: `type: 'treasure'`, a real description, a value worth the trouble, and one
  place in the world to find each — a hidden fixture, a boss, a puzzle, a competition prize.

## Events

Competitions need `score.min` (the least score that can win) so that a lone entrant does not
take the purse for nothing. Festivals change prices and what people say (`gossip`); world
events add `spawns`. Regional events set `region`.

## Before you finish

1. `CONTENT_PACKS=<region> npm run validate -- --all` — no errors; read every warning.
2. `npx tsc -p tsconfig.server.json --noEmit`.
3. Play it: arrive by the road, talk to everyone, take every quest to its end, work every
   node, buy and sell, open every chest, solve every puzzle, fight what is there.
4. `npm test`.
