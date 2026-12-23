import type { ContentPack, CropDef, EventDef, HelpDef, RiddleDef } from '../../engine/types';

/**
 * The living world: what grows in a tilled plot, the riddles people ask each other
 * in the evening, the calendar of fairs, contests and holy days, and the help pages.
 *
 * Time: one game day passes in a real hour, so a twelve-hour contest lasts half an
 * hour of play, and a festival held "every month" comes round about once a real day.
 */

// ─────────────────────────────── Crops ───────────────────────────────

function crop(
  id: string, name: string, seed: string, produce: string, yieldRange: [number, number], minutes: number, xp: number,
  stages: [string, string, string, string], x: Partial<CropDef> = {},
): CropDef {
  return { id, name, seed, produce, yield: yieldRange, minutes, xp, stages, ...x };
}

export const crops: CropDef[] = [
  crop('chilli', 'chillies', 'chilli_seed', 'chillies', [4, 8], 20, 18,
    ['a row of two-leaved seedlings', 'bushy green plants, knee high', 'plants starred with small white flowers', 'bushes hung with glossy red chillies']),
  crop('brinjal', 'brinjal', 'brinjal_seed', 'brinjal', [4, 7], 25, 20,
    ['hairy grey-green seedlings', 'sprawling plants with broad leaves', 'plants hung with nodding purple flowers', 'plants bowed under fat purple brinjals']),
  crop('onion', 'red onions', 'onion_sets', 'red_onions', [5, 9], 25, 20,
    ['green spikes just through the soil', 'a stand of hollow green leaves', 'leaves beginning to yellow and fall over', 'red bulbs shouldering up out of the ground'],
    { seasons: ['maha', 'inter1', 'inter2'] }),
  crop('kurakkan', 'kurakkan', 'kurakkan_seed', 'kurakkan', [5, 9], 30, 22,
    ['a green haze of fine grass', 'a knee-high stand of millet', 'stems topped with green fingers of seed', 'brown heads curled like a closing hand, ready for the knife']),
  crop('pumpkin', 'pumpkins', 'pumpkin_seed', 'pumpkin', [2, 4], 35, 24,
    ['two round seed-leaves on a thick stalk', 'vines running out in every direction', 'vines trumpeted with big yellow flowers', 'fat ribbed pumpkins lying among dying leaves']),
  crop('manioc', 'manioc', 'manioc_cutting', 'manioc_root', [4, 7], 40, 26,
    ['bare sticks with a few red buds', 'thin stems with hand-shaped leaves', 'head-high bushes, the lower leaves falling', 'tall bare stems, the ground cracked over swollen roots']),
  crop('paddy', 'paddy', 'paddy_seed', 'rice', [6, 12], 45, 30,
    ['a mist of green over the wet mud', 'a level green sea of young rice', 'the ears showing, pale and upright', 'heavy golden ears bowing in the wind'],
    { rank: 5, seasons: ['maha', 'yala'] }),
  crop('ginger', 'ginger', 'ginger_set', 'ginger', [4, 7], 45, 30,
    ['pale shoots like rolled paper', 'reedy stems with narrow leaves', 'leaves yellowing at the tips', 'withered stems over a knuckled mass of root'],
    { rank: 8 }),
  crop('cotton', 'cotton', 'cotton_seed', 'cotton_boll', [5, 9], 50, 32,
    ['seedlings with kidney-shaped leaves', 'woody little bushes', 'bushes with cream flowers turning pink', 'bolls burst open, white as surf'],
    { rank: 10, seasons: ['maha', 'inter1'] }),
  crop('tobacco', 'tobacco', 'tobacco_seed', 'tobacco_leaf', [4, 8], 55, 36,
    ['seedlings no bigger than a fingernail', 'a rosette of sticky leaves', 'tall plants with leaves like elephant ears', 'broad leaves yellowing from the bottom, ready to prime'],
    { rank: 15 }),
  crop('betel', 'betel', 'betel_cutting', 'betel_leaf', [8, 14], 60, 38,
    ['a cutting with one new leaf', 'a vine feeling its way up the stake', 'a vine thick with dark leaves', 'a column of glossy heart-shaped leaves, ready to pick'],
    { rank: 18 }),
  crop('pepper_vine', 'pepper', 'pepper_cutting', 'pepper', [4, 8], 75, 48,
    ['a cutting with two leaves, tied to its post', 'a vine half-way up its post', 'a vine hung with strings of green flowers', 'strings of berries, green going red'],
    { rank: 25 }),
];

// ─────────────────────────────── Riddles ───────────────────────────────

const riddle = (id: string, text: string, answers: string[], hint?: string): RiddleDef => ({ id, text, answers, ...(hint ? { hint } : {}) });

export const riddles: RiddleDef[] = [
  riddle('coconut', 'Three eyes it has and cannot see; it carries a well in the top of a tree.', ['coconut', 'coconuts', 'pol'], 'You have drunk from one today, I expect.'),
  riddle('betel', 'A green heart, a white moon and a hard brown stone go into the mouth together, and blood comes out with no wound.', ['betel', 'betel quid', 'quid', 'bulath'], 'Every host offers it to every guest.'),
  riddle('shadow', 'It follows you all day and never tires; at noon it hides beneath your feet; at night it leaves you without a word.', ['shadow', 'my shadow'], 'It is longest at dawn and dusk.'),
  riddle('well', 'The more you take from me, the more I have; give me a rope and I give you life.', ['well', 'a well'], 'Every village has one, and the women meet there.'),
  riddle('footprints', 'The more of them you make, the more you leave behind.', ['footprints', 'footsteps', 'steps', 'tracks'], 'A hunter reads them.'),
  riddle('lamp', 'It eats oil and drinks none; it has one tongue and tells no tales; it dies if you breathe on it.', ['lamp', 'flame', 'candle', 'oil lamp'], 'You carry one into the dark.'),
  riddle('anthill', 'A palace with a thousand rooms and no door, built by masons without hands; a king often lodges there who has no legs.', ['anthill', 'ant hill', 'termite mound', 'termite hill', 'humbaha', 'mound'], 'The cobra likes to sleep in it.'),
  riddle('pineapple', 'A crown on its head, a hundred eyes on its body, and swords all round it for a guard.', ['pineapple', 'annasi']),
  riddle('drum', 'It speaks only when it is beaten, and the harder you beat it the gladder the village is.', ['drum', 'a drum', 'bera', 'tom-tom'], 'No perahera goes without it.'),
  riddle('needle', 'One eye, one tail; wherever it goes its tail grows shorter.', ['needle', 'needle and thread'], 'The tailor could tell you.'),
  riddle('fire', 'Feed me and I live; give me water and I die.', ['fire', 'flame']),
  riddle('river', 'It runs and has no legs; it has a mouth and never eats; it has a bed and never sleeps.', ['river', 'a river', 'ganga', 'stream'], 'The Kelani is one. The Mahaweli is the mother of them.'),
  riddle('salt', 'Born of the sea and killed by it; white as rice and no one can eat a handful.', ['salt', 'sea salt', 'lunu'], 'They rake it at Puttalam and Hambantota.'),
  riddle('egg', 'A white house with no window and no door; the one who lives there must break it to get out.', ['egg', 'an egg']),
  riddle('jak', 'The child is bigger than the mother’s arm, covered in thorns and full of gold; it is born from the trunk and not the branch.', ['jak', 'jackfruit', 'jak fruit', 'kos'], 'In a famine it feeds a household.'),
  riddle('name', 'It belongs to you, yet everyone else uses it more than you do.', ['name', 'my name', 'your name']),
  riddle('echo', 'It answers every call and has no mouth; it lives in the rocks and has never been seen.', ['echo', 'an echo'], 'Shout at a cliff and you will meet it.'),
  riddle('rain', 'A thousand silver needles fall and not one sticks in the ground.', ['rain', 'the rain', 'raindrops'], 'The paddy farmer prays for it; the salt-raker curses it.'),
  riddle('road', 'It goes from Colombo to Kandy and never moves a step.', ['road', 'the road', 'path', 'track']),
  riddle('mirror', 'Look at me and you see another who does all that you do; break me and there are a hundred of him.', ['mirror', 'looking glass', 'looking-glass', 'glass']),
  riddle('elephant', 'Two winnowing fans, four pillars, a rope behind, and a hand where its nose should be.', ['elephant', 'tusker', 'aliya', 'an elephant'], 'The king owns every one of them.'),
  riddle('net', 'The more holes in it, the more it will hold.', ['net', 'fishing net', 'cast net', 'a net'], 'Ask at the harbour.'),
  riddle('quern', 'Two sisters lie one on the other; the upper one dances and the lower one stays still, and what passes between them comes out as flour.', ['quern', 'millstone', 'millstones', 'grindstone', 'grinding stone', 'kurahan gala', 'mill'], 'Kurakkan goes in at the top.'),
  riddle('talipot', 'One leaf is my roof in the rain, my shade in the sun, and my book when a priest has written on it.', ['talipot', 'talipot leaf', 'palm leaf', 'ola', 'ola leaf', 'tala'], 'A single one will shelter ten men.'),
  riddle('lotus', 'Born in the mud and never dirty; it opens for the sun and is laid before the Buddha.', ['lotus', 'a lotus', 'nelum', 'water lily']),
  riddle('firefly', 'A lamp that needs no oil, carried by one who cannot hold it.', ['firefly', 'fireflies', 'glow-worm', 'glowworm']),
  riddle('smoke', 'The son climbs to the roof before his mother has learned to walk.', ['smoke'], 'The mother is in the hearth.'),
  riddle('honey', 'Gold kept in a house of wax, guarded by ten thousand spears, and not one miser among the keepers.', ['honey', 'honeycomb', 'honey comb', 'comb', 'beehive', 'hive'], 'The Veddas climb the rocks for it.'),
  riddle('cinnamon', 'They strip my skin and roll it up, and send it across the sea; the Dutchman killed men for it, and you may smell it on the wind before you see the shore.', ['cinnamon', 'kurundu', 'cinnamon bark'], 'The whole island’s history smells of it.'),
  riddle('oyster', 'A stone house at the bottom of the sea; break it open, sometimes it is empty, and sometimes the moon is inside.', ['oyster', 'pearl oyster', 'pearl', 'oyster shell'], 'Men drown at Mannar for the sake of it.'),
  riddle('anchor', 'When I am wanted they throw me away; when I am not wanted they haul me home.', ['anchor', 'an anchor'], 'Every ship carries one at the bow.'),
  riddle('moon', 'A silver plate on a blue cloth: every night a mouse comes and eats a little, and at the end of the month it is all gone, and the next night it is back again.', ['moon', 'the moon', 'handa']),
  riddle('stars', 'My grandmother spilled a basket of rice on a black mat, and no one can pick it up.', ['stars', 'the stars', 'star']),
  riddle('tongue', 'A red servant in a wet cave, behind two rows of white guards; it has never been outside and yet it has travelled the whole world.', ['tongue', 'the tongue', 'my tongue']),
  riddle('boat', 'It walks on its belly and carries its house; it has wings and is no bird; an outrigger is its walking stick.', ['boat', 'oruwa', 'canoe', 'outrigger', 'catamaran', 'ship'], 'The fishermen draw them up on the sand at Negombo.'),
  riddle('gem_pit', 'I dig a grave and bury no one; I wash my mud in the river; and one basket in a thousand makes me rich.', ['gem pit', 'gemming', 'gem', 'gems', 'gem miner', 'gem mining', 'illam'], 'Ratnapura is named for what they find.'),
];

// ─────────────────────────────── Events ───────────────────────────────

const prizes = (first: number, title: string, item?: [string, number]): NonNullable<EventDef['prizes']> => [
  { rank: 1, coins: first, xp: 400, title, ...(item ? { items: [item] } : {}) },
  { rank: 2, coins: Math.round(first / 2), xp: 250 },
  { rank: 3, coins: Math.round(first / 4), xp: 150 },
];

export const events: EventDef[] = [
  // ── Regular contests ──
  {
    id: 'fishing_derby', name: 'The Fishermen’s Derby', kind: 'competition',
    desc: 'From first light until dusk, the heaviest single fish landed anywhere on the island takes the purse.',
    schedule: { everyDays: 3, offset: 1, hour: 6, hours: 12 },
    start: 'The conch has blown at the fish markets: the Derby is open until dusk. The heaviest fish landed wins the purse, any water, any tackle.',
    end: 'The conch blows again and the scales are put away. The Derby is over.',
    score: { type: 'catch', target: 'tag:fish', mode: 'max', label: 'lb', min: 8 },
    prizes: prizes(720, 'Derby Champion', ['sea_rod', 1]),
    participation: { xp: 40 },
    mods: { fish: 1.15 },
    gossip: ['Have you wet a line yet? The Derby purse is a good one this time.', 'They say the big modha come into the lagoon mouth on the rising tide.'],
  },
  {
    id: 'great_hunt', name: 'The Great Hunt', kind: 'hunt',
    desc: 'A day-long hunt: every head of game brought down counts for the hunter.',
    schedule: { everyDays: 4, offset: 2, hour: 5, hours: 14 },
    start: 'Horns are sounding in the villages: the Great Hunt has begun. Hunters, your tally of game runs until nightfall.',
    end: 'The horns sound the recall. The Great Hunt is over, and the cooking fires are lit.',
    score: { type: 'kill', target: 'tag:game', mode: 'sum', label: 'head of game', min: 5 },
    prizes: prizes(600, 'Master of the Hunt', ['kandyan_bow', 1]),
    participation: { xp: 40 },
    gossip: ['The deer are down from the hills, they say. A good day for the Hunt.', 'Mind the elephants. The Hunt does not count them, and the Crown hangs men for them.'],
  },
  {
    id: 'gem_rush', name: 'The Gem Rush', kind: 'world',
    desc: 'The rivers have shifted their gravel. Every stone washed counts, and the stones are running rich.',
    schedule: { everyDays: 5, offset: 3, hour: 7, hours: 12 },
    start: 'Word is running down every river: the floods have turned the gravel over, and the stones are showing. Gemmers, to your baskets!',
    end: 'The streams run clear again. The rush is over; what is found is found.',
    score: { type: 'gather', target: 'tag:rough_gem', mode: 'sum', label: 'stones washed', min: 3 },
    prizes: prizes(800, 'Lord of the Gravel', ['fine_gem_basket', 1]),
    participation: { xp: 50 },
    mods: { gems: 1.5 },
    gossip: ['A boy at the ford washed a blue stone as big as his thumbnail this morning.', 'Every idle man in the district has a basket in the river today.'],
  },
  {
    id: 'spice_fair', name: 'The Spice Fair', kind: 'market',
    desc: 'The buyers are in from the Coromandel coast and paying over the odds. Whoever sells the most spice is crowned at dusk.',
    schedule: { everyDays: 6, offset: 4, hour: 7, hours: 12 },
    start: 'The Coromandel buyers have landed, and their scales are out. The Spice Fair is open: every merchant on the island is paying more than he should.',
    end: 'The buyers are counting their bales and the scales are packed. The Spice Fair is over.',
    score: { type: 'sell', target: 'tag:spice', mode: 'sum', label: 'measures of spice sold', min: 20 },
    prizes: prizes(650, 'Prince of the Pepper Trade', ['silk_sash', 1]),
    participation: { xp: 40 },
    mods: { sell: 1.25 },
    gossip: ['Sell today or keep it till the next fair, you will not see these prices tomorrow.', 'Pepper, cardamom, turmeric: the Chetties are buying anything that smells.'],
  },
  {
    id: 'craftsmens_fair', name: 'The Craftsmen’s Fair', kind: 'competition',
    desc: 'A day for the trades: every piece of honest work made by hand counts toward the guild’s prize.',
    schedule: { everyDays: 6, offset: 1, hour: 8, hours: 10 },
    start: 'The guild-masters have hung out their banners: it is the Craftsmen’s Fair. Whoever makes the most with their own hands before evening carries off the prize.',
    end: 'The banners come down. The Craftsmen’s Fair is over, and the masters are judging.',
    score: { type: 'craft', mode: 'sum', label: 'pieces made', min: 10 },
    prizes: prizes(600, 'Master of the Fair', ['jewelers_tools', 1]),
    participation: { xp: 40 },
    gossip: ['Every forge in the street is roaring. It is the Fair.', 'My cousin means to win the Fair with roti. Three hundred roti. He may do it.'],
  },
  {
    id: 'grand_melee', name: 'The Grand Melee', kind: 'competition',
    desc: 'In every arena on the island all are free to fight all comers. No one dies of it; the most bouts won takes the champion’s purse.',
    schedule: { everyDays: 7, offset: 6, hour: 16, hours: 5 },
    start: 'Drums at the fighting grounds! The Grand Melee is open: step onto the sand of any arena and you are fair game, and so is everyone else.',
    end: 'The drums fall silent. The Grand Melee is over, and the surgeons are busy.',
    score: { type: 'win', target: 'pvp', mode: 'sum', label: 'bouts won', min: 2 },
    prizes: prizes(900, 'Champion of the Melee', ['officers_sabre', 1]),
    participation: { xp: 60 },
    gossip: ['Are you for the sand today? They say a Malay from the regiment has not lost in three Melees.', 'I have ten duits on the big Kandyan. Do not tell my wife.'],
  },
  {
    id: 'tourney_of_honour', name: 'The Tourney of Honour', kind: 'competition',
    desc: 'Formal duels, properly challenged and properly fought, are counted through the afternoon.',
    schedule: { everyDays: 5, offset: 0, hour: 13, hours: 6 },
    start: 'Seconds are being sought all over town: the Tourney of Honour is open. Every duel won this afternoon is counted. (DUEL <name> to challenge.)',
    end: 'Honour is satisfied. The Tourney is closed.',
    score: { type: 'win', target: 'duel', mode: 'sum', label: 'duels won', min: 2 },
    prizes: prizes(600, 'Duellist of Note', ['duelling_pistol', 1]),
    participation: { xp: 40 },
  },
  {
    id: 'riddle_night', name: 'The Night of Riddles', kind: 'competition',
    desc: 'When the lamps are lit, the riddlers sit down together. Whoever answers the most before midnight is the wit of the island.',
    schedule: { everyDays: 4, offset: 0, hour: 18, hours: 6 },
    start: 'The lamps are lit and the old people have sat down on the verandahs: it is a Night of Riddles. Find a riddler and ask to PLAY.',
    end: 'The lamps burn low. The Night of Riddles is over.',
    score: { type: 'win', target: 'riddles', mode: 'sum', label: 'riddles answered', min: 3 },
    prizes: prizes(420, 'Wit of the Island', ['scholars_ghee', 3]),
    participation: { xp: 30 },
  },
  {
    id: 'pancha_night', name: 'The Cowrie Night', kind: 'competition',
    desc: 'A night of pancha keliya: the cowries are thrown on every mat, and the most games won takes the pot.',
    schedule: { everyDays: 6, offset: 3, hour: 19, hours: 5 },
    start: 'Shells are rattling on every mat in the bazaar: it is Cowrie Night. Find a player and PLAY PANCHA.',
    end: 'The mats are rolled up. Cowrie Night is over.',
    score: { type: 'win', target: 'pancha', mode: 'sum', label: 'games won', min: 2 },
    prizes: prizes(420, 'Lucky Hand', ['cowrie_shells', 1]),
    participation: { xp: 30 },
  },

  // ── The calendar ──
  {
    id: 'poya', name: 'Poya', kind: 'festival',
    desc: 'The full moon. Temples are hung with lamps, the pious wear white, and merit comes easily.',
    schedule: { days: [14], months: [1, 2, 3, 6, 7, 8, 9, 10, 11, 12], hour: 6, hours: 18 },
    start: 'It is Poya, the day of the full moon. White-clad pilgrims are on the roads with flowers, and tonight every temple will be a hill of lamps.',
    end: 'The full moon sets. Poya is over.',
    mods: { xp: 1.2 },
    gossip: ['It is Poya. I shall take flowers to the temple this evening, will you come?', 'No arrack sold today, friend. It is Poya.'],
  },
  {
    id: 'avurudu', name: 'Aluth Avurudda, the New Year', kind: 'festival',
    desc: 'The sun crosses into the new year. Hearths are relit at the auspicious hour, debts are forgiven, and for two days the whole island eats, visits and plays.',
    schedule: { days: [14, 15], months: [4], hour: 5, hours: 20 },
    start: 'The koha is calling and the erabadu is in flower: it is the New Year! Hearths are being lit at the auspicious moment, and there are sweetmeats and games in every village.',
    end: 'The new year is well begun. People go back, reluctantly, to their work.',
    score: { type: 'win', target: 'olinda', mode: 'sum', label: 'games of olinda won' },
    prizes: prizes(500, 'Avurudu Kumara', ['silk_sarong', 1]),
    participation: { xp: 60, items: [['kavum', 2]] },
    mods: { xp: 1.35, gather: 1.25 },
    gossip: ['Subha aluth avuruddak wewa, a prosperous New Year to you!', 'Have a kavum. No, have two; it is the New Year.', 'My grandmother has beaten everyone in the village at olinda since yesterday.'],
  },
  {
    id: 'vesak', name: 'Vesak', kind: 'festival',
    desc: 'The full moon of Vesak: the birth, enlightenment and passing of the Buddha. Lanterns hang from every eave, and food is given freely to all who pass.',
    schedule: { days: [14], months: [5], hour: 5, hours: 24 },
    start: 'It is Vesak. Paper lanterns swing from every eave, the roads are full of pilgrims, and at the wayside dansalas rice and curry are given to anyone who asks.',
    end: 'The Vesak lanterns gutter and go out with the dawn.',
    mods: { xp: 1.5 },
    participation: { xp: 80 },
    gossip: ['Have you eaten? There is a dansala at the corner; no one pays for a meal at Vesak.', 'The lanterns in the Pettah this year! You would think the stars had come down.'],
  },
  {
    id: 'deepavali', name: 'Deepavali', kind: 'festival',
    desc: 'The festival of lights of the Tamil north and of every Hindu household: rows of oil lamps, new clothes and sweets.',
    schedule: { days: [28], months: [10], hour: 16, hours: 10 },
    start: 'Rows of little clay lamps are being set along every wall and doorstep in the Tamil quarters: it is Deepavali, and the dark of the moon will be the brightest night of the year.',
    end: 'The last lamps burn out. Deepavali is over.',
    mods: { xp: 1.25, sell: 1.1 },
    gossip: ['Deepavali vazhthukkal! Come in, come in, there are sweets.'],
  },
  {
    id: 'monsoon_burst', name: 'The Burst of the Monsoon', kind: 'world',
    desc: 'The south-west monsoon has broken. The rivers are in spate, fish are running, and every growing thing has gone mad.',
    schedule: { days: [3], months: [5], hour: 12, hours: 36 },
    start: 'A wall of black cloud has come in off the sea, and the first rain is falling in drops the size of rupees: the monsoon has burst!',
    end: 'The first fury of the monsoon is spent. It will rain every afternoon for months, of course.',
    mods: { fish: 1.3, gather: 1.3 },
    gossip: ['Listen to it on the roof! The tanks will be full by the week’s end.', 'The river is the colour of milk-tea and going like a horse.'],
  },

  // ── Surprises, started by the world director ──
  {
    id: 'golden_shoal', name: 'The Running of the Shoals', kind: 'world', director: true,
    desc: 'Great shoals have come inshore. Lines are barely wet before they are taken.',
    start: 'The sea is boiling off the coast, birds diving by the thousand: the shoals have come inshore! Every boat that can float is out.',
    end: 'The shoals have moved off into deep water. The sea is its ordinary self again.',
    mods: { fish: 1.6 },
    gossip: ['Leave your work and get a line. You could catch them with a bent pin today.'],
  },
  {
    id: 'gem_fever', name: 'Gem Fever', kind: 'world', director: true,
    desc: 'A great stone has been found, and half the island has taken to the rivers. Oddly, the luck seems to be catching.',
    start: 'A gemmer has washed a stone worth a village out of the river, and the news has gone through the island like fire through maana grass. It is gem fever!',
    end: 'Gem fever has burned itself out. Sore backs and empty baskets, mostly.',
    mods: { gems: 1.6 },
    gossip: ['My brother-in-law has sold his bullocks to buy a share in a pit. A pit! He is a toddy tapper.'],
  },
  {
    id: 'indiamen', name: 'The Indiamen Are In', kind: 'market', director: true,
    desc: 'A homeward-bound fleet has anchored in the roads, buying everything to fill its holds.',
    start: 'Sails in the roads, a whole fleet of East Indiamen come to anchor, and their supercargoes are ashore with open purses. Every trader is paying well today.',
    end: 'The fleet has weighed and stood out to sea. Prices settle.',
    mods: { sell: 1.2 },
    gossip: ['Whatever you have to sell, sell it now, while the fleet is in.'],
  },
  {
    id: 'bargain_days', name: 'The Glut', kind: 'market', director: true,
    desc: 'Too many cargoes landed at once. The warehouses are full and the merchants are selling cheap.',
    start: 'Three ships’ cargoes have landed in one week and the godowns are bursting. Merchants all over the island are cutting their prices to clear their shelves.',
    end: 'The surplus is sold. Prices are back where they were.',
    mods: { price: 0.85 },
    gossip: ['If you need anything, buy it today. I have never seen cloth so cheap.'],
  },
  {
    id: 'vermin_bounty', name: 'The Rat Bounty', kind: 'hunt', director: true,
    desc: 'The granaries are overrun. The magistrates will reward whoever kills the most vermin.',
    start: 'The granaries are alive with rats, and the magistrates have put up a purse: whoever kills the most vermin before it closes shall have it.',
    end: 'The bounty is closed. The cats may have the rest.',
    score: { type: 'kill', target: 'tag:vermin', mode: 'sum', label: 'vermin killed' },
    prizes: prizes(360, 'Rat-Catcher General'),
    participation: { xp: 30 },
    gossip: ['A rat the size of a cat ran over my foot in the godown. A purse is the least they can offer.'],
  },
  {
    id: 'blessed_days', name: 'Days of Merit', kind: 'festival', director: true,
    desc: 'A great teacher is preaching his way across the island, and people everywhere are moved to better things.',
    start: 'A famous monk is walking the island, preaching in every village; people crowd the roads to hear him, and go home resolved to do better. These are days of merit.',
    end: 'The preacher has moved on into the hills. Life resumes its ordinary grumbling.',
    mods: { xp: 1.3 },
    gossip: ['I heard him at the temple last night. I have not said a hard word to anyone since. Well, hardly one.'],
  },
];

// ─────────────────────────────── Help ───────────────────────────────

const help = (id: string, title: string, keywords: string[], text: string): HelpDef => ({ id, title, keywords, text });

export const helpTopics: HelpDef[] = [
  help('start', 'Getting started', ['start', 'begin', 'beginner', 'newbie', 'tutorial', 'new'],
    `Welcome to Ceylon, in the year 1802. You have just stepped ashore with little more than the clothes you stand in.

**The first five minutes**
  LOOK (or L), see where you are. EXITS shows the ways out; type a direction (N, S, E, W, UP, DOWN, IN, OUT...) to walk.
  TALK <name>, greet someone. ASK <name> ABOUT <topic>, people know a great deal, and most of what you need to learn here, you learn by asking.
  I, what you are holding, wearing and carrying. HANDS shows just your two hands.
  SCORE, your health, level and attributes. SKILLS, what you are good at.
  QUESTS, work you have taken on. Most people with a job for you will say so when you TALK to them.

**Staying alive**
  Your **health** falls when you are hurt, your **stamina** when you work or fight, your **focus** when you concentrate. EAT, DRINK and REST restore them; SLEEP under a roof or in a tent restores them fastest.
  CONSIDER <creature> before you pick a fight. FLEE if it goes badly.

**Making a living**
  Almost anything you see being done on this island, you can learn to do: fishing, hunting, mining and washing for gems, cutting and setting stones, farming, cooking, smithing, gun-making, building, trading. HELP TRADES lists them.

HELP alone lists every topic. Good fortune go with you, ayubowan.`),
  help('movement', 'Moving about', ['move', 'walk', 'directions', 'travel', 'exits', 'go'],
    `Type a direction to walk: NORTH, SOUTH, EAST, WEST, NORTHEAST (NE), NORTHWEST (NW), SOUTHEAST (SE), SOUTHWEST (SW), UP, DOWN, IN, OUT, or just the short form (N, S, E, W, U, D).
  EXITS, list the ways out. SCAN, glance into the rooms around you.
  Some ways are barred, locked, hidden, or need a skill: a cliff to CLIMB, a river to swim. Some doors want a key (UNLOCK <door>) or a lockpick. And some ways are too low to walk: get down (KNEEL) and go through on hands and knees, or CRAWL <way> in one word. A crawler moves slowly. Sitting or lying down, you go nowhere until you STAND.
  FOLLOW <name>, walk where another goes. LOSE shakes off followers.
  WHERE, which part of the island you are in. DISCOVERIES, the notable places you have found.
  Long journeys are quicker by boat, cart or palanquin: ASK a boatman or carter about TRAVEL, or type TRAVEL to see where they go.
  It is dark at night away from the towns, and darker underground. Carry a torch or a lantern (LIGHT it), or you will see nothing.`),
  help('hands', 'Hands and inventory', ['inventory', 'hand', 'holding', 'carry', 'items', 'get', 'drop', 'swap', 'wield', 'wear'],
    `You have two hands, and everything you pick up goes into one of them. To pick up something else, you must first put what you hold somewhere: on the ground, into a pack, onto your belt.
  GET <thing>, pick it up (GET 3 COCONUTS, GET ALL). GET <thing> FROM <container> takes it out of a bag or chest.
  DROP <thing>, put it on the ground. What you set down stays where you put it.
  DISCARD <thing>, be rid of something for good. (The keepers note what is cast away, and can bring it back if it was a mistake.)
  PUT <thing> IN <container>, into a sack, pouch, chest, or onto a table. STOW <thing> finds a place for it in whatever you are wearing.
  SWAP, change what is in your right and left hands.
  WIELD <weapon>, draw a weapon into your right hand. SHEATHE puts it away, if you wear a scabbard or sling.
  WEAR <thing> / REMOVE <thing>, clothing, armour, packs, belts and jewelry. A shield is carried in a hand, not worn.
  GIVE <thing> TO <someone>. HANDS shows your hands; I (INVENTORY) shows everything.
  BUNDLE / UNBUNDLE, tie loose things of one kind into a bundle, and take them out again (HELP BUNDLES).
  Two-handed things (a musket, a felling axe, a teak log) need both hands free.
  Work needs hands too. A tool must be in your hand to be used; foraging, picking, diving and climbing need one hand empty. With a sword in one fist and a shield on the other arm you can do nothing but fight: STOW ALL or SHEATHE first.
  What your work brings in (herbs, ore, hides, fish from a net) is tucked straight into an open pack if you wear one, and so are the rewards people give you; without a pack it comes into your hands, and what will not fit falls at your feet.
  Weight matters: carry too much and you tire quickly. A better pack carries more. Armour is a poor thing to swim or dive in.`),
  help('bundles', 'Bundles and lots', ['bundle', 'unbundle', 'tie', 'untie', 'lot', 'lots', 'bundling'],
    `Loose things of one kind (coconuts, hanks of coir, hides, betel leaves, arrows) can be tied together into a **bundle**. A bundle is one thing: it is picked up, dropped, packed, given and sold whole, it never gets mixed up with loose ones, and it packs a quarter tighter in a bag than the same things loose.
  It is done with your hands:
  BUNDLE, with loose things of a kind in one hand and the other hand **free**, ties them where they are. With some in **each** hand, gathers them into one bundle. With a **bundle in one hand and loose ones in the other**, works the loose ones into the bundle.
  BUNDLE 10 COCONUTS, counts out exactly ten and ties them, leaving the rest loose. BUNDLE ALL ties as many as will go (thirty at the most).
  UNBUNDLE, draws one thing out of the bundle into your free hand. UNBUNDLE 3 takes three. UNBUNDLE ALL unties it where it is.
  A number still works on a bundle anywhere else (DROP 3 COCONUTS, GIVE 2 ARROWS TO ARJUN): that many come out loose and the rest stay tied.
  **Lots.** Some goods are too cheap or too common to trade one at a time: coconuts, limes, clay and bamboo by the **ten**; areca nuts, betel, palm leaves, shells, vines and feathers by the **twenty**; coir and sling pellets by the **thirty**. A trader buys these only as a tied bundle of exactly that count, and a plain BUNDLE makes one of the right size. EXAMINE or VALUE a thing to see whether it sells by the lot. Then SELL BUNDLE, SELL 2 BUNDLES or SELL ALL COIR.`),
  help('containers', 'Bags, chests and storage', ['container', 'bag', 'chest', 'open', 'close', 'lock', 'unlock', 'storage', 'pack', 'sack', 'put'],
    `Sacks, packs, pouches, baskets, chests, crates, cupboards and barrels all hold things.
  OPEN <container> / CLOSE <container>, most have a lid or a flap. You cannot reach into a closed one.
  LOOK IN <container>, see what it holds and how full it is.
  PUT <thing> IN <container>, GET <thing> FROM <container>. EMPTY <container> tips everything out (EMPTY SACK INTO CHEST to pour one into another).
  LOCK / UNLOCK <container>, if you hold the key. PICKLOCK tries a lock with lockpicks (it is a skill, and not a respectable one).
  Some containers are particular: a quiver takes arrows, a scabbard a blade, a gem pouch only stones. A full bag will not go inside another bag.
  Packs are worn on the back; satchels on the shoulder; pouches and sheaths on the belt. You can wear several.
  **Keeping things safe:** a bank keeps a strongbox for you (DEPOSIT <thing>, WITHDRAW <thing>, VAULT to look). Your tent has a chest of its own while it stands. What you leave on the ground, someone else may pick up.`),
  help('combat', 'Fighting', ['fight', 'attack', 'kill', 'combat', 'battle', 'weapons', 'stance', 'flee', 'aim', 'swing', 'jab', 'punch', 'kick', 'retreat'],
    `ATTACK <creature> (or KILL, or just K), square up to a foe. Closing takes a few seconds; the quick and the practised close faster.
  **Every blow is yours to call.** SWING <target> is a full blow with your weapon; JAB is a quick thrust, lighter but soon recovered; PUNCH a bare-knuckle blow, quickest of all; KICK slow but heavy; SHOOT looses a bow, blowpipe or firelock. Name the iron if you care which: SWING CRAB WITH HAMMER, JAB CRAB WITH DAGGER.
  After each blow you must **recover** before the next: an untrained arm waits near half a minute between swings, a practised one a few breaths. Heavy weapons and big swings take longer; strength and quickness buy a little back. Your foe does not wait for you.
  A one-handed blade in each hand strikes with both in the same breath, on one combined recovery: two swords cost twice the wait of one. A two-handed weapon wants the other hand empty, or it will not swing at all.
  You favour one hand (chosen when you first step ashore). A weapon in the other hand is clumsier and misses more.
  CONSIDER <creature>, size it up first. It is an honest judgment of the fight as you stand: your weapon, your armour, your skill, your wounds. Believe it.
  A creature of your own level is a real fight: expect to win and to bleed. Two at once, or one a few levels above you, can put you on the ground. The great beasts and the named villains are more than one person's work unless that person is very good indeed.
  STANCE AGGRESSIVE / BALANCED / DEFENSIVE, trade safety for hitting power, or the reverse.
  AIM, steady yourself for one careful blow or shot.
  **While engaged you cannot simply walk away.** RETREAT backs you out of the fight with your guard up (a roll, once clear, walk where you please); FLEE <direction> runs for it that way (a roll, clear, and you are gone). HIDE, then attack from hiding, for an ambush.
  THROW <thing> AT <target>, knives, javelins, sticks, and anything else you are prepared to lose.
  **Weapons** use skills: blades, clubs, polearms, bows, firearms, bare hands. Use a weapon and you improve with it.
  **Bows** need arrows in a quiver (or just carried). **Firearms** must be LOADed before every shot and CLEANed now and then (with a cleaning kit), or they misfire. Powder does not like rain.
  **Armour** takes a share off every blow that lands, more of it always helps, and it helps most against lesser creatures. A **shield** in the off hand, a weapon that parries, and your Defence or Dodge skill stop blows landing at all; whichever of the two skills you have practised more does most of the work.
  **Getting better:** you learn a weapon by using it, and learn to defend by being attacked. A teacher (TRAIN) is quicker, but lessons only go as far as rank ten and three more for every level you have reached; past that, practice.
  **If you fall**, you are not dead but down: a friend can TEND you; otherwise you come to at the nearest infirmary, poorer and sore.
  TEND <name> also binds wounds, if you carry bandages. Poison, bleeding, fever and leeches each have their own cure, see HELP AILMENTS.`),
  help('ailments', 'Ailments and cures', ['poison', 'fever', 'bleeding', 'leeches', 'cure', 'sick', 'status', 'effects', 'medicine', 'heal'],
    `EFFECTS shows what ails or aids you.
  **Bleeding**, bind it: APPLY BANDAGE, or TEND.
  **Poison** (snakes, scorpions, centipedes), a snakebite poultice or a snake-stone. Do not wait.
  **Fever**, comes from swamps and wet nights in the open. A fever draught cures it; a dry bed prevents it.
  **Leeches**, the wet forests are full of them. Leech paste, salt or a pinch of tobacco takes them off; gaiters keep them out.
  **Drenched / chilled**, get under a roof, sit by a fire, or wear a cape that turns the rain. In the high hills, wear wool.
  **Sunstruck**, on the dry plains at noon. Water, shade and a hat.
  **Drunk**, entirely your own doing.
  Good food leaves you **well fed**; a night's sleep, **rested**; a temple blessing, **blessed**. All of them help.
  Physicians (HEAL, when you stand before one) cure what you cannot, for a fee. The vedarala in any village knows the herbs: ask.`),
  help('levels', 'Experience, levels and skills', ['level', 'xp', 'experience', 'skills', 'skill', 'train', 'attributes', 'improve', 'rank', 'progress'],
    `Nearly everything you do earns **experience**: fighting, finishing quests, finding new places, landing a fish, making something for the first time. Earn enough and you rise a **level**: more health, stamina and focus, and a point to spend on an attribute (IMPROVE <attribute>).
  **Skills** are separate, and rise by use. Swing a sword and your Blades improves; peel cinnamon and your Peeling does. Skills run from 0 to 100; harder work teaches more.
  Each new level also brings a **training point**: TRAIN <skill> with the right teacher turns one into a rank. HELP TRAIN says how; HELP <skill> names the teacher.
  LEARN <recipe>, some things must be taught: a master's pattern, a secret of the trade.
  The seven **attributes** (strength, agility, endurance, intellect, perception, presence, willpower) shape everything else. SCORE explains them.
  **Titles** are earned by deeds (TITLE to choose one). **Reputation** with the island's peoples (REPUTATION) opens doors, lowers prices, and unlocks work that strangers are never offered.
  The further you go from the coast towns, the harder the country. WHERE tells you how dangerous a region is.`),
  help('people', 'Talking to people', ['talk', 'ask', 'npc', 'npcs', 'conversation', 'topics', 'gift', 'say'],
    `TALK <name>, greet someone and hear what is on their mind.
  ASK <name> ABOUT <topic>, work, rumours, the town, their trade, their family, other people, places, history... TOPICS lists what you know you can ask the person in front of you; much more is there to be found by asking about what they mention.
  People remember you. Treat them well, do them a service, GIVE them something they like, and they warm to you, and tell you things they would not tell a stranger. Cheat or insult them and they remember that too.
  People keep their own hours: a shopkeeper goes home at dusk; a fisherman is at sea before dawn; a watchman works at night. If someone is not where you expect, try another time of day.
  SAY <words> speaks aloud to everyone present. WHISPER <name> <words> is private.`),
  help('money', 'Money, shops and trade', ['money', 'coins', 'shop', 'shops', 'buy', 'sell', 'trade', 'bank', 'banks', 'haggle', 'price', 'market', 'duit', 'duits', 'backroom', 'back room', 'pawn', 'pawnbroker', 'redeem', 'pledge', 'pledges', 'outpost', 'merchant', 'merchants'],
    `The island's money is the **duit**, a small copper coin: every price is a plain count of duits. PURSE shows what you carry.
  LIST, what a shopkeeper sells. BUY <thing>, SELL <thing> (SELL ALL FISH and the like work too). VALUE <thing>, what they would give.
  HAGGLE, try for a better price; your Bartering skill and your standing with the seller decide.
  Cheap, common goods sell only by the **lot**, a tied bundle of ten, twenty or thirty (HELP BUNDLES).
  Shops buy only what they deal in, and pay less as you flood them. Prices differ from region to region (pepper is cheap in the hills and dear at the port) and change with events. MARKET shows what is dear and cheap where you stand.
  Some goods are **contraband**: cinnamon above all, a Crown monopoly. Honest merchants will not touch it. Others will.
  OFFER <thing> TO <player> FOR <price>, sell to another player. TRADE begins a full exchange.
  **Back rooms.** Some traders (not all) keep their rare and costly things off the counter, for customers they know. Buy **fifty things** from such a trader and get on good terms with them (talk to them, do them a service, GIVE them something they like: a quid of betel or a cup of coffee is welcome almost anywhere), and they will show you through. BACKROOM lists what is kept there; LIST tells you how far you have to go. Only a few back rooms hold the truly hard-to-find things, and their stock is small and slow to come again.
  **Pawnbrokers** lend ready money on a thing you are holding. PAWN <thing> gets you three parts in ten of its worth, and a ticket. REDEEM <thing> within seven days, for the loan and a quarter more, gets it back; after that the broker sells it. PLEDGES shows your tickets. A pawnbroker will also buy almost anything honest outright, and sells what was never redeemed.
  **Trading posts** stand where the roads leave the settled country: a caravan halt, a barter-shed at a frontier gate, a wayside rest-shed. They buy what the jungle, the pits and the sea give you (hides, horn, feathers, wax, rough stones, curios) and pay better for it than a town bazaar does.
  A **bank** (DEPOSIT, WITHDRAW, BALANCE) keeps your coin safe if you fall; what you carry in your purse is at risk. Every town of any size has a money-house, and your credit at one is good at all of them. A bank also keeps a strongbox for your things (HELP CONTAINERS).`),
  help('quests', 'Quests and bounties', ['quest', 'journal', 'task', 'bounty', 'work', 'job'],
    `People all over the island have work for you. TALK to them; if they have something, they will say so, and ACCEPT takes it on (DECLINE to refuse).
  QUESTS, your journal: what you have agreed to do, and how far along you are. QUEST <name> shows one in detail.
  When the work is done, go back to the one who asked. Some rewards offer a choice (CHOOSE <number>).
  ABANDON <quest>, give one up.
  BOUNTIES, notices posted for all comers: beasts to be killed, goods wanted. These change from day to day.
  Not everything worth doing is written down. Locked doors, odd inscriptions, old stories, things that only happen at night or at low tide: the island keeps a good many secrets for those who SEARCH, READ and ask questions.`),
  help('trades', 'Trades and vocations', ['trade', 'vocation', 'craft', 'crafting', 'make', 'recipes', 'jobs', 'hobby', 'hobbies', 'work', 'profession'],
    `Everything here is made by somebody, and you can be the somebody.
  RECIPES, what you know how to make. RECIPES <skill or word> lists them with what they need. MAKE <thing> makes it.
  Most work needs a **tool in your hand** and often a **workplace**: a fire to cook on, a forge, a workbench, a loom, a still, a kiln, a tanning vat, a lapidary wheel.
  **From the land**; FORAGE anywhere wild. Rooms show what can be worked: palms to CLIMB, cinnamon to PEEL, trees to CHOP, ore to MINE, clay to DIG, palms to TAP. Each needs its own tool.
  **Fishing**; HELP FISHING.  **Hunting and trapping**; HELP HUNTING.
  **Gems**; HELP GEMS (digging, washing, cutting, polishing, setting).
  **Farming**; HELP FARMING.  **Camp and tent**; HELP CAMPING.
  **Smithing and gunsmithing**, smelt ore at a forge, hammer out tools, blades and armour; build locks and barrels into firearms at a gunsmith's bench; roll your own cartridges.
  **Carpentry, tailoring, leatherwork**, planks, chests, bows and rods; cloth, clothes, nets and baskets; hides tanned into leather and leather into boots, packs and armour.
  **Cooking, brewing, medicine**, good food heals and strengthens; toddy becomes arrack in a still; the island's herbs make real remedies.
  **Building**; HELP BUILDING: whole communities raise bridges, rest-houses and wells together.
  Work well and your pieces come out **fine** or better: worth more, and better at their job.`),
  help('fishing', 'Fishing', ['fish', 'angling', 'rod', 'net', 'bait', 'reel'],
    `You need a rod or hand-line in your hand (or a cast net), and water with fish in it: a harbour, lagoon, river, tank, reef or the open sea.
  FISH, cast. Then wait: when you feel a tug, REEL at once. Big fish run and must be fought, keep REELing each time the line sings.
  **Bait** matters. Carry worms, dough, prawn, cut bait, a live minnow or squid, and the hook is baited for you. Different fish like different bait, and the big ones like the best.
  A **cast net** needs no bait and no waiting, but takes only small fry.
  Dawn and dusk are best; a rising tide helps on the coast. Better rods land heavier fish.
  Fish spoil in an hour or so: sell them, cook them, or salt and dry them.
  Each water holds one fish out of legend. The fishermen will tell you about them, if they like you.
  The **Fishermen's Derby** is held every few days: the heaviest single fish takes the purse. (EVENTS)`),
  help('hunting', 'Hunting, tracking and trapping', ['hunt', 'track', 'snare', 'trap', 'skin', 'bow', 'game'],
    `TRACK, read the ground for sign of game in the country around you.
  HIDE, then ATTACK from hiding, and your first blow or shot tells heavily. AIM steadies a shot.
  SKIN <carcass>, with a knife or any blade in hand, take the hide, meat and trophies. A proper skinning knife and a practised hand spoil less; bare hands only ruin the carcass.
  Common hides (snake, monitor, jackal, boar, deer) the traders take only in tied bundles of ten: BUNDLE 10 <hides>, then SELL BUNDLE. Rare skins — python, crocodile, leopard, bear — sell well by the piece.
  SNARE, set a snare on a game trail (jungle, forest, plain, field, swamp or hill). Fruit or grain in your pack baits it. CHECK it after a while. Snares can be made from vine and bamboo.
  Hides are tanned into leather at a tanning vat; sinew, horn, claw and tusk all have their uses.
  **Elephants belong to the Crown and the King**, and killing one is a hanging matter on both sides of the border. Tuskers are also considerably better at killing than you are.
  The **Great Hunt** comes round every few days: most head of game wins. (EVENTS)`),
  help('gems', 'Gems: digging, washing, cutting and setting', ['gem', 'gems', 'mining', 'lapidary', 'cut', 'polish', 'jewelry', 'jewellery', 'sapphire', 'wash', 'gravel', 'jeweler'],
    `The island's old name is Ratna-dvipa, the Island of Gems, and the stones are still in the river gravel for anyone who will dig.
  **Digging**, in gem country, DIG at a gravel bar or pit with a mammoty for baskets of *illam*, the gem gravel.
  **Washing**, carry the gravel to a river, take a gemming basket in your hand, and WASH. What stays in the basket when the mud is gone is yours. Most of it is crystal and garnet. Not all.
  **Knowing what you have**, a rough stone's quality is hidden until it is judged. VALUE it with a jeweller's loupe and some Appraisal, or pay a dealer to APPRAISE it, and remember the dealer wants to buy it cheap.
  **Cutting**, at a lapidary wheel, hold the rough and CUT <stone> [CABOCHON | FACET | BRILLIANT]. Finer cuts are worth more and waste more; hard stones and fine cuts need a skilled hand, and a slip can split the stone. Milky *geuda* is worthless until you HEAT it with charcoal and a blowpipe, then it may turn sapphire blue.
  **Polishing**; POLISH <stone> at the wheel, with polishing powder, up to three times.
  **Setting**, with jeweller's tools, MAKE a gem-set ring, pendant, bangle or earrings: hold the stone you mean to use. The finished piece carries the stone's virtues, every kind of gem lends something different to the wearer.
  **Pearls** come from the oyster banks off Mannar: DIVE with a sink-stone, and OPEN what you bring up with a knife.`),
  help('farming', 'Farming', ['farm', 'plant', 'crop', 'crops', 'seed', 'seeds', 'harvest', 'water', 'paddy'],
    `Look for tilled farmland with fallow plots. Carry a mammoty (a hoe), hold the seed, and PLANT <seed>.
  WATER your plots (with a water pot) and TEND them (weed and firm) while they grow. Each visit improves the crop; rain helps too.
  The room shows how your crop is coming on. When it is ripe, HARVEST. Leave it too long and it rots.
  Every crop has its season: plant paddy with the rains. Out of season things grow slowly.
  Chillies, brinjal and onions are quick; paddy, ginger and cotton take longer; betel and pepper vines are slow and valuable, and want an experienced hand.
  As your Farming improves you can keep more plots at once, and your harvests are heavier. Seeds are sold by village traders, and a harvest often gives back seed for the next planting.`),
  help('camping', 'Camping, tents and fire', ['camp', 'tent', 'fire', 'campfire', 'sleep', 'rest', 'shelter', 'pitch'],
    `Away from the towns there is no inn. You carry your roof with you.
  CAMPFIRE, build a fire (firewood, and a tinderbox to light it). A fire gives light, warmth, a place to cook, and keeps some beasts off.
  PITCH, put up the shelter or tent you carry. A palm-leaf lean-to lasts a night; a canvas tent some days; each sleeps a certain number and has a chest for your gear. STRIKE takes it down again.
  REST, SIT and SLEEP restore you; under cover they restore you much faster, and you wake **rested**.
  Sleep in the open in the wet and you risk a chill or a fever. Tents can be made (see RECIPES), from a simple shelter to an officer's marquee.
  Members of your party may share your tent.`),
  help('building', 'Building together', ['build', 'construction', 'project', 'projects', 'contribute', 'bridge'],
    `Some things are too big for one pair of hands: a bridge, a rest-house, a village well, a watch-tower. These are **works**, and everyone can share in them.
  PROJECTS, works under way where you stand, and what they still need.
  CONTRIBUTE <material>, give timber, stone, mortar, tiles or whatever is wanted.
  BUILD, put in labour at the site (a hammer, saw or trowel in hand helps, and your Construction skill grows).
  When a work is finished the whole island hears of it, everyone who helped is rewarded according to their share, and the world is changed for good: a new road opens, a new service appears.
  The materials themselves can be made: planks from timber, bricks and tiles in a kiln, mortar from burnt coral lime, stone from the quarry.`),
  help('games', 'Games and riddles', ['game', 'play', 'pancha', 'olinda', 'riddle', 'riddles', 'gamble', 'cowrie', 'theravili'],
    `In the evenings the island plays.
  PLAY <game>, when you are with someone who plays. You may put up a stake.
  **Pancha keliya**, a race game played with cowrie shells for dice. THROW the shells, and bring your pieces home before your opponent.
  **Olinda keliya**, the sowing game, played with red olinda seeds in a board of holes. SOW from one of your holes; capture what you can.
  **Theravili**, riddles. A riddler asks; you ANSWER. HINT if you are stuck. Each riddler has many, and there are prizes of a kind for those who answer them all.
  RESIGN gives up a game. Winning improves your Gaming skill, and the regulars think better of you for a good game, win or lose.`),
  help('events', 'Festivals, contests and the news', ['event', 'festival', 'competition', 'contest', 'calendar', 'news', 'rumors', 'records', 'scores'],
    `The island keeps a calendar, and something is nearly always about to happen.
  EVENTS, what is happening now, and what is coming.
  SCORES, the standings in any contest now running. RECORDS, the all-time boards: heaviest fish, finest gem, most discoveries and more.
  NEWS, the talk of the island: deeds done by other players, rumours, prices, bounties.
  Regular contests include the Fishermen's Derby, the Great Hunt, the Gem Rush, the Spice Fair, the Craftsmen's Fair, the Tourney of Honour and the Grand Melee; there are nights of riddles and of cowries.
  Holy days (Poya at every full moon, the New Year in Bak, Vesak, Deepavali) bring their own blessings.
  And some things nobody plans: the shoals run, a fleet comes in, a rogue elephant takes to a road. Listen to what people are saying.`),
  help('players', 'Other players', ['player', 'party', 'group', 'chat', 'tell', 'pvp', 'duel', 'multiplayer', 'friends', 'channels', 'invite', 'invitation', 'invitations', 'account'],
    `You are not alone here. WHO lists who is in the world.
  **Talking**; SAY to the room; SHOUT to the neighbourhood; TELL <name> <message> privately anywhere (REPLY answers); OOC for out-of-character chat to everyone. CHANNELS turns channels on and off. EMOTE <action> and the SOCIALS (BOW, SMILE, LAUGH...) do the rest.
  **Parties**; PARTY INVITE <name>, PARTY ACCEPT. Members share experience from a fight when together, can share a tent, and have their own channel (PT <message>). ASSIST joins a friend's fight. FOLLOW <name> to travel together.
  **Trade**; GIVE things freely; OFFER <thing> TO <name> FOR <price> to sell; TRADE for a full exchange both sides must agree.
  **Duels**; DUEL <name> issues a formal challenge; if they ACCEPT, you fight until one yields or falls. Nothing is lost but pride, and both of you gain or lose standing on the duelling board.
  **Lawless ground**, in a few wild places anyone may attack anyone. You will be warned when you enter one.
  **Manners**; IGNORE <name> silences someone. REPORT <name> <reason> brings a keeper's attention to real abuse.
  **Bringing a friend**, new players come by invitation. Open the character panel (☰) and press Invite a friend, or choose Account and invitations where you pick your character: each link you make there creates one account, once, and can be copied or sent by e-mail, text or chat. (Where only the keepers invite, ask them.)`),
  help('world', 'Time, weather and the island', ['time', 'weather', 'day', 'night', 'season', 'monsoon', 'tide', 'moon', 'calendar', 'climate'],
    `TIME, the hour, the date, the weather, the moon and the tide.
  A day passes in about an hour of play. Night is dark outside the towns; many creatures and some people only come out then, and some shops are shut.
  The year has two monsoons: the south-west (Yala), which soaks the wet zone and the hills from Vesak onward; and the north-east (Maha), which fills the tanks of the dry north and east.
  Rain soaks you, swells the rivers, puts out fires and spoils powder; heat on the dry plains can strike you down; the high hills are cold at night.
  The moon is full on the 14th of every month (Poya) and dark on the 28th. Tides rise and fall twice a day, and a few places can only be reached at low water.
  The island's four countries: the wet south-west of cinnamon, coconut and gems; the high hills of the Kandyan kingdom; the dry north of palmyra, tanks and ruined cities; and the east coast of lagoons, harbours and jungle.`),
];

export const living: ContentPack = { crops, riddles, events, help: helpTopics };
