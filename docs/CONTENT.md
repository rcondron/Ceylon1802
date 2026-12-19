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

```bash
npm test                                   # the server, the play-throughs, and the whole world tried piece by piece
```

`npm run play` reads one command per line. Lines beginning with `!` steer the test harness
(`!goto room_id`, `!give item_id 3`, `!skill fishing 30`, `!level 12`, `!coins 500`, `!hour 21`,
`!wait 600`, `!fight`, `!random 0.99`, `!spawn Name`, `!as Name`), and `!expect <text>` or
`!absent <text>` checks what the step before showed; the full list heads `test/script.ts`. With
`TEST_PACKS` set, a new character starts in the first room of the first region loaded. **Play
what you write.** The validator proves that ids join up; only playing shows that a quest can be
finished, that a puzzle can be solved from the clues on the page, and that a sentence reads
properly once the engine has put a name in front of it.

`npm test` needs no telling about new content: the `test/world-*.test.ts` files walk whatever
the world holds. Every room is looked at by day and by night, with each detail and feature in
it; every person is greeted and asked each of their topics; every item is held and used; every
creature is fought and skinned; every node is worked; every recipe is made; every event is
begun and ended. They fail on a sentence with a hole in it (`undefined`, an unfilled
`{name}`), on an engine error, and on a thing nobody can come by. They cannot tell a good
sentence from a dull one, nor whether a quest can be finished. For a quest line or a puzzle
worth keeping safe, put a script of your own in `test/scripts/`, beginning `!seed 1802` so
that it plays out the same every time; the README shows how.

The admin page can edit any definition live (stored as overrides in the database). Use that to
tune a running game; write new regions in code.

## Ids

- `lower_snake_case`, 2–64 characters.
- Everything a region defines carries the region's prefix: `galle_rampart`, `galle_lacemaker`,
  `galle_wreck_quest`, `galle_moonstone_ring`. Core ids have no prefix.
- Look before you define: the core catalogue already has 550-odd items, 60 creatures and 60
  gathering nodes. Reuse them (`npm run catalog -- items`, `-- creatures`, `-- nodes`).
- A region refers only to itself, to core, and to Colombo. Roads to other regions belong in
  `travel.ts`, and so do the boatmen and skippers who sell passage from one region to another.
  A condition there may ask for a level, a core item, or something of the seller's own region,
  and for nothing else: any region may be loaded without its neighbours.
- A name is a promise as well as an id. No two items share a name, and two recipes share one
  only when they make the same thing; the validator refuses both mistakes. A thing that two
  regions both want (a dish, a tool) is defined once, in core.

## Money, levels and numbers

- Prices are in **challis**. 12 challis = 1 fanam, 12 fanams = 1 rix-dollar (144 challis).
  A day's unskilled wage is about 8 challis; a meal 2–4; a plain knife 14; a musket about 2,000.
- A region has a level band (`level: [8, 15]`). Its creatures, quests and prices sit in that band.
- Creatures: copy the proportions of a core creature of the same level
  (`npm run catalog -- creatures`). Roughly: hp ≈ 10 + 8 × level for ordinary animals, half as
  much again for big ones; attack about `[level/2 + 1, level + 5]`; xp ≈ 7–10 × level, bosses
  5–8 times that. Then try it: `npm run balance -- 12` fights every creature near level 12
  against a green, a seasoned and a masterly character, with the real combat engine. A
  seasoned fighter should beat a creature of their own level and come out bloodied; a boss
  should beat them alone more often than not.
- Quest rewards: xp ≈ 60–90 × level for a side quest, about double for a long chain's last step;
  coins ≈ 10–20 × level. Do not hand out weapons better than the region's shops sell.
- Skill checks: chance = 50 + (rank + attribute bonus − difficulty) × 2.5, kept within 5–96%.
  A difficulty equal to the expected rank is a coin toss; ten under is comfortable.
- Game time runs at one game day per real hour. Crops ripen in real minutes.
- A ferry over a river costs a few challis; a passage to another country costs fanams, and
  asks what the road into that country asks (the same level, the same pass), so that a port
  is no easier to reach by water than on foot.

## Rooms

- `title` is a place name in title case. `desc` is two to five sentences in the present tense,
  second person only where needed, and ends by saying which way the exits lead in words
  ("The road runs on north toward the ferry"). Give outdoor rooms a `descNight`.
- Put a noun in the description → give it a line in `details` so LOOK AT answers. Players look
  at everything. A detail answers only to its own key typed whole, so give the alternatives:
  `'well|stone well|windlass'`. Do not key a detail with a word that a feature in the room is
  named or answers to: the feature is what LOOK shows, the detail is never seen, and the
  validator refuses it. Say it in the feature's own description instead.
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
  — but do not rely on that for a room people must cross. A spawn's `if` is judged against
  whoever came into the room first, so it suits what everybody shares: the time of day, the
  weather, an event, a world flag. A boss that waits on a road people must take is the one
  good use of a quest there (`if: { questActive: '…' }`): it is at home only to somebody who
  has taken its bounty, and to whoever is walking with them.
- `nodes` put gathering in a room (`mine`, `chop`, `pan`, `dive`, `peel`…). Every vocation a
  region teaches needs somewhere to practise it at the rank the region's players have. A node
  has one general description; where that wording does not fit the place, give the placement
  its own: `{ node: 'clay_bank', desc: '…' }`.
- `features` are scenery you can act on: `read`, `actions` (pull, push, turn, pray, dig…),
  `sequence` puzzles and `answer` riddles. A puzzle must be solvable from clues in the world:
  an inscription, a song an NPC sings, the order of statues in another room.
- `fixtures` are containers and furniture: chests (locked, with `key` or `pick`), cupboards,
  workbenches. A container is found shut unless the fixture says `open: true`, so do not
  describe what lies inside it from the doorway. `stations` are what crafting needs: fire,
  forge, loom, workbench, kiln, still, tanning_vat, gunbench.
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
- `shop`, `services.train`, `services.heal`, `services.inn`, `services.bank`, `services.pawn`,
  `services.transport`, `services.recipes`, `services.game` are the standard trades. The next
  section is about the ones that handle money.
- Anything a person says may address the player as `{name}`. A refusal is speech too: the
  `blocked` of a passage and the `refuse` of a lesson are spoken by the person, so write them
  in their voice, put a gesture in brackets — `'(He shakes his head.) Not in that sea.'` — and
  end with the plain reason, such as `(Level 10.)`.
- `persona`, `knowledge` and `secrets` feed the optional AI conversation. Write them as if
  briefing an actor: voice, attitudes, what they know, what they will never say. They cost
  nothing when no AI key is set.

Write people of the island as people: Sinhalese, Tamils, Moors, Malays, Burghers, Veddas,
Chetties, Kaffirs and Europeans all lived here in 1802, with their own trades, faiths and
humour. No caricature, no dialect spelling, no "natives". Religion is treated with respect:
temples, mosques, kovils and churches are `sacred`.

## Shops, banks and passages

- A shop is shut when its keeper is away (`schedule`) or outside its `hours`. `sells` lists
  the goods; `buys` lists the item types or tags taken (`'all'` for a general dealer),
  `buyRate` the fraction of a thing's worth paid for it, and `wants` pays a specialist's
  premium by tag: `wants: { gem: 1.5 }`. Every region needs somewhere to sell what its wild
  country yields — a trading post near the hunting grounds, a gem dealer near the pits — as
  well as a town market.
- **Lots.** A thing too cheap to trade singly takes `lot: 10`, `20` or `30` on the item:
  traders then buy it only in tied bundles of exactly that many (BUNDLE, SELL BUNDLE). It must
  stack at least that high, and it cannot be `bound`, `nosell` or `unique`.
- **Back rooms.** `shop.backroom` is a second list of goods, shown to a customer who has
  bought enough from this trader (`bought`, default 50 things) and is liked well enough
  (`affinity`, default 20); `intro` is what the trader says on first showing them through.
  Only some shops have one. Keep it for what is rare, costly or hard to find, and see that
  the front of the shop sells cheap things worth buying fifty of.
- **Pawnbrokers.** `services.pawn` lends a fraction of a thing's worth against the thing
  itself and sells it if it is not redeemed in time. Goods tagged `contraband` are bought
  and pawned only by a trader whose `buys` names `contraband`; everybody else refuses them
  aloud.
- **Banks.** `services.bank: true` on a person, or the `bank` flag on a room, gives DEPOSIT,
  WITHDRAW and a strongbox. Money on deposit is the same in every bank on the island.
- **Passages.** `services.transport` sells a journey: `to`, a `label`, a `cost`, the `msg` that
  tells the journey, and `sea: true` for a boat that will not put out in a storm. TRAVEL GALLE
  finds a passage by the beginning of its label, then by anything within it, so begin the
  label with the place — `'Galle, by the coast road'` — and see that the place's name picks
  out one passage only: a word that fits two of one carrier's passages books neither, and
  the fares are read out instead.

## Quests

- `offer` is the giver speaking; `desc` is the journal; `complete` is what they say at the end.
- Objectives are typed (`kill`, `have`, `deliver`, `talk`, `visit`, `craft`, `catch`, `gather`,
  `flag`, `use`, `discover`, `win`, `sell`, `skill`). `after` hides a step until another is done;
  `done` narrates the moment a step completes.
- Anything the player must carry or use that they could not reasonably own: `grant` it.
- A quest with no giver to go back to completes itself the moment its last step is done, and
  `complete` is then told as narration: write it so that it reads either way.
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
- Human enemies are bandits, deserters, smugglers and pirates — never a people. Tag them
  `human`: the engine then speaks of them as people, who are beaten and break away rather
  than die, and on whom the magistrates, not the headmen, set a reward.
- Tags the engine reads: `bird` (pecks when it has no attack of its own), `vermin` (a nuisance
  that the world's director may post a bounty on, however harmless), `human`.
- A named individual has `article: ''` ("the Godown King", not "a the Godown King"). The
  director never posts a bounty on one, nor on a boss, a `protected` animal, or a creature
  that appears only under a condition.
- Every creature must appear somewhere: a room's `spawns`, an event's `spawns`, or a `spawn`
  effect. The tests fail on a beast that is in the bestiary and nowhere else.

## Items

Use the builders in `kit.ts`. A few rules they cannot enforce:

- `name` has no article; set `article` when "a/an" is wrong: `article: 'a pair of'`, `'some'`.
  A pair is spoken of as "them".
- `keywords` are other names for the thing itself (`['axe', 'tomahawk']`), never what it is
  made of, whose it is or what it is for: GET SILVER must not pick up a silver-hilted knife.
- `tags` are how recipes, shops and quests find things (`tag:fish`, `tag:gem`). Reuse the
  existing tags (`npm run catalog -- items <tag>`).
- Unique finds: `type: 'treasure'`, a real description, a value worth the trouble, and one
  place in the world to find each — a hidden fixture, a boss, a puzzle, a competition prize.
- Everything in the catalogue comes from somewhere: a shop, a loot or fishing table, a node,
  a recipe, a crop, a fixture, a quest's `grant` or reward, a background's kit. The tests fail
  on an item with no source and on a recipe ingredient that cannot be come by.
- A container is shut when it is made or bought, unless it is `closable: false` (a basket, a
  quiver, a table).
- Prose uses typographic marks — ’ “ ” — not the typewriter's.

## Recipes

- A recipe names what it makes (`output`), the `skill` and the least `rank` to try it, its
  `inputs` (ids, or `tag:fish` for any of a kind, each with a number), and the `tools` and
  `station` it needs. Anyone with the rank knows it, unless it is `learned: true`: then it
  must be taught by a craftsman (`services.recipes`) or by a `recipe` effect on a topic, a
  quest or something read.
- MAKE finds a recipe by its own name or by the name of what it makes. Two recipes may answer
  to one name only when they make the same thing — two ways to the same loaf.
- Inputs are taken from what the maker carries. A thing that takes both arms (`hands: 2`)
  cannot be held beside a tool, so it also counts when it lies on the ground at the maker's
  feet. Play any recipe that needs one.

## Events

Competitions need `score.min` (the least score that can win) so that a lone entrant does not
take the purse for nothing; see that the mark can be reached with what the place offers.
Festivals change prices and what people say (`gossip`); world events add `spawns`. Regional
events set `region`. An event needs a `schedule` or `director: true`, or it never runs.
The tests begin, score and end every event, and fail on a competition that nobody could win
where it is held: a catch no water there holds, goods no trader there buys, a game nobody
there plays.

Between events the world's director moves markets, starts rumours and posts bounties, drawing
on whatever the loaded regions hold. It writes its notices from the names you give things, so
a creature's or an item's name must read properly in the plural and inside a sentence ("The
headmen will pay for 6 jackals put down").

## Before you finish

1. `CONTENT_PACKS=<region> npm run validate -- --all` — no errors; read every warning.
2. `npx tsc -p tsconfig.server.json --noEmit`.
3. Play it: arrive by the road, talk to everyone, take every quest to its end, work every
   node, buy and sell, open every chest, solve every puzzle, fight what is there.
4. `npm test`. The whole-world tests will already be trying everything you added; read what
   they say.
5. Keep the scripts that proved a quest line or a puzzle: put them in `test/scripts/` with
   `!seed 1802` at the head and an `!expect` after each step that matters.
