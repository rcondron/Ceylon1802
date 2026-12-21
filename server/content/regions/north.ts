import type { ContentPack, CreatureDef, ItemDef, NodeDef, RecipeDef, RegionDef, RoomDef } from '../../engine/types';
import { creature } from '../core/creatures';
import { drink, food, item, mat, medicine, tool, weapon, wear } from '../kit';
import { northPeople, northQuests } from './north_people';

/**
 * The Pearl Coast and Jaffnapatam, 1802: the dry north-west of the island and the Tamil north.
 * Beyond Chilaw the coconuts stop and the thorn begins. Puttalam rakes salt for a kingdom that
 * has none; Pomparippu is lakes, deer and bear; and off Aripo lie the pearl banks, which make
 * a city of forty thousand people on an empty beach whenever the Government opens them. North
 * again is Mannar on its strait, with Arab baobabs and a Dutch fort; inland, the drowned works
 * of the old kings in the forest of the Vanni; and across the lagoon the palmyra country of
 * Jaffna, where the Dutch built their best fort and every garden is watered from a well.
 */

const region: RegionDef = {
  id: 'north',
  name: 'The Pearl Coast and Jaffnapatam',
  desc: 'The dry north: the salt pans of Puttalam, the lakes of Pomparippu, the pearl banks off Aripo, Mannar on its strait, the lost tanks of the Vanni, and across the lagoon the forts, temples and tobacco gardens of Jaffna.',
  level: [12, 22],
  climate: 'dry',
  faction: 'pearlers',
  infirmary: 'north_puttalam',
  ambient: [
    'The wind is hot and dry and smells of salt, and it does not stop.',
    'A palmyra palm rattles its stiff fans overhead, like somebody shuffling cards.',
    'The light here is white and flat, and every shadow has a hard edge.',
    'A kite hangs on the wind, quite still, with its forked tail working.',
    'Far off, a line of bullocks goes along the skyline under a cloud of its own dust.',
    'Thorn scrub ticks and creaks in the heat.',
  ],
};

const creatures: CreatureDef[] = [
  creature('north_saw_scale', 'saw-scaled viper', 14, 'territorial', 'A small, sand-coloured snake no longer than a forearm, coiled in a double loop and rubbing its own flanks together with a sound like water on a hot pan. It is the commonest snake of the dry north and the worst-tempered in the island: it does not warn twice, and it does not run.',
    {
      damageType: 'venom', tags: ['beast', 'snake'], keywords: ['viper', 'snake', 'saw-scale', 'surattai', 'pambu'],
      attacks: [{ name: 'strike', dmg: [10, 19], type: 'venom', status: ['poison', 60, 0.55], msg: '{creature} throws itself at {target} from the sand, quicker than the eye' }],
      loot: [{ item: 'snake_fang', qty: [1, 2] }], skin: [{ item: 'snake_skin' }],
    }),
  creature('north_poacher', 'pearl poacher', 16, 'pack', 'A lean, long-chested man, oiled from head to foot, with a net-bag at his waist and a short knife in his teeth. He dives the closed banks by night for another man’s profit, and what he risks for it is the whipping-post at Aripo; so he does not mean to be described.',
    {
      tags: ['human'], damageType: 'pierce', coins: [18, 60], flee: 0.12, keywords: ['poacher', 'diver', 'thief', 'man', 'robber'],
      nocorpse: true, death: 'The poacher drops what he is holding, shows you both his empty hands, and goes backward into the dark; and you hear him running.',
      attacks: [
        { name: 'oyster knife', dmg: [11, 21], type: 'pierce', status: ['bleeding', 20, 0.25], msg: '{creature} comes in low at {target} with a short stiff knife' },
        { name: 'sink-stone', dmg: [10, 18], type: 'crush', weight: 0.5, status: ['stunned', 2, 0.15], msg: '{creature} swings a stone on a rope’s end at {target}' },
      ],
      loot: [{ item: 'pearl_oyster', qty: [2, 6], chance: 0.7 }, { item: 'seed_pearl', qty: [1, 3], chance: 0.4 }, { item: 'pearl', chance: 0.06 }, { item: 'oyster_knife', chance: 0.1 }, { item: 'betel_quid', qty: [1, 2], chance: 0.4 }],
    }),
  creature('north_wrecker', 'strand wrecker', 19, 'pack', 'A broad man in a wet loincloth with a boat-hook on his shoulder and a cudgel through his waist-string. When a dhoni goes on the sands he is there before the crew have waded ashore, and on a moonless night he has been known to hang a lantern on a palmyra to help one do it.',
    {
      tags: ['human'], damageType: 'pierce', coins: [25, 80], flee: 0.1, keywords: ['wrecker', 'raider', 'man', 'robber', 'thief'],
      nocorpse: true, death: 'The wrecker throws down his boat-hook, wades out to his waist, and swims for a catamaran that was not there a moment ago.',
      attacks: [
        { name: 'boat-hook', dmg: [13, 24], type: 'pierce', status: ['bleeding', 20, 0.25], msg: '{creature} hooks at {target} with the iron of his boat-hook' },
        { name: 'cudgel', dmg: [12, 21], type: 'crush', weight: 0.6, status: ['stunned', 2, 0.2], msg: '{creature} brings a palmyra cudgel down at {target}' },
      ],
      loot: [{ item: 'coir_rope', chance: 0.5 }, { item: 'arrack', chance: 0.3 }, { item: 'cotton_cloth', chance: 0.15 }, { item: 'silver_ducatoon', chance: 0.12 }, { item: 'herbal_tonic', chance: 0.2 }],
    }),
  creature('north_dugong', 'dugong', 10, 'passive', 'A great, slow, grey beast the length of a canoe, with a blunt bristled muzzle and a tail like a whale’s, grazing the sea-grass on the bottom and coming up every few minutes to breathe with a sigh. The cow holds her calf against her with one flipper. Sailors who have been long at sea call these creatures mermaids, which says more about the sailors.',
    { tags: ['beast', 'sea'], keywords: ['dugong', 'sea-pig', 'sea-cow', 'mermaid', 'avulia'], protected: 'She turns one small, mild eye on you and goes on grazing. The divers will not have the sea-pig hurt: they say the banks fail for seven years where one has been killed. You let her be.' }),
  creature('north_grey_widow', 'the Grey Widow', 22, 'boss', 'She comes up out of the blue water past the edge of the bank without any hurry at all: sixteen feet of shark, slate-grey above and white below, with a head as blunt as a ship’s bitt and one fin split by an old harpoon. The divers gave her the name. She has made three of their wives entitled to it.',
    {
      article: '', keywords: ['widow', 'shark', 'grey', 'fish', 'sura'], tags: ['beast', 'sea', 'shark'], damageType: 'bite', armor: 4, tough: 2.4, worth: 4,
      attacks: [
        { name: 'bite', dmg: [19, 34], type: 'bite', status: ['bleeding', 30, 0.5], msg: '{creature} rolls half over, and her jaws close on {target}' },
        { name: 'ram', dmg: [16, 28], type: 'crush', weight: 0.6, status: ['stunned', 3, 0.3], msg: '{creature} comes up from underneath and strikes {target} like a thrown log' },
        { name: 'rasping flank', dmg: [14, 24], type: 'slash', weight: 0.5, status: ['weakened', 20, 0.35], msg: '{creature} drags her whole length past {target}, and her hide takes the skin off like a rasp' },
      ],
      loot: [{ item: 'north_widow_tooth' }, { item: 'shark_tooth', qty: [4, 8] }, { item: 'shark_skin', qty: 2 }, { item: 'great_pearl', chance: 0.5 }, { item: 'pearl', qty: [1, 3] }],
      nocorpse: true,
      death: 'The Grey Widow rolls, shows a belly as white as a sail, and goes down slowly into the blue, turning as she sinks. Something bright comes loose from her and drifts up past you: a diver’s net-bag, years old, with the cord bitten through. The sea over the bank is only the sea again.',
    }),
];

const items: ItemDef[] = [
  food('north_pinattu', 'slab of palmyra leather', 0.2, 4, 10, 'Pinattu: the orange pulp of the ripe palmyra fruit, spread on mats and dried in the sun, layer upon layer, until it is a tough, sweet, fibrous sheet that keeps for a year. A man can walk from Jaffna to Mannar on a roll of it.', { stack: 20, lot: 10, keywords: ['pinattu', 'leather', 'slab', 'palmyra'], plural: 'slabs of palmyra leather' }),
  drink('north_palmyra_toddy', 'pot of palmyra toddy', 1.0, 5, 16, 'Sap drawn at dawn from the flower-spathe of a palmyra, eighty feet up, and already working by the time it reaches the ground: thin, sour-sweet and cloudy, in a pot of black clay.', { keywords: ['toddy', 'pot', 'kallu', 'palmyra'], plural: 'pots of palmyra toddy' }),
  mat('north_chaya_root', 'bundle of chaya root', 0.3, 6, 'Thin, wiry, orange-barked roots as long as a hand, dug out of pure sea-sand. Boiled, they give the red of the Coromandel painted cloths: a red that washing only makes brighter, and for which the Dutch Company once kept a whole caste of diggers at work.', ['dye'], { stack: 30, lot: 10, keywords: ['chaya', 'root', 'roots', 'dye', 'bundle'], plural: 'bundles of chaya root' }),
  mat('north_red_cloth', 'bolt of chaya-red cloth', 2.0, 85, 'Jaffna cotton dyed with chaya root to a deep, even, brick-dust red that will outlast the cloth itself.', ['cloth'], { stack: 10, keywords: ['cloth', 'bolt', 'red', 'chaya-red'], plural: 'bolts of chaya-red cloth' }),
  medicine('north_madhu_earth', 'packet of Madhu earth', 0.1, 20, { verb: 'apply', heal: 12, cures: ['poison'], msg: 'You wet a pinch of the red earth and press it on the bite, as the pilgrims do. The burning draws slowly back toward the wound.' },
    'A pinch of red earth from the floor of the forest shrine at Madhu, folded in a leaf and tied with thread. People of every religion in the north carry it against the bite of a snake, and the keeper of the shrine will not take money for it.', { stack: 10, keywords: ['earth', 'packet', 'madhu'], plural: 'packets of Madhu earth' }),
  wear('north_shark_charm', 'shark-binder’s charm', 'neck', 0, 0.05, 60, 'A strip of palm-leaf written over with a pointed iron, rolled tight, and sealed in a little tube of copper on a cord. The sea-binders of the pearl coast sell one to every diver before the boats go out. No diver has ever been heard to say that it does not work; those who might have said so are not available.', { skillBonus: { diving: 2 }, keywords: ['charm', 'amulet', 'tube', 'shark-charm'] }),
  item('north_ola_almanac', 'palm-leaf almanac', 'book', 0.3, 240, 'A year’s almanac cut on forty strips of palmyra leaf and strung between two slips of wood: the days that are fortunate for ploughing, for sowing, for setting sail and for marrying, the eclipses, and the hour at which the sun enters each house. In Jaffna nobody of sense digs a well without consulting one.', {
    tags: ['book'], skillBonus: { farming: 3, navigation: 2 }, keywords: ['almanac', 'panchangam', 'ola', 'book', 'leaves'],
    read: 'The letters are cut with an iron style and rubbed black with lamp-soot. You cannot follow the reckoning, but the pandit has ruled a margin down each leaf and put the gist there in a plainer hand: “Sow tobacco after the first rain of the north-east wind, not before.; The eleventh day of the waxing moon: fortunate for setting a keel, unfortunate for debts.; Let no boat cross the bar on the day the sun changes his house.; An eclipse of the moon in the month of Chithirai: wells dug in that fortnight will be brackish.”',
  }),
  item('north_tobacco_bale', 'bale of Jaffna tobacco', 'misc', 6.0, 60, 'Forty pounds of cured leaf, black, gummy and strong, pressed into a bale and sewn up in palmyra matting with a broker’s mark in red. It is grown for the Raja of Travancore, who takes the whole crop of the peninsula by treaty and will have no other.', { tags: ['tobacco'], keywords: ['bale', 'tobacco', 'leaf'], plural: 'bales of Jaffna tobacco' }),
  item('north_poachers_tally', 'poachers’ tally-cord', 'misc', 0.1, 0, 'A length of coir twine, knotted in the divers’ way: a knot for each basket of oysters, a double knot for each night. There are eleven double knots. Tied into the end of it is a strip of palm-leaf scratched with the mark that a boat-owner paints on his own stem-post, so that his oysters shall not be mixed with another man’s.', { bound: true, keywords: ['tally', 'cord', 'tally-cord', 'twine', 'knots'] }),
  weapon('north_fish_spear', 'Mannar fish-spear', 'polearms', [9, 19], 'pierce', 3.1, 5.0, 1000, 'A seven-foot shaft of tough areca with three barbed prongs of iron lashed to the head: the spear the men of the strait throw from the bow of a canoe at seer-fish, rays and, when they must, at sharks.', { level: 14, w: { twoHanded: true }, keywords: ['spear', 'fish-spear', 'trident', 'prongs'] }),
  weapon('north_company_pistol', 'brass-barrelled Company pistol', 'firearms', [17, 35], 'shot', 2.9, 2.6, 2400, 'A sea-service pistol of the Dutch Company: a short barrel of brass, belled a little at the muzzle so that it can be loaded in a rolling boat, a stock of dark walnut, and on the lock-plate the letters V O C with a small J above them for Jaffnapatam. It has lain a long time in dry sand, and wants nothing but oil.', { level: 16, unique: true, article: 'the', keywords: ['pistol', 'company', 'brass', 'gun'] }),
  tool('north_divers_knife', 'pearl-diver’s horn knife', ['knife', 'oyster_knife'], 0.3, 900, 'A diver’s knife with a short, thick, leaf-shaped blade and a grip of black buffalo horn, worn hollow by three generations of the same thumb. A hole is drilled through the grip for a wrist-cord. The divers of Mannar give such a knife to a son when he first reaches the bottom, and to a stranger almost never.', { unique: true, article: 'the', skillBonus: { diving: 4 }, keywords: ['knife', 'horn', 'divers', 'blade'] }),
  wear('north_widow_tooth', 'tooth of the Grey Widow', 'neck', 0, 0.2, 1800, 'A single tooth as long as a finger, triangular, saw-edged and very slightly hooked, bored at the root and hung on a cord of plaited coir. It came out of the jaw of the shark that held the pearl banks of Aripo for six seasons. Divers who see it at your neck make room for you in the boat.', { level: 20, unique: true, article: 'the', bonus: { strength: 2 }, skillBonus: { diving: 3 }, keywords: ['tooth', 'widow', 'shark', 'necklace'] }),
  wear('north_binders_cord', 'sea-binder’s knotted cord', 'wrist', 1, 0.1, 1900, 'A wrist-cord of black thread with seven knots in it, each tied over a grain of something and each a different knot. It is the working cord of a hereditary shark-binder of the pearl coast: the thing he holds in his hands on the beach, all day, while the divers are down. It has been wet with sea-water so often that it is as stiff as wire.', { level: 20, unique: true, article: 'the', bonus: { willpower: 2 }, skillBonus: { diving: 3, fishing: 3 }, keywords: ['cord', 'knots', 'binder', 'thread'] }),
  wear('north_alli_pearl', 'black pearl of Alli Rani', 'ears', 0, 0.05, 2200, 'A pearl the size of a hazel-nut and the colour of a rain-cloud, with a green fire in it when it is turned, hung from a hook of soft red gold of a pattern nobody now makes. If the ballad is to be believed, it was in the ear of a queen who would marry nobody, when this coast still sold horses to kings.', { level: 15, unique: true, article: 'the', bonus: { presence: 2, luck: 1 }, keywords: ['pearl', 'black', 'ear-drop', 'alli', 'earring'] }),
  wear('north_naga_ring', 'seven-hooded naga ring', 'finger', 0, 0.05, 1900, 'A ring of dark bronze, thick and very old, with a cobra of seven hoods raised upon it: the guardian that the old tank-builders set at every sluice. Whoever wore it had the opening and shutting of a great water, and the feeding of ten thousand fields.', { level: 16, unique: true, article: 'the', bonus: { endurance: 2 }, skillBonus: { construction: 3, farming: 2 }, keywords: ['ring', 'naga', 'cobra', 'bronze'] }),
  item('north_valampuri', 'right-whorled chank', 'treasure', 1.6, 3200, 'A chank shell as white as milk and as heavy as a stone; but where every other chank in the sea opens to the left, this one opens to the right. The divers call it valampuri. One is found in a hundred thousand. Kings pour the water of their anointing from such a shell, and a temple that owns one does not show it to strangers.', { unique: true, article: 'the', tags: ['shell', 'chank', 'curio'], keywords: ['chank', 'valampuri', 'shell', 'conch', 'right-whorled'] }),
  item('north_bank_warrant', 'warrant of the Pearl Banks', 'book', 0.1, 600, 'A sheet of Government paper under the Superintendent’s seal, appointing the bearer an Inspector of the Banks, “to go on board any boat whatsoever at the Fishery, to examine her tally, and to be assisted by all Officers Civil and Military.” On the pearl coast this is a paper that boat-owners read standing up.', {
    unique: true, article: 'the', tags: ['book'], skillBonus: { diplomacy: 3, bartering: 3 }, keywords: ['warrant', 'paper', 'commission', 'seal'],
    read: '“BY the Superintendent of the Pearl Fishery at Aripo, in the Island of Ceylon.; KNOW ALL MEN that the Bearer hereof is appointed an INSPECTOR OF THE BANKS during the pleasure of Government; and is hereby authorised to go on board any Boat whatsoever at the Fishery, by day or by night, to examine her Tally, her Stones and her Baskets, and to count her Divers; and all Officers Civil and Military, Tindals, Headmen and Peons are required to be aiding and assisting. Given under my hand and seal at the Doric, in the year 1802.; S. RUDD.” Below, in another ink and a hastier hand: “No salary attaches to this appointment.”',
  }),
];

const rooms: RoomDef[] = [
  // ─────────────────────────────── Puttalam and the salt ───────────────────────────────
  {
    id: 'north_puttalam_road', region: 'north', title: 'The Edge of the Dry Country', terrain: 'road', xy: [0, 0],
    ambient: ['A pingo-bearer goes by at a trot with two baskets of salt, leaving a white dribble on the road.', 'A wood-apple drops in the scrub with a knock like a stone.', 'Peafowl are calling somewhere off the road, like cats in a well.'],
    desc: 'North of Chilaw the road crosses a river on a ferry of two canoes lashed together, and on the far bank the country changes as if a line had been ruled. The coconuts stop. In their place stand palmyras, black, straight and rattling, each alone in a plain of thorn and grey sand; the villages are a day apart; and the wells are deep, and matter. This is the dry country, which gets its rain in two months of the year and remembers it for the other ten. The road runs on north to Puttalam, plainer and whiter at every mile. Southward lie the ferry and the green coast.',
    descNight: 'The palmyras stand up against the stars like a fleet of masts, and the sand of the road is the only pale thing under them. A jackal is trying its voice somewhere east. The road goes north to Puttalam; the ferry lies south.',
    exits: { north: { to: 'north_puttalam', stamina: 3 } },
    details: {
      palmyras: 'A straight black trunk, sixty or eighty feet of it, with a mop of stiff fans at the top. The northern people get from this one tree their drink, their sugar, their rafters, their fences, their writing-paper and, in a bad year, their bread.',
      ferry: 'Two dug-out canoes with a platform of sticks between them, poled by an old man who has never been observed to hurry and has never lost a passenger.',
      thorn: 'Low grey scrub armed at every joint, with a few stunted trees standing in it. Game paths run through it like tunnels.',
      wells: 'Ringed with coral-stone and forty feet deep, with a sweep of palmyra trunk to raise the bucket. A village is exactly as large as its well allows.',
    },
    nodes: ['palmyra_palms', 'wood_apple_trees', 'deadfall', 'cashew_trees'],
    spawns: [{ creature: 'jackal', max: 1, respawn: 500 }, { creature: 'hare', max: 1, respawn: 300 }, { creature: 'spotted_deer', max: 1, respawn: 400 }, { creature: 'peafowl', max: 1, respawn: 400 }],
    discover: ['The edge of the dry country', 40],
  },
  {
    id: 'north_puttalam', region: 'north', title: 'Puttalam: the Salt Town', terrain: 'town', flags: ['safe', 'market', 'inn', 'bank'], stations: ['fire'], xy: [0, 1],
    ambient: ['Pack-bullocks are being loaded in the yard, and each grunts in turn as the second bag goes on.', 'A muezzin calls from the little mosque by the water, and the bazaar goes quiet for the length of a breath.', 'A clerk is weighing salt on a beam-scale as tall as himself, and three men are watching the pointer.'],
    desc: 'Puttalam is one street of mud and coral-stone along the edge of a lagoon so wide that the far shore is a line of haze. It has a small earth fort with four guns, a mosque, a customs shed, and a yard where the pack-bullocks of the Kandyan carriers stand in hundreds; for this is the mouth through which a whole kingdom is fed its salt. Everything here is white with it: the road, the bullocks’ flanks, the eyebrows of the clerks. The traders are Moors to a man, and keep their accounts in Tamil and their word in any language. A rest-house stands at the north end of the street, the salt-store and the tide-waiter’s office by the water. The Chilaw road goes south, the pans lie west along the shore, and a cart-track leads north into the wild country of Pomparippu.',
    descNight: 'Lamps burn in the open shop-fronts, and the bullocks in the yard are a field of horns and patient breathing. The lagoon is a sheet of dull silver with one fishing-light on it. The road goes south, the pans west, the track north.',
    exits: {
      south: { to: 'north_puttalam_road', stamina: 3 },
      west: 'north_salt_pans',
      north: { to: 'north_pomparippu', stamina: 6, msg: 'You follow the cart-track north out of the town. Within a mile the last garden is behind you, and the thorn closes in on both sides.' },
    },
    details: {
      fort: 'A square of earth banks faced with coral, with a thatched barrack inside and a flagstaff. The Dutch built it to watch the salt, and the English keep a serjeant’s guard in it for the same reason.',
      yard: 'An acre of trodden dung and salt, with a well in the middle. The carriers come down from the hills by the Kurunegala road, seven days’ march, and go back with two bags of salt to a beast.',
      mosque: 'Whitewashed, low, with a tank for washing before it and a row of sandals at the door.',
      'salt-store': 'A long godown of coral-stone with a thatch, the doors sealed with the Government’s wax. Salt is a monopoly of the Crown, as it was of the Company and of the kings before them: whoever holds the pans holds the hills by the throat.',
      lagoon: 'Twenty miles long and so shallow that the dhonis are poled half-way across it. Its western shore is the long spit of Calpentyn.',
    },
    nodes: ['coconut_palms'],
    discover: ['Puttalam, the salt town', 50],
  },
  {
    id: 'north_salt_pans', region: 'north', title: 'The Great Leways', terrain: 'beach', xy: [-1, 1],
    ambient: ['A line of women goes along a bund with baskets on their heads, each walking in the wet footprints of the one before.', 'Flamingos stand far out in the brine, a long smear of pink, all facing the same way.', 'The crust cracks under a raker’s feet with a sound like thin ice.'],
    desc: 'West of the town the shore of the lagoon has been cut into hundreds of shallow beds, each a few yards square and walled with a bank of grey clay, and the sea is let into them at the spring tides and left to the sun. They are called leways. In the hot months the water in them goes from green to rose to a crust of blinding white, and then the rakers come, men and women together, and scrape the salt into heaps, and carry it to the stores before a shower can undo a season’s work. The glare is like a blow. Heaps of salt stand along the bunds under thatches of palmyra leaf, each with the Government’s mark pressed into its side with a wooden stamp. The town lies east. At the water’s edge a flat-bottomed boat takes passengers across the lagoon to Calpentyn, on the western spit.',
    descNight: 'The pans lie under the moon like a floor of dull glass laid in squares, and the heaps along the bunds are as white as tents. A watchman’s fire burns by the store. The town is east; the ferry to Calpentyn waits at the water’s edge.',
    exits: {
      east: 'north_puttalam',
      west: { to: 'north_kalpitiya', stamina: 2, msg: 'You take a place in the flat-bottomed boat. Two men pole it out across the lagoon, then hoist a brown sail no bigger than a bed-sheet, and in an hour the long sand-spit of Calpentyn comes up out of the haze with a fort on the end of it.' },
    },
    details: {
      beds: 'The first beds are deep, and the water in them only sea-water. It is run on from bed to bed as it thickens, and in the last and shallowest the salt falls out of it in a night, in flat crystals as large as a thumbnail.',
      heaps: 'Each is the height of a man and thatched like a hut. A stamp has been pressed into the wet salt all round the base, so that nobody can take a basketful without breaking the pattern.',
      flamingos: 'Thousands of them, at certain seasons, sieving the brine with their bent beaks. When they rise, the whole lagoon seems to lift a pink sleeve.',
      rakers: 'They work bent double, with a wooden rake and a basket, their legs white to the knee and cracked with salt. Their hire is paid in a measure of what they rake.',
    },
    nodes: ['salt_pan', { node: 'clay_bank', desc: 'Beyond the last beds the lagoon shore is a bank of smooth grey clay, the stuff the leways are walled with.' }, 'tideline'],
    spawns: [{ creature: 'land_crab', max: 2, respawn: 240 }],
    discover: ['The salt pans of Puttalam', 40],
  },
  {
    id: 'north_kalpitiya', region: 'north', title: 'Calpentyn: the Fort on the Spit', terrain: 'village', flags: ['safe', 'water'], stations: ['fire'], fish: 'lagoon', xy: [-2, 1],
    ambient: ['A woman turns split fish on a rack, one after another, with a flick like dealing cards.', 'A dhoni comes up to the beach with her sail rattling down, and boys wade out to her.', 'The smell of drying fish arrives on the wind, considers you, and stays.'],
    desc: 'The western shore of the lagoon is a spit of sand thirty miles long and nowhere two miles wide, with the open sea beating on its other side; and near its northern end the Dutch built a fort of coral-stone to command the passage. It is still there, square and yellow, with a belfry over the gate and the Company’s cipher cut on the pediment. Under its walls is a village that lives by fish. Racks of palmyra stalks stand along the whole beach, and on them, split and salted and turning slowly from silver to the colour of old boards, hang more fish than you would have supposed the sea contained. Catamarans lie hauled up in rows. A track goes south along the spit toward the shrine at Talawila; the boat for Puttalam lies at the lagoon beach to the east.',
    descNight: 'The fort is a block of darkness with one lamp in the gate. Along the beach the fish-racks stand empty in rows, like the frames of unfinished huts, and the surf on the seaward side sounds through the palms. The track goes south; the ferry lies east.',
    exits: {
      east: { to: 'north_salt_pans', stamina: 2, msg: 'You wade out to the flat-bottomed boat. The lagoon is so shallow that the polemen walk her half the way, and you come ashore among the salt-heaps of Puttalam.' },
      south: { to: 'north_talawila', stamina: 4 },
    },
    details: {
      fort: 'Four walls of coral-stone and lime, each two hundred feet long, with a single gate. Over the gate is a pediment carved with two elephants, a palm tree between them, and the letters V O C. It was built to stop the King of Kandy trading with anybody but the Company, and it did.',
      racks: 'Seer, shark, ray, and the small silver fish that come into the lagoon in clouds. A fish split in the morning, salted, and hung in this wind is as hard as a shingle by the third evening, and will keep until it is wanted in Kandy.',
      catamarans: 'Three logs pinned together and turned up at the bow. They cannot be upset, having no inside to fill, and the men who sail them come home sitting in water to the waist.',
      church: 'A small Dutch church inside the fort wall, shuttered, with gravestones for a floor. Captains, their wives, and a great many of their children.',
    },
    nodes: ['tideline', 'coconut_palms', 'driftwood'],
    spawns: [{ creature: 'land_crab', max: 2, respawn: 240 }],
    discover: ['The Dutch fort at Calpentyn', 45],
  },
  {
    id: 'north_talawila', region: 'north', title: 'Talawila: the Shrine on the Sands', terrain: 'beach', flags: ['safe', 'sacred'], xy: [-2, 0],
    ambient: ['The surf comes in on the seaward beach with a long, slow, sliding roar.', 'A family of pilgrims is cooking rice in the lee of a dune, and a child is asleep on a bundle.', 'Candle-flames lean all together when the wind comes through the door.'],
    desc: 'Half a day down the spit, where there is nothing else at all but sand, sea and wind-bent scrub, stands a small church with a thatched roof and walls of whitewashed coral, and before it a wooden cross as tall as a mast. It is the shrine of Saint Anne. The fishing people of the whole western coast come to it on foot, in the season of the feast, by tens of thousands, and camp in the dunes; and they are not all Catholics, for the saint is held to listen to anybody. On an ordinary day there are a dozen pilgrims, a sacristan asleep on the step, and the sea. Inside, before a small dark statue, stands an iron rack thick with the wax of years. The track goes north to Calpentyn.',
    descNight: 'One lamp burns inside the church, and its light lies in a yellow bar across the sand through the open door. The cross stands black against the stars. The surf is very loud. The track goes north.',
    exits: { north: { to: 'north_kalpitiya', stamina: 4 } },
    details: {
      cross: 'A ship’s spar set in a cairn of coral blocks, with a cross-piece lashed and pegged. Rags, ribbons and little boats carved of pith are tied to it as high as a man can reach.',
      statue: 'A wooden figure a foot high, black with age and lamp-smoke: a woman with a child standing at her knee. The story is that it was found under a tree here by a man who had lost everything, and that he was told in a dream to build over the place.',
      dunes: 'White sand held together by a creeper with purple flowers. In the season of the feast every hollow has a family in it.',
      offerings: 'Hung on the wall beside the statue: silver fish, silver boats, a silver leg, a baby’s cap. Each is a promise kept.',
    },
    features: [
      { id: 'candle_rack', name: 'iron candle-rack', keywords: ['rack', 'candle-rack', 'candles', 'candle', 'stand'],
        desc: 'A stand of wrought iron before the statue, with spikes for forty candles and the wax of ten thousand others run down it in a frozen fall. Any pilgrim may add one. (With a candle in your hand, you could LIGHT A CANDLE AT THE RACK.)',
        actions: [
          { verbs: ['light', 'offer', 'place', 'put'], item: 'candle', consume: true, cooldown: 3600,
            do: [{ msg: 'You light your candle from one that is already burning, as the custom is, and press it down upon a spike. The small flame stands up straight. Behind you the door is full of the noise of the sea; in here, for as long as the candle lasts, there is somebody keeping your place.', roomMsg: '{name} lights a candle before the statue of Saint Anne.', status: ['blessed', 1800] }] },
        ] },
    ],
    nodes: ['driftwood'],
    discover: ['The shrine of Saint Anne at Talawila', 60],
  },

  // ─────────────────────────────── The wild coast ───────────────────────────────
  {
    id: 'north_pomparippu', region: 'north', title: 'Pomparippu: the Villus', terrain: 'jungle', flags: ['water'], stations: ['fire'], fish: 'tank', xy: [0, 2],
    ambient: ['A herd of spotted deer lifts every head at once, and then goes on feeding.', 'Something heavy is wallowing at the far side of the lake, out of sight, with a contented noise.', 'A fish-eagle screams from a dead tree, throwing back its head to do it.'],
    desc: 'A day north of Puttalam the thorn opens without warning upon a lake of rain-water lying in a saucer of white sand, with a rim of bright grass and forest standing back from it all round. There are scores of these in the country of Pomparippu, some sweet and some salt, and the people call them villus. Everything that lives in the forest comes down to them: deer in hundreds, buffalo up to the eyes in the shallows, pig, peafowl, and at dusk the things that follow deer. A hunter’s hut of sticks and bark stands on a rise at the edge of the trees, with skins pegged out before it. The game-path you came by goes back south. Fish shoal in the shallows, easy work for a line. Northward a track holds on up the coast, and another leads off north-west through the scrub toward the sea and a headland of red earth.',
    descNight: 'The lake is a hole full of stars. Round its edge, in the dark, a great many animals are drinking very quietly, and one of them is not there to drink. A fire burns before the hunter’s hut. Tracks lead south, north and north-west.',
    exits: {
      south: { to: 'north_puttalam', stamina: 6 },
      north: { to: 'north_coast_road', stamina: 5 },
      northwest: { to: 'north_kudiramalai', stamina: 5, msg: 'You push north-west through the scrub. The ground rises, the soil under the thorn turns the colour of a brick, and at last there is nothing in front of you but the sea.' },
    },
    details: {
      lake: 'Shallow, clear, and warm as a bath, with a bottom of clean sand. Lotus grows along one side. The marks at the edge are a register of everything within ten miles that has four legs.',
      hut: 'Bark walls, a roof of grass, and a platform in the tree above it for nights when a hut is not enough. Deer-skins and one very large black skin are pegged out to dry.',
      sand: 'On the rise behind the hut the last rains have washed the surface away, and the rims of great clay pots show in rows, mouth upward, like the tops of buried wells.',
      forest: 'Palu and ebony and weera, never tall, growing out of sand. In the fruiting season of the palu the bears come from as far as the Vanni, and are seen in the trees in daylight, drunk on it.',
    },
    fixtures: [
      { id: 'urn', item: 'clay_urn', name: 'buried urn', desc: 'A great pot of coarse red clay, sunk to its rim in the sand and closed with a bowl turned upside-down. There are hundreds like it under this rise. Nobody now living knows who laid their dead in jars, with a few beads and a little bronze, and no writing at all.', hidden: 15, open: true,
        contents: [{ item: 'copper_bangle', chance: 0.7 }, { item: 'rock_crystal', qty: [1, 2], chance: 0.6 }, { item: 'ancient_kahavanu', chance: 0.2 }, { item: 'cowrie_shells', qty: [2, 5] }, { item: 'roman_coin', chance: 0.12 }],
        restock: 21600 },
    ],
    nodes: ['lotus_pond', 'hollow_bee_tree', 'wood_apple_trees', 'herb_patch'],
    spawns: [{ creature: 'spotted_deer', max: 2, respawn: 300 }, { creature: 'wild_buffalo', max: 1, respawn: 600 }, { creature: 'sloth_bear', max: 1, respawn: 420 }, { creature: 'mugger_crocodile', max: 1, respawn: 600 }, { creature: 'peafowl', max: 1, respawn: 300 }, { creature: 'leopard', max: 1, respawn: 900, chance: 0.35, if: { time: ['night', 'dusk'] } }],
    discover: ['The lakes of Pomparippu', 55],
  },
  {
    id: 'north_kudiramalai', region: 'north', title: 'Kudiramalai: Horse Point', terrain: 'ruin', xy: [-1, 3],
    ambient: ['A slab of red earth lets go of the cliff and slides into the surf with a long hiss.', 'A sea-eagle goes along the cliff-edge below you, so close that you can see it turn its head.', 'The wind brings up a smell of weed and hot iron.'],
    desc: 'The coast rises here, alone in two hundred miles of flat sand, into a headland of earth as red as rust, cut off sheer by the sea. The Tamils call it Kudiramalai, the Horse Mountain; and the pilots of the old world knew it, for a Roman tax-farmer’s freedman, blown across from Arabia in the reign of Claudius, came ashore somewhere under this cliff and was taken to a king. The sea is eating it. Half-way down the red face, bricks stand out of the earth in courses, and potsherds lie along the tide-line like fallen leaves. On the summit, in the thorn, there is a platform of old brick with four sockets in it, each large enough to stand in; and beside it four stones lie in a row, each carved in a different sign. The scrub track goes back south-east to the lakes, and a path runs east to join the coast road.',
    descNight: 'The headland is black, the sea under it is working with a cold green light, and the wind has the whole place to itself. The four stones are four pale shapes in the thorn. Paths lead south-east and east.',
    exits: {
      southeast: { to: 'north_pomparippu', stamina: 5 },
      east: { to: 'north_coast_road', stamina: 3 },
    },
    details: {
      cliff: 'Sixty feet of red earth with bands of gravel in it, undercut by every tide. What it holds, it drops: brick, tile, beads, and now and then a green coin with a stranger’s head on it.',
      platform: 'Brick, laid without mortar, twelve paces by eight. The four sockets are set as the four feet of a beast would stand. If a horse stood in them, it was a horse the height of a house; and the fishermen say that it did, with a lamp held up in its rider’s hand to bring the ships in.',
      potsherds: 'Black ware and red, with here and there a piece of something thin and grey that was never made in this island.',
      well: 'A shaft lined with rings of baked clay, dry, and choked with thorn. Whoever lived here did not drink from the sky.',
    },
    features: [
      { id: 'four_stones', name: 'four carved stones', keywords: ['stones', 'stone', 'carvings', 'signs', 'pearl', 'ship', 'horse', 'crown', 'fish', 'sun', 'slab'],
        desc: [
          { if: { flag: 'north_horse_solved' }, text: 'Four stones in a row, each carved with one sign: a PEARL, a SHIP, a HORSE and a CROWN. The fourth has been tipped forward out of its bed, and the little brick cist beneath it stands open and empty.' },
          { text: 'Four stones lie in a row beside the platform, each a cubit square and carved in low relief, much worn. On the first is a ring with a dot in it, which may be a PEARL in its shell. On the second, a SHIP with one mast and a steering-oar. On the third, a HORSE, stepping high. On the fourth, a CROWN of three points. On the side of the platform two smaller signs have been scratched by a later hand: a FISH and a SUN. Each of the four stones rocks a little in its bed when it is touched, and settles again. It is the kind of thing that was made to be done in an order; and the order, very likely, is a story. (TOUCH a sign.)' },
        ],
        sequence: {
          verb: 'touch', steps: ['pearl', 'ship', 'horse', 'crown'], decoys: ['fish', 'sun'], flag: 'north_horse_solved',
          progress: 'The stone sinks a finger’s breadth under your hand, and stays down. Something under the platform has taken the weight.',
          fail: 'The stone rocks, and settles; and those that had sunk come slowly up again, with a grating of sand. That is not how the story goes.',
          solved: [
            { msg: 'The pearl went over the sea; the ship came back; the horse was landed; and the Queen was crowned with what the horses bought. As the fourth stone sinks, it tips, and turns over on its edge like a lid. Under it is a cist of brick no larger than a rice-measure, dry, and full of fine red dust. In the dust are three green coins, and something wrapped in a rag of gold tissue that falls to powder when you touch it.',
              giveItem: 'north_alli_pearl', xp: 360, discover: ['north_horse_cist', 'What lay under the Queen’s stone at Kudiramalai', 80], rumor: '{name} has read the four stones on the Horse Mountain, and taken something out of the earth that was put there before the Portuguese came.' },
            { giveItem: ['roman_coin', 3] },
          ],
        } },
    ],
    nodes: ['tideline', 'coral_bank'],
    spawns: [{ creature: 'north_saw_scale', max: 1, respawn: 500 }, { creature: 'jackal', max: 1, respawn: 500 }, { creature: 'sea_turtle', max: 1, respawn: 900, if: { time: ['night'] } }],
    discover: ['Kudiramalai, the Horse Mountain', 70],
  },
  {
    id: 'north_coast_road', region: 'north', title: 'The Coast Track by Marichchukaddi', terrain: 'road', xy: [0, 3],
    ambient: ['A dry, steady, sizzling noise comes from under a bush beside the track, and stops when you stop.', 'Wild cotton has burst along the track, and the thorns are hung with white rags of it.', 'The track ahead shakes in the heat, and a lake appears on it that is not there.'],
    desc: 'The track to the pearl coast runs for two days through a waste of thorn, sand and stunted trees, never out of hearing of the sea and never in sight of it. There is no village. At long intervals a well has been sunk, ringed with coral, for the multitudes who come this way when the banks are fished; in other years the wells fill with leaves, and the track belongs to deer and to a small sand-coloured snake that lies in the wheel-ruts for warmth. Old fires, broken pots and the ribs of a bullock mark where the last fishery’s crowds camped. A path branches west to the red headland; the track goes on north to the camp at Silavatturai and back south to the lakes.',
    descNight: 'The sand of the track holds a little light and the thorn on either side holds none. People travel this road at night who do not wish to be met on it by day; twice you have smelled a covered fire. The track runs north and south; a path goes west.',
    exits: {
      south: { to: 'north_pomparippu', stamina: 5 },
      west: { to: 'north_kudiramalai', stamina: 3 },
      north: { to: 'north_silavatturai', stamina: 5 },
    },
    details: {
      wells: 'Ten feet across, with steps cut in the lining. The water is brackish, and nobody has ever refused it.',
      ruts: 'Cut by the carts that bring rice to the fishery. In the cool of the morning each one is likely to have something coiled in it.',
      fires: 'Rings of blackened coral, hundreds of them, for a mile along the track. Forty thousand people walked this road two years ago, and will again when the drum is beaten.',
    },
    nodes: ['wild_cotton', 'palmyra_palms', 'snakeroot_bank'],
    spawns: [{ creature: 'north_saw_scale', max: 2, respawn: 400 }, { creature: 'hare', max: 1, respawn: 300 }, { creature: 'north_poacher', max: 2, respawn: 600, chance: 0.6, if: { time: ['night'] } }],
    discover: ['The coast track to the pearl banks', 40],
  },

  // ─────────────────────────────── The pearl fishery ───────────────────────────────
  {
    id: 'north_silavatturai', region: 'north', title: 'Silavatturai: the Pearl Camp', terrain: 'beach', flags: ['safe', 'market', 'bank'], stations: ['fire'], xy: [0, 4],
    ambient: ['A drum is beaten somewhere along the beach, three strokes and a pause, and nobody takes any notice.', 'The wind backs for a moment and brings the smell of the oyster-yards across the camp, and every conversation stops until it has gone by.', 'Two dealers are bargaining with their right hands clasped under a cloth, so that no third man shall see the price.'],
    desc: 'On a beach that is empty four years in five stands a town made of sticks and leaves. It has streets, a bazaar, a mosque, a Hindu shrine and a Catholic chapel, all of palmyra thatch, and none of them was here when the last monsoon ended. This is the camp of the pearl fishery. When the Government opens the banks, boats come from every port between Jaffna and Cape Comorin, and behind them come the divers, the boat-owners, the shark-binders, the money-changers, the dealers who weigh pearls and the drillers who bore them, the jugglers, the sweetmeat-sellers and the thieves. Behind the bazaar are the kottus: fenced yards where the oysters are heaped to rot, for a pearl is not cut out of an oyster but washed out of what is left when the flies have finished, and the smell of that is the smell of the pearl coast. Canoes for the banks lie on the beach to the west. The track goes south; Aripo and the Superintendent’s house are north along the shore.',
    descNight: 'Cooking-fires burn in rows down the streets of leaf, and the lamps of the dealers’ booths are as close as stars. The beat of a drum and a thin reed pipe come from somewhere behind the bazaar. The kottus are at their worst after dark. Canoes lie west on the beach; the track goes south, the shore road north.',
    exits: {
      south: { to: 'north_coast_road', stamina: 5 },
      north: { to: 'north_aripo', stamina: 2 },
      west: { to: 'north_cheval_paar', stamina: 5, msg: 'You wade out to a canoe and take a paddle. The beach shrinks to a white line, then to a line of leaf roofs standing in the sea, and then there is only water the colour of a peacock’s neck, and a buoy with a rag on it.' },
    },
    details: {
      kottus: 'Each boat-owner has his own, fenced and guarded. The oysters are thrown into a pit lined with mats and left for ten days. Then the washers go in, naked, lest they hide anything, and sift what is left through their fingers in troughs of sea-water, under the eyes of a man who is watched by another man.',
      bazaar: 'Rice, cloth, brass pots, betel, palm-sugar, goats; and at every third booth a man with a pair of scales no bigger than two finger-nails, and a set of brass sieves that sort pearls into ten sizes.',
      drillers: 'They sit on the ground with a wooden block between their knees and bore pearls with a needle turned by a bow, wetting the place with a finger. One slip splits a pearl worth a house. They talk the whole time.',
      shrine: 'Three shelters of leaf standing within a stone’s throw of one another: the mosque, the temple and the chapel. The divers of each faith go to their own before the boats go out, and a good many, to be safe, go to all three.',
      beach: 'Canoes, catamarans and the big ballam of the boat-owners, drawn up in rows. In a fishing season two hundred boats go out at midnight on the land wind, at the firing of a gun.',
    },
    features: [
      { id: 'washing_troughs', name: 'washing-troughs', keywords: ['troughs', 'trough', 'washings', 'washing-troughs', 'sand', 'leavings'],
        desc: 'Outside the fence of the nearest kottu, old canoes have been set on trestles for troughs, and the sand that the washers threw out of them lies in grey drifts along the fence. The owners have had the best of it. The poor of the camp, and the patient, go through it again grain by grain; for a seed pearl is very small, and washers grow tired. (You could SIFT THE WASHINGS. A good eye helps.)',
        actions: [
          { verbs: ['sift', 'sieve', 'wash', 'search'], cooldown: 1800,
            check: { skill: 'appraisal', difficulty: 12, fail: 'You squat at the drift and go through a basket of it grain by grain, with the sun on your neck and the smell in your throat. Sand, shell, sand. Whatever is in it is not for you today.' },
            do: [{ msg: 'You go through a basket of the grey sand a pinch at a time, on the flat of a shell. For an hour there is nothing. Then, in the last handful, two grains do not run with the rest: they roll.', roomMsg: '{name} is squatting by the washing-troughs, going through the thrown-out sand.', giveItem: ['seed_pearl', 2], xp: 30 }] },
        ] },
    ],
    nodes: ['north_shallow_paar', 'tideline', 'driftwood'],
    spawns: [{ creature: 'land_crab', max: 2, respawn: 240 }],
    discover: ['The camp of the pearl fishery', 70],
  },
  {
    id: 'north_cheval_paar', region: 'north', title: 'Over the Cheval Paar', terrain: 'sea', flags: ['water', 'deep', 'nocamp'], fish: 'pearl_banks', xy: [-1, 4],
    ambient: ['A diver comes up beside the next canoe, blows like a porpoise, and hangs on the gunwale with his eyes shut.', 'Something broad and grey surfaces a cable’s length off, sighs, and goes down again.', 'The canoe swings to her stone, and the buoy-rag flaps once.'],
    desc: 'Twelve miles from the beach, out of sight of everything but the top of one palmyra, the canoe lies over the Cheval Paar: the great bank, and the richest. There is nothing to show for it. The sea is green, clear and six fathoms deep, and when the sun is high you can see the bottom as through a thick window: a floor of flat rock and coral rubble, furred all over with something that looks like a rough grey carpet, and is oysters, by the million, each fastened by its beard to its neighbour. The divers go down on a stone, standing in a loop of rope, with a net at the waist; they stay a minute, tear loose what they can reach, and jerk the line. The inshore edge of the bank, where the coral is, lies under you. Northward the rock runs on toward the bank called Modragam, which is shut. The water here is good fishing, and a patient hand with a line would not wait long. The beach is east.',
    descNight: 'Black water, a sky full of stars, and the canoe rising and falling on a swell that never breaks. Each paddle-stroke leaves a hole of green fire. There is nothing to steer by but the land wind on your cheek. The beach lies east; the rock runs on north.',
    exits: {
      east: { to: 'north_silavatturai', stamina: 5, msg: 'You paddle in on the sea breeze with the afternoon behind you, and the roofs of leaf come up out of the water one at a time.' },
      north: { to: 'north_modragam_paar', stamina: 4, msg: 'You paddle north along the line of the rock. The buoys of the open bank fall astern. Ahead is one more, painted black, with no rag on it.' },
    },
    details: {
      bottom: 'Rock, sand in the hollows, and the oysters lying edge-up in drifts. Among them go chanks, sea-snakes banded black and yellow, and fish painted like playing-cards.',
      stone: 'A lump of granite the shape of a sugar-loaf, fifty pounds of it, with a hole through the top for the rope. The diver puts one foot in the loop, takes a breath that he has been preparing for some time, and lets go.',
      buoy: 'A block of pith with a staff and a rag. The Superintendent’s boats lay them out before a fishery to mark what may be fished; beyond the last of them a boat has no business.',
    },
    nodes: ['oyster_bed', 'sponge_reef'],
    spawns: [{ creature: 'stingray', max: 1, respawn: 500 }, { creature: 'sea_snake', max: 1, respawn: 600, chance: 0.5 }, { creature: 'reef_shark', max: 1, respawn: 900, chance: 0.4 }, { creature: 'north_dugong', max: 1, respawn: 900, chance: 0.5 }],
    discover: ['The Cheval Paar, the great pearl bank', 70],
  },
  {
    id: 'north_aripo', region: 'north', title: 'Aripo: the Doric', terrain: 'village', flags: ['safe'], xy: [0, 5],
    ambient: ['A mason is singing to himself on the scaffold, and stops to swear at a pulley.', 'A Malay sentry on the fort wall changes his firelock from one shoulder to the other.', 'A clerk comes out on the verandah, looks at the sea for some time, and goes in again.'],
    desc: 'Two miles along the shore from the camp, where a small river comes out through the sand, stand an old Dutch fort of two bastions and a new house of an astonishing kind. The Governor has commanded it for his lodging at the fishery: two storeys of brick and chunam upon a bluff above the sea, with a portico of four columns in the Grecian taste, so that the people have already begun to call it the Doric. It is half finished. Scaffolding of palmyra poles stands against the seaward front, and the columns, built of brick in the round and waiting for their plaster, look like four chimneys. Meanwhile the Superintendent of the Fishery keeps his office in the lower room, with his tally-books, his sample oysters and his scales. From the bluff a boat-path goes down west to the water; the camp lies south, the road to Mannar north, and a cart-track strikes inland to the east, toward the forest and the shrine at Madhu.',
    descNight: 'A lamp burns in the lower room of the unfinished house, and the four bare columns stand up pale against the sea. The fort shows one lantern at its gate. The camp is south, Mannar north, the forest track east; the boat-path goes down west.',
    exits: {
      south: { to: 'north_silavatturai', stamina: 2 },
      north: { to: 'north_mannar', stamina: 6, msg: 'You follow the shore road north across a river, through a village of Catholic fishermen with a church of leaf, and so by a ferry over the shallows to the island of Mannar and the gate of its fort.' },
      east: { to: 'north_madhu', stamina: 6, msg: 'You leave the sea behind and follow the cart-track east. For hours there is nothing but forest, sand and the marks of elephants; and then, in the middle of nothing, a clearing and a roof.' },
      west: { to: 'north_modragam_paar', stamina: 5, msg: 'You go down the bluff, take a canoe from the Superintendent’s landing, and paddle out west until the land is a low stroke of yellow and the water under you goes from brown to green.' },
    },
    details: {
      doric: 'The plan was drawn, they say, by the Governor’s own hand. It will have a great room above with windows to the sea on three sides, and from it His Excellency will be able to count the boats going out at midnight by the light of their own torches.',
      fort: 'Two bastions and a curtain of coral-stone, put up by the Dutch to guard the banks and the river mouth. A Malay guard lives in it, and the Fishery’s chest when there is one.',
      office: 'A table, a press of ledgers, a pair of brass scales under a glass, and on the sill a row of oysters laid out by age: one year, two, four, seven. A bank is fished at seven years. Fished sooner, it gives seed and trash; left later, the oysters die and the pearls are lost in the sand.',
      scaffold: 'Palmyra poles lashed with coir. The masons are from Jaffna, the lime is burned from the coral of the beach, and the bricks came out of a ruined Dutch church.',
    },
    features: [
      { id: 'fishery_notice', name: 'Government notice', keywords: ['notice', 'board', 'paper', 'proclamation'],
        desc: 'A printed sheet pasted on a board by the office door, in English, Tamil and Dutch, already curling at the corners with the salt.',
        read: '“NOTICE is hereby given, that the Bank called the CHEVAL PAAR will be open to such Boats as hold the Government’s Ticket. The Bank called MODRAGAM, the oysters thereof being of four years’ growth only, is CLOSED, and any Person found fishing the same by day or night will be publickly flogged, and his Boat forfeited. By Order of the Superintendent.” Somebody has drawn a small fish under the word CLOSED, with its mouth open.' },
    ],
    nodes: ['coconut_palms', 'tideline'],
    discover: ['Aripo and the Governor’s Doric', 60],
  },
  {
    id: 'north_modragam_paar', region: 'north', title: 'The Modragam Paar: the Closed Bank', terrain: 'sea', flags: ['water', 'deep', 'nocamp'], fish: 'pearl_banks', xy: [-1, 5],
    ambient: ['A fish jumps, and the ring of it spreads a long way on the flat water.', 'The black buoy turns slowly on its mooring and shows you its other side, which is the same.', 'Far to the west, where the green water ends, something cuts the surface for a moment and is gone.'],
    desc: 'Here the rock of the banks comes up to within five fathoms, and the oysters on it are young, thin-shelled, and as thick as shingle on a beach. In three years it will be the best fishing on the coast. Until then the Government has shut it, and a black buoy without a rag says so. Nobody is here. The water is very clear and very still, and on the bottom, among the oysters, you can see bare patches the size of a room, where the rock has been stripped. To the west the bank ends as a table ends: the green stops, and beyond it the sea is a deep, shining blue. The open bank lies south, and the landing below Aripo is east.',
    descNight: 'On a moonless night the closed bank is not empty. There is no light; but twice you have heard a stone go down, and once the knock of a paddle against wood, and from somewhere close there is the sound of men breathing hard and saying nothing. The open bank lies south; Aripo is east; westward the water drops away.',
    exits: {
      south: { to: 'north_cheval_paar', stamina: 4 },
      east: { to: 'north_aripo', stamina: 5, msg: 'You paddle east for the land, with the wind helping, and run the canoe up on the Superintendent’s landing under the bluff.' },
      west: { to: 'north_widow_deep', stamina: 5, if: { any: [{ questActive: 'north_grey_widow' }, { questDone: 'north_grey_widow' }, { minLevel: 19 }] }, blocked: 'You turn the canoe’s head west, toward the blue water; and then you think of what the divers say lives at the edge of the bank, and of how small a canoe is. Not without a reason. (The sea-binder at the camp has a reason; or come back at level 19.)', msg: 'You drive the canoe west until the bottom drops out from under her. The water is no longer green. It is the colour of a sapphire held up to a lamp, and nothing whatever can be seen in it.' },
    },
    details: {
      patches: 'Rooms and passages of bare rock among the oysters, with the torn beards still waving on it. A boat’s load came off each of these, and not in daylight.',
      oysters: 'Four years old: the shell thin and clean, the pearl inside, if there is one, no bigger than a mustard-seed. Fished now, they are worth a tenth of what they would be worth if left; but the tenth is today’s, and belongs to whoever takes it.',
      'black buoy': 'Pith, painted with tar. The Superintendent’s boat comes out to look at it once a week, by day.',
    },
    features: [
      { id: 'adrift_canoe', name: 'drifting canoe', keywords: ['canoe', 'boat', 'vallam', 'dugout', 'drifting'], if: { all: [{ questActive: 'north_closed_bank' }, { objectiveDone: ['north_closed_bank', 'poachers'] }, { notFlag: 'north_decided' }] },
        desc: 'A dug-out canoe lies a few lengths off, adrift, turning slowly. Her paddles are gone and her crew with them. A sink-stone still hangs over her side on its rope, and in her bottom there is a litter of oyster-shell, a water-pot, and a bundle tied in a cloth. (You could SEARCH THE CANOE.)',
        actions: [
          { verbs: ['search', 'rummage', 'board'], if: { objectiveOpen: ['north_closed_bank', 'proof'] }, else: 'There is nothing more in her but bilge-water and broken shell.',
            do: [{ msg: 'You bring your canoe alongside and hold on by the gunwale. The bundle holds a little rice, a flint, and a length of twine knotted from end to end: a tally, a knot for a basket and a double knot for a night. Eleven nights. And tied into the end of it, where a careless man would leave it and a careful man would never have put it, is a strip of palm-leaf with a boat-owner’s mark.', roomMsg: '{name} lays a canoe alongside a drifting dug-out and goes through what is in her.', giveItem: 'north_poachers_tally', questProgress: ['north_closed_bank', 'proof'], xp: 160 }] },
        ] },
    ],
    nodes: ['oyster_bed', 'chank_bed'],
    spawns: [{ creature: 'north_poacher', max: 2, respawn: 400, if: { time: ['night', 'dusk'] } }, { creature: 'sea_snake', max: 1, respawn: 600, chance: 0.5 }, { creature: 'reef_shark', max: 1, respawn: 900, chance: 0.4 }],
    discover: ['The closed bank of Modragam', 60],
  },
  {
    id: 'north_widow_deep', region: 'north', title: 'The Edge of the Bank', terrain: 'sea', flags: ['water', 'deep', 'nocamp'], fish: 'deep_sea', xy: [-2, 5],
    ambient: ['The canoe turns a little, though you have not touched a paddle.', 'A shoal of small fish comes up out of the blue all together, and goes down again all together, in a great hurry.', 'The sea is perfectly quiet. That is what is wrong with it.'],
    desc: 'Behind you the water is green, and you can see rock. In front of you there is no bottom. The bank ends here in a wall, and along the foot of that wall, where the cold water wells up out of the deep, the big fish lie and wait for what the tide brings off the shallows. The divers do not come within a mile of this place. They say that the edge has an owner; that she was seen here before the Dutch went; that she is grey, and as long as a ballam, and has one fin split; and that she knows the sound of a sink-stone going down as a house-dog knows the sound of a plate. The canoe feels as thin as a leaf. The closed bank, and everything else, is east.',
    descNight: 'There is green fire in the water wherever anything moves, and so you can see exactly how large the thing is that is moving under the canoe. The closed bank is east.',
    exits: { east: { to: 'north_modragam_paar', stamina: 5, msg: 'You paddle east, not looking behind you, until there is green water and rock under the canoe again.' } },
    details: {
      wall: 'The rock goes down sheer from five fathoms into a blue that turns to black. Things hang along it in the current: fans of coral, long weed, and fish that do not trouble to move for a canoe.',
      water: 'Colder than on the bank; you can feel it through the bottom of the canoe.',
    },
    spawns: [{ creature: 'north_grey_widow', max: 1, respawn: 3600 }],
    discover: ['The blue water at the edge of the pearl banks', 70],
  },

  // ─────────────────────────────── Mannar ───────────────────────────────
  {
    id: 'north_mannar', region: 'north', title: 'Mannar: the Fort on the Strait', terrain: 'town', flags: ['safe', 'market'], stations: ['workbench', 'fire'], xy: [0, 6],
    ambient: ['A donkey brays behind the bazaar, and is answered from six directions.', 'A saw is going in the chank-yard, slow and gritty, through something harder than wood.', 'The tide is running in the channel under the fort wall like a river.'],
    desc: 'Mannar is an island of sand lying off the coast like a boat at its mooring, and the town stands on the end nearest the shore: a square Dutch fort of four bastions, washed on two sides by the channel, and under it a bazaar of low white houses with wooden pillars. Its trades are fish, salt, the chank shells that are sawn into bangles for the brides of Bengal, and whatever passes across the strait to India, with or without the knowledge of the Customs. Two things about it surprise a stranger. The first is the donkeys, which the Arabs brought and nobody has ever been able to count, and which wander the streets as of right. The second stands beside the road at the edge of the town: a tree with a trunk like a tower, grey, swollen and nearly leafless, older than the fort and of no kind that belongs to this island. The ferry and the road to Aripo are south; the quay and the road down the island lie west.',
    descNight: 'The fort is a low black shape on the water with a lantern at each seaward bastion. The bazaar is shuttered, and the donkeys have taken possession of the street. The great tree stands against the stars like a bottle. The ferry is south; the quay lies west.',
    exits: {
      south: { to: 'north_aripo', stamina: 6, msg: 'You cross by the ferry to the main and follow the shore road south, through the fishing village and over the river, until four bare columns come in sight on a bluff.' },
      west: 'north_mannar_quay',
    },
    details: {
      fort: 'Portuguese at the root and Dutch above, with a gate dated in iron figures and a ditch that the tide fills. Inside are a church, a barrack, and the commandant’s house with its long verandah. A company of invalids holds it.',
      donkeys: 'Small, mouse-coloured, with a dark cross on the shoulder. They are nobody’s. The townspeople catch one when there is a load to carry and let it go again afterwards, which appears to suit both parties.',
      'chank-yard': 'Shells stacked like cannon-balls in pyramids as high as the eaves. The cutters sit at a great half-moon saw strung in a frame, two men to a saw, and take a shell into rings as a cook slices an onion.',
      bazaar: 'Dried fish, salt, palmyra sugar in baskets, Indian cloth, and a great many things in bales that are not opened in the street.',
    },
    features: [
      { id: 'baobab', name: 'great baobab tree', keywords: ['baobab', 'tree', 'trunk', 'perukka', 'carvings', 'names', 'bark'],
        desc: 'The trunk is sixty feet round at the height of a man’s breast, and no more than thirty high, and it ends in a few thick arms like a hand with the fingers cut short. The bark is grey and smooth, like the hide of an elephant. Arab horse-dealers planted such trees, long ago, wherever they traded: the pulp of the fruit is medicine for their camels and their horses. The bark has been cut with names and marks as high as a rider can reach, and each has healed over like an old scar. (READ the tree.)',
        read: 'Most of it is past reading. You make out a ship; a horse; a line of the flowing script of the Arabs, of which a passing Moorman tells you only that it is a date and a blessing; “IOAO DE MELO 1584” in square Portuguese capitals; a V O C with the letters set one inside another; and, lowest and freshest, cut with a bayonet: “J. TULLY 19th Regt. 1796. NO BEER.”' },
      { id: 'chank_saw', name: 'chank-cutter’s saw', keywords: ['saw', 'chank', 'cutter', 'frame'],
        desc: 'A blade of iron shaped like a half-moon, as long as a man’s arm, strung in a bow of bamboo. The shell is wedged between the cutter’s feet, and the saw goes through it with wet sand for teeth. Anybody with a shell and the patience may use the yard’s spare saw; the ring that comes off is filed, polished with chalk, and sold across the bay. (This yard will serve you as a workbench.)' },
    ],
    nodes: ['neem_tree'],
    discover: ['Mannar and its fort', 60],
  },
  {
    id: 'north_mannar_quay', region: 'north', title: 'Mannar: the Dhoni Quay', terrain: 'town', flags: ['safe', 'water'], fish: 'harbour', xy: [-1, 6],
    ambient: ['A dhoni is being warped off the quay, and her crew are hauling to a song with one word in it.', 'A customs peon goes along the bales with an iron spike, pushing it into each and smelling the point.', 'Gulls quarrel over something in the water under the quay.'],
    desc: 'A quay of coral-stone runs along the channel west of the fort, and the craft of the whole Gulf lie against it two and three deep: Jaffna dhonis with their eyes painted on the bow and their planks sewn together with coir instead of nails, long open ballam from the pearl coast, and the square-sterned craft of the Coromandel ports with a shrine in the stern-sheets. Pilgrims for the great temple on the other side of the strait sit on their bundles in rows, waiting for a wind. Bales of cloth come ashore; bales of tobacco, baskets of chanks and bags of areca go out. Everything is counted by a Customs clerk at a table under an umbrella. The water moves with fish, and anyone with a line and patience would find them. The fort and the bazaar are east; a sandy road runs on west down the length of the island.',
    descNight: 'The dhonis lie along the quay with a lamp at each stern-shrine, creaking against one another as the tide turns. A watchman walks the bales. The town is east; the island road goes west.',
    exits: {
      east: 'north_mannar',
      west: { to: 'north_talaimannar', stamina: 5, msg: 'You follow the sandy road west down the island, between palmyras and thorn, for the whole of a hot afternoon; and at the end of it the land simply stops.' },
    },
    details: {
      dhonis: 'Built without one nail. The planks are laid edge to edge, bored, and sewn with coir cord over a wadding of fibre, and the seams are paid with a paste of lime and oil. They leak, and they have been crossing this strait since before anybody wrote it down.',
      pilgrims: 'From every part of the island and of every caste, with their heads shaved and a brass pot apiece. The crossing is thirty miles. They are in no hurry; the journey is the greater part of the merit.',
      customs: 'A table, an umbrella, a pair of scales, and a clerk who has heard every story a bale can tell.',
    },
    nodes: [{ node: 'driftwood', desc: 'Under the end of the quay the tide has left a line of bleached driftwood on the sand.' }],
    spawns: [{ creature: 'wharf_rat', max: 2, respawn: 240 }],
    discover: ['The quay of Mannar', 40],
  },
  {
    id: 'north_talaimannar', region: 'north', title: 'Talaimannar: the End of the Island', terrain: 'beach', flags: ['water'], fish: 'reef', xy: [-2, 6],
    ambient: ['The sandbanks out in the strait are showing their backs as the tide goes down, one behind another.', 'A turtle’s track goes up the beach like the mark of a cart with one wheel.', 'Terns are fishing the tide-rip, falling into it one after another like thrown knives.'],
    desc: 'The island runs out at last into a point of bare white sand, and the sea goes round it in two colours: brown on the one hand, where the shallows of the Gulf lie, and on the other a hard, clear blue. From the point a line of shoals and islets goes on west as far as the eye can follow, with the tide tearing through the gaps between them. On the far side of that line, twenty miles off and out of sight, is India. The Moors call it Adam’s Bridge, and say that the father of mankind crossed by it; the Hindus say that an army of monkeys built it for a prince who had lost his wife. Either way, it is a causeway that somebody has left unfinished. Chank-divers work the sandy bottom north of the point, wading out with their baskets. Above the tide-mark the ribs of a wrecked dhoni stand out of a dune. Small fish dimple the surface, and a man with a line could fill a basket. The road goes back east.',
    descNight: 'The point is a white blade laid on black water, with the tide-rip muttering off the end of it. Now and then a light shows for a moment among the shoals, low down, where no honest boat would be at this hour. The road goes east.',
    exits: { east: { to: 'north_mannar_quay', stamina: 5 } },
    details: {
      shoals: 'Sand, and here and there a ledge of rock, laid in a line as straight as a wall. A man could wade most of it at low water, if the tide in the gaps did not run like a mill-race.',
      point: 'Clean sand, ribbed by the wind, with nothing growing on it. The two seas meet off the end in a line of broken water.',
      divers: 'They work the sand in two and three fathoms, feeling for the shells with their feet. A chank ploughs along the bottom on one great foot, and leaves a track that a child could follow.',
    },
    features: [
      { id: 'wreck', name: 'wrecked dhoni', keywords: ['wreck', 'dhoni', 'ribs', 'timbers', 'hull', 'dune'],
        desc: [
          { if: { flag: 'north_wreck_dug' }, text: 'The ribs of a small dhoni, bleached grey, standing out of a dune. Somebody has dug the sand out from between them down to the keel, and the hole is filling again.' },
          { text: 'A dozen ribs of sewn planking, bleached grey, standing out of a dune above the tide-mark: a chank-boat, by her build, that went on the point in some gale before the oldest diver was born. The sand has filled her to the gunwale. The story on the quay at Mannar is that she was coming home with a season’s shells, and that the crew swam for it and left everything. (With a mammoty in your hand you could EXCAVATE the wreck.)' },
        ],
        actions: [
          { verbs: ['excavate', 'unbury', 'clear'], if: { tool: 'shovel' }, else: 'You scrape at the dune with your hands, and it runs back as fast as you move it. This wants a mammoty.', once: true, cooldown: 300, done: 'You have had the sand out of her once already, down to the keel. There is nothing more in her.',
            check: { skill: 'mining', difficulty: 12, fail: 'You dig between the ribs until your arms shake, and the dry sand runs back into the hole as fast as you throw it out. The dune keeps what it has, for today.' },
            do: [{ msg: 'You dig down between the ribs, shoring the sides with a loose plank. A foot down, shell: chanks by the hundred, a whole cargo, gone soft and chalky and worth nothing. You go on throwing them out. Under the last of them, against the keel, wedged where it rolled when she struck, is one that has not gone chalky at all. It is as white and heavy as marble. You turn it over to shake out the sand, and then you stand quite still with it in your hands; for it opens the wrong way.', roomMsg: '{name} has dug something out of the wrecked dhoni and is standing staring at it.', setFlag: 'north_wreck_dug', giveItem: 'north_valampuri', xp: 320, discover: ['north_wreck_cargo', 'What the chank-boat was carrying', 80], rumor: 'They are saying on the quay at Mannar that {name} has dug a right-whorled chank out of the old wreck on the point.' }] },
        ] },
    ],
    nodes: ['chank_bed', 'tideline', 'north_chaya_patch', 'coral_bank'],
    spawns: [{ creature: 'land_crab', max: 2, respawn: 240 }, { creature: 'sea_turtle', max: 1, respawn: 900, if: { time: ['night'] } }, { creature: 'north_wrecker', max: 2, respawn: 600, chance: 0.6, if: { time: ['night'] } }],
    discover: ['The point of Talaimannar and Adam’s Bridge', 70],
  },

  // ─────────────────────────────── The Vanni ───────────────────────────────
  {
    id: 'north_madhu', region: 'north', title: 'Madhu: the Shrine in the Forest', terrain: 'forest', flags: ['safe', 'sacred'], stations: ['fire'], xy: [1, 5],
    ambient: ['A lamp-flame stands quite straight in the still air of the little church.', 'A troop of grey monkeys crosses the clearing and goes up into the big tree without a sound.', 'Somewhere out in the forest a branch breaks, slowly, as only one animal breaks branches.'],
    desc: 'In the middle of the forest, a day from anywhere, there is a clearing with a great tree in it, a well, a shed for travellers, and a church the size of a cattle-byre with a thatched roof and a floor of beaten red earth. This is Madhu. A hundred and thirty years ago, when the Dutch were putting down the old religion along the coast, some families of Mantota took the statue from their church and carried it into the jungle, to an old customs-post of the Kandyan king, where no Company servant would follow; and here it has stayed. There is no priest. An old woman keeps the lamp, and the pilgrims come regardless, through twenty miles of elephants, and take away with them a pinch of the floor. A cart-track goes west to the sea at Aripo and east, deeper into the Vanni.',
    descNight: 'The forest stands round the clearing like a wall, and the one lamp in the church is the only light for twenty miles. Pilgrims sleep under the shed with their feet toward a fire. The track goes west and east.',
    exits: {
      west: { to: 'north_aripo', stamina: 6 },
      east: { to: 'north_vanni_road', stamina: 6, msg: 'You follow the cart-track east. The forest grows taller and older, and here and there among the trunks stands a pillar of cut stone, alone, holding up nothing.' },
    },
    details: {
      church: 'Mud walls, a thatch, and a door that is never shut. At the far end, on a table, stands a statue a foot and a half high, dressed in a cope of faded silk, with a great many small lamps before it.',
      floor: 'Red earth, swept every morning. By the altar it has been scooped into a hollow by the fingers of a hundred years of pilgrims, and every morning the hollow is filled again from a basket.',
      tree: 'A palu, with a trunk four men could not span, and iron-hard red berries that the bears come for. A wooden cross is nailed to it at the height of a man’s head.',
    },
    features: [
      { id: 'pilgrim_shed', name: 'pilgrims’ shed', keywords: ['shed', 'madam', 'shelter', 'rest', 'hearth'],
        desc: 'A thatch forty feet long on posts of palu wood, open at the sides, with a hearth at each end and a floor of raised earth worn smooth by sleepers. Anybody may sleep in it, and nobody is asked who they are. (You could REST IN THE SHED.)',
        actions: [
          { verbs: ['rest', 'sit', 'lie', 'sleep'], cooldown: 900,
            do: [{ msg: 'You put your bundle under your head and lie down among the pilgrims. Nobody speaks to you. Somebody’s child comes and looks at you gravely for a while, and goes away. When you wake, the light has moved, and the road has gone out of your bones.', roomMsg: '{name} lies down for a while in the pilgrims’ shed.', heal: 40, stamina: 80 }] },
        ] },
    ],
    nodes: ['medicinal_grove', 'hollow_bee_tree', 'timber_trees'],
    spawns: [{ creature: 'giant_squirrel', max: 1, respawn: 300 }, { creature: 'peafowl', max: 1, respawn: 300 }],
    discover: ['The forest shrine of Madhu', 70],
  },
  {
    id: 'north_vanni_road', region: 'north', title: 'The Giant’s Tank', terrain: 'ruin', flags: ['water'], fish: 'tank', xy: [2, 5],
    ambient: ['Wild buffalo are lying in the old bed of the tank with only their horns and nostrils above the mud.', 'A hornbill goes over with a noise of wings like a saw.', 'Far off along the bank a tree goes down, and after it has fallen you hear the elephants that pushed it.'],
    desc: 'The track comes out of the forest and climbs a bank; and the bank goes on. It runs away to the right and left, straight as a ruled line, as high as a house and broad enough on the top for two carts to pass, grown over with trees four hundred years old; and it is fifteen miles long. This is the Giant’s Tank. Some king whose name the villagers have lost dammed a whole valley with it, and cut a canal of twenty miles to fill it from the river; and then the kings went, and the bank was breached, and what was a sea is now a plain of coarse grass with a few pools in it, where two or three poor villages scratch a living from fields that once fed a province. Where the track crosses, a great work of cut stone lies half buried: a square pit in the bank, lined with granite, with the heads of four stone bars standing out of the rubble in it. A fallen slab lies beside it. The track goes back west toward Madhu, and north across the plain for the lagoon and the peninsula. The fishing here is spoken well of, and a baited line would prove it. A third, older and fainter than either, goes off south-east along the foot of the bank and into the Vanni: toward the country of the dead cities, the villagers say, if it goes anywhere.',
    descNight: 'The bank is a black wall across the stars. On the plain below, things are moving that are too large to be buffalo, and you can hear them tearing grass. A watch-fire burns in a tree-platform at the edge of a field. The track goes west and north; the old cart-track, south-east.',
    exits: {
      west: { to: 'north_madhu', stamina: 6 },
      north: { to: 'north_elephant_pass', stamina: 8, msg: 'You go north for two days across the Vanni, by tracks that the forest is taking back, from one small tank and its one small village to the next; and at last the trees give out upon a waste of salt mud, with a causeway and a little fort.' },
    },
    details: {
      bank: 'Earth, faced toward the water with great blocks of stone laid like the steps of a stair. Trees have split it, elephants have trodden paths over it, and the river took a piece out of it in some flood before the Portuguese came; but most of it would hold water tomorrow.',
      plain: 'Grass, thorn and standing pools. The square shapes that show in it when the sun is low are the fields of the old time, thousands of them, each with its little bank.',
      villages: 'A dozen huts of mud, a threshing-floor, and a platform in a tree from which a boy shouts all night at the elephants. The people are very poor, very civil, and have the fever every year.',
      canal: 'A ditch as wide as a road, running in from the south-east, dry, with forest standing in it.',
    },
    features: [
      { id: 'guard_stone', name: 'fallen slab', keywords: ['slab', 'guardstone', 'guard-stone', 'ring', 'beasts', 'carving', 'wheel'],
        desc: 'A slab of granite as long as a man, fallen on its back beside the pit. A cobra of seven hoods is carved upon it, upright, as the old builders set one at every sluice; and round the edge four beasts follow one another in a ring. A line of the old square letters runs under the cobra’s tail. (READ the slab.)',
        read: 'The letters are of a kind no villager can read; but the headman of the tank has had them from his grandfather, who had them from his, and he will say them to anybody: “The ELEPHANT keeps the gate of the morning. The HORSE keeps the south, the road of the noonday sun. The BULL keeps the gate of the evening. The LION keeps the north, where the sun does not go.” The beasts in the ring are those four. A fifth creature, a GOOSE, is carved by itself in a corner, and nobody has any tradition about it at all.' },
      { id: 'sluice_pit', name: 'stone sluice-pit', keywords: ['pit', 'sluice', 'bars', 'bar', 'valve', 'bisokotuwa', 'elephant', 'horse', 'bull', 'lion', 'goose'],
        desc: [
          { if: { flag: 'north_sluice_solved' }, text: 'A square pit of fitted granite, twenty feet deep, in the thickness of the bank: the valve-pit of the old sluice. The four stone bars have been drawn, and at the bottom a slab has dropped away from the mouth of a culvert that nobody had seen for five hundred years. A little water has already found its way into it.' },
          { text: 'A square pit of fitted granite in the thickness of the bank, half full of rubble: the valve-pit by which the old engineers let the water out of a sea without the sea tearing the bank away. Four bars of stone stand out of the rubble, each with a ring cut in its head, and each head carved: an ELEPHANT, a HORSE, a BULL and a LION. A fifth, smaller, has the head of a GOOSE. Round the lip of the pit runs a line in the same old letters as the slab; the tank headman renders it: “Open me as the day goes, from its waking to its sleep; and wake last the one that has not seen the sun.” (PULL a bar.)' },
        ],
        sequence: {
          verb: 'pull', steps: ['elephant', 'horse', 'bull', 'lion'], decoys: ['goose'], flag: 'north_sluice_solved',
          progress: 'You get both hands through the ring and heave. The bar comes up a hand’s breadth, grating, and stays; and something shifts in the rubble a long way under your feet.',
          fail: 'You heave at the ring. The bar does not move; and those that had risen settle back into their sockets, one after another, with a sound like a door being shut in a cellar.',
          solved: [
            { msg: 'Morning, noon, evening; and last the lion, who keeps the quarter where the sun does not go. The fourth bar comes up in your hands, and the pit answers: a slab at the bottom drops away from a square black mouth, and a breath of cold air comes up out of the culvert that has not been breathed since the kings went. In the hollow where the slab stood is the builders’ deposit, laid there when the sluice was closed for the first time: a gold coin, and a ring of dark bronze.',
              giveItem: 'north_naga_ring', xp: 380, discover: ['north_sluice_deposit', 'What the builders laid under the sluice of the Giant’s Tank', 90], rumor: '{name} has drawn the four bars of the old sluice at the Giant’s Tank, in the order the stone asks for.' },
            { giveItem: 'ancient_kahavanu' },
          ],
        } },
      { id: 'sluice_house', name: 'new sluice-house', keywords: ['sluice-house', 'house', 'shade', 'gate', 'new'], if: { worldFlag: 'north_tank_restored' },
        desc: 'Where the breach was, there is new stone: a gate of palu timber in a frame of granite, with a roof of tiles over the windlass, and below it a channel running bank-full toward the fields. The villagers have hung a garland on the windlass. (You could REST IN THE SHADE of the sluice-house.)',
        actions: [
          { verbs: ['rest', 'sit', 'lie'], cooldown: 900,
            do: [{ msg: 'You sit down in the shade of the new roof with your back against cool stone, and listen to water running where there has been none since the kings went. It is a good sound to rest by.', roomMsg: '{name} rests a while in the shade of the new sluice-house.', heal: 40, stamina: 80 }] },
        ] },
    ],
    nodes: [{ node: 'stone_quarry', desc: 'Beside the track a knoll of banded grey gneiss has been quarried with wedges and fire: by the builders of the bank, or by somebody since.' }, { node: 'clay_bank', desc: 'Where the bank was breached, the old bed of the tank shows smooth grey clay under the grass.' }, 'deadfall', 'lotus_pond'],
    spawns: [{ creature: 'wild_buffalo', max: 2, respawn: 500 }, { creature: 'mugger_crocodile', max: 1, respawn: 600 }, { creature: 'elephant', max: 1, respawn: 900, chance: 0.5 }, { creature: 'dacoit', max: 2, respawn: 500, if: { time: ['night', 'dusk'] } }, { creature: 'dacoit_chief', max: 1, respawn: 1500, chance: 0.85, if: { all: [{ time: 'night' }, { questActive: 'north_dacoit_chief' }] } }, { creature: 'sloth_bear', max: 1, respawn: 800, chance: 0.4 }],
    discover: ['The Giant’s Tank in the Vanni', 80],
  },
  {
    id: 'north_elephant_pass', region: 'north', title: 'Elephant Pass', terrain: 'beach', flags: ['water'], fish: 'lagoon', xy: [2, 7],
    ambient: ['The mud of the lagoon is cracking in the sun with small, dry, separate sounds.', 'A line of pack-bullocks is wading the ford, belly-deep, with their loads held high.', 'A sentry on the fort roof yawns, and a heron on the mud below him does the same.'],
    desc: 'The peninsula of Jaffna is joined to the rest of the island by a neck of sand, and across that neck lies a lagoon: ten miles of salt mud and shallow water, grey and glaring, with one ford. In the old days the elephants caught in the Vanni were driven through it, a hundred at a time, on their way to the ships and the princes of India; and the name has stayed. The Dutch built a small fort at the southern end, a white block with a tiled roof and loopholes, and in it a serjeant and twenty men now collect the tolls and keep the road. There is nothing else here but salt, sky and wading birds. The Vanni lies south, two days off. Fish rise here through the day, and a line cast from the bank would do well. North, over the ford, the road enters a country of gardens.',
    descNight: 'The lagoon gives back the whole sky, so that the fort seems to stand on an island among the stars. A lantern burns over its door. Something is moving in the shallows by the ford, long and low and unhurried. The road goes south and north.',
    exits: {
      south: { to: 'north_vanni_road', stamina: 8, msg: 'You turn south into the forest of the Vanni, and for two days see more elephant-dung than people.' },
      north: { to: 'north_jaffna_pettah', stamina: 6, msg: 'You wade the ford behind a string of bullocks and go north. Almost at once the waste ends. There are fences of plaited leaf, wells with long sweeps, plots of tobacco and onions as neat as chess-boards, and a palmyra at every corner; and by evening you are among houses.' },
    },
    details: {
      fort: 'One storey, square, with walls a yard thick and a well inside. A gate at each end lets the road run straight through it, so that nothing crosses the ford without passing under the serjeant’s nose.',
      ford: 'Marked with stakes. The bottom is firm between them and bottomless a yard to either side, as more than one stranger’s bullock has shown.',
      mud: 'Crusted white with salt wherever it has dried. In the hot months the people of the peninsula rake it, as at Puttalam, and the Government takes its share.',
      birds: 'Stilts, herons, and at one season the same pink multitude that stands in the pans of Puttalam.',
    },
    nodes: ['salt_pan', 'tideline'],
    spawns: [{ creature: 'land_crab', max: 2, respawn: 240 }, { creature: 'estuarine_crocodile', max: 1, respawn: 900, chance: 0.4, if: { time: ['night', 'dusk'] } }],
    discover: ['Elephant Pass, the gate of the peninsula', 60],
  },

  // ─────────────────────────────── Jaffnapatam ───────────────────────────────
  {
    id: 'north_jaffna_pettah', region: 'north', title: 'The Pettah of Jaffna', terrain: 'town', flags: ['safe', 'market', 'inn', 'bank'], stations: ['forge', 'fire'], xy: [2, 8],
    ambient: ['A goldsmith’s hammer is going somewhere behind a shutter, as quick and small as a clock.', 'A cart loaded with tobacco goes by, and the smell stays in the street after it.', 'Two old men on a stone bench are arguing a point of grammar, and a third is waiting to tell them they are both wrong.'],
    desc: 'The native town of Jaffna lies east of the fort, and it is like no bazaar in the south. The streets are straight and swept. The houses turn blank walls to them, with one carved door apiece and a stone bench beside it, and what goes on inside goes on round a courtyard, out of the sun. The people are Tamils: lean, grave, close with money, great litigants and great scholars, who will put ten years of labour into a garden of sand and make it bear three crops. Here are the Chetties’ counting-houses, the goldsmiths who make the marriage-necklaces, the brokers who buy the tobacco of the whole peninsula for the Raja of Travancore, and the vats of the dyers, whose red cloths go to Java. An eating-house stands at the corner with a roof of palmyra leaf and a smell of crab. The fort is north along the esplanade; a road runs east to the temple at Nallur; and the highway goes south to the ford.',
    descNight: 'The carved doors are shut and each has a small lamp burning in a niche beside it. Somewhere inside a house a voice is reading aloud, in the sing-song that Tamil verse is read in, and others are correcting it. The fort lies north, Nallur east, the ford south.',
    exits: {
      south: { to: 'north_elephant_pass', stamina: 6 },
      north: 'north_jaffna_fort',
      east: 'north_nallur',
    },
    details: {
      houses: 'Coral-stone and lime, with roofs of palmyra leaf or tile, and round every compound a fence of plaited leaf so close that a snake could not get through it. A Jaffna man’s fence is his character.',
      vats: 'Great jars sunk in the ground in a yard behind the street, some full of red and some of a blue that is nearly black, with cloths steeping in them under stones.',
      brokers: 'They sit on mats in an open verandah with a pile of leaf-samples before them, and tell the quality of a field by drawing one leaf slowly under the nose.',
      benches: 'A slab of stone by every door, polished by generations of sitters. The business of the town is done on them between four o’clock and dark.',
    },
    discover: ['The Pettah of Jaffna', 60],
  },
  {
    id: 'north_jaffna_fort', region: 'north', title: 'Jaffnapatam: the Fort', terrain: 'town', flags: ['safe'], stations: ['forge', 'gunbench'], xy: [2, 9],
    ambient: ['A bugle sounds on the rampart, and the pigeons go up off the church roof all together.', 'Sentries are relieved at the gate with a stamp, a slap and a shout.', 'The shadow of the flagstaff goes slowly across the parade like the hand of a clock.'],
    desc: 'The Hollanders built many forts in this island, and this was the one they were proud of: a five-pointed star of grey coral-stone, with a ditch, a glacis, ravelins before the curtains, and not a line in it that is not true. Nobody has ever fired a shot at it in anger; it was handed to the English, like the rest, with the powder dry. Within the ramparts everything is as the Company left it. There is a green, with tulip trees. On one side stands the Commandeur’s house, with a verandah of fat white pillars; on another the barracks and the armoury; and in the middle, built in the shape of a cross, the great church, with a gabled front and a floor made entirely of gravestones. The gate, the esplanade and the Pettah are south. A sally-port in the western curtain leads down to the lagoon quay.',
    descNight: 'The ramparts are empty but for the sentries, and the lagoon beyond them is as flat as a table. A light burns in the guard-room and another in the Commandeur’s house. The church stands dark in the middle of the green. The gate is south; the sally-port leads west.',
    exits: {
      south: 'north_jaffna_pettah',
      west: 'north_jaffna_quay',
    },
    details: {
      ramparts: 'Thirty feet thick at the base, faced with coral blocks sawn as square as bricks. From the saluting bastion you can see the lagoon, the islands, and on a clear day the palmyras of the far shore.',
      church: 'The Kruys Kerk, built in the year 1706. The pulpit is of carved calamander; the organ-loft has no organ; and the floor is paved from wall to wall with slabs cut with coats of arms, ships, skulls and hour-glasses. A whole colony is under it.',
      gravestones: 'Commandeurs, merchants, a captain of the pearl fishery, and wives of twenty and twenty-two with their infants laid beside them. The lettering is as sharp as on the day it was cut.',
      armoury: 'A long vaulted room under the eastern rampart, cool as a cellar, where the garrison’s arms are kept and its condemned stores sold.',
      green: 'Grass, kept short by the commandant’s goats, with a sundial that some Dutch officer set up and calculated wrongly.',
    },
    discover: ['The Dutch fort of Jaffnapatam', 70],
  },
  {
    id: 'north_jaffna_quay', region: 'north', title: 'Jaffna: the Lagoon Quay', terrain: 'town', flags: ['safe', 'water'], fish: 'lagoon', xy: [1, 9],
    ambient: ['A boy is bailing a dhoni with half a coconut shell, in no hurry, and she is filling slightly faster than he bails.', 'A net is flung from a canoe and opens on the water like a flower.', 'A string of prawn-fishers wades the shallows in line, each pushing a small triangular net before him.'],
    desc: 'Under the western rampart a stone jetty runs out into the lagoon, which is so shallow that a man may wade a mile from the shore and wet no more than his knees. Dhonis lie on the mud at low water like stranded fish. Stakes and fences of palm-rib run in long zig-zags across the flats, ending in traps; boys walk them at every tide. Out to the west the islands lie along the horizon, low, each with its fringe of palmyras: Kayts nearest, with the Dutch sea-fort on a rock in the channel beside it, and beyond it others, as far as the one the Hollanders named for Delft, where their horses still run wild. A passage-boat for Kayts lies at the jetty. The sally-port of the fort is east.',
    descNight: 'The lagoon is black and smells of weed. Fishermen are out on the flats with torches, spearing what the light brings up, and their fires wander about the dark like slow sparks. The sally-port is east; the passage-boat lies at the jetty.',
    exits: {
      east: 'north_jaffna_fort',
      west: { to: 'north_kayts', stamina: 3, msg: 'You take the passage-boat. She is poled out over the flats, then sails across a channel of green water, passing close under a small eight-sided fort that stands all alone on a rock in the sea; and so comes to a beach of white sand and a yard full of half-built boats.' },
    },
    details: {
      traps: 'Fences of palm-rib a mile long, set in the mud so as to lead a fish along them into a chamber it cannot find its way out of. Each belongs to a family, and is mentioned in its marriage settlements.',
      islands: 'Seven of any size. On the farthest the Dutch bred horses for their cavalry, and walled the whole island into paddocks; the walls are standing, and the horses are nobody’s now.',
      jetty: 'Coral-stone, with iron rings. The Company’s elephants were shipped from here, slung under the belly and swayed aboard with every sign of disapproval.',
    },
    nodes: [{ node: 'driftwood', desc: 'The tide has left a line of bleached driftwood along the edge of the flats.' }],
    spawns: [{ creature: 'wharf_rat', max: 2, respawn: 240 }],
    discover: ['The lagoon quay of Jaffna', 40],
  },
  {
    id: 'north_kayts', region: 'north', title: 'Kayts: the Boat-Builders’ Shore', terrain: 'village', flags: ['safe', 'water'], stations: ['workbench', 'fire'], fish: 'reef', xy: [0, 9],
    ambient: ['Somebody is boring a plank with a bow-drill, and the note of it rises and falls like an insect.', 'A man walks round a half-built hull, slapping each seam with the flat of his hand and listening.', 'The tide sets hard through the channel, and the little fort on its rock seems to be sailing against it.'],
    desc: 'Kayts is a harbour on the island nearest the town, and the place where the dhonis of the north are built. A dozen hulls stand on the beach at every stage, from a keel and two ribs to a finished vessel with eyes painted on her bow; and not one of them has a nail in her, for the builders of this shore sew their planks together with coir, as their fathers did, and distrust iron in salt water. The shavings lie ankle-deep. Out in the channel, a long musket-shot from the beach, a rock no bigger than a threshing-floor rises from the sea, and the whole of it is covered by a small fort of eight sides, with its gate opening straight upon the water. The Dutch kept powder there, and prisoners. The builders will row a stranger across for the asking. Southward the island runs out in dunes, where a thin wiry plant creeps on the sand. The water moves with fish, and anyone with a line and patience would find them. The passage-boat for Jaffna lies at the beach to the east.',
    descNight: 'The hulls stand on the beach like the skeletons of whales, and the sea-fort is a black lump on the bright water of the channel, without a light. A fire of shavings burns before the master-builder’s shed. The passage-boat lies east.',
    exits: {
      east: { to: 'north_jaffna_quay', stamina: 3, msg: 'You take the passage-boat back across the channel and over the flats to the jetty under the fort.' },
    },
    details: {
      hulls: 'Planks of margosa and jak, shaped by eye with an adze, bored along the edges and laced with cord over a roll of fibre. Then the ribs are put in, to fit the shell: the opposite of how a European ship is built, and no worse.',
      eyes: 'An eye is painted or carved on each bow before the launch, with a small ceremony, so that the vessel may see her way. No crew will sail in a blind boat.',
      dunes: 'White sand, with the creeping root that the dyers come for. The Company made the digging of it a duty owed by one caste, and kept an officer to see that they dug.',
      channel: 'Deep, green and quick. Everything that goes to Jaffna by sea must pass within pistol-shot of the rock.',
    },
    features: [
      { id: 'hammenhiel', name: 'sea-fort on the rock', keywords: ['fort', 'sea-fort', 'hammenhiel', 'rock', 'cistern', 'door', 'inscription', 'riddle'],
        desc: [
          { if: { flag: 'north_ham_solved' }, text: 'An eight-sided fort of coral-stone covering the whole of a rock in the channel. In the lower gallery, the iron door of the old cistern stands open, and the niche behind the door is empty.' },
          { text: 'An eight-sided fort of coral-stone covering the whole of a rock in the channel: a platform for nine guns above, and under it a vaulted gallery of cells, as cool and dark as a well. The builders row you across, and a corporal of invalids lets you look round. At the end of the gallery is the iron door of the cistern, without a keyhole; and over it, in letters cut by a careful hand, three short lines of Dutch. The corporal cannot read them. They have defeated, he says, every officer who has had the fort since the capitulation. (READ the inscription. ANSWER what it asks.)' },
        ],
        read: 'The lines over the cistern door read: “HET EILAND IS HET VLEESCH. DIT IS DE HIEL. NOEM HET VLEESCH.” A builder’s boy, whose grandfather sailed for the Company, puts it into English for you: “The island is the meat. This is the heel. Name the meat.” He adds that the master-builder knows what the Hollanders called this fort, and why.',
        answer: {
          accept: ['ham', 'a ham', 'the ham', 'smoked ham', 'ham hock', 'hock of ham', 'a smoked ham', 'gammon'],
          wrong: 'You say it to the iron door, feeling a fool. The door has heard better guesses, and stays shut.',
          flag: 'north_ham_solved',
          solved: [
            { msg: 'A ham. The Hollanders looked at their chart of Ceylon and saw a smoked ham hanging by the shank, and they called this rock at the bottom of it Hammenhiel, the heel of the ham. You say the word, and press the door where the letters end; and a plate of iron slides aside under your hand, as smoothly as if it had been oiled yesterday. Behind it is no cistern-lock but a niche, a foot square, dry as a biscuit-tin. Some officer of the Company kept his private arms in it, and his small change, and went home, or died, without telling his relief the joke.',
              giveItem: 'north_company_pistol', xp: 340, discover: ['north_hammenhiel_niche', 'The joke over the cistern door of Hammenhiel', 80], rumor: '{name} has answered the Dutch riddle in the sea-fort off Kayts, which has beaten every officer since the capitulation.' },
            { giveItem: ['voc_duit', 8] },
            { giveItem: ['silver_ducatoon', 2] },
          ],
        } },
    ],
    nodes: ['north_chaya_patch', 'tideline', 'coral_bank'],
    spawns: [{ creature: 'land_crab', max: 2, respawn: 240 }],
    discover: ['Kayts and the sea-fort of Hammenhiel', 70],
  },
  {
    id: 'north_nallur', region: 'north', title: 'Nallur: the Temple of Kandaswamy', terrain: 'village', flags: ['safe', 'sacred'], xy: [3, 8],
    ambient: ['A bell is rung inside the temple, quickly, many times, and stops.', 'A woman goes round the outer wall with her hands joined, counting her circuits on her fingers.', 'A coconut cracks on the stone before the gate, and small boys dart in for the pieces.'],
    desc: 'Two miles east of the fort, among gardens, stands the temple of the god Murugan, whom the people here call Kandaswamy. It is not old, and it is not large. The Portuguese pulled down the great temple of the Jaffna kings, stone from stone, and built their fort with it; for a hundred and sixty years after that there was no temple here at all; and what stands now was raised within living memory, by leave of the Dutch, by a man who served them as a clerk. It has walls striped red and white, a tiled roof, a tank, and a car of carved wood as high as a house, which is drawn round the streets at the festival by every man in the peninsula who can get a hand to the rope. Before the gate is a stone trough, wet and white with the milk of broken coconuts. Under a margosa tree beside the tank an old scholar sits with a class of boys. The Pettah is west; a lane goes north among the gardens.',
    descNight: 'The lamps in the niches of the temple wall have been lit, a hundred small flames in rows, and their reflection stands in the tank. The gate is shut. A reed pipe and a drum are playing the god to sleep. The Pettah lies west; the lane goes north.',
    exits: {
      west: 'north_jaffna_pettah',
      north: 'north_kopay',
    },
    details: {
      car: 'A tower of carved wood on six solid wheels, each wheel higher than a man, kept under a thatched shed. Gods, dancers and horsemen crowd every inch of it. At the festival it is hung with cloths and plantain trees, the god is set in it, and five hundred men lay hold of two cables as thick as an arm.',
      tank: 'Square, stepped with coral-stone, green with weed. People bathe in it before they go in.',
      walls: 'Broad upright stripes of red and white: the mark, here, of a house that belongs to a god.',
      class: 'A dozen boys sitting in the sand, each writing with his finger in a tray of it and chanting what he writes. When the tray is full he smooths it and begins again. Paper is for people who have finished learning.',
    },
    features: [
      { id: 'coconut_stone', name: 'stone trough', keywords: ['trough', 'stone', 'coconut', 'coconuts', 'offering'],
        desc: 'A trough of black stone before the temple gate, worn into a hollow and running with the milk of coconuts. Whoever has a vow to keep, or a journey to begin, dashes a coconut upon it, so that it breaks clean; the god has the first of it and the boys have the rest. (With a coconut in your hand, you could BREAK A COCONUT ON THE STONE.)',
        actions: [
          { verbs: ['break', 'dash', 'offer', 'smash'], item: 'coconut', consume: true, cooldown: 3600,
            do: [{ msg: 'You raise the coconut in both hands and bring it down on the edge of the stone. It breaks clean across, at the first blow, and the milk runs white into the trough; and an old woman beside you nods, as much as to say that somebody has taken notice. The boys have the halves before they have stopped rocking.', roomMsg: '{name} breaks a coconut on the stone before the temple gate.', status: ['blessed', 1800] }] },
        ] },
    ],
    discover: ['The temple of Nallur', 70],
  },
  {
    id: 'north_kopay', region: 'north', title: 'The Gardens of Kopay', terrain: 'field', flags: ['farmland', 'water'], stations: ['fire'], plots: 6, xy: [3, 9],
    ambient: ['A well-sweep creaks down, and up, and a skin of water goes rattling along a channel.', 'A man is walking up and down the long arm of a well-sweep, sixty feet in the air, singing to himself.', 'Tobacco leaves hang in a shed in rows, turning from green to yellow to brown, and the whole lane smells of them.'],
    desc: 'The soil of Jaffna is red sand on a bed of coral rock, and it has no river and no tank. What it has is water, thirty feet down, in the rock; and every garden in the peninsula is watered from a well, by a machine as old as Egypt. A palmyra trunk is balanced on a post like the beam of a scale, with a bucket hung from one end. One man walks along the trunk, forward to dip the bucket and back to raise it, steadying himself by a rail; another empties it into a channel; and so a square of sand is made to bear tobacco, then onions, then chillies, three crops in a year, by people who carry the manure to it in baskets on their heads. The plots lie along the lane like the squares of a board, each fenced with plaited leaf and cornered with palmyras. Sheds for curing the leaf stand among them. The temple is south, and the lane goes on north toward the sea.',
    descNight: 'The sweeps stand idle, slanting against the stars like the yards of ships. A lamp is burning in one of the curing-sheds, where somebody is turning the leaf. The lane goes south and north.',
    exits: {
      south: 'north_nallur',
      north: { to: 'north_point_pedro', stamina: 5, msg: 'You follow the lane north across the peninsula, through twelve miles of gardens, fences and palmyras, until the fences stop at a beach and there is no more of the island.' },
    },
    details: {
      sweep: 'The trunk is forty feet long, and the man who walks it does so from before dawn until the plot is wet, a matter of some miles a day, at a height from which a fall would kill him. He regards it as easy work.',
      plots: 'Each is banked into beds a yard square, so that the water can be led to every plant in turn. (PLANT, TEND and HARVEST here.)',
      sheds: 'Open-sided, thatched, hung with leaf on strings. The leaf is sweated in heaps, turned, hung again, and at last dipped in a liquor of its own stalks boiled in sea-water, which is why a Jaffna cheroot can be smelled across a street.',
      fences: 'Palmyra leaves plaited edge to edge and lashed to stakes, six feet high, and renewed every other year. Whole lanes run between them like corridors.',
    },
    nodes: ['palmyra_palms', 'toddy_palms', 'turmeric_patch', 'betel_vines'],
    spawns: [{ creature: 'hare', max: 1, respawn: 300 }, { creature: 'palm_civet', max: 1, respawn: 400, if: { time: ['night'] } }],
    discover: ['The well-gardens of Jaffna', 50],
  },
  {
    id: 'north_point_pedro', region: 'north', title: 'Point Pedro: the Northern Shore', terrain: 'beach', flags: ['water'], fish: 'open_sea', xy: [3, 10],
    ambient: ['A catamaran comes in through the surf standing on end, and her crew step off her as she lands.', 'Bales are going down the beach on men’s heads to a dhoni that was not here at noon.', 'The wind is from the north-east, straight off the Bay, and it has brought the smell of rain from somewhere else.'],
    desc: 'The island ends in the north at a low point of coral rock and sand, with a reef before it, a gap in the reef, and behind the gap a roadstead where a hundred small craft lie at anchor. The Portuguese called it the Point of Stones; the Tamils call the place the Cotton Harbour, and the wild cotton still stands in the hedges. The people of this shore are seamen. Their dhonis go to Nagore, to Madras, to Rangoon and to Malacca, and their catamarans to anywhere that a Customs boat is not; for the coast of India is one night’s sail away, the duties at Jaffna are heavy, and tobacco, cloth and areca are all of a kind to be landed on a beach in the dark. A row of godowns with no windows stands along the top of the beach. An old pilot sits before the largest, splicing rope. A line cast here seldom waits long, for the water is thick with fish. The lane to the gardens goes south.',
    descNight: 'There is no moon, and a great deal is going on. Shapes go down the beach bent under loads; a boat grounds, and is lifted; nobody speaks above a breath. Farther along the shore, well away from the godowns, a lantern is hanging in a palmyra, where no lantern has any honest business to be. The lane goes south.',
    exits: { south: { to: 'north_kopay', stamina: 5 } },
    details: {
      reef: 'A line of broken water a quarter of a mile out, with one gap in it, unmarked. The pilots of this shore take a vessel through it at night by the sound.',
      godowns: 'Coral-stone, thatched, with doors of palmyra plank and locks from Europe. What is in them is “stores”.',
      roadstead: 'Dhonis, small brigs with patched sails, and catamarans lying to a stone. Not one of them carries a flag.',
      cotton: 'A shrub with yellow flowers and bursting pods, gone wild in every hedge. Whatever was once shipped from the Cotton Harbour, it is not cotton now.',
    },
    fixtures: [
      { id: 'cache', item: 'crate', name: 'half-buried packing-case', desc: 'A packing-case has been sunk in the sand above the tide-mark and a catamaran turned over on top of it. Somebody ran a cargo in a hurry and has not yet come back for the last of it.', hidden: 17, open: true,
        contents: [{ item: 'cotton_cloth', qty: [1, 2] }, { item: 'arrack', qty: [1, 3] }, { item: 'tobacco_leaf', qty: [2, 6], chance: 0.8 }, { item: 'gunpowder', chance: 0.4 }, { item: 'silver_ducatoon', chance: 0.3 }, { item: 'silk_cloth', chance: 0.15 }],
        restock: 18000 },
    ],
    nodes: ['tideline', 'driftwood', 'wild_cotton', 'coral_bank'],
    spawns: [{ creature: 'land_crab', max: 2, respawn: 240 }, { creature: 'sea_turtle', max: 1, respawn: 900, if: { time: ['night'] } }, { creature: 'north_wrecker', max: 2, respawn: 500, if: { time: ['night'] } }],
    discover: ['Point Pedro, the northern end of Ceylon', 70],
  },
];

const nodes: NodeDef[] = [
  {
    id: 'north_shallow_paar', name: 'the shallow paar', keywords: ['shallow', 'paar', 'oysters', 'oyster', 'ledge', 'bed', 'bank'],
    desc: 'A stone’s throw from the beach, where the bottom is barely three fathoms down, a ledge of rock carries a thin scatter of pearl oysters: the bank on which the divers’ sons learn their trade.',
    verb: 'dive', skill: 'diving', difficulty: 10, tool: 'diving_stone', stamina: 10, time: 5, charges: [6, 9], respawn: 700, xp: 10,
    yields: [{ item: 'pearl_oyster', qty: [1, 2] }, { item: 'seashell', qty: 1, chance: 0.25 }],
    success: 'You put your foot in the loop of the stone, take hold of your nose, and let go. Three fathoms is nothing: the ledge comes up green and wavering, you pull what your hands find, and the rope brings you back to the light with your ears singing.',
    fail: 'You go down crooked, lose the stone, and come up with a handful of weed and a mouthful of the Gulf of Mannar. The boys on the beach are very polite about it.',
  },
  {
    id: 'north_chaya_patch', name: 'the chaya plants', keywords: ['chaya', 'root', 'roots', 'plants', 'plant', 'creeper', 'dye-root'],
    desc: 'A thin, wiry plant with pin-point white flowers creeps over the loose sand above the tide: chaya, the dyers’ root.',
    verb: 'dig', skill: 'foraging', difficulty: 12, tool: 'shovel', stamina: 6, time: 4, charges: [5, 8], respawn: 700, xp: 10,
    yields: [{ item: 'north_chaya_root', qty: [1, 3] }],
    success: 'You follow a runner back to its crown and dig wide of it, as the diggers do, so as to bring up the whole root: two feet of orange thread, no thicker than a quill.',
    fail: 'You dig too close and too fast. The root snaps off at a finger’s length, and the rest of it stays where it has always been.',
  },
];

const recipes: RecipeDef[] = [
  {
    id: 'north_r_cheroot', name: 'Kopay cheroots', skill: 'cooking', rank: 0, category: 'Larder', station: 'fire', learned: true,
    inputs: [['tobacco_leaf', 2], ['sea_salt', 1]], output: 'cheroot', qty: 4, time: 5, xp: 12,
    desc: 'Cured leaf dipped in a liquor of salt water, toasted over the fire until it is supple, and rolled on the thigh the Jaffna way: thick in the middle, and tied at the mouth-end with a thread of its own fibre.',
  },
  {
    id: 'north_r_red_cloth', name: 'chaya-red cloth', skill: 'tailoring', rank: 0, category: 'Thread and cloth', station: 'fire', tools: ['pot'],
    inputs: [['cotton_cloth', 1], ['north_chaya_root', 4]], output: 'north_red_cloth', time: 7, xp: 20,
    desc: 'A bolt of cotton boiled with pounded chaya root, sunned, and boiled again, until the red has gone into the thread for good.',
  },
  {
    id: 'north_r_fish_spear', name: 'Mannar fish-spear', skill: 'smithing', rank: 22, category: 'Tools and ironware', station: 'forge', tools: ['hammer'],
    inputs: [['iron_ingot', 2], ['kitul_heartwood', 1], ['coir_rope', 1]], output: 'north_fish_spear', time: 7, xp: 30,
    desc: 'Three prongs drawn out of bar-iron, barbed with a chisel while they are red, and lashed and wedged to the head of a seven-foot shaft.',
  },
];

export const pack: ContentPack = {
  regions: [region],
  rooms,
  items,
  creatures,
  nodes,
  recipes,
  npcs: northPeople,
  quests: northQuests,
  projects: [
    {
      id: 'north_tank_sluice', name: 'The Sluice of the Giant’s Tank', room: 'north_vanni_road',
      desc: 'The great bank of the Giant’s Tank stands almost whole, but the river went through it at one place before the Portuguese came, and through that gap a province has been running to waste for three hundred years. The villages under the bank cannot mend it; they are forty families with the fever. But the headman has measured the breach, and says that a gate of stone and timber would close it, if anybody would bring the stone.',
      needs: [{ item: 'cut_stone', qty: 30 }, { item: 'clay', qty: 30 }, { item: 'rough_timber', qty: 16 }, { item: 'lime_mortar', qty: 12 }, { item: 'coir_rope', qty: 8 }],
      labor: 320, flag: 'north_tank_restored',
      site: 'Where the old bank is breached, stakes and string mark out the footing of a gate, and a small heap of dressed stone lies beside it with a boy sitting on it to keep the buffalo off. (PROJECTS)',
      done: 'The breach in the old bank has been closed with a gate of new stone, and behind it a sheet of brown water is creeping out over the plain, a little farther every week. Egrets have found it already.',
      complete: 'The sluice of the Giant’s Tank is finished! The gate was let down this morning before forty families and a drummer, the first water has stood against the old bank since the kings went, and the headman has cut the builders’ names on a stone and set it face inward in the wall, where the water will read it.',
      rewards: { xp: 640, coins: 110, rep: [['jaffna', 5], ['pearlers', 3]], title: 'Restorer of the Tank' },
    },
  ],
  events: [
    {
      id: 'north_pearl_fishery', name: 'The Pearl Fishery of Aripo', kind: 'competition', region: 'north',
      desc: 'When the Superintendent’s sample comes up rich, the Government proclaims a fishery; and within a week an empty beach is a town. Boats come from every port of the Coromandel coast, with divers, boat-owners, sea-binders, pearl-drillers, money-changers, jugglers and thieves, and for as long as the bank is open a gun at dawn sends the whole fleet out together. Every oyster brought up from any bank of the north is counted to the diver who brought it.',
      schedule: { everyDays: 6, offset: 2, hour: 6, hours: 10 },
      start: 'The dawn gun has been fired at Aripo, and two hundred boats are pulling for the banks together: a Pearl Fishery is proclaimed! Every oyster brought up from the banks of the north before the evening gun is counted to its diver.',
      end: 'The evening gun has gone at Aripo. The boats are racing one another back to the beach, the oysters are being counted into the Government’s enclosure, and the Pearl Fishery is closed for this time.',
      score: { type: 'gather', target: 'pearl_oyster', mode: 'sum', label: 'oysters brought up', region: 'north', min: 12 },
      prizes: [
        { rank: 1, coins: 400, items: [['pearl', 3]], title: 'First Diver of the Banks', xp: 560 },
        { rank: 2, coins: 200, items: [['pearl', 1]], xp: 320 },
        { rank: 3, coins: 110, xp: 200 },
      ],
      participation: { xp: 50 },
      gossip: ['A boat-owner from Kilakarai bought one share of one boat last fishery for forty rix-dollars, and in it was a pearl he would not sell to the Nabob.', 'There are more people on the beach at Silavatturai today than in Colombo, and not a well among them that is fit to drink.', 'The sea-binders have been fasting since yesterday. If a diver is taken, the whole fleet comes in and the Government loses a day; so the Government pays them too.'],
    },
    {
      id: 'north_talawila_feast', name: 'The Feast of Saint Anne at Talawila', kind: 'festival', region: 'north',
      desc: 'Twice a year the lonely church on the sands of Talawila is the centre of a camp of many thousand pilgrims, who come up the coast in boats and down it in carts: Christians, and with them Hindus, Buddhists and Moors, for the saint is believed to be no respecter of persons. They cook on the beach, sleep under their carts, and burn so many candles that the church can be seen from the sea like a lighthouse.',
      schedule: { everyDays: 8, offset: 4, hour: 6, hours: 12 },
      start: 'The bell of the church on the sands is ringing at Talawila, and the whole spit of Kalpitiya is covered with carts, boats and cooking-fires: the Feast of Saint Anne has begun.',
      end: 'The pilgrims at Talawila are yoking their bullocks and pushing off their boats. The feast is over; the sand is trodden as hard as a road, and smells of wax.',
      mods: { xp: 1.1 },
      gossip: ['My mother’s sister walked to Talawila from Negombo on her knees for the last mile, and has had no pain in them since. She tells everybody.', 'The fishermen will not put to sea on the feast-day. They say the saint sends the fish in afterwards to make it up, and it is true that she does.'],
    },
    {
      id: 'north_travancore_buying', name: 'The Travancore Buying', kind: 'market', region: 'north',
      desc: 'The Raja of Travancore takes the whole tobacco crop of Jaffna, by a treaty older than the English, and when his vessels are in the roads his agents buy until their holds are full. For a day every broker in the peninsula is short of leaf, and says so in money.',
      schedule: { everyDays: 5, offset: 3, hour: 8, hours: 9 },
      start: 'Two vessels under the shell flag of Travancore have anchored off Jaffna, and the Raja’s agents are in the Pettah with their scales: the Travancore Buying has begun. Tobacco of every kind is fetching more than it should, anywhere in the north.',
      end: 'The Travancore vessels have their hatches on and are waiting for the land-wind. The Buying is over, and the brokers have gone back to complaining.',
      score: { type: 'sell', target: 'tag:tobacco', mode: 'sum', label: 'measures of tobacco sold', region: 'north', min: 12 },
      prizes: [
        { rank: 1, coins: 320, items: [['old_arrack', 1]], title: 'Friend of the Brokers', xp: 440 },
        { rank: 2, coins: 170, xp: 270 },
        { rank: 3, coins: 90, xp: 160 },
      ],
      participation: { xp: 40 },
      mods: { sell: 1.15 },
      gossip: ['The Raja’s people will have none but Jaffna leaf. They say the other kinds give a man no reason to stay awake.', 'Sell your leaf today, cured or rolled. Tomorrow the brokers will remember that they are poor men.'],
    },
    {
      id: 'north_rovers', name: 'Rovers under Horse Point', kind: 'hunt', region: 'north',
      desc: 'The armed grabs of the Malabar coast come over on the land-wind when the pearl boats are full and the Government’s guard-boat is somewhere else. They lie under the red cliff of Kudiramalai, where no revenue officer goes, and put their men ashore on the headland and along the coast track, to stop whoever is carrying anything worth the trouble. The Superintendent at Aripo pays out of the fishery fund for every rover driven back to his boat.',
      schedule: { everyDays: 7, offset: 5, hour: 17, hours: 10 },
      start: 'A chank-boat has run in to Mannar under oars with her sail cut to ribbons: two Malabar grabs are lying under the red cliff of Kudiramalai, and their men are ashore on Horse Point and the coast track. Rovers on the pearl coast! The Superintendent at Aripo will pay for every one driven off while they lie there.',
      end: 'The grabs under Kudiramalai have hoisted in their boats and stood away to the north-west. The rovers are gone from the pearl coast, until the next time the guard-boat is somewhere else.',
      score: { type: 'kill', target: 'sea_rover', mode: 'sum', label: 'rovers driven off', region: 'north', min: 3 },
      spawns: [{ room: 'north_kudiramalai', creature: 'sea_rover', max: 3, respawn: 240 }, { room: 'north_coast_road', creature: 'sea_rover', max: 2, respawn: 300 }],
      prizes: [
        { rank: 1, coins: 380, items: [['old_arrack', 2]], title: 'Scourge of the Rovers', xp: 560 },
        { rank: 2, coins: 200, xp: 330 },
        { rank: 3, coins: 110, xp: 200 },
      ],
      participation: { xp: 50 },
      gossip: ['The rovers took a Kilakarai boat off the Cheval bank last year, and put the divers ashore at Kudiramalai without a rag or a drop of water. They walked to Aripo. It took them three days.', 'A grab draws no more water than a dhoni and carries six guns. The guard-boat has two, and a commander who is commonly at dinner.', 'They do not want oysters. They want the man who has already opened his.'],
    },
  ],
};
