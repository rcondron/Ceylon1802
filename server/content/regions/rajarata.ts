import type { ContentPack, CreatureDef, ItemDef, NodeDef, RecipeDef, RegionDef, RoomDef } from '../../engine/types';
import { creature } from '../core/creatures';
import { drink, food, item, mat, medicine, tool, weapon, wear } from '../kit';
import { rajarataPeople, rajarataQuests } from './rajarata_people';

/**
 * Rajarata, 1802: the King’s Country, which has had no king in it for six hundred years.
 * North of the Kandyan hills the land goes flat and dry under forest, and in the forest lie the
 * cities of the old kings: dagobas as big as hills with trees growing on them, pillars standing
 * by the thousand with no roof to hold up, tanks like inland seas with their bunds breached and
 * buffalo grazing where the water was. A few villages live under small tanks of their own. A few
 * monks keep the oldest tree in the world. The Vanni chiefs hold the rest for the King of Kandy,
 * when they remember to. East, across the debatable forest, the road comes down to Trincomalee,
 * where the English keep a fort on a rock and the finest harbour in Asia.
 */

const region: RegionDef = {
  id: 'rajarata',
  name: 'Rajarata, the Country of the Dead Cities',
  desc: 'The dry forest plain north of the hills: the painted caves of Dambulla, the lion rock that nobody climbs, the breached tanks and the buried cities of the old kings, the holy tree at Anuradhapura and the stair of Mihintale; and east, by the bund road through the Vanni, the English fort and the great harbour of Trincomalee.',
  level: [20, 30],
  climate: 'dry',
  faction: 'kandy',
  infirmary: 'rajarata_habarana',
  ambient: [
    'The heat stands on the country like a wall.',
    'A brahminy kite turns overhead on still wings, looking at everything.',
    'A breath of hot wind comes from nowhere, and goes back there.',
    'Far off, thunder walks about the edge of the sky and comes no nearer.',
    'A crow says the same thing three times, and waits for an answer.',
    'The light is so strong that every shadow looks cut out with a knife.',
  ],
};

const creatures: CreatureDef[] = [
  creature('rajarata_tank_buffalo', 'herd bull', 22, 'territorial', 'The master of a herd of half-wild tank buffalo: slate-black, plastered with dried mud, with horns that sweep back like the arms of a bow and meet nearly a fathom apart. The village people own him, in the sense that their grandfathers owned his grandfather. He has never been told.',
    {
      damageType: 'pierce', tags: ['beast', 'game'], tough: 1.3, armor: 4, keywords: ['bull', 'buffalo', 'herd-bull', 'mi-haraka'],
      attacks: [
        { name: 'hook', dmg: [15, 27], type: 'pierce', status: ['bleeding', 25, 0.3], msg: '{creature} drops his head and hooks at {target} with a horn as long as an arm' },
        { name: 'trample', dmg: [16, 29], type: 'crush', weight: 0.6, status: ['stunned', 3, 0.25], msg: '{creature} goes over {target} like a cart over a rut' },
      ],
      loot: [{ item: 'buffalo_horn', qty: [1, 2] }, { item: 'sinew', qty: [1, 3], chance: 0.7 }], skin: [{ item: 'buffalo_hide' }, { item: 'sinew', qty: [2, 3], chance: 0.8 }],
    }),
  creature('rajarata_rock_bees', 'cloud of rock bees', 23, 'aggressive', 'Bambara, the great black bees of the cliffs: a comb as long as a man hangs under every overhang of the rock, and when one comb is roused the whole face of the mountain comes off it in a brown roaring cloud. Armies have been turned back by these. Nobody has ever beaten them; people have only outlasted them, or gone at night.',
    {
      article: 'a', damageType: 'venom', tags: ['beast', 'swarm'], nocorpse: true, tough: 0.6, resist: { slash: 0.5, pierce: 0.6, crush: 0.3, shot: 0.8, fire: -0.5 }, keywords: ['bees', 'cloud', 'swarm', 'bambara', 'hornets', 'wasps'],
      attacks: [{ name: 'sting', dmg: [14, 24], type: 'venom', status: ['poison', 20, 0.4], msg: 'The bees cover {target} like a coat, stinging wherever there is skin' }],
      death: 'The cloud thins, lifts, and streams back up the face of the rock to its combs.',
    }),
  creature('rajarata_nidhan_digger', 'treasure-digger', 24, 'pack', 'A hard, hollow-eyed man in a cloth stained with red earth, with a mammoty over his shoulder and a charm of lead tied round his arm against the demon that guards buried gold. He has dug into four dagobas and found bricks. He believes in the fifth with his whole heart.',
    {
      tags: ['human'], damageType: 'crush', coins: [35, 100], flee: 0.12, keywords: ['digger', 'treasure-digger', 'robber', 'man', 'thief'],
      nocorpse: true, death: 'The digger throws down his tool, shouts something about a curse, and runs for the trees with his arms over his head.',
      attacks: [
        { name: 'mammoty', dmg: [16, 28], type: 'crush', msg: '{creature} swings the flat of his mammoty at {target}' },
        { name: 'crowbar', dmg: [17, 30], type: 'crush', weight: 0.6, status: ['stunned', 3, 0.15], msg: '{creature} drives the end of an iron bar at {target}' },
        { name: 'brick', dmg: [14, 25], type: 'crush', weight: 0.4, msg: '{creature} snatches up a thousand-year-old brick and hurls it at {target}' },
      ],
      loot: [{ item: 'torch', qty: [1, 2], chance: 0.5 }, { item: 'coir_rope', chance: 0.3 }, { item: 'arrack', chance: 0.3 }, { item: 'bandage', chance: 0.3 }, { item: 'crowbar', chance: 0.1 }, { item: 'ancient_kahavanu', chance: 0.06 }],
    }),
  creature('rajarata_ruin_leopard', 'leopard of the ruins', 25, 'territorial', 'A big, pale, heavy-shouldered leopard that has made its house among the fallen stones of a king’s. It lies along the top of a pillar in the heat of the day with one paw hanging, and looks at whatever passes below as its ancestors looked at processions.',
    {
      damageType: 'claw', tags: ['beast'], tough: 1.25, keywords: ['leopard', 'cat', 'kotiya', 'diviya'],
      attacks: [
        { name: 'rake', dmg: [18, 31], type: 'claw', status: ['bleeding', 25, 0.4], msg: '{creature} comes down off the stone in one movement and rakes {target} with both forepaws' },
        { name: 'bite', dmg: [19, 33], type: 'bite', weight: 0.6, msg: '{creature} closes with {target} and bites for the neck' },
      ],
      loot: [{ item: 'leopard_claw', qty: [2, 4] }], skin: [{ item: 'leopard_pelt', chance: 0.9 }],
    }),
  creature('rajarata_vanni_outlaw', 'Vanni outlaw', 27, 'pack', 'A lean man of the debatable forest with a red cloth round his head, a sword of the country at his hip, and a gun that was once the property of the English Company. He has run from a chief, or a regiment, or a debt; and has found that between the King’s country and the Company’s there is a strip of jungle where nobody’s writ runs, and a road goes through it.',
    {
      tags: ['human'], damageType: 'slash', coins: [50, 150], flee: 0.1, armor: 6, keywords: ['outlaw', 'robber', 'bandit', 'man', 'deserter'],
      nocorpse: true, death: 'The outlaw goes down on one knee, lets his sword fall, and is dragged away into the thorn by a comrade you did not see until now.',
      attacks: [
        { name: 'sword-cut', dmg: [19, 33], type: 'slash', status: ['bleeding', 25, 0.3], msg: '{creature} cuts at {target} with a heavy country sword' },
        { name: 'spear-thrust', dmg: [20, 35], type: 'pierce', weight: 0.6, msg: '{creature} lunges at {target} with a short spear' },
        { name: 'shot', dmg: [24, 40], type: 'shot', weight: 0.3, msg: '{creature} levels a Company musket at {target} and fires' },
      ],
      loot: [{ item: 'gunpowder', chance: 0.5 }, { item: 'lead_balls', qty: [2, 6], chance: 0.5 }, { item: 'dried_venison', qty: [1, 2], chance: 0.4 }, { item: 'paper_cartridge', qty: [2, 5], chance: 0.4 }, { item: 'silver_ducatoon', chance: 0.2 }, { item: 'old_arrack', chance: 0.1 }, { item: 'malay_kris', chance: 0.04 }],
    }),
];

const items: ItemDef[] = [
  food('rajarata_lotus_rice', 'leaf of lotus-root rice', 0.5, 6, 22, 'Red country rice boiled with slices of lotus root from the tank, a little salt and a scrape of coconut, and turned out on a square of plantain leaf. The root is pierced with holes like a flute, and keeps its bite when everything round it has gone soft.', { stack: 10, keywords: ['rice', 'lotus', 'leaf', 'lotus-rice'], plural: 'leaves of lotus-root rice' }),
  food('rajarata_salt_beef', 'junk of salt beef', 0.6, 9, 24, 'A square of navy beef out of the harness-cask: dark, hard, crusted with salt, and carved by generations of bored seamen into snuff-boxes that took a fair polish. Soaked a day and boiled another, it is food.', { stack: 10, keywords: ['beef', 'salt', 'junk', 'meat'], plural: 'junks of salt beef' }),
  drink('rajarata_grog', 'can of grog', 0.5, 7, 16, 'Three waters to one of arrack, with a squeeze of lime in it against the scurvy, served out in a tin can: the seaman’s allowance in these seas, where rum is not to be had. It is weak, sour, and looked forward to all day.', { stack: 6, keywords: ['grog', 'can', 'rum', 'drink'], plural: 'cans of grog' }),
  mat('rajarata_mountain_herb', 'sprig of Ritigala herb', 0.1, 14, 'A wiry, grey-green sprig with small leathery leaves and a smell between camphor and crushed pepper, gathered from the wet ledges near the top of Ritigala and nowhere else in the dry country. The physicians have a name for it that means “the one that remembers the cold”.', ['herb'], { stack: 30, keywords: ['herb', 'sprig', 'ritigala', 'mountain'], plural: 'sprigs of Ritigala herb' }),
  medicine('rajarata_ritigala_draught', 'phial of Ritigala draught', 0.3, 80, { verb: 'drink', heal: 44, cures: ['poison', 'weakened'], status: ['fortified', 900], msg: 'You drink off the phial. It is as bitter as a wrong done to you; and then a clean cold goes down every limb, as if you had walked into mountain air.' },
    'A small clay phial stopped with wax, holding a decoction of the mountain herb of Ritigala with iramusu and wild honey. The physicians of the dry country send for it across twenty leagues of forest, and give it for snake-bite, for fever, and to those who must do in one day the work of three.', { stack: 6, level: 20, keywords: ['draught', 'phial', 'ritigala', 'decoction', 'medicine'], plural: 'phials of Ritigala draught' }),
  medicine('rajarata_holy_ash', 'packet of sacred ash', 0.1, 24, { verb: 'apply', cures: ['weakened'], status: ['blessed', 1800], msg: 'You draw three bars of the ash across your forehead with three fingers, as the old priest showed you. It is cool, and smells faintly of a fire that went out long ago.' },
    'White ash from the evening offering on the Swami Rock, folded in a square of plantain leaf and tied with a thread. The priest gives it to those who have done something for the god, and to a good many who have not: he says that it is not his to be particular with.', { stack: 10, keywords: ['ash', 'packet', 'vibhuti', 'holy ash', 'sacred ash'], plural: 'packets of sacred ash' }),
  item('rajarata_clay_horse', 'clay horse', 'misc', 1.5, 30, 'A horse of baked red clay a cubit high, hollow, with a neck like a swan’s, pricked ears, a bridle of pinched clay pellets and an expression of great seriousness. Such horses are given to the god Aiyanar, who rides round the tank-bund at night to guard the village; and the god, it is understood, prefers them new.', { stack: 5, tags: ['offering', 'curio'], keywords: ['horse', 'clay', 'offering', 'terracotta'] }),
  item('rajarata_pilgrim_guide', 'pilgrim’s ola of the Eight Places', 'book', 0.2, 18, 'Six strips of palm-leaf strung on a cord between two slips of wood, written small in a monk’s hand: the guide that pilgrims to the old city carry, and mostly cannot read, and have read to them at every halt.', {
    tags: ['book'], keywords: ['ola', 'guide', 'book', 'leaves', 'eight places'],
    read: 'The leaves name the Eight Places of the old city, in the order in which they are to be worshipped: “First the Great Bo-Tree, which is the right-hand branch of the tree of the Awakening, brought over the sea by the nun Sanghamitta, and has never been without a watcher from that day to this. Then the Brazen Palace of nine storeys, of which the pillars stand. Then the Great Dagoba of the Golden Sand, built by the king who repented of a war. Then the Thuparama, which is the oldest; the Abhayagiri and the Jetavana, which are the largest; the Mirisavati, and the Lankarama.”; And in another hand, at the foot: “Of the eight, the forest has four. Carry a lamp, and do not go among the pillars after dark.”',
  }),
  item('rajarata_picket_tent', 'picket tent', 'structure', 8.0, 160, 'A soldier’s wedge of sailcloth eight feet long, with two short poles, a ridge-line and a bag of pegs: room for one man, his pack and his firelock, and proof against anything short of the monsoon.', { shelter: { capacity: 1, storage: 20, hours: 14, rest: 1.45 }, keywords: ['tent', 'picket', 'wedge'], level: 5 }),
  item('rajarata_bell_tent', 'regulation bell tent', 'structure', 20.0, 1100, 'A round tent of stout navy canvas on a single pole, with a wall a yard high, a door that laces, and a vent at the peak: the pattern the garrison draws for a serjeant’s guard. It sleeps four, stands in a gale, and takes two people a quarter of an hour to raise if neither of them gives orders.', { shelter: { capacity: 4, storage: 60, hours: 36, rest: 1.8 }, keywords: ['tent', 'bell'], level: 15 }),
  weapon('rajarata_boarding_axe', 'ship’s tomahawk', 'clubs', [12, 24], 'slash', 3.1, 3.6, 2700, 'The Navy’s boarding axe: a narrow blade backed by a spike, on an ash helve with iron langets down the sides so that it cannot be cut through. It is made for clearing wreckage, climbing a ship’s side, and discouraging whoever is at the top.', { level: 24, tool: ['axe'], keywords: ['axe', 'tomahawk', 'boarding axe', 'boarding-axe'] }),
  item('rajarata_verse_leaf', 'verse of the lion on a strip of ola', 'book', 0.1, 0, 'A single narrow strip of palm-leaf, new, with four lines of very old verse copied on it in an astrologer’s careful hand, and the sense of them written underneath for those who have not the old tongue.', {
    bound: true, tags: ['book'], keywords: ['verse', 'ola', 'strip', 'leaf', 'lion'],
    read: 'The verse is of the kind that visitors scratched on the shining wall of the lion rock, a thousand years ago; the astrologer has written the sense beneath: “I am Kiti, who came to see the golden ones on the rock.; The king who feared his brother made his house where the kites are; he went up through the lion’s throat.; Where he washed his hands of his father, above the clouds, in the water that has no stream: there the lion sleeps, and keeps what the king put off.; Having climbed, I wrote this. Let him who reads it not climb by day.” Under it, smaller: “The lion’s throat is choked. Whoever would go up must first find his feet. Carry a mammoty, and something to make smoke.”',
  }),
  item('rajarata_lion_seal', 'seal of the lion-king', 'treasure', 0.2, 0, 'A signet as large as a walnut: a red cornelian cut with a lion that holds a sword in its forepaw, set in soft pale gold worn smooth by a hand, with an inscription round the bezel in letters nobody alive can read at sight. It has lain a great while in silt, and has taken no harm from it. Things like this do not belong to whoever finds them; they find whoever they belong to.', { bound: true, unique: true, article: 'the', keywords: ['seal', 'signet', 'ring', 'lion', 'cornelian'] }),
  item('rajarata_temple_lamp', 'bronze lamp of the drowned temple', 'treasure', 3.5, 0, 'A standing lamp of bronze two spans high, green and rough with a hundred and eighty years of the sea: a stem like a lotus stalk, a bowl with five lips for five wicks, and on the top a small bird with its head turned back, which the coral has not been able to hide. It was thrown over a cliff, with the temple it lit. It did not break.', { bound: true, unique: true, article: 'the', keywords: ['lamp', 'bronze', 'temple'] }),
  weapon('rajarata_vanni_lance', 'lance of the Vanni', 'polearms', [14, 30], 'pierce', 3.3, 6.0, 3900, 'A hunting-lance of the Vanni chiefs: nine feet of seasoned halmilla shod with iron, with a leaf blade two spans long whose socket is inlaid with silver wire in a pattern of elephants walking nose to tail. It has been carried before the lord of this country at every boar-hunt and every muster for five generations, and it has been used.', { level: 26, unique: true, article: 'the', w: { twoHanded: true, parry: 3 }, bonus: { strength: 1, presence: 1 }, keywords: ['lance', 'spear', 'vanni'] }),
  weapon('rajarata_double_pistol', 'double-barrelled pistol', 'firearms', [20, 40], 'shot', 2.8, 2.6, 3900, 'A travelling pistol by a London maker, with two short barrels laid side by side, two locks, two triggers, a butt chequered like a fish’s skin and a silver escutcheon from which a crest has been carefully filed. Whoever carried it wished to be able to say a thing twice.', { level: 24, unique: true, article: 'the', w: { ranged: { ammo: 'cartridge', firearm: true, loadTime: 4, misfire: 0.03 }, accuracy: 8 }, tags: ['firearm', 'pistol'], bonus: { presence: 1 }, keywords: ['pistol', 'double', 'gun'] }),
  wear('rajarata_bo_leaf', 'bo-leaf of beaten gold', 'neck', 0, 0.1, 2800, 'A leaf of the sacred fig, life-size, beaten out of thin gold so truly that the veins show and the long tip trembles when the wearer breathes. Such leaves are hung on the railings of the Great Bo-Tree by kings. Now and then, for a reason, the monks take one down.', { level: 22, unique: true, article: 'the', bonus: { willpower: 2, luck: 1 }, skillBonus: { lore: 3, medicine: 2 }, keywords: ['leaf', 'bo-leaf', 'gold', 'pendant'] }),
  wear('rajarata_kimbula_anklet', 'anklet of the Great Crocodile', 'ankle', 0, 0.4, 2400, 'A heavy anklet of brass, of an old village pattern, with a clasp like two fishes: cut out of the foreleg of the Great Crocodile of the breach, where the scales had grown over it. It has been scoured with ash and lime-juice until it shines. The people of the tank say that the luck of whoever first wore it was eaten, and that the luck of whoever took it back will be the longer by exactly so much.', { level: 24, unique: true, article: 'the', bonus: { luck: 2, endurance: 1 }, keywords: ['anklet', 'brass', 'crocodile'] }),
  wear('rajarata_sky_armlet', 'lion-headed armlet', 'wrist', 1, 0.3, 2600, 'An armlet of dull red gold, open at one side, each end worked into the head of a lion with garnets for eyes. It was made for an arm thicker than most, and has lain under a paving-slab on top of a rock for thirteen hundred years, waiting for a king who did not come back from a battle.', { level: 24, unique: true, article: 'the', bonus: { strength: 1, presence: 1 }, keywords: ['armlet', 'bracelet', 'lion', 'gold'] }),
  tool('rajarata_gold_stylus', 'king’s golden stylus', ['stylus'], 0.2, 2400, 'A writing-style of gold, a span long, with a point of hard steel let into it and a head like a closed lotus bud: the pen with which a king cut his name into palm-leaf, and with which, if the stone book is to be believed, he wrote a good deal about himself. It is heavier than it looks, and beautifully balanced.', { level: 22, unique: true, article: 'the', bonus: { presence: 1 }, skillBonus: { lore: 5, diplomacy: 2 }, keywords: ['stylus', 'style', 'pen', 'golden', 'gold'] }),
];

const rooms: RoomDef[] = [
  // ─────────────────────────────── Dambulla and the lion rock ───────────────────────────────
  {
    id: 'rajarata_dambulla_road', region: 'rajarata', title: 'The North Road, below the Last Hills', terrain: 'road', xy: [0, 0],
    ambient: ['A file of pilgrims in white goes by northward, singing the same line over and over.', 'A pack-bullock coming south stops to stare at you, and is walked into by the one behind.', 'Somewhere ahead a jungle-cock crows in the dry scrub.'],
    desc: 'The hills let go of the road here. Behind you, south, it climbs back among the spice-gardens of Matale toward the King’s city; before you it runs north into a flat grey-green forest that has no end, under a sky twice the size of the one you left. The air is drier and the trees are lower, with thorns. Far off to the north a single hump of bare rock stands up out of the plain, the colour of a ripe fig: the pilgrims point at it and call it the Golden Rock. A band of them has halted by the roadside, and the old man who leads it sits apart under a tree with a bundle beside him.',
    descNight: 'The forest on either hand is two black walls, and the road a grey strip between them. A pilgrim fire burns at the roadside. North, the great rock is a lump of darker sky. The way south climbs to Matale.',
    exits: { north: { to: 'rajarata_dambulla', stamina: 4 } },
    details: {
      rock: 'Dambulla: a whale-back of naked gneiss five hundred feet high and a mile round, with a line of white under its western brow that must be a wall. The caves under that brow have been a temple for nineteen hundred years.',
      forest: 'Thorn, ebony, satinwood, and the grey leafless weera in between: not the wet green tangle of the hills, but something sparer and older, that has grown over cities and kept them.',
      pilgrims: 'Twenty or thirty villagers from the hill-country in clean white, each with a bundle on the head: rice for the road, oil for the lamps, and a new cloth to wear before the Bo-Tree. They have been walking for six days. They will walk for six more.',
      road: 'Broad, sandy, and scored by the feet of bullocks. It was a royal road once; the kings went down it in procession from the old city to the new, and nobody has mended it since.',
    },
    nodes: ['deadfall', 'timber_trees'],
    spawns: [{ creature: 'toque_macaque', max: 2, respawn: 300 }, { creature: 'peafowl', max: 1, respawn: 300 }, { creature: 'jackal', max: 1, respawn: 400, if: { time: ['dusk', 'night'] } }],
    discover: ['The north road into Rajarata', 50],
  },
  {
    id: 'rajarata_dambulla', region: 'rajarata', title: 'Dambulla: the Village under the Rock', terrain: 'village', flags: ['safe'], stations: ['fire'], xy: [0, 1],
    ambient: ['A temple drum sounds from the caves, thin with distance, and stops.', 'A woman goes by with a pot of oil on her head, climbing toward the rock.', 'Somebody is reading a horoscope aloud in a sing-song, and somebody else is disputing it.'],
    desc: 'A street of thatched stalls runs along the foot of the great rock, which fills the whole western sky: bare, rounded, streaked black where the rains come down it, with a stair of worn slabs going up its flank to the caves. The village lives on pilgrims. It sells them oil for the lamps and a mat for the night, and reads their stars for them while they get their breath. Roads part here. One goes north through the forest to the crossways at Habarana; a footpath leads east toward a second rock, far off and square-topped, of which the villagers do not say much. The stair goes up to the temple.',
    descNight: 'The stalls are shuttered with mats, and a lamp burns before each. The rock is a wall of darkness to the west with a single row of lights half-way up it, where the caves are. The road goes north; a path leads east.',
    exits: {
      south: { to: 'rajarata_dambulla_road', stamina: 4 },
      up: { to: 'rajarata_rock_temple', stamina: 8, msg: 'You go up the slabs, which a great many feet have polished, with the plain opening behind you at every step.' },
      east: { to: 'rajarata_sigiri_gardens', stamina: 7, msg: 'The footpath takes you east through thorn forest for half a day, and the square rock grows until it is not a rock but a wall.' },
      north: { to: 'rajarata_habarana', stamina: 6 },
    },
    details: {
      rock: 'From below it has no top: the eye goes up the bare stone and loses its footing. The caves are under the overhang on the western side, and cannot be seen from the street.',
      stair: 'Flat slabs laid on the living rock, each worn into a shallow dish. Monkeys sit on them in a row and inspect what the pilgrims are carrying.',
      stalls: 'Oil, wicks, flowers, sandal, white cloth, talipot leaves against the sun, and rice by the leaf. Everything a person might want who has walked a week to light a lamp.',
      'square rock': 'Sigiri, they call it, when they must: the Lion Rock. A king lived on top of it who had killed his father. There are bees on it that have killed a good many since. Nobody goes there but the treasure-diggers, who are mad.',
    },
    nodes: ['tamarind_tree', 'wood_apple_trees', 'deadfall'],
    discover: ['Dambulla, the village under the Golden Rock', 50],
  },
  {
    id: 'rajarata_rock_temple', region: 'rajarata', title: 'The Golden Rock: the Painted Caves', terrain: 'cave', flags: ['indoors', 'sacred', 'safe'], xy: [-1, 1],
    ambient: ['A drop falls into the bowl with a small clear sound, and the surface settles.', 'The flames of two hundred lamps lean all one way, and straighten.', 'Bare feet whisper on the floor of the cave, and somebody begins to recite.'],
    desc: 'Under the overhanging brow of the rock a wall has been built to close in five caves, and within them is a painted world. The roof of the greatest is one sheet of colour: a thousand seated Buddhas in rows, kings going to war on elephants, the demon army breaking like a wave; and the painters have followed every swell and hollow of the stone, so that the whole ceiling seems to hang like a cloth. Below it sit and stand more than a hundred images, some gilded, some cut from the living rock; and along one wall lies the Buddha at his passing, forty-seven feet from the crown to the feet. Lamps burn before all of them. In the middle of the floor a bowl stands in a railed square, catching water that falls from the roof. The stair goes down to the village.',
    exits: { down: { to: 'rajarata_dambulla', stamina: 4 } },
    details: {
      ceiling: 'The old king’s painters did this within living memory, over older work, which was done over older work still. They say that the paint is laid on a ground of clay and rice-husk; and that one of the painters, working on his back on a scaffold for seven years, went home unable to look at anything that was not above him.',
      images: 'The oldest, they say, were set up by a king who hid in these caves for fourteen years while foreigners held his city, and who made them a temple in thanks when he had it back. The gilding is later: a king called this place the Golden Rock, and saw to it that the name was true.',
      'reclining image': 'Cut from the rock of the cave itself, and never moved because it was never apart from it. The soles of the feet are painted red, with a flower on each.',
      wall: 'Whitewashed, with a tiled verandah along the front where sandals are left. From the verandah the plain lies below like a map: forest to the edge of the sky, and one square rock standing up out of it to the east.',
    },
    features: [
      { id: 'drip', name: 'dripping bowl', keywords: ['bowl', 'drip', 'drops', 'water', 'vessel', 'railing'],
        desc: 'A great bowl of stone inside a wooden railing. A drop of water forms on the roof of the cave, directly over it; lengthens; falls. Then another. The monks say that it has never stopped, in the worst drought that ever was, and has never run faster in the heaviest rain; and that nobody has found where it comes from, since the rock above is dry. The water is used only for the service of the images. (A pilgrim may TOUCH THE WATER, and no more.)',
        actions: [
          { verbs: ['touch', 'dip'], cooldown: 1800,
            do: [{ msg: 'You reach over the railing and touch one finger to the water, as the pilgrims do, and then to your forehead. It is colder than anything has a right to be in this country. For a moment the cave is very quiet, and the painted kings overhead seem to have stopped to see what you will do next.', roomMsg: '{name} touches the water of the dripping bowl.', status: ['blessed', 1800], xp: 25 }] },
        ] },
    ],
    discover: ['The painted caves of Dambulla', 80],
  },
  {
    id: 'rajarata_sigiri_gardens', region: 'rajarata', title: 'Sigiriya: the Drowned Gardens', terrain: 'ruin', flags: ['water'], fish: 'tank', xy: [1, 1],
    ambient: ['Something heavy slides off the bank into the moat, and the lotus leaves rock.', 'High on the rock a brown haze shifts and settles: bees.', 'A peacock screams from the top of a broken wall.'],
    desc: 'The path ends at a moat a stone’s throw wide, green with lotus, and a causeway of slabs goes over it. Beyond is a garden that has been six hundred years without a gardener. Brick walls stand knee-high among the trees in squares and long straight lines; pools lie in them, each a perfect oblong, each full of leaves; and channels cut in stone lead from one to the next. All of it points one way: east, to where the Lion Rock goes up six hundred feet out of the forest without a break, red and black, overhanging on every side, with its flat top in the sky. Great boulders lie tumbled at its foot, and between two of them, leaning together, there is an arch. A stair begins under it. Fish shoal in the shallows, easy work for a line.',
    descNight: 'The moat is a band of paler dark with frogs in it. The rock stands over the garden like the end of the world, blotting out a quarter of the stars. Among the boulders at its foot, under the arch, the first steps of a stair can be felt rather than seen.',
    exits: {
      west: { to: 'rajarata_dambulla', stamina: 7 },
      east: { to: 'rajarata_sigiri_gallery', stamina: 12, msg: 'You pass under the leaning boulders and climb: steps cut in the rock, then brick, then a ledge no wider than a plank, with a wall on the outer side of it that shines like glass.' },
    },
    details: {
      moat: 'Faced with stone, and still holding water after thirteen hundred years. The king who dug it meant it to be crossed by nobody he had not sent for. There are crocodiles in it now, which he would have approved of.',
      boulders: 'Each as big as a house. Under one, the rock has been hollowed into a shelter with a drip-ledge cut along its brow, and traces of painted plaster cling to the roof: monks lived here before the king came, and again after he was dead.',
      rock: 'It leans out over you. Half-way up, a streak of something bright runs along the western face, where a wall follows a ledge; and above it, in a hollow of the overhang, there are patches of colour that are not lichen.',
      pools: 'They are laid out in pairs, to answer each other across a path. In the rains, the village people say, water still comes up of itself in the round stones with holes in them, and plays for an hour.',
      diggings: 'Somebody has been at work among the brick walls with mammoties: raw red pits, a yard deep, beside each of the pools. They are not the work of gardeners.',
    },
    features: [
      { id: 'fountain', name: 'choked fountain', keywords: ['fountain', 'stone', 'holes', 'conduit', 'spout'],
        desc: 'A round slab of limestone set flat in the ground beside the path, pierced with five holes in a ring, like the rose of a watering-pot. A stone conduit runs to it under the turf from the direction of the moat. The holes are packed solid with earth and the roots of grass. (You could CLEAR the fountain.)',
        actions: [
          { verbs: ['clear', 'unplug', 'uncover'], once: true, done: 'The five holes are open, and the slab is wet. A little water stands in each of them, and trembles when you walk.',
            do: [{ msg: 'You dig the earth out of the five holes with your fingers and a stick, a hand’s depth in each. For a moment nothing happens. Then, somewhere under your feet, the ground gives a long gurgling sigh; and out of every hole a thread of clear water stands up a span high, and wavers, and goes on standing. A king’s engineers led that water here under the ground from the moat, by the mere weight of it, thirteen hundred years ago; and it had only been waiting to be asked.', roomMsg: '{name} clears the holes of an old stone slab, and five small jets of water rise out of the ground.', xp: 160, skillXp: ['lore', 40], discover: ['rajarata_fountain', 'The fountains of the lion-king, which still play', 70] }] },
        ] },
    ],
    nodes: ['lotus_pond', 'deadfall', 'vine_tangle', 'herb_patch'],
    spawns: [{ creature: 'rajarata_nidhan_digger', max: 2, respawn: 500 }, { creature: 'mugger_crocodile', max: 1, respawn: 600 }, { creature: 'water_monitor', max: 1, respawn: 400 }, { creature: 'peafowl', max: 1, respawn: 300 }, { creature: 'python', max: 1, respawn: 700, chance: 0.4 }],
    discover: ['The water-gardens of Sigiriya', 70],
  },
  {
    id: 'rajarata_sigiri_gallery', region: 'rajarata', title: 'Sigiriya: the Gallery of the Golden Ones', terrain: 'mountain', flags: ['nocamp'], xy: [2, 1],
    ambient: ['The wind comes round the rock with a sound like breath over the mouth of a jar.', 'A single bee goes by, heavy and slow, and you stand still until it is gone.', 'Far below, the gardens show their plan like a drawing on a table.'],
    desc: 'You are on a ledge half-way up the western face, with three hundred feet of air on your left hand. Along its outer edge runs a wall higher than a man, plastered with something that has set as hard and as bright as porcelain: you can see your own shape move in it. On the inner side the cliff leans out overhead to make a long shallow cave; and there, on the roof of it, where no rain has ever reached, are the golden ones. Women, painted larger than life, rising out of cloud from the waist: some fair, some dark, with flowers in their hands and jewels at the throat, looking down sidelong at whoever comes. A score are left of what was once five hundred. Beyond, the ledge turns the corner of the rock toward the north; and under the overhang there, the combs of the rock bees hang in a row like black boats.',
    descNight: 'The ledge is a pale strip between a wall that gleams faintly and a drop you cannot see the bottom of. Overhead the painted figures are only shapes. The bees are silent; the combs hang still.',
    exits: {
      west: { to: 'rajarata_sigiri_gardens', stamina: 8, msg: 'You go back down the ledge and the brick stair, under the leaning boulders, to the garden.' },
      east: { to: 'rajarata_sigiri_lion', stamina: 8,
        if: { any: [{ time: ['dusk', 'night', 'dawn'] }, { tool: 'smoker' }] },
        blocked: 'Where the ledge turns the corner, the air in front of you is brown and loud. The combs hang right over the path, each as long as a man, and every bee on them is awake. Nobody passes under that by day and is the same shape afterwards. (Go at dusk, by night or at dawn, when they sleep; or carry a smoke pot in your hand.)',
        msg: 'You go under the combs with your shoulders up round your ears, one step at a time, breathing through your teeth. Nothing happens. The ledge widens, and opens on to a shelf of the rock as broad as a village green.' },
    },
    details: {
      combs: 'Bambara: the great rock bee. Each comb holds enough honey to drown a child, and nobody in thirteen hundred years has been fool enough to come for it. The villagers say the bees are the lion-king’s last garrison, and have never been paid off.',
      ledge: 'Cut into the rock, and floored with slabs of marble that somebody carried up here. The edge has no parapet but the shining wall, and in places the wall has gone.',
      drop: 'The tops of the trees are a long way under your feet, and look soft. They are not.',
    },
    features: [
      { id: 'paintings', name: 'golden ones', keywords: ['paintings', 'painting', 'women', 'maidens', 'golden', 'figures', 'ladies', 'frescoes'],
        desc: 'They are painted on the bare plaster in red, yellow and green, with a line as sure as handwriting: you can see where the painter changed his mind about a hand, and left both. One holds a lotus by the stem. One carries a tray of flowers. One, darker than the rest, looks straight at you with an expression that has kept its meaning for thirteen hundred years. Nobody knows who they were: queens, goddesses of the lightning, the mourners of the dead king. They rise from the cloud at the waist, as if the rock were the sky, and they had come to the edge of it to see who was climbing.' },
      { id: 'wall', name: 'mirror wall', keywords: ['wall', 'mirror', 'plaster', 'verses', 'writing', 'scratches', 'letters'],
        desc: 'The wall along the edge of the gallery was polished, they say, with lime, white of egg and wild honey, until the king could see himself walk beside himself. It still shines. And from end to end, at the height of a hand, it is covered with fine scratches: writing, in a small old script, hundreds of lines of it, cut with the points of knives by people who stood exactly where you are standing. (You could READ THE WALL, or TRACE the verses with a finger.)',
        read: 'Most of it is beyond you. But here and there a line has been cut deep by somebody with a good knife and time to spare, and the old words are near enough to the new: “I am Sangapala. I climbed, and I saw them. The one with the lotus would not speak to me.”, “Wet with cool dew, fragrant with flowers, the golden ones stand on the rock; and I, who came to look, am the one who is looked at.”, “Budal wrote this. He came alone. There is no profit in coming alone.”, “The king who made this went down to fight in the plain, and his elephant turned aside at a marsh, and his army thought he fled. He cut his own throat with his own knife, they say, and sheathed it. Nobody has lived up there since. I looked through the lion’s mouth, and did not go in.”; And lower, shallower, in a different hand: “Kiti was here. The lion sleeps in the water that has no stream.”',
        actions: [
          { verbs: ['trace', 'copy'], once: true, done: 'You have followed those lines once already, and they have stayed with you.',
            do: [{ msg: 'You put a finger to the plaster and follow the lines, letter by letter, as a child learns. They were not kings who wrote here. They were a goldsmith, a monk, a soldier, somebody’s wife, a man who gives only his village: people who climbed on a holiday to look at pictures, and could not go down again without saying that they had been. After an hour you know the shapes of the old letters as you know faces; and you find that you have been smiling at a joke a thousand years old.', roomMsg: '{name} stands a long time at the shining wall, following the scratches on it with one finger.', xp: 180, skillXp: ['lore', 70], discover: ['rajarata_mirror_wall', 'The verses on the mirror wall of Sigiriya', 80] }] },
        ] },
    ],
    spawns: [{ creature: 'rajarata_rock_bees', max: 1, respawn: 600, chance: 0.6, if: { time: 'day' } }],
    discover: ['The gallery of the golden ones', 90],
  },
  {
    id: 'rajarata_sigiri_lion', region: 'rajarata', title: 'Sigiriya: the Lion’s Terrace', terrain: 'ruin', xy: [3, 1],
    ambient: ['A kite hangs level with you, a few yards out from the rock, and turns its head to look.', 'A loosened brick slides down the mound, and stops.', 'The wind drops, and for a moment you can hear the bees on the other side of the rock.'],
    desc: 'The ledge comes out on a terrace on the north side of the rock, as broad as a village green and open to the sky. Above it the last two hundred feet go up sheer to the summit. Against the foot of that wall there is a great mound of fallen brick, grown over with grass and small trees; and something about the shape of it troubles the eye, like a word in a language you nearly know. It is too even. It has shoulders. High above it, cut into the bare rock in a slanting line, there are rows of notches, and here and there an iron cramp, rusted to a stump: the bed of a stair that is no longer there. Whatever led up to them began somewhere inside that mound.',
    descNight: 'The terrace is a grey floor hung in the dark, with the summit wall going up over it into the stars. The mound of brick against the wall is a black shape with shoulders.',
    exits: {
      west: { to: 'rajarata_sigiri_gallery', stamina: 8 },
      up: { to: 'rajarata_sigiri_summit', hidden: true, if: { flag: 'rajarata_lion_stair' }, stamina: 14,
        check: { skill: 'climbing', difficulty: 10, fail: 'You go up between the great paws and on to the notches in the rock, with your face against the stone. Thirty feet up, a cramp that has held for thirteen centuries turns in its socket under your hand. You come down a good deal faster than you went up, and the mound of brick breaks your fall, and nearly your back.', damage: 14 },
        msg: 'You go up between the paws of the lion, by steps that have not been trodden since his head fell; and then on, by the notches in the naked rock, with nothing under your heels but the wind. You do not look down. At the top there is a lip of brick, and you roll over it on to level ground, and lie there.' },
    },
    details: {
      notches: 'Cut square into the rock in two rows, a pace apart, slanting up the face. Timbers were socketed into them once, or bricks laid; a stair went up there, zigzag, with a wall on the outer side. The stair is gone. The notches will still take a foot, if the owner of the foot does not think.',
      wall: 'Red, streaked with black where the rains run, leaning out a little toward the top. Kites nest in a crack of it.',
      terrace: 'Paved once. From its northern edge the forest goes away flat for ever, with here and there a gleam that is a tank, and here and there a hump that might be a hill, and might not.',
    },
    features: [
      { id: 'mound', name: 'mound of fallen brick', keywords: ['mound', 'brick', 'bricks', 'rubble', 'heap', 'shoulders', 'paws', 'claws', 'lion'],
        desc: [
          { if: { flag: 'rajarata_lion_stair' }, text: 'Two paws of brick and plaster, each as high as a man and as long as a boat, lie out on the terrace from the foot of the wall: three claws on each, every claw as big as a seated child, the plaster on them still cream-coloured where the earth has kept it. Between them a flight of stone steps goes up into the rock. A lion crouched here once, the whole height of the terrace wall, and the way to the king’s house was through his breast and out at his mouth. The head has fallen. The paws have waited. (The stair between them leads UP.)' },
          { text: 'A bank of fallen brick thirty feet high, heaped against the foot of the summit wall and bound together by the roots of grass and fig. Fresh pits have been sunk in it here and there by people who were looking for gold, and found brick. But at one place, low down on the western side, the rains have washed out something that is not rubble: a curve of smooth plaster, cream-coloured, as big as a cooking-pot, coming to a blunt point. It looks very like the tip of a claw. (With a mammoty you could EXCAVATE here.)' },
        ],
        actions: [
          { verbs: ['excavate', 'uncover', 'clear'], if: { tool: 'shovel' }, else: 'You scrabble at the bricks with your hands, and shift a dozen, and uncover a dozen more. This wants a mammoty, and a long afternoon.', once: true, done: 'The paws lie clear, and the stair between them is open. There is nothing more to move.',
            do: [{ msg: 'You dig where the plaster shows. It runs back, and widens, and becomes a claw; and beside it a second, and a third; and behind the three, a knuckle like a boulder. You work along it until the light begins to change. When at last you stand back, there are two paws lying out upon the terrace, each the size of a fishing-boat, and between them, where your mammoty rang on stone, a flight of broad steps going up into the body of the rock. You have found the lion’s feet. His throat is above you: the notches in the cliff were the stair that ran up through it.', roomMsg: '{name} has dug two colossal paws of brick out of the mound, and a stair between them.', setFlag: 'rajarata_lion_stair', stamina: -20, xp: 340, discover: ['rajarata_lion_paws', 'The paws of the lion of Sigiriya', 110] }] },
        ] },
    ],
    spawns: [{ creature: 'rajarata_nidhan_digger', max: 2, respawn: 500, if: { time: ['dawn', 'day'] } }],
    discover: ['The lion’s terrace', 80],
  },
  {
    id: 'rajarata_sigiri_summit', region: 'rajarata', title: 'Sigiriya: the House in the Sky', terrain: 'ruin', flags: ['campable'], xy: [4, 1],
    ambient: ['The wind goes over the top of the rock without stopping, as it has done since the roofs fell.', 'A swift cuts past your head with a noise like tearing silk.', 'Cloud-shadows cross the forest below, one after another, like herds.'],
    desc: 'The top of the rock is four acres of ruin tilted toward the east, with the whole island lying round it in a ring. There was a palace here. Its walls stand ankle-high now, in terraces, one below another, with flights of steps between them that lead from nothing to nothing; grass grows in the halls, and a twisted tree in what was a bedchamber. On the highest terrace a seat as long as a bed has been cut from the living rock, facing the sunrise. Below it, in the middle of everything, lies a great square cistern hewn down into the stone, brim-full of dark water in which the clouds go by. There is no spring on this rock. Every drop of that came down as rain, and was kept.',
    descNight: 'You are standing in the sky. Stars go down on every side to below the level of your feet, and the forest under them is as black as the sea. The cistern holds a second sky. The wind does not stop.',
    exits: { down: { to: 'rajarata_sigiri_lion', stamina: 10, msg: 'You let yourself over the lip of brick, find the first notch with a foot, and go down the face of the rock backward, as down a ladder; and so between the paws to the terrace.' } },
    details: {
      seat: 'A throne of rock, polished by nothing but weather. From it a king could see every road by which an army might come. He sat here eighteen years, they say, watching for his brother; and when his brother came at last, he went down to meet him.',
      view: 'North, the forest, with the tanks shining in it like dropped coins. South, the blue wall of the hills. West, the hump of the Golden Rock. And east, on a clear morning, a thin bright line that is the sea.',
      walls: 'Brick, laid in clay, and faced once with plaster painted white: from the plain, the whole top of the rock must have shone like a cloud. That, the verses say, was the intention.',
      terraces: 'Halls, courts, a garden with a pool in it. Somebody carried every brick up through the lion’s throat on their head.',
    },
    features: [
      { id: 'cistern', name: 'rock cistern', keywords: ['cistern', 'pool', 'tank', 'water', 'pond', 'silt'],
        desc: [
          { if: { flag: 'rajarata_seal_found' }, text: 'A square pool thirty paces across, cut down into the rock of the summit, with a flight of steps at one corner. The water is dark, cold and quite still again. You know now what was at the bottom of it.' },
          { text: 'A square pool thirty paces across, cut down into the living rock, with a flight of steps going into it at one corner. The water is dark and very cold, and nothing feeds it but the sky: it has no stream in and no stream out. At the foot of the steps, a yard under the surface, the stone floor is covered with fine black silt. A king washed here every morning for eighteen years. (You could go down the steps and GROPE in the silt.)' },
        ],
        actions: [
          { verbs: ['grope', 'wade', 'dip'],
            do: [
              { if: { not: { objectiveOpen: ['rajarata_lion_seal', 'seal'] } }, msg: 'You go down the steps to the waist, gasping, and feel about in the silt with both hands. It is as fine as flour and as cold as a well. Your fingers find a potsherd; a pebble; a thing that might be a bead, and is a snail. If anything else lies down here, you do not know enough to know where.', roomMsg: '{name} wades into the rock cistern, and comes out shivering.' },
              { if: { objectiveOpen: ['rajarata_lion_seal', 'seal'] }, msg: 'You go down the steps to the waist, gasping, and feel along the foot of the lowest one with both hands, where a man standing to wash would let a thing fall. The silt is as fine as flour. Your fingers find a potsherd; a pebble; and then something small and heavy that is neither, with a hole through it, caught in a crack of the stone. You bring it up into the light and the water runs off it red. A lion, cut in cornelian, with a sword in its paw: a signet, set in gold, as bright as the morning it slipped from a wet finger, or was taken off on purpose and let go.', roomMsg: '{name} wades into the rock cistern, feels about for a long time, and comes up holding something small that shines.', giveItem: 'rajarata_lion_seal', setFlag: 'rajarata_seal_found', xp: 320, discover: ['rajarata_seal_place', 'Where the lion-king washed his hands', 100] },
              { if: { objectiveOpen: ['rajarata_lion_seal', 'seal'] }, questProgress: ['rajarata_lion_seal', 'seal'] },
            ] },
        ] },
      { id: 'slab', name: 'loose paving-slab', keywords: ['slab', 'paving', 'stone', 'flag', 'flagstone'], hidden: 17,
        desc: [
          { if: { flag: 'rajarata_slab_lifted' }, text: 'The slab lies tilted beside the hollow it covered. The hollow is lined with brick, and empty.' },
          { text: 'Behind the rock-cut seat, one slab of the paving sits a finger’s breadth proud of its neighbours, and rocks when it is trodden on. Grass grows in every joint of the terrace but the joints of this one. (You could LIFT the slab.)' },
        ],
        actions: [
          { verbs: ['lift', 'prise', 'pry', 'heave'], once: true, done: 'There is nothing under it now but brick, and the mark where something lay.',
            do: [
              { msg: 'You get your fingers under the edge, and heave. The slab comes up on its side with a suck of damp air. Under it is a pit the size of a rice-measure, lined with brick; and in the pit, in the rotten remains of a cloth, a thing that takes the light. An armlet, of red gold, with a lion’s head at either end. And beneath it, two coins. Somebody put these here on the morning he rode down to the plain, to be taken up again that evening.', roomMsg: '{name} heaves up a paving-slab behind the stone seat, and takes something from under it.', giveItem: 'rajarata_sky_armlet', setFlag: 'rajarata_slab_lifted', xp: 260, discover: ['rajarata_sky_hoard', 'What the lion-king left under his seat', 90] },
              { giveItem: ['ancient_kahavanu', 2] },
            ] },
        ] },
    ],
    discover: ['The summit of the Lion Rock', 140],
  },

  // ─────────────────────────────── The crossways, the mountain and the great tank ───────────────────────────────
  {
    id: 'rajarata_habarana', region: 'rajarata', title: 'Habarana: the Crossways in the Forest', terrain: 'village', flags: ['safe', 'bank', 'inn'], stations: ['fire', 'well'], xy: [0, 2],
    ambient: ['Forty pack-bullocks get to their feet one after another, each with a groan, as a tavalam makes ready to move.', 'Somebody is counting coins on a mat: copper, then silver, then a long silence.', 'A pot boils over at the rest-house, and a woman’s voice says something brief to it.'],
    desc: 'Five roads meet at a tank no bigger than a village pond; and where five roads meet in this country there is always a halting-place. This one has a long open shed thatched with straw for whoever comes, a rest-house of mud and timber with a deep verandah for whoever can pay, a row of tamarinds for the bullocks to stand under, and a Moorman who will change any coin for any other and buy whatever you have carried. Pack-bullocks lie chewing in rows with their saddles stacked beside them. An old stone pillar leans at the meeting of the ways. South, the road goes back to Dambulla. East, a track leads to the great tank of Minneriya; north, a path makes for a dark mountain that stands by itself on the plain, with cloud on it when there is cloud nowhere else; north-west the old royal road goes on to the tank villages and the Sacred City; and north-east, through four days of forest, runs the salt road to Kantale and the sea.',
    descNight: 'Fires burn in a ring round the halting-place, and the bullocks lie inside the ring: the leopards of this forest know what a tavalam is. The rest-house has a lamp on its verandah. Five roads go off into five kinds of darkness: south, east, north, north-west and north-east.',
    exits: {
      south: { to: 'rajarata_dambulla', stamina: 6 },
      east: { to: 'rajarata_minneriya', stamina: 6, msg: 'You take the eastward track. After two hours the forest begins to smell of water, and then the ground rises before you in a long green wall.' },
      north: { to: 'rajarata_ritigala', stamina: 7, msg: 'The path runs north through thorn and then through taller, older trees, always toward the mountain; and the air grows cooler by the mile, as it does when one walks toward a river.' },
      northwest: { to: 'rajarata_tank_village', stamina: 8, msg: 'You follow the royal road north-west. It runs as straight as it was ruled, eleven centuries ago, through a forest that has forgotten what it was for; and toward evening there is a bund ahead, and green paddy under it.' },
      northeast: { to: 'rajarata_kantale', stamina: 10, msg: 'You take the salt road north-east. Four days: no village, three wells, and every night the same ring of fires. On the fourth day the forest opens upon a sheet of water with a bank along one side of it, and the road climbs the bank.' },
    },
    details: {
      tank: 'A pool of brown water behind a low bank, with a dead tree standing in it and a great many egrets in the dead tree. It waters five roads’ worth of bullocks, and is drunk dry by the end of every drought.',
      shed: 'A roof on posts, open on all sides, with a floor of beaten earth raised a foot against the rains. Some king ordered one built at every stage of every road, for whoever came: an ambalama. It has outlasted his name.',
      'rest-house': 'Mud walls, a thatch as thick as a mattress, and a verandah with a rail to it. Travellers of the better sort are fed here and given a mat that is their own for the night.',
      bullocks: 'Small, hump-shouldered, patient animals, each branded on the flank with its owner’s mark. A good one carries a hundredweight and a half of salt twenty miles a day, and is given a name.',
      mountain: 'Ritigala. It stands up two thousand feet out of country that is otherwise as flat as a mat, and wears a cap of cloud at noon in the dry season. The carriers say there are plants on it that grow nowhere else, and that it was dropped there.',
    },
    features: [
      { id: 'pillar', name: 'road pillar', keywords: ['pillar', 'stone', 'road-stone', 'post', 'marks'],
        desc: 'A squared pillar of granite a little taller than a man, leaning as an old man leans, with five faces dressed and one left rough. Each dressed face looks down one of the roads, and has writing on it. (You could READ the pillar.)',
        read: 'The letters are old, round and shallow, and the carriers have rubbed them with oil for luck until they shine. As far as you can make them out, each face gives a place and a count of stages. “To the Golden Rock, one stage. To the tank of the god Minneri, one stage. To the Mountain of Safety, one stage. To the Great Bo-Tree, three stages, by the tank of the crocodile. To the harbour of Gokanna, on the eastern sea, five stages.” And below, smaller, on the southward face: “By order. Let no man take toll of a pilgrim.”' },
    ],
    nodes: ['tamarind_tree', 'neem_tree', 'deadfall'],
    discover: ['Habarana, where five roads meet', 60],
  },
  {
    id: 'rajarata_ritigala', region: 'rajarata', title: 'Ritigala: the Physician’s Garden under the Mountain', terrain: 'village', flags: ['safe'], stations: ['fire'], xy: [0, 3],
    ambient: ['Water is running somewhere under the stones, which in this country is a sound to stop and listen to.', 'A sheet of cloud slides off the mountain overhead and dissolves before it has gone a furlong.', 'Something is simmering in a clay pot, and smells first of liquorice and then of a wet dog.'],
    desc: 'The path ends at the foot of the mountain, in a clearing walled round with cut stone: the bathing-tank of some vanished monastery, dry now and full of trees, with a paved way going up out of it into the forest like a stair made for giants. In an angle of the old wall a woman has her house, her drying-racks and her garden of simples. She is the only physician between Dambulla and the sea, and the path is kept open by the feet of her patients. Above her roof the mountain goes up into its own cloud. It is cooler here than anywhere on the plain; water runs; and things grow on the heights, they say, that grow nowhere else in the low country. The paved way climbs. The path to Habarana goes south.',
    descNight: 'A fire burns low before the physician’s house, with a pot beside it. The mountain is a blackness that takes up half the stars. The paved way goes up into it, pale for a few yards and then not at all. The path goes south.',
    exits: {
      south: { to: 'rajarata_habarana', stamina: 7 },
      up: { to: 'rajarata_ritigala_heights', stamina: 13, msg: 'You climb the paved way. It goes up through the forest in long flights, slab after slab, each as broad as a door, past platforms of stone joined two and two by little bridges, where men once walked up and down thinking; and then the pavement ends, and the mountain goes on without it.' },
    },
    details: {
      tank: 'A basin a furlong round, stepped in stone all the way down, that held water for five hundred hermits. Trees a hundred feet high stand in the bottom of it now.',
      pavement: 'Slabs of gneiss fitted without mortar, six feet wide, running uphill into the trees as true as a stretched cord. Every forty paces there is a round flat place in it like a coin, where a man might turn and rest.',
      garden: 'Rows of small ugly plants in beds edged with potsherds, each bed shaded by a mat on four sticks: roots, creepers and bitter leaves, brought down from the mountain a few at a time and persuaded to live.',
      racks: 'Split bamboo, laid across forked posts, covered from end to end with roots, barks and sliced fruits drying to the colour of old leather.',
      mountain: 'The carriers will tell you that when the monkey-god flew back from the Himalaya with the mountain of healing herbs, a piece of it fell here. The physician will tell you that it is the only high ground for forty miles, and catches the rain.',
    },
    nodes: ['herb_patch', 'neem_tree', 'deadfall'],
    discover: ['The physician’s garden under Ritigala', 60],
  },
  {
    id: 'rajarata_ritigala_heights', region: 'rajarata', title: 'Ritigala: the Ledges in the Cloud', terrain: 'mountain', xy: [1, 4],
    ambient: ['Cloud comes through the trees at walking pace, and beads on every leaf.', 'Far below, between two rags of mist, you see the whole plain for a moment: grey forest to the edge of the world, and the glint of a tank.', 'A stone you have loosened goes on falling for a long time.'],
    desc: 'Above the last of the pavement the mountain belongs to itself. The trees are low and twisted and bearded with moss; ferns grow in the forks of them; the rock comes through everywhere in grey ledges that run wet even in the drought, and on the ledges, in pockets of black earth, grow small plants with thick leaves that you have not seen before in this country, or in any. It is cold enough to see your breath. Under an overhang, the fallen wall of a hermit’s cell still keeps out some of the wind. From the brink you look down on the backs of eagles. The only way off is the way you came, down the paved stair.',
    descNight: 'The cloud has come down to stay, and it is as dark as the inside of a sack and nearly as wet. The ledges are somewhere under your feet. The stair is below.',
    exits: { down: { to: 'rajarata_ritigala', stamina: 7, msg: 'You go down the long flights of the paved way, out of the cloud, and the heat of the plain comes up to meet you like the air from an oven door.' } },
    details: {
      ledges: 'Shelves of rock a few feet wide, one above another, each with its seam of earth along the back where the wall of the next begins. What grows in the seams is worth more by weight than pepper, to those who know it.',
      cell: 'Three courses of stone under a drip-ledge cut in the rock, and a slab for a bed. Whoever lived here had the whole kingdom for a view, and looked the other way.',
      plain: 'Forest, the colour of an elephant, flat to every horizon; and scattered across it, each catching the light for a moment as the cloud moves, the tanks: hundreds of them, most with no village any more.',
      moss: 'It hangs from every twig in grey-green beards a foot long, and drips.',
    },
    nodes: ['rajarata_herb_ledge', 'medicinal_grove', 'orchid_branch', 'bee_rock'],
    spawns: [{ creature: 'sloth_bear', max: 1, respawn: 540 }, { creature: 'leopard', max: 1, respawn: 700, chance: 0.5 }, { creature: 'hump_nosed_viper', max: 1, respawn: 420 }, { creature: 'giant_squirrel', max: 1, respawn: 300 }],
    discover: ['The cloud-ledges of Ritigala', 110],
  },
  {
    id: 'rajarata_minneriya', region: 'rajarata', title: 'Minneriya: the Noosers’ Camp on the Bund', terrain: 'lake', flags: ['safe', 'water'], fish: 'tank', stations: ['fire'], xy: [1, 2],
    ambient: ['One of the tame elephants blows a trunkful of dust over her own back, and sighs.', 'Far out on the water a fish-eagle stoops, and rises heavy.', 'A man is working oil into a hide rope, a yard at a time, singing under his breath in Tamil.'],
    desc: 'The track climbs a bank of earth forty feet high, and from the top of it the country changes. Water: a mile of it and then another, blue to a far shore of forest, with the hills of the King’s country standing up small and clear beyond. A king made this sea with the labour of his people fifteen hundred years ago, and they made him a god for it. On the broad top of the bund the Moorish elephant-catchers have their camp: huts of leaf, coils of hide rope as thick as a wrist hung over poles to dry, and two tame cow-elephants picketed under a kumbuk tree. A fisherman’s log canoe is drawn up on the stones below, beside a quiet corner where lotus grows. The track from Habarana comes up from the west. Eastward it goes down off the bund on to the grass of the tank-bed, where the herds are.',
    descNight: 'The camp-fire burns on the top of the bund, and the two tame elephants are great shapes at the edge of its light, never quite still. The water is a paleness to the north, and out on the grass to the east something trumpets, once. The track goes west to Habarana.',
    exits: {
      west: { to: 'rajarata_habarana', stamina: 6 },
      east: { to: 'rajarata_minneriya_plain', stamina: 5, msg: 'You go down the inner face of the bund, over stones that were laid by hand and by the hundred thousand, and out on to the grass.' },
    },
    details: {
      bund: 'A mile and a quarter of it, as broad on the top as a street. The trees growing on it are older than the Portuguese. Where the track crosses, the stone facing shows through the turf, each block the size of a rice-chest.',
      water: 'Twelve miles round when the rains have been good. Dead trees stand far out in it, white with the droppings of cormorants, and the heads of crocodiles lie between them like more dead wood.',
      ropes: 'Deer-hide and buffalo-hide, twisted three-ply and oiled until it is as supple as a snake. A noose of this, slipped over the hind foot of a running elephant by a man on foot, is the whole of the nooser’s art; the rest is knowing which tree to make it fast to.',
      elephants: 'Two elderly cows with pink freckled ears and the bored patience of schoolmistresses. They are the decoys: a wild one will stand quiet between them while a man ties its legs. They are not for sale, nor for anything else.',
      canoe: 'A hollowed log with an outrigger of light wood lashed on with coir. There is a cast-net in the bottom of it, and a baler made from half a coconut.',
    },
    nodes: ['lotus_pond', 'deadfall'],
    discover: ['The great tank of Minneriya', 70],
  },
  {
    id: 'rajarata_minneriya_plain', region: 'rajarata', title: 'Minneriya: the Grass of the Tank-Bed', terrain: 'plain', flags: ['water'], fish: 'tank', xy: [2, 2],
    ambient: ['A calf has lost its mother among forty others, and says so.', 'Egrets go up off the backs of the buffalo all together, like a sheet shaken out, and settle again.', 'The whole herd stops feeding at once and stands with trunks raised, testing the wind. Then, one by one, they go back to the grass.'],
    desc: 'In the dry months the great tank draws back and leaves a mile of new grass between the water and the trees, bright green when all the rest of the country is the colour of a lion; and every beast for thirty miles comes down to it. Elephants stand out in the open in the long light as cattle might, forty and fifty together, the calves under the cows. Buffalo lie in the wallows with egrets on their backs. Deer keep to the edge of the forest, and watch everything. On a knoll above the high-water mark stands a small white shrine, with a lamp-niche and a heap of offerings before it. The bund and the camp lie west. Something turns beneath the surface now and then: good water for a line. East, the track enters the forest again, toward the ruins that the herdsmen call Topare.',
    descNight: 'The grass is grey under the stars, and full of large slow shapes that tear at it and breathe. The shrine on its knoll is a white smudge. It would be wise to know exactly where the bund is: west. The forest track goes east.',
    exits: {
      west: { to: 'rajarata_minneriya', stamina: 5 },
      east: { to: 'rajarata_topawewa', stamina: 8, msg: 'You follow the track east into the forest. For an hour there is nothing; and then you notice that the stones underfoot have corners, and that the mound beside the path is made of brick.' },
    },
    details: {
      grass: 'Short, sweet, and cropped like a lawn. Every yard of it has been under ten feet of water within the year.',
      wallows: 'Pits of grey mud the size of a house-floor, each with a row of horns and nostrils along the top of it.',
      herd: 'Cows and calves and half-grown young, grey with dried mud. The big bulls stand apart, alone or in twos, and are best left so. The catchers take only the young, and only with the King’s leave; and no man in this country will kill one, for any price.',
      knoll: 'High ground, with a view of the whole plain. The catchers come here before every noosing, and so do the fishermen before every drought.',
    },
    features: [
      { id: 'shrine', name: 'white shrine', keywords: ['shrine', 'white shrine', 'devale', 'niche', 'offerings', 'minneri', 'god'],
        desc: 'A cube of limewashed brick no taller than a man, with a niche in its face blackened by a thousand lamps. This is the house of Minneri Deviyo: the king who built the tank, and was made a god by the people who had cursed him while they dug. A heap of betel leaves and dried flowers lies before it. (With a betel quid in your hand, you could PRESENT it here.)',
        actions: [
          { verbs: ['present'], item: 'betel_quid', consume: true, cooldown: 3600,
            do: [{ msg: 'You lay the quid on the heap before the niche, and stand a moment, as the catchers do. The god of this place was a hard king; he drove the whole country to dig, and the whole country hated him, and then the water came, and the rice, and they understood. It is a thing worth standing before. The wind off the tank is cool on your face when you turn away.', roomMsg: '{name} lays an offering before the white shrine.', status: ['blessed', 1800], xp: 30 }] },
        ] },
    ],
    nodes: ['maana_grass', 'herb_patch', 'deadfall'],
    spawns: [
      { creature: 'elephant', max: 2, respawn: 900 }, { creature: 'tusker', max: 1, respawn: 1800, chance: 0.4 },
      { creature: 'rajarata_tank_buffalo', max: 2, respawn: 420 }, { creature: 'spotted_deer', max: 3, respawn: 240 },
      { creature: 'mugger_crocodile', max: 1, respawn: 500 }, { creature: 'peafowl', max: 1, respawn: 300 },
    ],
    discover: ['The gathering of the elephants at Minneriya', 110],
  },
  {
    id: 'rajarata_topawewa', region: 'rajarata', title: 'Topare: the City under the Trees', terrain: 'ruin', xy: [3, 2],
    ambient: ['A troop of monkeys crosses overhead from one roofless hall to another, by way of a king’s window.', 'Somewhere a brick falls, by itself, as one has fallen every day for five hundred years.', 'The roots of a fig-tree have a stone lion in their grip, and are slowly closing its mouth.'],
    desc: 'For an hour the forest has been full of bricks. Now it is full of buildings. A wall sixty feet high stands up among the trunks with a fig-tree growing out of the top of it, and windows that look on leaves. Beyond, a round terrace of stone carries four seated Buddhas back to back, each gazing into the forest down its own flight of steps. Pillars lean; stairs go up to nothing between balustrades carved with dwarfs. This was the second city of the kings. The country people call it Topare, after its tank, and come here only to cut posts. Beside the path a single slab of stone as long as a boat lies on a platform of brick, written over from end to end in small close letters. Further in, something that was a bath, made in eight rings of stone in the shape of an opening lotus, is filling slowly with leaves. The track goes back west to Minneriya. A path worn by one pair of feet leads north along the shore to the place of the rock images.',
    descNight: 'The great wall is a black cliff with stars in its windows. Things move in the halls that do not sound like monkeys. The slab of writing glimmers faintly beside the path, which goes west to Minneriya and north along the shore.',
    exits: {
      west: { to: 'rajarata_minneriya_plain', stamina: 8 },
      north: { to: 'rajarata_gal_vihara', stamina: 5, msg: 'The little path goes north between the tank and the trees, past a dagoba like a hill with a wood on it, and comes out in a clearing before a long grey ridge of rock.' },
    },
    details: {
      wall: 'The image-house of some great monastery: brick, plastered once, with pilasters and little false windows moulded on the outside as if it were a palace in a painting. Inside, at the far end, a standing Buddha of brick has lost its head and stands on, forty feet high, among the pigeons.',
      terrace: 'A round relic-house, ringed with three circles of pillars that once held a roof, and with a moonstone at each of its four doors. The four seated figures have looked north, south, east and west since before the Portuguese were a nation.',
      pillars: 'Each one is carved from a single stone into the likeness of a lotus stalk, bent three times, with a bud at the top: a king’s fancy, who wanted to hear the scriptures chanted in a garden of stone flowers.',
      dwarfs: 'Fat, cheerful, and carved with love: no two alike. One is playing a drum. One is being sick.',
    },
    features: [
      { id: 'stone_book', name: 'stone book', keywords: ['book', 'stone book', 'slab', 'gal-pota', 'letters', 'writing', 'inscription'],
        desc: [
          { if: { flag: 'rajarata_book_read' }, text: 'Twenty-six feet of granite, cut to the shape of a palm-leaf book and ruled like one. You know now what it says, and what the king who had it dragged here from Mihintale thought of himself. It is all in the stone. Most of it was not true even then.' },
          { text: 'A slab of granite twenty-six feet long and four and a half wide, cut to the shape of a palm-leaf book, with a border of geese round the edge and two elephants pouring water over a goddess at either end. The whole face is ruled in lines and filled with writing: thousands upon thousands of letters, each no bigger than a fingernail. It would take a day to read, and some learning. (You could TRACE the writing with a finger, or COPY it, if you have the letters.)' },
        ],
        actions: [
          { verbs: ['trace', 'copy'], once: true, done: 'You have been through it once from end to end. Nothing in it has changed; nothing in it will.',
            check: { skill: 'lore', difficulty: 24, fail: 'You follow the lines with a finger for the best part of an hour. The letters are the old round ones, the words older than the letters, and half of them are titles. You come out at the far end knowing that a king wrote it, and that he was pleased with himself. It needs more learning than you have brought. (Lore.)' },
            do: [
              { msg: 'You go along the slab on your knees, line by line, from the geese at one end to the geese at the other. It is a king speaking, in the first person, at great length. He has remitted taxes. He has given his own weight in gold to the poor, five years running. He has visited the villages of his island “so that the people might see him”. He drove out the Kalinga’s enemies; he was of the purest blood. And then, near the end, among the gifts: “For the brethren of the garden I made a bath of stone in the shape of the lotus of eight rings; and that it might never want a giver’s name, I laid beneath the eighth petal, counting from the water-spout, the style of gold with which this was written.”', setFlag: 'rajarata_book_read', xp: 260, skillXp: ['lore', 90], discover: ['rajarata_stone_book', 'The reading of the Stone Book of Topare', 90] },
            ] },
        ] },
      { id: 'bath', name: 'lotus bath', keywords: ['bath', 'lotus bath', 'lotus', 'petal', 'petals', 'rings', 'pond'],
        desc: [
          { if: { flag: 'rajarata_bath_opened' }, text: 'Eight rings of granite, each cut into petals, stepping down to a round floor: a stone lotus twenty-five feet across. One block of the lowest ring, the eighth from the spout, stands a little crooked now, where you put it back.' },
          { if: { flag: 'rajarata_book_read' }, text: 'Eight rings of granite, each cut into petals, stepping down to a round floor: a stone lotus twenty-five feet across, half full of dead leaves. The water came in by a spout on the north side. You count round the lowest ring from it: one, two… the eighth petal is a block like the others, a little darker at the joints. (With a bar to lever it, you could PRISE the petal up.)' },
          { text: 'Eight rings of granite, each cut into petals, stepping down to a round floor: a stone lotus twenty-five feet across, in which monks bathed, and in which leaves are now rotting. The work is so exact that a knife-blade will not go between the blocks. It is very beautiful, and tells you nothing.' },
        ],
        actions: [
          { verbs: ['prise', 'pry', 'lift'], once: true, done: 'The hollow under the eighth petal is empty. You have had what the king left there.',
            if: { all: [{ flag: 'rajarata_book_read' }, { tool: 'crowbar' }] },
            else: 'There are sixty-four petals in the eight rings, each weighing as much as a bullock, and fitted so that a knife-blade will not go between them. Without a reason to choose one stone rather than another, and an iron bar to lever it, there is nothing to be done here.',
            do: [
              { msg: 'You clear the leaves from the lowest ring, set the bar in the joint of the eighth petal, and throw your weight on it. For a long moment nothing happens; then the block gives a quarter of an inch, with a sound like a cork. You work it up on its edge. Under it the mason left a hollow the size of two hands, and in the hollow, in a little coffin of sheet copper gone green, lies a writing-style of red gold, as bright as the morning it was put there; and two coins to pay its ferry. The king told the truth about one thing, then.', roomMsg: '{name} levers up a stone in the lotus bath, and takes something out from under it.', setFlag: 'rajarata_bath_opened', giveItem: 'rajarata_gold_stylus', xp: 320, discover: ['rajarata_bath_secret', 'The king’s gift under the eighth petal', 100] },
              { giveItem: ['ancient_kahavanu', 2] },
            ] },
        ] },
    ],
    nodes: ['deadfall', 'vine_tangle', 'timber_trees', 'fruit_trees'],
    spawns: [
      { creature: 'rajarata_ruin_leopard', max: 1, respawn: 600 }, { creature: 'sloth_bear', max: 1, respawn: 540 },
      { creature: 'cobra', max: 1, respawn: 420 }, { creature: 'toque_macaque', max: 3, respawn: 240 }, { creature: 'peafowl', max: 1, respawn: 300 },
    ],
    discover: ['Topare, the second city of the kings', 120],
  },
  {
    id: 'rajarata_gal_vihara', region: 'rajarata', title: 'The Rock of the Four Images', terrain: 'ruin', flags: ['sacred', 'safe'], xy: [3, 3],
    ambient: ['A leaf comes down, turning, and settles on the open palm of the seated figure.', 'The shadow of a cloud passes over the long stone face, and for a moment it seems to breathe.', 'It is very quiet. Even the monkeys go round this clearing.'],
    desc: 'A long low ridge of grey granite comes up out of the forest floor like the back of some animal, and out of its whole length somebody has cut four figures, leaving them joined to the rock they were made from. One sits. One sits within a little cave, under a canopy. One stands, with the arms folded across the breast, and a face of such quiet sorrow that the herdsmen say it is the disciple, mourning. And one lies on its side at full length, forty-six feet from the lotus on the sole of the foot to the crown of the head, which has sunk a little into a round stone pillow: sleeping, or dead, or neither. The grain of the granite runs through the faces like the marks of water. Nothing has roofed them these five hundred years, and the forest has not dared to grow nearer than the edge of the clearing. Somebody sweeps here; the leaves are in a heap. The path goes back south.',
    descNight: 'The four figures are paler than the rock they are cut from, and seem to give back more light than falls on them. The long one lies as it has lain through a hundred and eighty thousand nights. The path goes south.',
    exits: { south: { to: 'rajarata_topawewa', stamina: 5 } },
    details: {
      pillow: 'A bolster, carved in the round, with a lotus on its end; and where the head rests on it the stone is hollowed, exactly as a pillow gives. Whoever cut that had watched somebody sleep.',
      standing: 'Twenty-three feet high, on a lotus. The arms are crossed on the breast as no Buddha’s are in any other image in the island, and the weight is on one foot. The eyes are nearly shut.',
      cave: 'Cut back into the rock between the figures, with two pillars left standing at its mouth. The seated image inside is no larger than a man, and still has paint on the wall behind it: a pattern of small flowers.',
      heap: 'Leaves, twigs and the droppings of bats, swept together with a broom of twigs that is leaning against the rock.',
    },
    features: [
      { id: 'images', name: 'rock images', keywords: ['images', 'image', 'figures', 'figure', 'buddha', 'buddhas', 'rock'],
        desc: 'They were not built; they were found, one feels, inside the ridge, by somebody who took away everything else. The folds of the robes run in pairs of fine lines, like ripples on sand. On the palm of the seated figure, and on the soles of the lying one, a lotus is cut, shallow, the size of a plate. (You might KNEEL here, or BOW.)',
        actions: [
          { verbs: ['kneel', 'bow'], cooldown: 3600,
            do: [
              { msg: 'You go down on the swept ground before the long figure, and stay there a while. Nothing is asked of you. The face above you has the look of someone who has put down a very heavy thing after carrying it a very long way; and for as long as you kneel there you find that you have put down yours.', roomMsg: '{name} kneels before the rock images, and is quiet.', status: ['blessed', 1800], focus: 40 },
              { if: { notFlag: 'rajarata_images_seen' }, setFlag: 'rajarata_images_seen', xp: 140, discover: ['rajarata_images', 'The four images in the rock', 80] },
            ] },
        ] },
    ],
    discover: ['The rock images beyond Topare', 80],
  },

  // ─────────────────────────────── The tank country and the Sacred City ───────────────────────────────
  {
    id: 'rajarata_tank_village', region: 'rajarata', title: 'Kimbulwewa: a Village under its Tank', terrain: 'village', flags: ['safe', 'farmland'], stations: ['fire', 'well'], plots: 6, xy: [-1, 3],
    ambient: ['A boy in the watch-hut claps two boards together, and a cloud of parakeets goes up out of the paddy.', 'Water is running from one small field into the next through a gap in the dyke the width of a hand.', 'Under the tamarind, two old men are disagreeing about a quarter of an hour of water.'],
    desc: 'Every village in this country is the same village. A bank of earth with great trees on it; behind the bank, a sheet of brown water full of dead trunks and lotus; below it a patch of paddy as green as paint, cut small between its little dykes; and to one side, inside a fence of thorn against the elephants, a dozen mud houses round a threshing-floor. No tank, no village: when the bund fails the people go, and the forest has the place again in ten years. This one is Kimbulwewa, the Crocodile Tank, and it is thriving, by the measure of the country, which is to say that nobody starved last year. A watch-hut stands on stilts in the field. Under the tamarind by the bund the elders sit over the division of the water, which is the whole of the law here. Behind the houses the rock crops out, and has been quarried. The royal road runs south-east to Habarana and north toward the Sacred City; a path leads west beside an old canal toward the great bund of the Kala tank.',
    descNight: 'The village is shut inside its thorn fence, with a fire at the gap. Out in the paddy the watch-hut has a fire too, and every little while the boy in it shouts, to tell the elephants he is awake. The road goes south-east and north. The canal path goes west.',
    exits: {
      southeast: { to: 'rajarata_habarana', stamina: 8 },
      north: { to: 'rajarata_bo_tree', stamina: 8, msg: 'You follow the royal road north for two days. The forest on either hand is full of mounds, and the mounds are full of brick; and on the second evening there are lamps ahead, a great many of them, and the sound of people chanting.' },
      west: { to: 'rajarata_great_bund', stamina: 6, msg: 'The path keeps to the bank of a dry channel, as broad as a river and as level as a floor, with trees growing in the bed of it. After some miles the channel ends against the foot of a hill, and the hill is made of squared stone.' },
    },
    details: {
      tank: 'Shallow, brown, and half choked with lotus; but it is the reason for everything else you can see. The dead trees standing in it were forest when the bund was mended, in the grandfathers’ time.',
      paddy: 'Six or seven acres, shared out in strips so that every family has some of the good land near the sluice and some of the bad land far from it. When water is short they sow only the upper half, and share that too.',
      fence: 'Dead thorn, piled as high as a man’s chest and twice as thick. It does not keep an elephant out. It makes him think about it, which is sometimes enough.',
      'watch-hut': 'A floor of sticks on four tall posts, with a roof of straw and a fire on a bed of clay. A child lives in it from the sowing to the reaping, and is paid in rice.',
      'threshing-floor': 'A circle of beaten clay with a post in the middle. Before the buffaloes are driven round it, a pattern is drawn on it in ash, and nobody may say the word for elephant until the rice is in the bin.',
    },
    nodes: ['stone_quarry', 'rajarata_tank_clay', 'tamarind_tree', 'deadfall'],
    discover: ['Kimbulwewa, a tank village of the dry country', 60],
  },
  {
    id: 'rajarata_great_bund', region: 'rajarata', title: 'The Great Bund of the Kala Tank', terrain: 'ruin', flags: ['water'], fish: 'tank', xy: [-2, 3],
    ambient: ['A crocodile slides off a mud-bank into the tank, and the water closes over it without a mark.', 'Wind comes over the top of the bund off miles of open water, and for a moment the forest smells like the sea.', 'Down among the trees at the foot of the bank, somebody stops digging when you stop walking.'],
    desc: 'The canal path ends against the side of a hill, and the hill has been made by hands. This is the bund of the Kala tank: three miles of earth and squared stone as high as a palace, with a forest on its back, built by a king to hold a lake that watered the Sacred City fifty miles away, down a canal that falls six inches in the mile. The lake is half what it was. Westward, where the river took back its own, the bank has been torn through, and what was the bed of the tank is marsh. But the work stands. Here, where the path climbs the bank, a square well of dressed granite goes down through the heart of it, choked nearly to the brim with silt and the roots of a fig; and beside the well lies a slab that has fallen from its place, with writing on it. Somebody has lately been digging holes along the foot of the bank, and not for water. The path goes east to the village. The water here is good fishing, and a patient hand with a line would not wait long. A track follows the bund south to a clearing in the forest, and another runs west along the bank-top toward the breach.',
    descNight: 'The bund is a straight black edge against the stars, with the tank shining dully on one side of it and nothing at all on the other. A lantern is moving among the trees at the foot of the bank, close to the ground. The path goes east; tracks lead south, and west along the bank.',
    exits: {
      east: { to: 'rajarata_tank_village', stamina: 6 },
      south: { to: 'rajarata_aukana', stamina: 4, msg: 'The track drops off the end of the bund into forest, and comes in a little while to a clearing with a wall of rock on one side of it.' },
      west: { to: 'rajarata_breach', stamina: 8, if: { any: [{ questActive: 'rajarata_kimbula' }, { questDone: 'rajarata_kimbula' }, { minLevel: 24 }] },
        blocked: 'A length of thorn has been dragged across the bank-top, and a rag tied to it: the villagers’ sign for a place where somebody has died. Beyond it the track goes on toward the breach. You have no business there that you can name, and nothing about the look of the reeds invites you to invent some. (Level 24, or the Vel-Vidane’s errand.)',
        msg: 'You step over the thorn and follow the bank-top west. The trees thin. The stone facing has been torn out here in a slide of blocks, each the size of a cart, and below them the reeds begin.' },
    },
    details: {
      bund: 'Earth, faced on the water side with blocks of gneiss laid in steps, so that the waves break on stone. In three miles there is not a yard of it out of line. The king who built it is said to have gone into a hermitage afterwards, out of pure happiness.',
      canal: 'The Giant’s Canal, the people call it, because they do not believe men made it: fifty-four miles from this bund to the tanks of the Sacred City, and for the first seventeen the fall is six inches in the mile. A carpenter could not lay a floor so true.',
      holes: 'Pits a yard across and a yard deep, dug at night by lantern, wherever a carved stone shows. The treasure-diggers believe that every old work has gold under it, put there with spells. Mostly it has bricks.',
      marsh: 'Reeds, mud, and a few pools of open water, where the tank-bed used to be. Buffalo will not graze the western side of it. The herd-boys say they know why.',
    },
    features: [
      { id: 'slab', name: 'fallen slab', keywords: ['slab', 'fallen slab', 'writing', 'inscription', 'stone'],
        desc: 'A dressed slab the size of a door, lying on its back in the grass by the well-mouth, with a border of lotus petals round it and nine lines of writing. A cobra with seven hoods is carved at the top. (You could READ the slab.)',
        read: 'The letters are deep and well kept; the villagers have been cleaning them with coconut husk for longer than they can remember, without being able to read a word. “Hail. This is the well of the three gates. Let the keeper of the water remember the order that the Naga gave. First the gate of the serpent, who guards all water: let him wake. Then the gate of the lotus, that the water may rise as the lotus rises. Last the gate of the elephant, who carries it to the fields. Whoso lifts them otherwise lifts them for nothing, and the weight of the tank will shut them again. The lion drinks; the tortoise only watches.”' },
      { id: 'pit', name: 'valve-pit', keywords: ['pit', 'valve-pit', 'well', 'silt', 'roots', 'fig', 'bisokotuwa'],
        desc: [
          { if: { flag: 'rajarata_pit_cleared' }, text: 'A square shaft of granite twelve feet across, going down thirty feet through the heart of the bank, its walls fitted so close that the roots found no hold in them. You have cleared it to the floor. At the bottom, on the side toward the tank, three small gates of stone stand in their grooves across the mouth of a culvert.' },
          { text: 'A square shaft of granite twelve feet across, going down into the bank. It is full to within a man’s height of the top with four hundred years of silt, held together by the roots of a fig. The old engineers made such a well in every great bund, to break the force of the water before it reached the sluice; the country people call it a queen’s enclosure, and throw rubbish into it. (With something to dig with, you could EXCAVATE the pit.)' },
        ],
        actions: [
          { verbs: ['excavate', 'uncover', 'clear'], once: true, done: 'The pit is clear to its floor. The three gates are down there, waiting.',
            if: { tool: 'shovel' }, else: 'You pull at a root, and the root pulls back. There are some tons of silt in this well, and you have nothing to shift it with. It wants a mammoty.',
            do: [
              { msg: 'You cut the fig roots through at the wall, and begin. The silt comes out in wet black slabs, a basket at a time; you find a rhythm, lose it, find it again. Potsherds. The skull of a deer. A layer of dead leaves a foot thick, pressed like a book. By the time the light changes you are standing thirty feet down on a floor of fitted stone, with the sky a small square overhead, and in front of you, in the wall toward the tank, three little gates of granite standing in their grooves as the last keeper left them. Each has a figure cut on its head.', roomMsg: '{name} has dug out the old valve-pit in the bund, down to the stone.', setFlag: 'rajarata_pit_cleared', stamina: -22, xp: 240, skillXp: ['construction', 60], discover: ['rajarata_valve_pit', 'The valve-pit of the Kala bund, dug clear', 70] },
            ] },
        ] },
      { id: 'gates', name: 'three gates', keywords: ['gates', 'gate', 'three gates', 'naga', 'serpent', 'lotus', 'elephant', 'lion', 'tortoise', 'culvert', 'sluice'], if: { flag: 'rajarata_pit_cleared' },
        desc: [
          { if: { flag: 'rajarata_sluice_open' }, text: 'The three gates stand open in their grooves, serpent, lotus and elephant, and the water of the Kala tank goes through under them in a brown rope as thick as a man’s body, with a noise like a great cloth tearing.' },
          { text: 'Three slabs of granite, none bigger than a grave-marker, standing one behind another across the mouth of the culvert. Three small gates break the weight of a lake that one great gate could never hold: that was the old engineers’ secret. Each slab has a hole through its head to take a bar, and a figure cut above the hole: a NAGA with seven hoods; a LOTUS; an ELEPHANT. On the wall beside them a spout is carved as the mask of a LION, and on the floor a stone TORTOISE squats with its head raised. (You could LIFT one of the gates. The slab by the well-mouth says something about the order.)' },
        ],
        sequence: {
          verb: 'lift', steps: ['naga', 'lotus', 'elephant'], decoys: ['lion', 'tortoise'], flag: 'rajarata_sluice_open',
          progress: 'You get your shoulder under the lug and heave. The slab grinds up a hand’s breadth in its groove, and stays there; and behind it something that has not moved for four hundred years begins, very quietly, to trickle.',
          fail: 'You heave. For a moment something gives; then there is a deep knock inside the bank, like a door shutting in another house, and whatever you had gained settles back into its groove with all the weight of the tank behind it. Wrong, or in the wrong order. The gates are as they were.',
          solved: [
            { msg: 'The elephant gate comes up the width of your hand, and the well speaks. A jet of brown water as thick as your arm strikes the far wall; then the three gates are all running, the lion’s mouth is spouting like a kettle, and you are going up the roots hand over hand with the water after you. From the top of the bund you watch it find the old canal: a tongue of brown sliding out along the bed, licking up dust and dead leaves, feeling its way east between the trees as it did every year for a thousand years. By evening it will be in the upper field at Kimbulwewa.', roomMsg: 'There is a roar inside the bund, and brown water comes spouting out into the old canal. {name} has opened the sluice!', xp: 360, skillXp: ['construction', 90], discover: ['rajarata_sluice_opened', 'The working of the three gates of the Kala bund', 90], title: 'Keeper of the Three Gates', rumor: 'Water is running in the Giant’s Canal for the first time in anybody’s life. {name} dug out the old valve-pit at the Kala bund and lifted the gates in the right order; the Vel-Vidane of Kimbulwewa wept.' },
          ],
        } },
    ],
    nodes: ['deadfall', 'vine_tangle', 'timber_trees'],
    spawns: [
      { creature: 'rajarata_nidhan_digger', max: 2, respawn: 480 }, { creature: 'mugger_crocodile', max: 1, respawn: 500 },
      { creature: 'water_monitor', max: 1, respawn: 360 }, { creature: 'peafowl', max: 1, respawn: 300 },
    ],
    discover: ['The great bund of the Kala tank', 100],
  },
  {
    id: 'rajarata_breach', region: 'rajarata', title: 'The Breach', terrain: 'swamp', flags: ['water', 'nocamp'], fish: 'tank', xy: [-3, 3],
    ambient: ['The reeds part in a long line, as if something were being drawn through them on a rope, and close again.', 'A bubble as big as a pot comes up through the black water, and breaks.', 'No bird calls here. You notice it only after you have been listening for some time.'],
    desc: 'Here the river won. For a furlong the great bank is simply gone, and its stones lie tumbled down the slope like the ruin of a city wall; through the gap the land falls away into a marsh of reeds and black pools, with the drowned stumps of the old forest standing in them. One pool, under the fallen facing-blocks, is larger than the rest, and deeper, and has a beach of trodden mud at one end of it as smooth as a threshing-floor. There are bones on the beach: buffalo, mostly; and down the middle of it, from the reeds to the water’s edge, runs a groove as broad as a canoe, worn smooth by something heavy that comes and goes. Small fish dimple the surface, and a man with a line could fill a basket. The bank-top track leads back east.',
    descNight: 'Black water, black reeds, and the paler tumble of the broken bank. You cannot see the mud beach. You can hear, from the direction of it, a slow heavy dragging, and then a silence that is worse. The track leads east.',
    exits: { east: { to: 'rajarata_great_bund', stamina: 8 } },
    details: {
      gap: 'The flood that did this came down in one night, some time in the wars, when there was nobody left to open the sluice. The blocks it carried off lie a quarter of a mile down the valley.',
      bones: 'The long skull and wide horns of a buffalo bull, picked clean; ribs; a jaw. And a little apart, half trodden into the mud, a brass water-pot with a dent in it, and a comb.',
      pool: 'The colour of strong coffee, and quite still. The fallen stones go down into it like steps. Under the stones, the herd-boys say, there is a cave, and the cave has had the same tenant since their grandfathers were herd-boys.',
      beach: 'Mud, smoothed by something heavy being drawn across it every day in the same place. The marks of the claws are a hand’s breadth deep.',
    },
    spawns: [{ creature: 'maha_kimbula', max: 1, respawn: 1800 }],
    discover: ['The breach in the Kala bund', 90],
  },
  {
    id: 'rajarata_aukana', region: 'rajarata', title: 'Aukana: the Image that Faces the Sunrise', terrain: 'ruin', flags: ['sacred', 'safe'], xy: [-2, 2],
    ambient: ['A drop of water gathers at the tip of the great stone nose, hangs, and falls straight between the feet.', 'A lizard runs up a fold of the robe as up a road, and stops to consider the view.', 'The forest is noisy all round the clearing, and the clearing is not.'],
    desc: 'A face of rock stands at the side of the clearing, and out of it, as a man steps out of a doorway, steps a figure thirty-nine feet high. It is cut from the cliff in one piece, and is joined to it now only by a narrow strip at the back; the right hand is lifted, palm sideways, in the gesture that says “do not fear”; the left gathers the robe at the shoulder; and the robe falls in pleats so fine and close that it seems to be wet. It faces east, toward the tank whose builder had it made, and it has watched the sun come up over that water on some five hundred thousand mornings. Stumps of brick round its feet show where a house once stood to shelter it. The villagers of the bund come here before the sowing; the track goes back north to them.',
    descNight: 'The great figure is a paler shape against the rock, with its hand raised. Starlight catches the edges of the robe. It is waiting for the east to change, as it does every night. The track goes north.',
    exits: { north: { to: 'rajarata_great_bund', stamina: 4 } },
    details: {
      hand: 'Raised to the shoulder with the palm turned inward and the fingers straight: not blessing exactly, and not teaching, but something between the two, that you have not seen in the images of the south.',
      robe: 'The sculptor has cut each pleat as a pair of ridges with a hollow between, and carried every one of them in a true curve from the shoulder to the hem: perhaps three hundred lines, on stone as hard as iron, without one slip.',
      feet: 'They stand on a lotus that was carved separately and slid under. Between them is a small hollow, worn smooth. The villagers say the image stands so true that a raindrop falling from the tip of the nose lands in it: and they have had a long time to watch.',
      bricks: 'The footings of an image-house, and one door-jamb. The roof would have been sixty feet from the floor. It kept off the rain, and also the sunrise; perhaps the fire that took it was not altogether a misfortune.',
    },
    features: [
      { id: 'image', name: 'standing image', keywords: ['image', 'standing image', 'figure', 'buddha', 'statue', 'face', 'sunrise'],
        desc: 'The face is long, grave and wholly awake. Above the head, where the stone flame of wisdom stood, there is only a socket now. The eyes look over your head, eastward, at the place where the sun comes up. (The villagers say that the time to WATCH the image is at dawn.)',
        actions: [
          { verbs: ['watch', 'observe'], cooldown: 3600,
            if: { time: 'dawn' }, else: 'You stand and look for some time. It is a very great work, and it looks straight past you, at the east. Whatever the villagers come here to see, they come for it at dawn.',
            do: [
              { msg: 'The east goes grey, then the colour of a shell. The birds start. And then the sun clears the trees beyond the tank, and the first light crosses the clearing level as a spear and strikes the face. For as long as it takes to draw ten breaths the granite is not granite: it is gold, and warm, and the raised hand seems to move a little, as a hand does that has been held still a long time. Then the light is only daylight, and the figure only the greatest thing you have seen cut out of stone. You find that you have been holding your breath.', roomMsg: '{name} stands watching the great image as the sun comes up on its face.', status: ['blessed', 2400], heal: 30, focus: 60 },
              { if: { notFlag: 'rajarata_aukana_dawn' }, setFlag: 'rajarata_aukana_dawn', xp: 220, discover: ['rajarata_aukana_sunrise', 'Sunrise on the face of the Aukana image', 90] },
            ] },
        ] },
    ],
    discover: ['The standing image of Aukana', 80],
  },
  {
    id: 'rajarata_bo_tree', region: 'rajarata', title: 'The Sacred City: the Court of the Great Bo-Tree', terrain: 'village', flags: ['safe', 'sacred'], stations: ['fire', 'well'], xy: [-1, 4],
    ambient: ['A band of pilgrims comes into the court crying “Sadhu! Sadhu!”, and half of them are weeping.', 'A leaf falls from the tree. Four people move at once to take it up, and the oldest is given it.', 'A mallet rings on a chisel, steadily, somewhere beyond the terrace.', 'A monk goes by under a palm-leaf umbrella held by a small boy who can hardly lift it.'],
    desc: 'This was the greatest city of the island for thirteen hundred years, and it is a village. A few houses of the temple tenants, a monks’ dwelling roofed with tiles, a mason’s yard, a stall of flowers and oil; all round, the forest, and in the forest, mounds. But in the midst of the village a terrace of earth rises in three tiers, faced with old carved stones set in anyhow; and on the top of the terrace, propped on iron crutches and hung with the rags of a thousand prayers, stands a tree. It is not a large tree. It is a fig, of the kind with a heart-shaped leaf that ends in a long point, and it is the oldest tree in the world of which anything is known: for it grew from a branch of the tree under which the Buddha sat, and it was planted here two thousand and ninety years ago, and the name of every king who watered it is written down. The royal road comes in from the south. A path leads north among the standing pillars; east, eight miles off, a hill with three peaks shows over the forest; and a cart-track goes west to the chief’s house.',
    descNight: 'Hundreds of small lamps burn on the three tiers of the terrace, and the leaves of the tree move in the heat of them, each one turning on its long stalk. Pilgrims lie asleep in rows in the court, wrapped head and foot in white, like the dead. The road goes south; paths lead north, east and west.',
    exits: {
      south: { to: 'rajarata_tank_village', stamina: 8 },
      north: { to: 'rajarata_brazen_palace', stamina: 3 },
      east: { to: 'rajarata_mihintale', stamina: 8, msg: 'You walk east through the forest for half a morning toward the hill of three peaks, and come to the foot of a stair.' },
      west: { to: 'rajarata_walauwa', stamina: 5 },
    },
    details: {
      terrace: 'The stones in its face are the wreck of palaces: a length of frieze with geese on it, upside down; a pillar-capital; half a guard-stone with a snake-king’s arm. Whoever last mended it used what lay nearest, as people have done here for a thousand years.',
      rags: 'Strips of cloth, each knotted round a twig or a crutch with a wish inside the knot: a son, a cure, rain. When one rots through and falls, they say, the wish has been heard.',
      crutches: 'Iron, wood and stone, under every great limb. The oldest branch runs out level for twenty feet, and has been held up, by one prop or another, since before the Dutch came.',
      mounds: 'Each one was a dagoba, a palace, a hospital, a college. The forest keeps them as a miser keeps coins, and now and then a villager wanting bricks is allowed to take a few.',
      yard: 'A lean-to of cadjan against a boundary pillar, with blocks of gneiss lying about it in every stage from rough to square, and a carpet of stone-chips underfoot.',
    },
    features: [
      { id: 'tree', name: 'Great Bo-Tree', keywords: ['tree', 'bo-tree', 'bo', 'bodhi', 'fig', 'leaves', 'roots'],
        desc: 'The trunk is not thick; it leans, and has been bound about with cloth where the bark is tender. The leaves are never still, even when there is no wind: each hangs on a stalk so long and fine that it trembles at a breath. Nobody may cut it, nor climb it, nor take a leaf that has not fallen. The pilgrims carry water up the three tiers in small brass pots, and pour it at the roots. (You might POUR water there, as they do.)',
        actions: [
          { verbs: ['pour', 'anoint', 'sprinkle'], cooldown: 3600,
            do: [
              { msg: 'You draw a pot of water at the well by the gate, carry it up the three tiers among the pilgrims, and pour it out slowly on the earth at the foot of the tree, where so many kings have poured. The ground drinks it at once. An old woman beside you, who has walked from Matara to do the same thing, looks at you and nods as if you were a relation.', roomMsg: '{name} carries water up the terrace, and pours it at the roots of the Bo-Tree.', status: ['blessed', 2400], xp: 40 },
              { if: { notFlag: 'rajarata_tree_watered' }, setFlag: 'rajarata_tree_watered', xp: 160, discover: ['rajarata_watering', 'Water poured at the roots of the oldest tree in the world', 80] },
            ] },
        ] },
    ],
    nodes: ['deadfall', 'neem_tree', 'fruit_trees'],
    discover: ['The Great Bo-Tree of the Sacred City', 140],
  },
  {
    id: 'rajarata_brazen_palace', region: 'rajarata', title: 'The Thousand Pillars', terrain: 'ruin', xy: [-1, 5],
    ambient: ['A spotted deer steps out between two pillars, sees you, and is gone between two others.', 'Monkeys sit along the tops of the stones, one to a pillar, like the capitals they have lost.', 'The wind moves through sixteen hundred stones, and makes a sound like a very large room.'],
    desc: 'North of the Bo-Tree the forest is full of standing stones. They are pillars of rough grey gneiss, each twice the height of a man, set in rows as straight as the furrows of a ploughed field: forty rows of forty, the villagers say, though nobody has counted to the end without losing the place. Trees have grown up between them and are no thicker. This was the Brazen Palace, which a king built for the monks, nine storeys high, with a thousand rooms, and roofed with tiles of brass that could be seen shining from Mihintale. The pillars were its cellar. Everything above them was wood; and wood burns. In the deep shade between the rows the ground is soft with a thousand years of leaves, and something large has been lying on it lately. The court of the Bo-Tree is south. Northward the rows open on a clearing, with a hill behind it that has too regular a shape.',
    descNight: 'Pillar after pillar goes off into the dark in every direction, each one exactly like a man standing still. It is not a good place to be at night, and the smell of cat is stronger than it was. The lamps of the Bo-Tree show to the south. The clearing is north.',
    exits: {
      south: { to: 'rajarata_bo_tree', stamina: 3 },
      north: { to: 'rajarata_ruwanweli', stamina: 3 },
    },
    details: {
      pillars: 'Split from the living rock with wedges, and never dressed: you can still see the row of wedge-holes down one side of each. The corner ones are thicker. A few have fallen, and lie across their neighbours like drunkards.',
      leaves: 'Ankle-deep, and under them, where a porcupine has been digging, the corner of a brass tile as thin as paper, green all through.',
      hill: 'It is a dagoba: the greatest in the city. A hill of solid brick, with trees on it, and a broken spire sticking out of the top like the mast of a wreck.',
    },
    fixtures: [
      { id: 'cist', item: 'stone_cist', name: 'stone box under a fallen pillar', desc: 'Where one of the corner pillars has come down, its foot has torn up the floor, and under the floor there is a square box made of four slabs: a foundation-deposit, such as the old builders laid under every corner of a great house, for luck. The villagers know of it. They put something in when they take something out, which is why there is always something there.', hidden: 16, open: true,
        contents: [{ item: 'ancient_kahavanu', chance: 0.3 }, { item: 'rock_crystal', qty: [1, 2], chance: 0.6 }, { item: 'copper_bangle', chance: 0.5 }, { item: 'clay_lamp', qty: [1, 2], chance: 0.7 }, { item: 'cowrie_shells', qty: [2, 5] }, { item: 'moonstone_cabochon', chance: 0.12 }],
        restock: 21600 },
    ],
    nodes: ['deadfall', 'vine_tangle', 'wood_apple_trees'],
    spawns: [
      { creature: 'rajarata_ruin_leopard', max: 1, respawn: 540 }, { creature: 'toque_macaque', max: 3, respawn: 240 },
      { creature: 'spotted_deer', max: 2, respawn: 300 }, { creature: 'peafowl', max: 1, respawn: 300 }, { creature: 'python', max: 1, respawn: 600, chance: 0.4 },
    ],
    discover: ['The pillars of the Brazen Palace', 100],
  },
  {
    id: 'rajarata_ruwanweli', region: 'rajarata', title: 'The Great Mound and the Moonstone', terrain: 'ruin', flags: ['sacred'], xy: [-1, 6],
    ambient: ['A peacock walks along the top of the elephant wall, trailing his train over the broken heads.', 'High on the mound, a tree lets go of a brick it has been holding for a century.', 'Parakeets go over in a green rush, screaming, and the silence closes behind them.'],
    desc: 'The clearing is a pavement, heaved up everywhere by roots, and on the far side of it stands a hill. The hill is brick. It goes up a hundred and eighty feet in a dome that the rains have furrowed and the forest has planted, to a broken pinnacle with a fig-tree in it; round its foot runs a wall out of which the heads and forelegs of elephants come, shoulder to shoulder, four hundred of them, as if they carried the whole weight on their backs. This is the Ruwanweli, the Dagoba of the Gold Dust, that the hero-king built and did not live to see finished: they hung it with white cloth for him, so that he might die believing it was done. To one side of the pavement a flight of five steps climbs to a platform where nothing stands. At the foot of the steps lies a half-circle of stone, carved in rings, that is as fresh as if the mason had only just put up his tools. The pillars are south.',
    descNight: 'The great mound shuts out a quarter of the sky. The elephants at its foot seem to have moved a little closer together. On the pavement the half-circle of carved stone gathers what light there is. The pillars are south.',
    exits: { south: { to: 'rajarata_brazen_palace', stamina: 3 } },
    details: {
      mound: 'A hundred million bricks, by somebody’s reckoning. There is a relic-chamber in the heart of it that no thief has ever reached, though the villagers can show you three tunnels where thieves have tried.',
      elephants: 'Brick, plastered once, each with real tusks set in sockets: the sockets are there still. Most have lost their trunks. They stand in their rank regardless, like old soldiers.',
      steps: 'Five risers, with a dwarf carved on each, holding it up, and a balustrade on either hand that comes out of the mouth of a stone dragon. At the top, on each side, stands a guardstone: a snake-king with a pot of plenty, bowing you in to a house that has gone.',
      platform: 'A floor of fitted slabs, with the stumps of pillars. Nobody remembers what stood here. Somebody thought it worth the finest doorstep in the island.',
    },
    features: [
      { id: 'moonstone', name: 'moonstone', keywords: ['moonstone', 'half-circle', 'doorstep', 'stone', 'rings', 'flames', 'beasts', 'vine', 'geese', 'lotus', 'stair', 'guardstone'],
        desc: [
          { if: { flag: 'rajarata_moonstone_read' }, text: 'A half-moon of granite nine feet across: flames, then the four beasts going round for ever, then the vine, then the geese, then the lotus. You have walked it in the order it was made to be walked, and it is a doorstep again; but you will not see one of these again without slowing your feet.' },
          { text: 'A half-moon of granite nine feet across, laid flat before the lowest step, and carved in rings from the rim inward. Outermost, a ring of FLAMES. Within it a procession of BEASTS, nose to tail: elephant, horse, lion, bull, round and round. Within that, a twisting VINE. Then a row of GEESE, each with a lotus-bud in its beak. And at the heart, half of an open LOTUS. Beyond it are the STAIR, and a GUARDSTONE at either hand. It is a doorstep; it was made to be trodden on; but those who made it meant something by the order of the rings, and the monks say that there is a right way to cross it. (You could TREAD on one ring, and then another.)' },
        ],
        sequence: {
          verb: 'tread', steps: ['flames', 'beasts', 'vine', 'geese', 'lotus'], decoys: ['stair', 'guardstone'], flag: 'rajarata_moonstone_read',
          progress: 'You set your foot on the ring, and stand on it a moment, thinking what it is. Then you look to the next.',
          fail: 'You step, and know as your foot comes down that you have gone as most people go: straight for the house, with the world still on your shoes. Nothing happens, of course. It is a stone. But you go back to the pavement and stand before the rim again.',
          solved: [
            { msg: 'You stand on the lotus. Behind you are the flames, which are the world, burning as it always burns. You came through them. You passed the elephant, the horse, the lion and the bull, which are birth and sickness and age and death, chasing one another round a ring that has no end. You did not stop at the vine, which is wanting. You went with the geese, who, as every child here knows, can drink the milk out of milk-and-water and leave the water; and so you came to the flower. Five steps, on a doorstep; and somebody thought of it a thousand years ago, and cut it in granite, so that the monks should think it every time they went in to dinner. You go up the stair to the empty platform rather quietly.', roomMsg: '{name} crosses the moonstone slowly, ring by ring, and stands a while on the lotus.', status: ['blessed', 2400], xp: 340, skillXp: ['lore', 120], discover: ['rajarata_moonstone', 'The right crossing of the moonstone', 90], title: 'Reader of the Moonstone' },
          ],
        } },
    ],
    nodes: ['deadfall', 'wood_apple_trees'],
    spawns: [{ creature: 'peafowl', max: 2, respawn: 300 }, { creature: 'hare', max: 2, respawn: 240 }, { creature: 'toque_macaque', max: 2, respawn: 240 }],
    discover: ['The Ruwanweli, the Dagoba of the Gold Dust', 110],
  },
  {
    id: 'rajarata_mihintale', region: 'rajarata', title: 'Mihintale: the Hill of the Meeting', terrain: 'mountain', flags: ['safe', 'sacred'], stations: ['fire'], xy: [0, 4],
    ambient: ['Blossom drops from the temple-trees on to the stair, one flower at a time, with a small soft sound.', 'A novice is learning a verse by shouting it at a rock.', 'Far out over the forest to the west, the great mounds of the Sacred City stand up like islands.'],
    desc: 'A stair goes up the hill: eighteen hundred and forty steps of granite, twenty feet broad, between two rows of temple-trees that drop their white flowers on it all the year. At the top, on a terrace between three peaks, is the place where the faith of the island began. Here a king out hunting met a stranger in a yellow robe, who had come from India through the air, and who would not teach him anything until he had asked him a riddle about a mango tree. A little dagoba ringed with slender pillars stands on the spot. There is a mango tree beside it; there has always been a mango tree. Monks live here still, a dozen of them, in cells under the great boulders, and their abbot sits in the shade of the refectory wall, where a stone trough as long as a boat once held rice for two thousand. Above the terrace, a bare rock stands up like a clenched hand, with footholds cut in it. The stair goes down west.',
    descNight: 'The terrace is lit by one lamp at the little dagoba, and by more stars than there seemed room for. The forest lies below like a dark sea, and far to the west a low cluster of lights marks the Bo-Tree. The stair goes down west.',
    exits: { west: { to: 'rajarata_bo_tree', stamina: 9, msg: 'You go down the eighteen hundred and forty steps, with the flowers of the temple-trees soft under your feet, and take the path back through the forest to the west.' } },
    details: {
      stair: 'Each step is one stone, twenty feet long. Somebody cut and carried and laid eighteen hundred and forty of them, and somebody else swept the flowers off them every morning for two thousand years.',
      dagoba: 'Small, white, and ringed with pillars of the lotus-stalk kind, each with a capital of geese. It marks where the elder stood. The place where the king stood is marked too, a little lower down.',
      trough: 'Hollowed from one block of gneiss, twenty-three feet long. The monks call it the rice-boat. Beside it stand two slabs written all over with the rules of the old monastery: what each servant was to be paid, down to the man who supplied the lime for the betel.',
      rock: 'The Rock of Invitation: the elder’s companion stood on the top of it and called the gods to hear. Pilgrims go up by the cut footholds, holding an iron rail. In a wind they go up on their knees.',
      cells: 'A drip-ledge cut along the brow of a boulder, a wall under it, and a bed of stone. On one such bed, they will show you, the elder himself slept: it is very smooth.',
    },
    features: [
      { id: 'mango', name: 'mango tree', keywords: ['mango', 'mango tree', 'tree', 'riddle'],
        desc: [
          { if: { flag: 'rajarata_mango_answered' }, text: 'A mango tree of no great age, grown from the stone of one that grew from the stone of another, back and back to the first. You have answered for it. The novices grin at you when you pass.' },
          { text: 'A mango tree of no great age, grown from the stone of one that grew from the stone of another, back and back. The novices are asked the old riddle under it on their first day, and one of them, seeing you look, recites it to you with great satisfaction. “The elder asked: What is this tree called, O King? The king said: A mango. The elder asked: Are there other mangoes besides this one? The king said: Many. The elder asked: And besides this mango and those mangoes, are there other trees? The king said: Many, sir; but they are not mangoes. The elder asked: And besides the other mangoes, and the trees that are not mangoes, is there any tree in the world?” The boy waits. (You could ANSWER.)' },
        ],
        answer: {
          accept: ['this mango tree', 'this mango', 'this tree', 'this one', 'this very tree', 'this very mango', 'this same tree', 'this same mango', 'this mango-tree', 'the tree before us', 'the mango before us', 'the one before us', 'the tree in front of us', 'the mango in front of us'],
          wrong: 'The novice shakes his head, delighted. “That is what I said! The abbot made me sweep the whole stair.” He recites the last question again, slowly, as to a deaf person: besides the other mangoes, and the trees that are not mangoes…',
          flag: 'rajarata_mango_answered',
          solved: [
            { msg: '“This mango tree,” you say. The novice’s face falls, and then he laughs. “That is it. The king said: There is this mango tree, sir. And the elder said: You have a shrewd wit, O King; and then he taught him, and the whole island after him. The abbot says the elder was not asking about trees. He was finding out whether the king could keep hold of one small plain thing while he was being led away from it by a great many words.” He looks at you with new respect. “Most people say there are no trees left.”', roomMsg: '{name} has answered the riddle of the mango tree, to the disappointment of a novice.', xp: 300, skillXp: ['lore', 100], discover: ['rajarata_mango_riddle', 'The riddle of the mango tree, answered', 80], title: 'Answerer of the Mango Riddle' },
          ],
        } },
    ],
    nodes: ['fruit_trees', 'deadfall'],
    discover: ['Mihintale, where the faith came to the island', 130],
  },

  // ─────────────────────────────── The chief’s house and the Vanni ───────────────────────────────
  {
    id: 'rajarata_walauwa', region: 'rajarata', title: 'Ihalagama: the Walauwa of the Vanni Chief', terrain: 'village', flags: ['safe'], stations: ['forge', 'workbench', 'fire'], xy: [-2, 4],
    ambient: ['A hammer rings on a spear-blade, three strokes and a pause, three strokes and a pause.', 'A messenger comes in at the gate at a trot, with a leaf held above his head, and every man in the shade sits up.', 'Somewhere inside the house a woman is pounding rice, and singing to the beat of it.'],
    desc: 'The cart-track comes to a stockade of whole tree-trunks, and a gate with a roof over it. Inside is a house unlike any other in the province: long, low, built of mud two feet thick round a courtyard, with a roof of tiles, which only a chief and a temple may have, a verandah on carved pillars, and a granary on stilts that is bigger than most men’s houses. This is the walauwa of the Vanni Unnehe: lord of the tank country under the King, hereditary guardian of the Bo-Tree, who may be carried in a palanquin and have white cloth spread before his feet, and whose family has lived on this spot since the city was a city. By the gate his armourer has a forge, with spears leaning in a rack beside it. Lean men who carry such spears sit in the shade of the stockade and watch the track. The court of the Bo-Tree lies east. North, a track goes off through the chief’s fields into the forest of the Vanni.',
    descNight: 'The gate is shut, with a fire inside it and a man at the fire who does not sleep. A lamp burns on the verandah of the great house. The forge is a red eye under its shed. The track goes east to the Bo-Tree, and north.',
    exits: {
      east: { to: 'rajarata_bo_tree', stamina: 5 },
      north: { to: 'rajarata_vanni_track', stamina: 9, msg: 'You take the track north. For two days it runs through a forest that grows taller and darker, from one small tank to the next; and somewhere on the second day you notice that the men you meet no longer greet you in Sinhalese.' },
    },
    details: {
      stockade: 'Trunks of ironwood set upright in a trench, close enough that a hand will not pass between them, and sharpened at the top. It was built against elephants, and against cousins.',
      house: 'One storey, whitewashed with lime to the height of a man and left the colour of earth above. The doors are low, so that whoever enters must bow, and the door-frames are carved with a vine that has parrots in it.',
      granary: 'A room of wattle and clay, raised on stone posts with a flat stone on the top of each to stop the rats. It holds the tithe-rice of forty villages. In a bad year it feeds them.',
      spearmen: 'The chief’s people: tenants who hold their land by coming when he calls, with a spear and three days’ rice. They are not soldiers. They have, however, been doing it for six hundred years.',
      forge: 'A pit of charcoal, a goat-skin bellows, and an anvil that is a lump of old iron set in a log. Nothing about it is fine except what comes off it.',
    },
    nodes: ['deadfall', 'tamarind_tree'],
    discover: ['The walauwa of the Vanni chief', 70],
  },
  {
    id: 'rajarata_vanni_track', region: 'rajarata', title: 'The Tank of the Clay Horses', terrain: 'village', flags: ['safe'], stations: ['kiln', 'fire'], xy: [-2, 5],
    ambient: ['The palmyras on the bund rattle all together, like a great many people shuffling cards.', 'A small girl is giving one of the clay horses a drink from a coconut shell, with every appearance of success.', 'Smoke leans out of the potter’s kiln, blue and sweet, and lies along the bund.'],
    desc: 'Two days north of the chief’s house the country changes its gods. The village is the same village, tank and bund and fence of thorn; but the people in it speak Tamil, the palmyra has come back, and under a great banyan on the bund, in the open air, stands the court of Aiyanar, who rides the bounds of the village every night with his dogs to keep out what should be kept out. He has a platform of beaten earth, a row of iron tridents, and a stable. Drawn up in ranks before him, facing the forest, stands a whole cavalry of horses in baked clay: some as tall as a child and some no bigger than a cat, red, chipped, the old ones crumbling at the back and the new ones bright at the front, every one of them the price of somebody’s vow. The potter who makes them is also the god’s priest, and his kiln smokes at the end of the bund. The track goes back south to the chief’s house. West, it enters a tall dark forest, which nobody here will enter after noon. A cart-track, older than either, goes on north-west across the Vanni: six days, the potter says, to the Giant’s Tank and the sea at Mannar.',
    descNight: 'A single lamp burns on the god’s platform, and the clay horses stand behind it in their ranks with the light on their chests. The villagers do not come near the banyan after dark: that is when the stable is in use. The track goes south. The forest is west. The cart-track for Mannar goes north-west.',
    exits: {
      south: { to: 'rajarata_walauwa', stamina: 9 },
      west: { to: 'rajarata_debatable', stamina: 7, msg: 'You walk west along the bund and down off the end of it. The palmyras stop. The trees that take their place are black-barked and very tall, and it is cool under them, and nobody is singing.' },
    },
    details: {
      banyan: 'One tree, and also forty: it has let down so many roots that it stands on a colonnade of its own making. A cobra lives in the middle of it, and is given milk.',
      tridents: 'Iron, each on a shaft driven into the earth, with limes stuck on the points. Some are new. One has rusted to a thread, and nobody will touch it.',
      kiln: 'A beehive of clay bricks with a fire-hole at the bottom and a vent at the top, plastered over fresh for every firing. Broken horses lie in a heap behind it; the god does not accept a cracked one.',
      tank: 'Small and brown, with a ring of lotus. The village lives on it, as the villages to the south live on theirs; they share nothing else, not a word nor a god, and marry across the difference all the same.',
    },
    features: [
      { id: 'shrine', name: 'court of Aiyanar', keywords: ['court', 'shrine', 'aiyanar', 'horses', 'cavalry', 'stable', 'platform', 'god'],
        desc: 'There is no image; there is no roof. There is the platform, swept, with a stone on it rubbed with oil and saffron; the tridents; and the horses, rank on rank, staring into the trees with their painted eyes. When a child is sick, or a cow strays, or a man must go through the western forest, a horse is promised; and when the child mends, the potter is paid and a new horse joins the front rank. (With a clay horse in your hand, you could DEDICATE it here.)',
        actions: [
          { verbs: ['dedicate', 'present'], item: 'rajarata_clay_horse', consume: true, cooldown: 1800,
            do: [
              { msg: 'You set your horse down at the end of the front rank, facing the forest like the others, and step back. It looks very new, and rather pleased with itself. The potter, who has been watching from his kiln, comes over, breaks a coconut on the stone, touches the horse’s head with a smear of saffron, and says four words to the banyan. “He has it,” he tells you. “He will know you now, on the roads at night.”', roomMsg: '{name} stands a new clay horse in the front rank before the god’s platform.', status: ['blessed', 2400], rep: ['jaffna', 1], xp: 60 },
              { if: { objectiveOpen: ['rajarata_clay_horse', 'dedicate'] }, questProgress: ['rajarata_clay_horse', 'dedicate'] },
            ] },
        ] },
    ],
    nodes: ['rajarata_tank_clay', 'palmyra_palms', 'deadfall'],
    discover: ['The court of Aiyanar and his clay horses', 90],
  },
  {
    id: 'rajarata_debatable', region: 'rajarata', title: 'The Debatable Forest', terrain: 'forest', flags: ['pvp'], xy: [-3, 5],
    ambient: ['A branch cracks, off to one side, under something that then stands still.', 'High overhead a hornbill laughs at a joke of its own.', 'You smell wood-smoke, and cannot see any, and the smell goes away.'],
    desc: 'The forest of the Vanni: ebony, satinwood and iron-hard palu, a hundred feet to the first branch, standing in a brown twilight on ground as open as a hall. An old boundary stone leans by the track, with the King’s lion cut on its eastern face and nothing at all on its western. That is the whole of the matter. The King says his country runs to the sea; the English say theirs runs to the hills; and in the forty miles between, there is no headman, no tax, and no law but what a man carries in his hand. Chiefs who lost live in here, and deserters from three armies, and cattle-lifters who drive their takings from one government to the other. Travellers go through in company, quickly, before noon. (No law runs in this forest: here any traveller may be set upon by any other.) The track goes back east to the village of the clay horses.',
    descNight: 'There is no light at all under the trees. There are, however, two or three fires far off between the trunks, small ones, built by people who do not wish them seen. The way back to the village is east.',
    exits: { east: { to: 'rajarata_vanni_track', stamina: 7 } },
    details: {
      stone: 'A slab four feet high. The lion on the east face holds a sword. Somebody has spent a good deal of time and a blunt chisel on the west face, removing whatever was there.',
      trees: 'The black ones are ebony: sapwood as white as bone, and a heart you could sink in water. The King claims every one of them. So does the Collector at Jaffna. The trees have not been informed.',
      track: 'Wide enough for one bullock, and beaten hard. Here and there another path leaves it at an angle and goes off among the trunks, very faint, the kind of path that is used by people who would rather you did not use it.',
    },
    fixtures: [
      { id: 'cache', item: 'hollow_tree', name: 'hollow palu tree', desc: 'A palu tree, rotten at the heart, with a slot in its side that has been widened with a knife and stopped again with bark. Men who live in a forest must keep their goods somewhere. They would be put out to know that you had found the place.', hidden: 17, open: true,
        contents: [{ item: 'paper_cartridge', qty: [2, 6], chance: 0.7 }, { item: 'dried_venison', qty: [1, 3], chance: 0.7 }, { item: 'arrack', qty: [1, 2], chance: 0.6 }, { item: 'silver_ducatoon', chance: 0.25 }, { item: 'voc_duit', qty: [4, 12] }, { item: 'coir_rope', chance: 0.4 }, { item: 'silver_bangle', chance: 0.15 }],
        restock: 18000 },
    ],
    nodes: ['ebony_trees', 'hollow_bee_tree', 'timber_trees', 'deadfall'],
    spawns: [
      { creature: 'rajarata_vanni_outlaw', max: 2, respawn: 540 }, { creature: 'sloth_bear', max: 1, respawn: 540 },
      { creature: 'leopard', max: 1, respawn: 700, chance: 0.6 }, { creature: 'wild_boar', max: 2, respawn: 360 },
    ],
    discover: ['The Debatable Forest of the Vanni', 100],
  },

  // ─────────────────────────────── The salt road and Trincomalee ───────────────────────────────
  {
    id: 'rajarata_kantale', region: 'rajarata', title: 'Kantale: the Bund Road at the Frontier', terrain: 'lake', flags: ['water'], fish: 'tank', xy: [1, 3],
    ambient: ['A tavalam goes by along the bund, sixty bullocks nose to tail, every one with a bell of a different note.', 'Pelicans sail on the tank in a line, like a squadron at anchor.', 'A carrier walking alone looks at the sun, and then at the trees, and lengthens his stride.'],
    desc: 'The salt road climbs a bund and runs along the top of it for a mile. On the left hand lies a great sheet of water with drowned trees in it. On the right, fifty feet below, are the fields the tank was made to feed, gone back to forest long ago, with here and there the green square of some stubborn family’s paddy. The bank is faced with stones so large that the carriers say giants laid them. Half-way along it stands a new pillar of masonry, whitewashed, the only clean thing in forty miles: the mark where the King’s country stops and the English country starts. Nobody guards it. The King’s watch is two days behind, and the English guard two days ahead; and people who are wanted by one government or the other, or by both, have noticed this. A line cast here seldom waits long, for the water is thick with fish. The road runs south-west to Habarana, and north-east to the harbour.',
    descNight: 'The tank lies grey on one hand and the forest black on the other, and the road is a pale line between them that goes on too long. The boundary pillar is a white stroke in the dark. Nobody travels this bund at night who can help it. The road goes south-west and north-east.',
    exits: {
      southwest: { to: 'rajarata_habarana', stamina: 10, msg: 'You take the salt road south-west: four days of forest, three wells, and at the end of it the tamarinds and the smoke of the crossways.' },
      northeast: { to: 'rajarata_trinco_pettah', stamina: 9, msg: 'You follow the road north-east for two days, down a country that grows sandier and saltier by the mile. Then the trees fall back, there is a white flagstaff on a rock against a blue that is not sky, and you can smell the sea.' },
    },
    details: {
      tank: 'They say a king sacrificed his own minister to make this bund hold, and that the place where he was built into it is the only place where it has never leaked. The tavalam men salute the spot, to be on the safe side.',
      fields: 'A hundred villages lived under this water once. Two do now. The rest is forest with a pattern in it: the lines of old dykes, like the ribs of a leaf.',
      stones: 'Rough blocks eight and ten feet long, laid in steps down the water face. Otters live between them.',
      road: 'The salt of the eastern lagoons goes up this road to the King’s country, and areca and wax come down. Whatever the two governments may say of each other, neither has ever stopped the tavalams.',
    },
    features: [
      { id: 'boundary', name: 'boundary pillar', keywords: ['pillar', 'boundary', 'boundary pillar', 'mark', 'masonry'],
        desc: 'A square pillar of brick and lime, as high as a man’s shoulder, built within the last few years and whitewashed since the rains. There is lettering cut in the plaster on the side toward the sea. On the side toward the hills, somebody has drawn a lion in charcoal, not very well. (You could READ the pillar.)',
        read: 'On the eastern face, in Roman capitals, with a crown above: “G III R. LIMIT OF HIS MAJESTY’S TERRITORY OF TRINCOMALE. 1796.” Below it, scratched with a nail by some bored soldier of the survey: “And a damned long way from anywhere.” The charcoal lion on the western face has no inscription, and needs none.' },
    ],
    nodes: ['maana_grass', 'deadfall', 'herb_patch'],
    spawns: [
      { creature: 'rajarata_vanni_outlaw', max: 2, respawn: 600, if: { time: ['dusk', 'night'] } }, { creature: 'rajarata_tank_buffalo', max: 1, respawn: 480 },
      { creature: 'mugger_crocodile', max: 1, respawn: 500 }, { creature: 'water_monitor', max: 1, respawn: 360 }, { creature: 'spotted_deer', max: 2, respawn: 300 },
    ],
    discover: ['The bund of Kantale, and the frontier', 90],
  },
  {
    id: 'rajarata_trinco_pettah', region: 'rajarata', title: 'Trincomalee: the Pettah between Two Seas', terrain: 'town', flags: ['safe', 'bank', 'inn', 'market'], stations: ['fire', 'well'], xy: [4, 5],
    ambient: ['A bugle sounds from the fort, and the crows of the bazaar go up as if they had been waiting for it.', 'Two seamen in tarred hats are bargaining for a monkey, in a language that is nobody’s.', 'The surf of the outer bay comes over the roofs like a long breath, in and out.', 'A woman goes by with a basket of fish on her head, still jumping.'],
    desc: 'The road comes out of the forest on to a neck of sand between two seas. On one hand is the outer bay, open to the whole ocean, with the surf coming in on it in long white lines. On the other, round a corner of rock, lies the harbour: mile upon mile of deep still water locked in among wooded hills, where every ship the King of England owns could ride at once and not be crowded. The town on the neck is not worthy of it. A few streets of low houses, Tamil and Moorish, with here and there a Dutch gable; a bazaar under tulip-trees; a Chetty’s counting-house with an iron grating; and a punch-house with a ship’s figurehead over the door. At the end of the street the ground rises to a gate in a grey rampart: the fort, on its rock, lies east. A lane goes down south to the quay. The sand road runs north along the bay to the fishing villages, and the road to the King’s country goes back south-west.',
    descNight: 'The bazaar is shuttered. Light and noise come out of the punch-house, and a lantern burns at the fort gate, where the sentry’s boots go up and down. The two seas breathe on either hand. Ways lead east, south, north, and south-west to the forest.',
    exits: {
      southwest: { to: 'rajarata_kantale', stamina: 9, msg: 'You leave the sea behind and take the road south-west, two days through sandy forest, until it climbs the bund of a great tank.' },
      east: { to: 'rajarata_fort', stamina: 2 },
      south: { to: 'rajarata_trinco_quay', stamina: 2 },
      north: { to: 'rajarata_nilaveli', stamina: 6, msg: 'You walk north along the bay for two hours, on sand so white and fine that it squeaks, past the mouth of a salt creek, to where the catamarans are drawn up.' },
    },
    details: {
      harbour: 'From the lane-end you can see one arm of it: water the colour of a bottle, without a ripple, and a frigate lying a stone’s throw from the shore in ten fathoms. The seamen say there is no such harbour between the Cape and China. They also say there is nothing to eat in it.',
      bazaar: 'Dried fish, rice from Bengal, betel, salt, cloth, crockery from the Coast, and at one stall a tray of shells for the officers’ wives. Everything here that is not fish came by sea.',
      figurehead: 'A wooden lady with a great deal of bosom and no nose, painted afresh every year by whoever is drunk enough to volunteer. She came off a Dutch Indiaman that never left.',
      'counting-house': 'One room, with a floor raised knee-high, a cash-chest bolted to a post, and a window barred like a gaol. A brass lamp burns in it all day before a picture of a god with an elephant’s head.',
      gables: 'Three or four houses with stoeps and curly gables, washed yellow. The Dutch held this place for a hundred and fifty years and built six of them. Their owners now keep the English officers’ accounts.',
    },
    nodes: ['coconut_palms', 'deadfall'],
    discover: ['Trincomalee, on the eastern sea', 120],
  },
  {
    id: 'rajarata_fort', region: 'rajarata', title: 'Trincomalee: the Fort on the Rock', terrain: 'town', flags: ['safe'], stations: ['gunbench', 'workbench'], xy: [5, 5],
    ambient: ['A squad of sepoys wheels on the parade, and the dust they raise drifts out over the bay.', 'Somebody is flogging the dust out of a red coat hung on a line.', 'The flag cracks at the staff, and the halyards rattle.', 'A gun fires from the sea-battery: only the time, but the crows resent it.'],
    desc: 'A gateway of grey stone with a Dutch date over the arch; and built into the jamb of it, where the Dutch mason found it handy, a much older stone with two fishes carved on it and a line of worn Tamil letters. Within is a parade of red earth, barracks with deep verandahs, a powder magazine like a stone loaf, and a row of guns looking out over the outer bay. There are sepoys from the Coast in the barracks, and a company of a King’s regiment, who are mostly in hospital. The flagstaff stands before a Dutch bungalow that is now the office of the Agent of Revenue; and under an arch of the rampart a serjeant keeps the garrison store, where a man with money and a reason may buy what soldiers use. Beyond the barracks the rock narrows and climbs toward the sea: a path goes on east. The gate and the town are west.',
    descNight: 'Lanterns at the gate, the guard-room and the Agent’s verandah; the rest is starlight on whitewash. The sentries call the hours to one another round the rampart, and the last of them is answered only by the sea. The gate is west. The path along the rock goes east.',
    exits: {
      west: { to: 'rajarata_trinco_pettah', stamina: 2 },
      east: { to: 'rajarata_swami_rock', stamina: 4, msg: 'You climb the path along the spine of the rock, past the last gun and the last sentry, who looks you over and lets you by. The ground narrows to nothing, and then there is only the sky and a very long way down.' },
    },
    details: {
      guns: 'Iron eighteen-pounders on garrison carriages, with the arms of Amsterdam cast on the breech and tompions in their mouths against the salt. They have never fired at an enemy. The fort has changed hands five times without it.',
      barracks: 'Long, low and thick-walled, in the Dutch manner, which is the only manner that keeps out this sun. Cots stand on the verandah, and a great many of them are occupied in the middle of the day.',
      bungalow: 'A deep roof, a stoep with a rail, and a desk that can be seen through the open door with a hill of paper on it. A peon in a red sash sleeps across the threshold.',
      magazine: 'Stone, bomb-proof, with copper on the door and a sentry who makes you stand well away with your pipe.',
    },
    features: [
      { id: 'fish_stone', name: 'stone of the two fishes', keywords: ['stone', 'fishes', 'fish', 'fish stone', 'jamb', 'letters', 'gateway', 'gate'],
        desc: 'A block of dark granite, set sideways into the gatepost as common building stone. Two carp are cut on it, nose to nose, in the old manner; that was the badge of a line of kings on the mainland. Under them run some lines of Tamil, half worn away by the shoulders of everybody who has ever come through the gate. (You could READ the stone.)',
        read: 'What can be made out is in verse, and is not a dedication. It is a prophecy. “…the holy house that the king of the tank built in the old time, the Frank shall afterwards break down; and it shall not be built again, nor shall the kings that come after think to build it. After the one with the eyes of a cat, and the one with the red eyes, and the one with the eyes of smoke have gone…” There the stone was cut to fit the gatepost, and whoever it was that comes after them is in the wall.' },
    ],
    discover: ['The Dutch fort at Trincomalee', 80],
  },
  {
    id: 'rajarata_swami_rock', region: 'rajarata', title: 'The Swami Rock', terrain: 'mountain', flags: ['sacred', 'safe'], xy: [6, 5],
    ambient: ['Far below, a swell goes into the cleft with a boom, and the rock shakes under your feet a moment afterwards.', 'A sea-eagle hangs level with the brink, not a wing-beat, looking down between its feet.', 'The wind brings up the smell of camphor from the ledge, and then the smell of weed and salt.'],
    desc: 'The rock ends. Four hundred feet of cliff go straight down into water so deep that it is black, and a ship might lie with her yards touching the stone. On this brink there stood for a thousand years the Temple of the Thousand Pillars, the house of the Lord of the Three Hills, which seamen steered by from the Coromandel shore and pilgrims came to from the Ganges; until, on a New Year’s morning, when the priests had gone down in procession to the town, soldiers of the Portuguese came in dressed as pilgrims, and before the year was out they had levered it stone by stone over the edge, to build their fort. Nothing is left on the rock but the rock. There is a cleft where the sea booms; a single pillar set up near the brink, with Dutch writing; and a ledge at the very lip where, at evening, a priest stands with his back to the land and offers flame and flowers and a broken coconut to a god whose house is under the water. The English sentries let the worshippers through. The path goes back west.',
    descNight: 'The brink is an edge with stars beyond it and a sound of water far beneath. A wick still burns in a hollow of the ledge, where the evening’s offering was made. The path goes back west along the rock.',
    exits: { west: { to: 'rajarata_fort', stamina: 4 } },
    details: {
      cliff: 'Sheer, and in places overhanging, so that a stone dropped from the ledge falls clear into the sea. The swallows nest half-way down it. The fishermen, passing underneath, lower their sails.',
      cleft: 'A split that runs from the brink to the water, as if the rock had been struck with a sword. The people say a demon-king did it, in a rage, when his mother’s funeral could not be held here. The sea goes into it like a fist into a glove.',
    },
    features: [
      { id: 'pillar', name: 'Dutch pillar', keywords: ['pillar', 'dutch pillar', 'column', 'monument', 'writing', 'inscription'],
        desc: 'A square column of stuccoed brick, ten feet high, standing by itself a few paces from the edge, with a tablet let into the seaward face. The salt wind has had it for more than a century. (You could READ the pillar.)',
        read: 'Most of the tablet has gone the way of the stucco. “TER GEDACHTENIS VAN … JUFFROUW … A° 1687 DEN 24 APRIL.” To the memory of a young lady, then; the name is eaten out. The soldiers will tell you that she was betrothed to an officer, that he sailed for Holland without a word, and that she ran along this rock as his ship cleared the harbour mouth, and did not stop at the edge. They call the place the Lover’s Leap. The priest, if you ask him, will tell you that his grandfather saw the church book in the Dutch time, and that the lady in question was married eight years after the date on that stone. To somebody else.' },
      { id: 'brink', name: 'offering ledge', keywords: ['ledge', 'offering ledge', 'brink', 'offering', 'rite', 'puja', 'edge'],
        desc: 'This is all the temple there is: a shelf of bare rock at the lip of the cliff, blackened with a thousand years of lamp-smoke, with nothing on it but a brass tray and the ash of camphor, and the whole Bay of Bengal in front of it. The god is below. Every evening at the going down of the sun the offering is made here, as it has been made without one day’s break since the house fell. (You might WATCH it, at dusk.)',
        actions: [
          { verbs: ['watch', 'observe'], cooldown: 3600,
            if: { time: 'dusk' }, else: 'There is nothing on the ledge now but the brass tray and the wind. The offering is made at dusk.',
            do: [
              { msg: 'The sun goes down behind the hills of the harbour, and the sea in front of you turns from blue to the grey of a dove. The priest comes along the rock with a boy carrying the tray. He stands at the very lip, his back to you and to the whole island, and lifts the camphor flame three times to the empty air above the water; the boy rings a small bell that the wind takes away at once. Flowers go over the edge, and are a long time falling. Then he breaks a coconut on the rock with one blow, and the milk runs down into the cleft. It is the whole service of a great temple, done by one old man on a bare stone; and you find that you believe entirely in the house he is facing.', roomMsg: '{name} stands quietly by while the evening offering is made at the brink.', status: ['fortified', 1800], focus: 50 },
              { if: { notFlag: 'rajarata_swami_dusk' }, setFlag: 'rajarata_swami_dusk', xp: 220, discover: ['rajarata_evening_offering', 'The evening offering on the Swami Rock', 90] },
            ] },
        ] },
    ],
    discover: ['The Swami Rock, where the great temple stood', 110],
  },
  {
    id: 'rajarata_swami_deep', region: 'rajarata', title: 'Under the Swami Rock', terrain: 'sea', flags: ['water', 'deep', 'nocamp'], fish: 'reef', xy: [6, 4],
    ambient: ['The swell lifts the catamaran, holds her, and sets her down again, as gently as a nurse.', 'A shoal of small silver fish turns all at once under the logs, like a hand opening.', 'High overhead a flower comes drifting down the face of the cliff, and settles on the water beside you.'],
    desc: 'The catamaran lies in the lee of the cliff, three logs lashed together and a stone for an anchor. The rock goes up four hundred feet above her mast, and down no man knows how far: the water here is the colour of a peacock’s neck, and so clear that the anchor-stone can be seen lying on a shelf thirty feet below. And beside the anchor are things that are not rock. A shaft of stone, round and fluted, lying aslant. Another, standing. A slab with a moulding along its edge; and something that may be a bull, kneeling, furred over with weed. The temple is down there as it fell. Further out, on clean sand, the divers of the town work the chank-beds with a stone and a rope, and coral grows on the skirts of the shelf. The fishing here is spoken well of, and a baited line would prove it. The quay lies west, round the point.',
    descNight: 'The cliff is a black wall with the surf pale along its foot. The water under the logs is full of small cold sparks that flare when a fish moves. It is no time to be diving. The quay is west, round the point.',
    exits: { west: { to: 'rajarata_trinco_quay', stamina: 6, msg: 'The boatman takes up his paddle, and the catamaran goes round the point on the back of the swell and in through the harbour mouth, where the water turns suddenly to glass.' } },
    details: {
      cliff: 'From here you can see what the Portuguese did, and how. The scar of the fall is still on the rock, a paler streak from the brink to the sea, and at the foot of it lies a slope of rubble going down into the blue.',
      catamaran: 'Three logs of light wood, the middle one longest, lashed with coir and nothing else. She cannot sink, having nothing in her to fill. She can, however, come apart.',
      bull: 'Kneeling, with the hump and the folded forelegs plain under the weed: the mount of the god, who always faces his master’s door. He is facing the cliff.',
    },
    features: [
      { id: 'pillars', name: 'drowned pillars', keywords: ['pillars', 'drowned pillars', 'pillar', 'temple', 'shaft', 'shelf', 'ruins', 'stones', 'slab'],
        desc: 'They lie on a shelf thirty feet down, where the cliff broke their fall: a dozen shafts of carved granite, the wreck of a cornice, and beyond them, where the shelf ends, a slope of the same going down out of sight. Fish go in and out between them. The divers will not take a stone from here for any money; but they say that small things of metal lie among them still, that the god does not grudge to those who would put them back. (A good diver could PLUNGE down to them.)',
        actions: [
          { verbs: ['plunge', 'descend', 'grope'], cooldown: 60,
            check: { skill: 'diving', difficulty: 22, fail: 'You go down the anchor-rope hand under hand, into water that grows colder and bluer, until your ears are two nails driven into your head and your chest is a closed fist. The shelf is still a long way under you when you turn. You come up into the sunlight with nothing but spots before your eyes. (Diving.)', damage: 8 },
            do: [
              { if: { not: { objectiveOpen: ['rajarata_bronze', 'lamp'] } }, msg: 'You go down the anchor-rope into the blue, and for as long as your breath lasts you swim among the pillars of the temple. Every one is carved: dancers no longer than your hand, wreathed in weed; a frieze of geese; a doorkeeper with a club, lying on his back looking up at the light. A big grouper watches you from under the cornice. You take nothing. There is nothing here that is yours to take.' },
              { if: { objectiveOpen: ['rajarata_bronze', 'lamp'] }, msg: 'You go down the anchor-rope into the blue, and swim in among the pillars. Dancers; geese; a doorkeeper lying on his back. And there, in the angle between two fallen shafts, where the priest’s grandfather told his father it would be: a green thing shaped like a tree. You work your fingers under it and pull. It comes out of the sand with a cloud of silt, heavier than you thought, and you kick for the light with your chest on fire. On the logs, in the sun, it is a standing lamp of bronze, as high as your knee, with five cups for the flame and a peacock on the top of it; and where your thumb has rubbed away the green, it shines.', roomMsg: '{name} comes up from the drowned temple with something green and heavy clasped against the chest.', giveItem: 'rajarata_temple_lamp', xp: 320, discover: ['rajarata_drowned_temple', 'A lamp brought up from the drowned temple', 100] },
              { if: { objectiveOpen: ['rajarata_bronze', 'lamp'] }, questProgress: ['rajarata_bronze', 'lamp'] },
            ] },
        ] },
    ],
    nodes: ['sponge_reef', 'chank_bed'],
    spawns: [
      { creature: 'bull_shark', max: 1, respawn: 900, chance: 0.5 }, { creature: 'moray_eel', max: 1, respawn: 480 },
      { creature: 'sea_snake', max: 1, respawn: 480 }, { creature: 'great_barracuda', max: 1, respawn: 480 }, { creature: 'sea_turtle', max: 1, respawn: 600 },
    ],
    discover: ['The drowned temple under the Swami Rock', 120],
  },
  {
    id: 'rajarata_trinco_quay', region: 'rajarata', title: 'Trincomalee: the Quay on the Inner Harbour', terrain: 'town', flags: ['safe', 'water'], stations: ['workbench'], fish: 'harbour', xy: [4, 4],
    ambient: ['A boat’s crew pulls across the harbour with casks in tow, every oar leaving its own ring on the water.', 'From the frigate comes the sound of a fiddle, and of forty men stamping.', 'A sail is being stretched and beaten on the floor of the loft overhead; dust comes down through the boards.', 'The reflection of the hills lies in the water so exactly that a jumping fish seems to break the trees.'],
    desc: 'The lane comes down to a quay of coral stone that the Dutch built, on water so deep and so still that a frigate lies with her bowsprit over the road. Wooded hills shut the harbour in on every side; you cannot see the way out of it, and a stranger would swear it was a lake. There is a boat-shed with a sail-loft over it, open at both ends for the air, and a chandler’s warehouse with a curly gable, where a Dutch widow sells whatever a ship can want and buys whatever the country sends down. Coasting dhonies lie along the quay, with their crews asleep under the booms. Catamarans are drawn up on the beach at the end for anybody who would go round the point to the fishing grounds under the great rock: that way is east, by water. The lane goes back north to the town.',
    descNight: 'The harbour is a black mirror with the riding-lights of the ships in it, each light doubled. A lantern burns over the chandler’s door. Somebody on the frigate strikes the bell, and the hills give it back. The lane goes north; the boats lie east.',
    exits: {
      north: { to: 'rajarata_trinco_pettah', stamina: 2 },
      east: { to: 'rajarata_swami_deep', stamina: 6, msg: 'A fisherman pushes his catamaran off the sand and lets you sit amidships, where it is only wet. He paddles out through the harbour mouth, into the swell, and round under the cliff of the fort, which grows until it has taken half the sky.' },
    },
    details: {
      frigate: 'Thirty-two guns, yellow sides and black ports, and her topmasts struck: she is in for the monsoon. Her people have rigged an awning the whole length of her, and are leading the lives of very clean gipsies underneath it.',
      loft: 'A floor forty feet long, swept like a deck, with a bench down one side and canvas everywhere: in bolts, in heaps, and hung from the rafters in the shape of sails.',
      warehouse: 'Two storeys, tarred below and whitewashed above, with a hoisting-beam over the upper door. The name on the gable is in Dutch, and has been painted over, not very thoroughly, in English.',
      dhonies: 'Sewn boats from the Coast, with a deckhouse of matting aft and a yard longer than the hull. They go where the wind is going, and one or two of them will take a passenger who is going there too.',
    },
    nodes: ['driftwood'],
    discover: ['The inner harbour of Trincomalee', 100],
  },
  {
    id: 'rajarata_nilaveli', region: 'rajarata', title: 'Nilaveli: the Beach of the Catamarans', terrain: 'beach', flags: ['safe', 'water'], fish: 'open_sea', stations: ['fire'], xy: [4, 6],
    ambient: ['A catamaran comes in on the back of a wave, and six men run her up the sand before the next one.', 'Crows are walking up and down the drying-racks like inspectors.', 'A net is going out round a shoal in a long curve, the corks nodding one after another.', 'Out beyond the surf a small island of rock is white with birds.'],
    desc: 'The bay curves away north for ten miles, and every yard of it is sand as white as rice. Here, where a salt creek comes down through the palmyras, there is a fishing village: thatched huts above the tide-mark, catamarans lying on rollers, nets hung between poles like brown sails, and long racks of split fish drying in the sun and the flies. Behind the huts the creek has been banked into pans, and salt lies in them in grey crusts. The headman of the caste sits under a tulip-tree with a steelyard hanging from a branch, buying fish by weight and selling it by guess. Half a mile off shore lies a small rocky island, ringed with coral; the surf between is not as bad as it looks. The sand road goes back south to the town.',
    descNight: 'The fires of the fishing village burn along the top of the beach, and the surf is a white line that appears and vanishes. Out at sea a row of small lights rises and falls: the boats are fishing by torch. The sand road goes south.',
    exits: { south: { to: 'rajarata_trinco_pettah', stamina: 6 } },
    details: {
      racks: 'Seer, shark and skate, split and salted and laid out flat. In three days they are as hard as boards, and in three weeks they are in the bazaar at Kandy, sold as a luxury.',
      island: 'The fishermen call it Pigeon Island, for the blue rock-pigeons that nest there. The coral round it is in water no deeper than a man’s waist; they take the officers out to look at it, and charge them.',
      nets: 'The great shore-seine is two hundred fathoms long, and takes forty people to haul. Everybody who lays a hand on the rope has a share in what comes up; a child of six may earn a fish.',
      steelyard: 'An iron beam with a hook at one end and a sliding weight. It is the only scale on the beach, it belongs to the headman, and nobody has ever proposed checking it.',
    },
    nodes: ['salt_pan', 'tideline', 'coconut_palms', 'driftwood', 'palmyra_palms', { node: 'coral_bank', desc: 'Along the tide-mark the storms have thrown up a bank of dead coral from the island’s reef: the lime-burners’ quarry.' }],
    discover: ['The fishing beach of Nilaveli', 80],
  },
];

const nodes: NodeDef[] = [
  {
    id: 'rajarata_herb_ledge', name: 'the herb ledges', keywords: ['ledge', 'ledges', 'herbs', 'herb', 'plants', 'seams', 'pockets'],
    desc: 'In the wet seams at the back of the ledges, small thick-leaved plants grow in pockets of black earth: the herbs of the mountain, that are found on no other hill in the low country.',
    verb: 'gather', skill: 'foraging', difficulty: 22, rank: 12, stamina: 6, time: 5, charges: [5, 8], respawn: 900, xp: 16,
    yields: [{ item: 'rajarata_mountain_herb', qty: [1, 2] }, { item: 'iramusu_root', qty: 1, chance: 0.5 }, { item: 'venivel_vine', qty: 1, chance: 0.35 }],
    success: 'You work along the ledge with your face to the rock, taking a plant here and a plant there, root and all, and leaving two for every one you take, as the physician said. Your fingers smell of camphor and something bitter.',
    fail: 'Everything within reach on this ledge is too young, or has been grazed to the stalk by something with small sharp teeth. The good ones are six feet further out, over nothing.',
    hazard: { chance: 0.1, do: [{ msg: 'The ledge is as wet as a fish, and your foot goes from under you. You stop yourself on a root, with your heart going like a drum and a good deal of skin missing.', damage: 9 }] },
  },
  {
    id: 'rajarata_tank_clay', name: 'the tank-bed clay', keywords: ['clay', 'bed', 'tank-bed', 'bank', 'mud'],
    desc: 'Where the tank has drawn back from its bund the bed lies bare: grey clay, cracked into plates by the sun, and as smooth as butter a hand’s depth down.',
    verb: 'dig', skill: 'mining', difficulty: 2, tool: 'shovel', stamina: 6, charges: [4, 7], respawn: 600, xp: 5,
    yields: [{ item: 'clay', qty: [2, 4] }],
    success: 'You lift the dry plates aside and cut the wet clay out from under them in square clods.',
  },
];

const recipes: RecipeDef[] = [
  {
    id: 'rajarata_r_decoction', name: 'Ritigala draught', skill: 'alchemy', rank: 12, category: 'Decoctions', station: 'fire', tools: ['pot'], learned: true,
    inputs: [['rajarata_mountain_herb', 2], ['iramusu_root', 1], ['honey_comb', 1]], output: 'rajarata_ritigala_draught', qty: 2, time: 6, xp: 24,
    desc: 'The herbs of the mountain bruised, boiled with sarsaparilla root in three waters until one is left, strained through cloth, and sweetened with wild honey to make it possible.',
  },
  {
    id: 'rajarata_r_clay_horse', name: 'clay horse', skill: 'construction', rank: 3, category: 'Pottery and brick', station: 'kiln', learned: true,
    inputs: [['clay', 3], ['firewood', 1]], output: 'rajarata_clay_horse', qty: 1, time: 6, xp: 16,
    desc: 'A body thrown on the wheel like a pot, four legs and a neck rolled by hand and luted on, the ears pinched, the eyes pricked with a twig; dried three days in the shade, and fired red.',
  },
  {
    id: 'rajarata_r_picket_tent', name: 'picket tent', skill: 'camping', rank: 5, category: 'Camp gear', tools: ['needle'], learned: true,
    inputs: [['canvas', 2], ['bamboo_pole', 2], ['coir_rope', 1]], output: 'rajarata_picket_tent', qty: 1, time: 7, xp: 20,
    desc: 'Two breadths of canvas seamed down the middle with a flat seam, roped at the edges, and pitched over a pole on two uprights: what a soldier on outpost sleeps under.',
  },
  {
    id: 'rajarata_r_bell_tent', name: 'bell tent', skill: 'camping', rank: 30, category: 'Camp gear', tools: ['needle'], learned: true,
    inputs: [['canvas', 5], ['bamboo_pole', 6], ['coir_rope', 2]], output: 'rajarata_bell_tent', qty: 1, time: 12, xp: 60,
    desc: 'Twelve gores of canvas cut on the taper and seamed into a cone, with a wall let in round the foot, a rope to every seam, and one tall pole in the middle: a house that goes on a bullock.',
  },
  {
    id: 'rajarata_r_lotus_rice', name: 'lotus-root rice', skill: 'cooking', rank: 4, category: 'Pot dishes', station: 'fire', tools: ['pot'],
    inputs: [['rice', 1], ['lotus_root', 1]], output: 'rajarata_lotus_rice', qty: 2, time: 4, xp: 10,
    desc: 'Lotus root from the tank, sliced into wheels and cooked in the pot with the rice, a pinch of turmeric and whatever else the dry country can spare.',
  },
];

export const pack: ContentPack = {
  regions: [region],
  rooms,
  items,
  creatures,
  nodes,
  recipes,
  npcs: rajarataPeople,
  quests: rajarataQuests,
  projects: [
    {
      id: 'rajarata_bo_wall', name: 'The Wall of the Great Bo-Tree', room: 'rajarata_bo_tree',
      desc: 'Wild elephants come into the Sacred City at night for the fallen leaves of the Bo-Tree, and the old wall of the court is down in three places. One night one of them will lean on the wrong prop. The chief has given his leave, the monks their blessing, and the mason his plan: a wall of cut stone, breast-high and a cubit thick, the whole way round the terrace. What they have not got is the stone, the lime, or the hands.',
      needs: [{ item: 'cut_stone', qty: 30 }, { item: 'lime_mortar', qty: 14 }, { item: 'chunam', qty: 10 }, { item: 'rough_timber', qty: 10 }],
      labor: 360, flag: 'rajarata_wall_built',
      site: 'Round the foot of the terrace runs what is left of a wall: three courses of old stone, down altogether in three places, where the dung and the great round footprints show what comes through at night. A line of pegs and string marks where a new one is to go, and a few squared blocks lie ready beside a trough of lime. (PROJECTS)',
      done: 'A new wall of cut stone runs the whole way round the foot of the terrace, breast-high and a cubit thick, with a single gate that is barred at dusk. The elephants come as far as the wall at night, and stand there a while, and go away.',
      complete: 'The wall of the Great Bo-Tree is finished! The last coping-stone was set this morning with a silver coin under it; the chief came in his palanquin to see the gate shut for the first time; and tonight, for the first night in fifty years, the monks will sleep without a watchman beating a drum.',
      rewards: { xp: 760, coins: 110, rep: [['sangha', 6], ['kandy', 3]], title: 'Builder of the Bo-Tree Wall' },
    },
  ],
  events: [
    {
      id: 'rajarata_poson', name: 'The Poson Pilgrimage', kind: 'festival', region: 'rajarata',
      desc: 'At the full moon of Poson, the month in which the faith came to the island, half the King’s country walks north. The road from Dambulla is white with pilgrims; the stair of Mihintale is lit from bottom to top with a lamp on every step; and at the Bo-Tree they pour water at the roots from sunrise until the wells are dry. Everybody in the Sacred City is kinder for a day, and a traveller learns faster in such company.',
      schedule: { everyDays: 8, offset: 3, hour: 6, hours: 16 },
      start: 'The roads of the King’s Country are white with pilgrims: it is Poson, and every lamp on the stair of Mihintale will be lit tonight.',
      end: 'The lamps on the stair of Mihintale have burned out, and the pilgrims are going home down the south road, footsore and content. Poson is over.',
      mods: { xp: 1.12 },
      gossip: ['Eighteen hundred and forty lamps, one on every step. I carried oil for six of them myself, from Matale.', 'My mother walked to the Bo-Tree at Poson every year until she was eighty. The year she could not, she sent her sandals.', 'The treasure-diggers work hardest at Poson. Every monk is at Mihintale, and nobody is watching the mounds.'],
    },
    {
      id: 'rajarata_squadron', name: 'The Squadron in Harbour', kind: 'market', region: 'rajarata',
      desc: 'When the monsoon changes, the ships of the eastern squadron come round to Trincomalee to lie out the bad weather: two thousand seamen who have eaten salt beef for four months, and pursers with orders to buy anything fresh. For a day the whole coast sells them fish, and whoever lands the most is the purser’s friend for life.',
      schedule: { everyDays: 5, offset: 4, hour: 8, hours: 10 },
      start: 'Topsails are standing in past the Swami Rock: the squadron has come in to Trincomalee, and the pursers are buying every fish on the coast at better than its price!',
      end: 'The pursers have shut their books and gone back aboard. The squadron is victualled, and the fish of Trincomalee are worth what they were worth yesterday.',
      score: { type: 'sell', target: 'tag:fish', mode: 'sum', label: 'fish sold', region: 'rajarata', min: 8 },
      prizes: [
        { rank: 1, coins: 400, items: [['spyglass', 1]], title: 'Purveyor to the Squadron', xp: 520 },
        { rank: 2, coins: 200, items: [['rajarata_grog', 4]], xp: 300 },
        { rank: 3, coins: 110, xp: 190 },
      ],
      participation: { xp: 45 },
      mods: { sell: 1.15, fish: 1.15 },
      gossip: ['A purser paid a rix-dollar for a single seer-fish last time the ships were in, and thought he had the best of it.', 'When the squadron is in, do your fishing at Nilaveli and your selling on the quay. The headman’s steelyard is honest for one day in the season.', 'Two thousand sailors, and one punch-house. Peg Dowsett bars the door at sunset and serves them through the window.'],
    },
    {
      id: 'rajarata_noosing', name: 'The Great Noosing at Minneriya', kind: 'hunt', region: 'rajarata',
      desc: 'When the tank is at its lowest and the herds are thickest on the grass, the King’s order comes down for young elephants, and the Moorish catchers go out on foot with their ropes. Before they can work, the wild buffalo bulls must be cleared from the plain, for a nooser with a rope in his hands cannot also watch his back. Any hunter may take a hand in that part of it; every herd bull brought down is counted.',
      schedule: { everyDays: 7, offset: 2, hour: 14, hours: 8 },
      start: 'The King’s order has come for elephants, and the catchers are oiling their ropes at Minneriya. They want the herd bulls cleared off the grass before dark: every one brought down is counted!',
      end: 'The catchers have come in off the grass at Minneriya with two young elephants walking between the decoys, and nobody dead. The Great Noosing is over.',
      score: { type: 'kill', target: 'rajarata_tank_buffalo', mode: 'sum', label: 'herd bulls brought down', region: 'rajarata', min: 2 },
      spawns: [{ room: 'rajarata_minneriya_plain', creature: 'rajarata_tank_buffalo', max: 3, respawn: 240 }],
      prizes: [
        { rank: 1, coins: 440, items: [['kings_cordial', 1], ['ankus', 1]], title: 'First Spear of the Noosing', xp: 620 },
        { rank: 2, coins: 220, items: [['rajarata_ritigala_draught', 2]], xp: 360 },
        { rank: 3, coins: 120, xp: 220 },
      ],
      participation: { xp: 55 },
      gossip: ['A nooser goes in on foot behind a running elephant, with a rope in his hands. Think of that the next time you call your own trade dangerous.', 'The bulls at Minneriya are worse than the elephants. An elephant thinks before he kills you.', 'The Panikkans take only the young ones, and never a tusker. The King would have their hands.'],
    },
  ],
};
