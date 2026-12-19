import type { ContentPack, CreatureDef, ItemDef, NodeDef, RecipeDef, RegionDef, RoomDef } from '../../engine/types';
import { creature } from '../core/creatures';
import { box, food, item, mat, medicine, tool, weapon, wear } from '../kit';
import { bintennePeople, bintenneQuests } from './bintenne_people';

/**
 * Bintenne, 1802: the hot forest country east of the Kandyan mountains.
 * A stair of two thousand steps lets the King’s road down out of the hills; a smiths’ village
 * and a ferry bring it to Alutnuwara, where the oldest dagoba in the island stands beside the
 * great river and the god Saman keeps a house. Beyond the town the rice stops. There are burnt
 * clearings of millet, then park country, then forest: the hunting-grounds of the Vedda, who
 * were in the island before anybody, who take their honey from the cliffs and their meat with
 * the bow, and who trade with the villages at a stone where buyer and seller never meet.
 * East again are the seven hot wells, and the pack-bullock track to a coast that is no longer
 * the King’s.
 */

const region: RegionDef = {
  id: 'bintenne',
  name: 'Bintenne, the Vedda Country',
  desc: 'The hot low country east of the Kandyan hills: the stair of two thousand steps, the smiths of Hasalaka, the ferry of the great river, the pilgrim town of Alutnuwara and its ancient dagoba; and beyond, the millet clearings, the park country, the honey rocks and the forest of the Vedda, as far as the seven hot wells.',
  level: [18, 28],
  climate: 'dry',
  faction: 'vedda',
  infirmary: 'bintenne_alutnuwara',
  ambient: [
    'The heat lies on the country like a hand, and the cicadas saw at it without stopping.',
    'A hornbill goes over with a noise of wings like a saw in green wood.',
    'A long way off an elephant breaks a branch, and the crack comes late, like a shot.',
    'A troop of grey monkeys goes by through the tree-tops, and a rain of twigs marks the road they took.',
    'The air smells of dust, hot leaves, and the smoke of some clearing you cannot see.',
    'A jungle-cock crows, stops, and crows again from a little farther off.',
  ],
};

const creatures: CreatureDef[] = [
  creature('bintenne_great_boar', 'solitary boar', 18, 'aggressive', 'A boar that has lived long enough to be turned out of the sounder, and has thriven on his own company: grey along the spine, as high as a table, with two yellow tushes worn to chisels on every root in Bintenne. The chena people fear him more than the elephant. The elephant can sometimes be argued with.',
    {
      damageType: 'pierce', tags: ['beast', 'game'], tough: 1.2, armor: 3, keywords: ['boar', 'pig', 'hog', 'ura'],
      attacks: [
        { name: 'gore', dmg: [13, 24], type: 'pierce', status: ['bleeding', 25, 0.35], msg: '{creature} comes in under {target}’s guard and rips upward with his tushes' },
        { name: 'charge', dmg: [12, 22], type: 'crush', weight: 0.6, status: ['stunned', 3, 0.2], msg: '{creature} takes {target} at the knees like a thrown log' },
      ],
      loot: [{ item: 'boar_meat', qty: [2, 4] }, { item: 'boar_tusk', qty: [1, 2] }], skin: [{ item: 'boar_hide' }],
    }),
  creature('bintenne_forest_python', 'great python', 19, 'territorial', 'A pimbura of the old forest, as thick as a man’s thigh and four times his length, laid in loops along a fallen trunk in a pattern of brown and gold that the eye slides off. It has swallowed a deer in its time, antlers and all, and slept for a month upon it.',
    {
      damageType: 'crush', tags: ['beast', 'snake'], tough: 1.15, keywords: ['python', 'snake', 'pimbura', 'serpent'],
      attacks: [
        { name: 'coil', dmg: [16, 27], type: 'crush', status: ['stunned', 4, 0.3], msg: '{creature} throws two coils round {target}, and tightens them as {target} breathes out' },
        { name: 'bite', dmg: [12, 21], type: 'bite', weight: 0.7, msg: '{creature} strikes {target} with a head like a mallet, and holds on' },
      ],
      skin: [{ item: 'python_skin' }, { item: 'snake_skin', chance: 0.5 }],
    }),
  creature('bintenne_old_bear', 'old honey-bear', 21, 'aggressive', 'An old he-bear, grey about the muzzle, with a white horseshoe on his chest and claws worn blunt upon rock. He has robbed the same cliffs as the honey-men for twenty years, and thinks of them as he thinks of the bees: something that stings a little, and can be put up with.',
    {
      damageType: 'claw', tags: ['beast'], tough: 1.1, keywords: ['bear', 'honey-bear', 'walaha'],
      attacks: [
        { name: 'maul', dmg: [16, 28], type: 'claw', status: ['bleeding', 25, 0.3], msg: '{creature} rears to his full height and rakes {target} downward with both paws' },
        { name: 'bite', dmg: [14, 24], type: 'bite', weight: 0.7, msg: '{creature} gets his long muzzle into {target} and worries like a dog' },
      ],
      loot: [{ item: 'bear_claw', qty: [2, 4] }, { item: 'bear_fat', chance: 0.7 }, { item: 'honey_comb', chance: 0.3 }], skin: [{ item: 'bear_pelt', chance: 0.9 }],
    }),
  creature('bintenne_river_crocodile', 'great river crocodile', 22, 'aggressive', 'A crocodile of the big river, fourteen feet from the snout to the last scute, lying on the sand with its jaws propped open as if it had been put out to air. The ferrymen say that the river keeps one of these at every crossing, to take the toll that the King forgot.',
    {
      damageType: 'bite', tags: ['beast', 'crocodile'], armor: 6, tough: 1.3, keywords: ['crocodile', 'croc', 'kimbula', 'mugger'],
      attacks: [
        { name: 'bite', dmg: [16, 28], type: 'bite', status: ['bleeding', 25, 0.4], msg: '{creature} shuts its jaws on {target} with a noise like a trap' },
        { name: 'roll', dmg: [19, 32], type: 'crush', weight: 0.5, status: ['stunned', 4, 0.25], msg: '{creature} takes hold of {target} and turns over and over in the shallows' },
      ],
      loot: [{ item: 'crocodile_tooth', qty: [2, 5] }], skin: [{ item: 'crocodile_skin' }],
    }),
  creature('bintenne_ivory_poacher', 'ivory poacher', 21, 'pack', 'A lean low-country man in a cloth the colour of dust, with a powder-horn at his hip and a long gun whose stock has been mended with wire. He has walked in from the coast to shoot the King’s elephants for their teeth, which by the law of this country is death if he is taken; so he does not mean to be.',
    {
      tags: ['human'], damageType: 'slash', coins: [30, 90], flee: 0.12, keywords: ['poacher', 'hunter', 'man', 'robber', 'gunman'],
      nocorpse: true, death: 'The poacher lets his gun fall, puts up both hands, and backs away into the thorn; and after a moment there is only the sound of somebody running who knows the ground.',
      attacks: [
        { name: 'hunting knife', dmg: [14, 24], type: 'slash', status: ['bleeding', 20, 0.25], msg: '{creature} comes in at {target} with a long skinning-knife held low' },
        { name: 'gun-butt', dmg: [14, 25], type: 'crush', weight: 0.7, status: ['stunned', 2, 0.2], msg: '{creature} reverses his long gun and swings the butt at {target}' },
        { name: 'shot', dmg: [19, 32], type: 'shot', weight: 0.35, msg: '{creature} throws up his gun and fires at {target} from the hip' },
      ],
      loot: [{ item: 'gunpowder', chance: 0.5 }, { item: 'lead_balls', qty: [2, 6], chance: 0.5 }, { item: 'dried_venison', qty: [1, 2], chance: 0.4 }, { item: 'arrack', chance: 0.25 }, { item: 'silver_ducatoon', chance: 0.15 }, { item: 'bandage', chance: 0.3 }],
    }),
];

const items: ItemDef[] = [
  food('bintenne_honey_meat', 'strip of honey-cured venison', 0.3, 16, 34, 'A strip of venison that has lain for a season in wild honey, sealed with clay in the hollow of a tree: dark, tough, sweet, and as sound as the day it was put by. It is the forest people’s granary. Nothing else they own is kept for tomorrow.', { stack: 10, keywords: ['venison', 'meat', 'strip', 'honey-meat'], plural: 'strips of honey-cured venison' }),
  food('bintenne_talapa', 'ball of kurakkan talapa', 0.5, 3, 14, 'Kurakkan flour stirred into boiling water until the spoon stands up in it, then turned out and rolled into a brown ball the size of a fist. It is eaten with a pinch of salt and a scrap of anything, and a man can cut a day’s chena on one.', { stack: 20, lot: 10, keywords: ['talapa', 'ball', 'kurakkan', 'porridge'], plural: 'balls of kurakkan talapa' }),
  food('bintenne_nelli', 'handful of nelli fruit', 0.2, 3, 6, 'Small, hard, pale-green fruits, ribbed like little melons and sour enough to shut one eye; but a drink of water taken after them tastes as sweet as sugar. The third of the physicians’ three fruits.', { stack: 30, lot: 10, tags: ['herb'], keywords: ['nelli', 'fruit', 'gooseberry', 'handful'], plural: 'handfuls of nelli fruit' }),
  medicine('bintenne_triphala', 'gourd of three-fruit decoction', 0.4, 46, { verb: 'drink', heal: 26, cures: ['weakened'], status: ['fortified', 600], msg: 'You swallow the decoction. It is bitter, then sour, then sweet, in that order, and it settles your insides like a firm hand.' },
    'Aralu and nelli boiled down with wild honey until the water is the colour of strong coffee, and stoppered in a small gourd; the physicians add bulu when they have it, and call the result the three fruits. There is hardly a prescription in the island that does not begin with it.', { stack: 6, keywords: ['decoction', 'gourd', 'three-fruit', 'triphala', 'tonic'], plural: 'gourds of three-fruit decoction' }),
  item('bintenne_flower_tray', 'leaf of temple flowers', 'misc', 0.2, 3, 'White jasmine, red lotus buds and the blue water-lily called manel, laid out on a square of plantain leaf with a pinch of camphor-smelling resin. They were picked before sunrise, and nobody has been allowed to smell them: the scent is part of the gift.', { stack: 10, tags: ['offering'], keywords: ['flowers', 'leaf', 'tray', 'offering', 'jasmine', 'lotus'], plural: 'leaves of temple flowers' }),
  mat('bintenne_arrow_blade', 'iron arrow-blade', 0.1, 7, 'A leaf-shaped blade of soft grey iron with a long tang, hammered out by a village smith to the pattern of a leaf that somebody left on a stone. The forest people bind it into a shaft with bark thread and gum.', ['arrowhead'], { stack: 30, lot: 10, keywords: ['blade', 'arrow-blade', 'arrowhead', 'head'], plural: 'iron arrow-blades' }),
  tool('bintenne_cane_ladder', 'rattan honey-ladder', ['ladder'], 4.0, 420, 'Sixty feet of rattan as thick as a thumb, doubled, with rungs of stick knotted between: the ladder by which the honey-men go down a cliff at night, into the smoke, to cut the combs of the rock bee. It is proved every season by the simple means of a man hanging on it.', { skillBonus: { climbing: 4 }, keywords: ['ladder', 'rattan', 'cane', 'honey-ladder'] }),
  box('bintenne_vasculum', 'japanned tin vasculum', 14, 1.2, 520, 'A botanist’s collecting-box of japanned tin, long, flat and curved to sit against the hip, with a hinged lid and a strap of green webbing. Whatever is laid in it upon wet moss comes out a day later as fresh as it went in.', { slot: 'shoulder', keywords: ['vasculum', 'tin', 'case', 'box'], c: { prefers: ['herb', 'spice'] } }),
  box('bintenne_betel_pouch', 'sambar-skin pouch', 4, 0.2, 140, 'A small bag of sambar hide, scraped thin, smoked brown and drawn shut with a thong. The forest people carry their betel, their flint and their arrow-gum in such a one. It smells of wood-smoke, and will outlast its owner.', { slot: 'belt', keywords: ['pouch', 'bag', 'betel-pouch'] }),
  item('bintenne_field_book', 'green field-book', 'book', 0.6, 0, 'A stout quarto notebook bound in green vellum, swollen with damp and tied round with tape. The right-hand pages hold drawings of flowers, delicately done and coloured. The left-hand pages hold columns of figures.', {
    bound: true, tags: ['book'], keywords: ['book', 'field-book', 'notebook', 'survey', 'journal'],
    read: 'You untie the tape. On a left-hand page, in a small upright hand: “Sept. 4th. From the ferry of Weragantotte W. by S., 2 miles 3 furlongs to Hassalaka, by perambulator. Path 6 feet, firm; practicable for bullocks, and for a three-pounder if slung. Water plentiful. — Hassalaka to the foot of the great stair, 3 m. 1 f. The stair I make 2,117 steps, rise about 2,400 feet: NOT practicable for any carriage whatever. A company in file might mount it in two hours unopposed, and could not mount it at all if opposed by twenty men with stones. — River at the ferry 180 yards; fordable for infantry January to March, at the island below. — Bintenne town: no works of any kind. Rice for 500 men ten days, if seized before it is carried off.” On the page facing, in the same hand: “Gloriosa superba. A climbing lily; petals reflexed, crimson, edged with gold. The root said by the natives to be a poison. Very lovely.”',
  }),
  item('bintenne_treasure_verse', 'treasure-verse on a strip of ola', 'book', 0.1, 0, 'A single strip of palm-leaf, brown with age and polished by handling, with four lines of verse cut into it and rubbed black. A later hand has written small along the margin in ink.', {
    bound: true, tags: ['book'], keywords: ['verse', 'ola', 'strip', 'leaf', 'treasure-verse'],
    read: 'The verse is in the high old Sinhalese of the treasure-books; the Vannaku Nilame’s clerk has written the sense of it along the margin: “In the year the sea-people burned the Great City, the god’s weapon went down the stair before the King. — The iron sleeps where the giant let the water out through the living rock, where no mason laid a stone: under the last slab that the water touches. — The door is where the King lay three nights with bats for his sentries, above the first step of the two thousand: follow the stream to where it leaves the hill. — What is the god’s, carry back to the god. What is the bearer’s, the bearer has left for whoever comes with a light and without fear.”',
  }),
  item('bintenne_refuge_key', 'long iron key', 'misc', 0.4, 0, 'A key of black iron as long as a hand, with a ring for a bow and a bit cut like a comb, crusted with rust and still whole. It was made for one lock, by the smith who made the lock.', { bound: true, keywords: ['key', 'iron'] }),
  item('bintenne_ran_ayudha', 'golden arrow of the god', 'treasure', 1.2, 0, 'An arrow of beaten gold as long as a forearm, with a head like a pipal leaf and three bands of rubies round the shaft: the weapon of the god Saman, which is carried before his image on the elephant when he goes in procession. It was wrapped in a red cloth, which has lasted less well than the gold.', { bound: true, unique: true, article: 'the', keywords: ['arrow', 'golden', 'gold', 'weapon', 'ayudha'] }),
  tool('bintenne_box_sextant', 'brass box-sextant', ['sextant'], 0.9, 2600, 'A sextant no bigger than a snuff-box: a drum of lacquered brass three inches across, with a silvered arc, a vernier read through a little hinged lens, and the maker’s name engraved round the lid in letters too fine to read without it. With this, a clear noon and a book of tables, a person may know where on the earth they stand to within a mile.', { level: 20, unique: true, article: 'the', bonus: { perception: 1 }, skillBonus: { navigation: 6, lore: 2 }, keywords: ['sextant', 'box-sextant', 'brass', 'instrument'] }),
  weapon('bintenne_bestowed_knife', 'bestowed piha-kaetta', 'blades', [9, 18], 'pierce', 2.3, 0.9, 2700, 'A piha-kaetta of the King’s own workshop: a heavy little blade with a thick back, overlaid for half its length with scrolled silver, and a hilt of carved horn sheathed in silver and tipped with gold. Such knives are not sold. The King gives them, by his own hand or a chief’s, and whoever wears one is known on every road in the hills to have done the kingdom a service.', { level: 22, unique: true, article: 'the', tool: ['knife'], bonus: { presence: 2 }, keywords: ['knife', 'piha-kaetta', 'piha', 'kaetta', 'dagger'] }),
  weapon('bintenne_elder_bow', 'bow of the Unapane rock', 'archery', [10, 21], 'pierce', 3.1, 2.1, 2700, 'A bow as tall as a tall man, cut from one stave of kobbe, scraped rather than carved, and darkened by years of smoke and handling. The string is of twisted bark; the grip is bound with a strip of monitor-skin worn as smooth as glass. It was made under the Unapane rock by an old man who has made a great many, and who looked at this one for some time before he held it out.', { level: 22, unique: true, article: 'the', w: { twoHanded: true, ranged: { ammo: 'arrow' }, accuracy: 4 }, skillBonus: { hunting: 3 }, keywords: ['bow', 'long bow', 'longbow', 'unapane'] }),
  wear('bintenne_quill_charm', 'man-eater’s quill', 'neck', 0, 0.05, 2000, 'A porcupine quill a span long, banded black and white, with a point like a needle: cut out of the forepaw of the Man-Eater of Bintenne, where it had festered for a year and turned a killer of deer into something else. The chena people have bound it with red thread and hung it on a cord, so that the beast’s ill luck shall belong to whoever ended it.', { level: 22, unique: true, article: 'the', bonus: { agility: 2 }, skillBonus: { hunting: 3, stealth: 2 }, keywords: ['quill', 'charm', 'man-eater', 'porcupine'] }),
  wear('bintenne_refuge_pendant', 'courtier’s padakkama', 'neck', 0, 0.3, 2600, 'A pendant of the Kandyan court, called a padakkama: a boss of dull heavy gold the size of a hen’s egg, worked into a knot of leaves, set with rough red stones, and hung with three pearls. Some officer of a king laid it by in a coffer in the year of the flight, meaning to come back for it.', { level: 18, unique: true, article: 'the', bonus: { presence: 2, luck: 1 }, keywords: ['padakkama', 'pendant', 'gold', 'jewel'] }),
];

const rooms: RoomDef[] = [
  // ─────────────────────────────── The stair, the smiths and the river ───────────────────────────────
  {
    id: 'bintenne_ford', region: 'bintenne', title: 'The Foot of the Two Thousand Steps', terrain: 'road', xy: [0, 0],
    ambient: ['A carrier comes off the last step, sets down his load, and stands for a while with his knees shaking.', 'The stream talks to itself among the flat stones of the ford.', 'At the thorn gate a drum is tapped twice: somebody has been seen on the stair.'],
    desc: 'The last of the two thousand steps lets you down into another island. Behind you the mountain goes up into cloud with the stair laid against it like a ladder against a wall: every step a slab a foot high, worn hollow in the middle, set there by some king so that his litter might be carried down to the holy place. Before you there is no hill at all: only forest, flat and grey-green and shaking in the heat, to the rim of the sky. A stream comes down the rock beside the stair in a white thread, and crosses the path at a ford of flat stones. Beyond the ford the King’s people keep a gate of thorn, with a watch-hut beside it. The path goes on east, to Hasalaka and the great river.',
    descNight: 'The stair is a paler streak going up into the dark, and the forest before you is a single black thing with noises in it. A fire burns at the watch-hut by the thorn gate. Bats are flickering about the cliff above the ford. The path goes east.',
    exits: {
      east: { to: 'bintenne_hasalaka', stamina: 4 },
      north: { to: 'bintenne_kings_refuge', hidden: true, if: { flag: 'bintenne_cave_found' }, stamina: 4, msg: 'You go up the wet rock beside the stream, and in behind the fall.' },
    },
    details: {
      stair: 'Two thousand and some steps: nobody agrees on the number, because nobody has ever reached the top with breath enough to finish counting. A litter goes up it on the shoulders of eight men, changed every two hundred steps. The King’s salt goes up it on the heads of women.',
      ford: 'A dozen flat stones in a foot of clear, cold water: the last cold water you will meet for a long time. Carriers going up drink here; carriers coming down wash their faces, and look at the forest, and say nothing.',
      gate: 'A hurdle of thorn branches as thick as a wall, swung across the path on a post, with a hut beside it and a drum hanging in the hut. It would not stop an army for a minute. It is not meant to. It is meant to see who comes, and to send word.',
      forest: 'From here it has no end. A smoke stands up out of it, a long way off; and farther still, a white point that catches the sun and may be the great dagoba.',
      cliff: 'North of the ford the stream comes over a lip of grey rock, forty feet up. At dusk the bats come out of that cliff like smoke out of a chimney; and it is a strange thing, if you watch, that they seem to come out through the water.',
    },
    features: [
      { id: 'cleft', name: 'cleft behind the waterfall', keywords: ['cleft', 'crack', 'fall', 'waterfall', 'cave', 'opening', 'toe-holds'], hidden: 15,
        desc: 'Behind the thread of falling water, where the wet rock overhangs, there is a cleft as high as a man and not much wider, slimed green at the lip and breathing out a cold sour air. It cannot be seen from the path: the water hangs before it like a curtain. A few toe-holds were cut in the rock below it, a long time ago. (You could SQUEEZE into the cleft.)',
        actions: [
          { verbs: ['squeeze', 'crawl', 'enter', 'climb'],
            do: [{ msg: 'You go up by the old toe-holds with the fall beating on your shoulder, turn sideways, and work yourself into the rock. For ten paces there is nothing but wet stone against your chest and your back. Then the walls let go of you, and your breathing sounds different.', roomMsg: '{name} climbs up beside the waterfall, and is not there any more.', setFlag: 'bintenne_cave_found', teleport: 'bintenne_kings_refuge' }] },
        ] },
    ],
    nodes: ['stone_quarry', 'deadfall', 'vine_tangle'],
    spawns: [{ creature: 'toque_macaque', max: 2, respawn: 300 }, { creature: 'jungle_fowl', max: 1, respawn: 300 }, { creature: 'fruit_bat', max: 2, respawn: 300, if: { time: ['dusk', 'night'] } }],
    discover: ['The foot of the two thousand steps', 50],
  },
  {
    id: 'bintenne_kings_refuge', region: 'bintenne', title: 'The Cave Behind the Fall', terrain: 'cave', flags: ['indoors', 'dark'], xy: [0, 1],
    ambient: ['The roof shifts and creaks, all over, like a ship’s rigging.', 'A bat drops, opens, and goes out through the cleft without touching anything.', 'Water can be heard falling, very close, on the other side of the rock.'],
    desc: 'The cleft opens, after ten paces of wet rock, into a dry chamber as large as a rest-hall, with a floor of fine dust and a roof that is alive. Bats hang from it in thousands, and the smell of them takes hold of the throat. Somebody once made this place fit to live in. A ledge along one wall has been levelled with clay for a bed; a hearth of three stones stands under a crack that would carry off smoke; and niches for lamps have been cut at the height of a man’s shoulder, each still black with soot. Against the inner wall, where the roof comes down, stands an iron coffer. The way out is the way you came: south, through the fall.',
    exits: { south: { to: 'bintenne_ford', stamina: 4, msg: 'You work your way out through the cleft, and down the wet rock into daylight and the noise of the ford.' } },
    details: {
      ledge: 'Long enough for a tall man. The chiefs say that a king lay here three nights with forty men, in the year the Hollanders burned his city, while his queens went on by litter into the low country; and that he never afterwards allowed the place to be spoken of. Kings do not care to be reminded.',
      bats: 'Small, brown, and beyond counting. The dust of the floor is their leavings, a foot deep, and powder-makers would pay for it by the basket if they knew where it lay.',
      niches: 'Seven of them, cut with an iron tool, each with a little lip to hold the oil. The soot above them is as fresh as if the lamps had been put out last night. Nothing in this cave has had any weather.',
      hearth: 'Three stones and a heap of grey ash, with the ends of sticks in it that crumble at a touch.',
    },
    features: [
      { id: 'coffer', name: 'iron coffer', keywords: ['coffer', 'chest', 'box', 'iron', 'lock', 'keyhole'],
        desc: [
          { if: { flag: 'bintenne_coffer_opened' }, text: 'The coffer stands open. There is nothing in it now but dust, and a shred of red cloth that falls apart when it is touched.' },
          { text: 'A coffer of black iron two feet long, banded and riveted, with a lock-plate in the shape of a lotus. It has stood here long enough for the bats to whiten it, and it is not rusted through: whoever chose this cave chose a dry one. The keyhole is clear. (With the right key in your hand, you could UNLOCK THE COFFER.)' },
        ],
        actions: [
          { verbs: ['unlock', 'open'], item: 'bintenne_refuge_key', once: true, done: 'The coffer is open, and empty.',
            do: [
              { msg: 'The key goes in to the bow. For a moment nothing will turn; then something inside the lotus gives, with a sound like a knuckle cracking, and the lid comes up on hinges that were greased by a careful man forty years ago. On top lies a roll of red cloth, and the cloth goes to dust as you lift it, and leaves in your hands a thing of gold as long as your forearm: an arrow, with rubies round the shaft. Under it, in a corner, is what the careful man put by for himself: a court pendant, and two gold coins to pay his road home. He did not come back for them.',
                roomMsg: '{name} turns a key in the iron coffer, and the lid comes up.', giveItem: 'bintenne_ran_ayudha', setFlag: 'bintenne_coffer_opened', xp: 320, discover: ['bintenne_refuge_coffer', 'What the King’s officer left in the cave behind the fall', 90] },
              { giveItem: 'bintenne_refuge_pendant' },
              { giveItem: ['ancient_kahavanu', 2] },
            ] },
        ] },
    ],
    nodes: ['nitre_earth'],
    spawns: [{ creature: 'fruit_bat', max: 3, respawn: 300 }],
    discover: ['The cave behind the fall', 80],
  },
  {
    id: 'bintenne_hasalaka', region: 'bintenne', title: 'Hasalaka: the Village of the Smiths', terrain: 'village', flags: ['safe'], stations: ['forge', 'fire'], xy: [1, 0],
    ambient: ['A hammer rings three times on an anvil, rests, and rings three times again.', 'Two girls tread the bellows of the furnace turn and turn about, holding to a rope and singing to keep the time.', 'A man goes by with a basket of red ore on his head and a face of the same colour.'],
    desc: 'A dozen houses of the smiths’ caste stand under jak and tamarind where the path from the stair comes out of the forest. Every yard has its anvil, which is a boulder set in the ground; and at the edge of the village a furnace of clay no taller than a child stands against a bank, fed with charcoal and with red earth from the ridge behind, and blown by two bags of deer-hide that somebody is always treading. The iron that comes out of it is soft, grey and extraordinarily good. The King’s armoury takes the most of it; what is left goes into mammoties, axes, and a pattern of long arrow-blade that no villager has any use for. A footpath goes north into the trees, and nobody will tell you without being asked what lies at the end of it. The road runs west to the stair and east to the ferry, and a track follows the river south to the old weir at Minipe.',
    descNight: 'The furnace is a red eye at the edge of the village, and sparks go up from it into the jak-trees. Somebody is hammering still. Paths go west, east, north and south.',
    exits: {
      west: { to: 'bintenne_ford', stamina: 4 },
      east: { to: 'bintenne_weragantota', stamina: 3 },
      north: { to: 'bintenne_barter_stone', stamina: 3 },
      south: { to: 'bintenne_minipe', stamina: 4 },
    },
    details: {
      furnace: 'A shaft of clay a yard high, open at the front and plastered shut for each smelting. Charcoal and ore go in at the top in layers; after a night’s blowing the bloom is dragged out at the bottom, white and spongy, and beaten into a bar before it cools. The smiths say that their fathers made the steel of which the swords of Damascus were forged. It may even be true.',
      anvil: 'A boulder with a flat top, polished by a hundred years of work. The smith squats to it and holds the tongs; the hammer-man, standing, swings.',
      ridge: 'Red and broken, and pitted wherever ore has been dug out of it, which is everywhere: the village has been eating this hill for longer than it has had a name.',
      footpath: 'It goes north under the trees, narrow and much used, and those who use it carry things both ways. Ask the Naide.',
    },
    features: [
      { id: 'bellows', name: 'furnace bellows', keywords: ['bellows', 'bags', 'bag', 'rope'],
        desc: 'Two bags of deer-hide, each with a slit in the top, set side by side at the mouth of the furnace. The blower stands with a foot on each, holding to a rope slung from a bough, and shifts her weight from one to the other: as a bag is trodden flat its slit closes and the wind goes into the fire, and as she steps off, a springy stick pulls it up and open again. It looks like a dance and is harder than a day at the mammoty. The girls will let anybody try who asks. (You could TREAD the bellows.)',
        actions: [
          { verbs: ['tread', 'pump', 'blow'], cooldown: 600,
            do: [{ msg: 'You take hold of the rope and step up. For the first minute you are a fool; the bags gasp at different times and the girls shriek with joy. Then your legs find the beat, the furnace begins to roar on it, and you understand why the blowers sing: it is the only way to go on. When they take the rope from you, your calves are shaking and the fire is white.', roomMsg: '{name} treads the furnace bellows, to the loud delight of the blowers.', skillXp: ['smithing', 25], stamina: -12, xp: 20 }] },
        ] },
    ],
    nodes: ['iron_outcrop', 'clay_bank', 'jak_tree', 'tamarind_tree', 'deadfall'],
    discover: ['Hasalaka, the village of the smiths', 50],
  },
  {
    id: 'bintenne_barter_stone', region: 'bintenne', title: 'The Stone Where Nobody Meets', terrain: 'forest', xy: [1, 1],
    ambient: ['Something moves off through the undergrowth as you come up, without hurry: you do not see what, or who.', 'A leaf turns over on the flat stone in a breath of wind, and lies still.', 'A woodpecker knocks, listens, and knocks again.'],
    desc: 'The footpath from the smiths’ village ends in a small glade, at a flat grey rock the size of a bed. There is nothing else here; there does not need to be. This is the place of the silent trade. When the forest people want iron, they come to this stone by night and leave upon it what they have: a comb of honey in a fold of bark, a haunch of dried meat, a hide; and beside it a leaf, cut with a knife to the shape of the thing they want. In the morning the smith takes the goods and the pattern. In a few days he lays the finished iron on the stone, and by the next morning it is gone. Neither has seen the other at it within the memory of either people, and neither has ever been cheated. The path goes back south.',
    descNight: 'The glade is a well of darkness with a paler patch in the middle of it, which is the stone. You have the strong impression of being the only person here who cannot see.',
    exits: { south: { to: 'bintenne_hasalaka', stamina: 3 } },
    details: {
      glade: 'The trees stand back from the stone on every side, as people stand back from an altar. On the far side the undergrowth has a way through it that is not quite a path.',
      trees: 'Tall, close and quiet. Whatever is watching from among them has had a great deal of practice.',
    },
    features: [
      { id: 'stone', name: 'barter stone', keywords: ['stone', 'rock', 'slab', 'barter', 'leaf', 'pattern', 'honey', 'hide'],
        desc: [
          { if: { flag: 'bintenne_blades_left' }, text: 'The flat grey rock is bare, and has been swept with a branch. Where you laid the blades there is a single leaf, uncut, with a pebble on it to keep it from the wind: which is how the forest people say that an account is closed. (The stone still trades. You could BARTER SALT, four measures of it; BARTER CLOTH, a bolt; or BARTER BLADES, a dozen.)' },
          { text: 'A flat grey rock, waist-high, worn smooth on top. On it this morning lie a comb of dark honey wrapped in bark, and a hide, folded; and beside them a leaf of the kenda tree, cut carefully with a knife into a long narrow shape with a tail: a blade as long as a hand, with its tang. Twelve small notches have been nicked along the edge of the leaf. (The stone trades with anybody who keeps its custom. You could BARTER SALT, four measures of it; BARTER CLOTH, a bolt; or BARTER BLADES, a dozen.)' },
        ],
        actions: [
          { verbs: ['barter', 'exchange'], item: 'bintenne_arrow_blade', if: { hasItem: ['bintenne_arrow_blade', 12] }, cooldown: 900,
            else: 'The forest people reckon in dozens: twelve notches on the leaf, twelve blades on the stone. You have not a dozen to lay down.',
            do: [
              { takeItem: ['bintenne_arrow_blade', 12] },
              { if: { not: { objectiveOpen: ['bintenne_arrows', 'stone'] } }, msg: 'You lay twelve blades in a row on the stone, points to the east, and go away down the path without looking back, as the custom asks. When you return, after as long as it takes to grow ashamed of your curiosity, the iron is gone. In its place are three strips of dark meat in a fold of bark, and two combs of honey.', roomMsg: '{name} lays something on the flat stone, and walks away without looking back.', giveItem: ['bintenne_honey_meat', 3], rep: ['vedda', 1] },
              { if: { not: { objectiveOpen: ['bintenne_arrows', 'stone'] } }, giveItem: ['honey_comb', 2] },
              { if: { objectiveOpen: ['bintenne_arrows', 'stone'] }, msg: 'You lay the twelve blades in a row on the stone, points to the east, beside the cut leaf; you take up the hide, which is the Naide’s, and the honey, which is the carrier’s; and you go away down the path without looking back, as he told you. You are perhaps forty paces off when the woodpecker stops knocking. You do not turn round. It is the hardest thing you have done this week.', roomMsg: '{name} lays a row of blades on the flat stone, takes up what lay there, and walks away without looking back.', giveItem: 'deer_hide' },
              { if: { objectiveOpen: ['bintenne_arrows', 'stone'] }, giveItem: ['honey_comb', 2] },
              { if: { objectiveOpen: ['bintenne_arrows', 'stone'] }, setFlag: 'bintenne_blades_left', questProgress: ['bintenne_arrows', 'stone'] },
            ] },
          { verbs: ['barter', 'exchange'], item: 'sea_salt', if: { hasItem: ['sea_salt', 4] }, cooldown: 1200,
            else: 'A pinch of salt is an insult. Four measures is a trade.',
            do: [
              { takeItem: ['sea_salt', 4] },
              { msg: 'You set down four measures of salt on a leaf, and go away down the path without looking back. When you return the salt is gone, to the last grain; and where it lay there are two combs of wild honey and a cake of dark wax, still warm from somebody’s hand.', roomMsg: '{name} lays something on the flat stone, and walks away without looking back.', giveItem: ['honey_comb', 2], rep: ['vedda', 1] },
              { giveItem: 'beeswax' },
            ] },
          { verbs: ['barter', 'exchange'], item: 'cotton_cloth', consume: true, cooldown: 1800,
            do: [
              { msg: 'You fold the cloth, lay it on the stone, and go away down the path without looking back. When you return it is gone; and in its place lie a deer-hide, scraped and smoked, and two strips of meat that have been a season in honey. Somebody has also left, in the exact middle of the stone, a single blue feather. You are not sure that it is part of the price.', roomMsg: '{name} lays a folded cloth on the flat stone, and walks away without looking back.', giveItem: 'deer_hide', rep: ['vedda', 1] },
              { giveItem: ['bintenne_honey_meat', 2] },
              { giveItem: 'peacock_feather' },
            ] },
        ] },
    ],
    nodes: ['timber_trees', 'kobbe_stand', 'hollow_bee_tree'],
    spawns: [{ creature: 'spotted_deer', max: 1, respawn: 400 }, { creature: 'giant_squirrel', max: 1, respawn: 300 }, { creature: 'bintenne_forest_python', max: 1, respawn: 800, chance: 0.3 }],
    discover: ['The stone of the silent trade', 70],
  },
  {
    id: 'bintenne_minipe', region: 'bintenne', title: 'Minipe: the Old Kings’ Weir', terrain: 'river', fish: 'river', xy: [1, -1],
    ambient: ['The river goes over the broken weir in a long brown slide, and the sound of it fills the valley.', 'A kingfisher drops off a block of the old masonry, and comes up with something silver.', 'Far out on the sand-bank, a log opens one yellow eye.'],
    desc: 'South of the smiths’ village the great river comes out of the hills through a gap, half a mile wide and the colour of tea with milk in it; and here some king of the old time threw a wall of stone across it, slantwise, to turn a part of its water into a canal. The wall is breached now in three places, and the river goes through the breaches with a noise like carts on a bridge. But the blocks that remain are as long as a man, and fitted without mortar; and the canal can still be followed, a straight dry trench going away north into the forest for more miles than anybody has walked. The chiefs say that it fed the fields of a city. There are no fields now, and the nearest thing to a city is a clearing with a furnace in it. A track goes back north to Hasalaka.',
    descNight: 'The river is a wide grey sliding in the dark, loud at the breaches. The blocks of the old weir stand out of it like teeth. Something heavy goes into the water from the sand-bank without a splash. The track goes north.',
    exits: { north: { to: 'bintenne_hasalaka', stamina: 4 } },
    details: {
      weir: 'Each block was split from the living rock with wedges, and you can count the wedge-holes along its edge like stitches. The top course is worn into a trough where the water has gone over it since the weir was whole. One block near the bank has a square socket cut in it, for a post that is not there.',
      canal: 'A trench forty feet wide, with trees two hundred years old growing in the bed of it. It runs as straight as a rule, and falls a foot in a mile; the smiths, who know something about making things true, look along it with their heads on one side.',
      river: 'The Mahaweli. It has come a hundred miles round the mountains to get here, and has a hundred more to go to the sea at Trincomalee. The ferrymen say there are crocodiles in it that were alive when the weir was whole.',
      'sand-bank': 'A long island of white sand below the weir, much marked with a broad dragging track, as if boats were hauled out there. No boats are hauled out there.',
    },
    fixtures: [
      { id: 'socket', item: 'stone_cist', name: 'socket in the weir-stone', desc: 'A square socket a cubit deep, cut in a block of the old weir to take the foot of a post, and silted nearly full. Fishermen and travellers have been dropping things into it for luck for longer than anybody can say; and the river, when it rises, sometimes adds something of its own.', hidden: 16, open: true,
        contents: [{ item: 'ancient_kahavanu', chance: 0.25 }, { item: 'copper_bangle', chance: 0.6 }, { item: 'fish_hooks', qty: [1, 3], chance: 0.7 }, { item: 'rock_crystal', qty: [1, 2], chance: 0.5 }, { item: 'silver_ring', chance: 0.2 }, { item: 'cowrie_shells', qty: [2, 6] }],
        restock: 21600 },
    ],
    nodes: ['gravel_bar', 'clay_bank', 'deadfall', 'bamboo_clump'],
    spawns: [{ creature: 'mugger_crocodile', max: 1, respawn: 600 }, { creature: 'water_monitor', max: 1, respawn: 400 }, { creature: 'bintenne_river_crocodile', max: 1, respawn: 700 }, { creature: 'fishing_cat', max: 1, respawn: 600, if: { time: ['night', 'dusk'] } }],
    discover: ['The old kings’ weir at Minipe', 55],
  },
  {
    id: 'bintenne_weragantota', region: 'bintenne', title: 'Weragantota: the Ferry of the Great River', terrain: 'village', flags: ['safe', 'inn'], stations: ['fire'], fish: 'river', xy: [2, 0],
    ambient: ['The ferry comes in to the bank with a load of pilgrims in white, all sitting very still.', 'A bullock that does not wish to cross is being reasoned with by four men.', 'The rest-hall woman flings a pot of water across the path to lay the dust.'],
    desc: 'The road comes down to the river between tamarind trees and stops at the water. Here the great river is two hundred paces wide, brown and strong, with an island of sand in it a little way downstream; and on the far bank the white bubble of a dagoba shows above the trees. The crossing is by a platform of planks laid over two dug-out canoes, hauled over on a rope of cane that sags into the current; and the men of this village have held the ferry, and a field free of tax for holding it, since before their records begin. On the near bank stands the rest-hall: a roof of tiles on carved pillars, open on every side, where anybody may sleep. At present one corner of it has been taken over entirely by a white man, a great many sheets of blotting-paper, and a quantity of drying weeds. The ferry crosses east to Alutnuwara. The road goes back west to Hasalaka.',
    descNight: 'The river is heard more than seen. The ferry is tied up, and the ferrymen’s fire burns low on the bank beside it; a lamp is alight in one corner of the rest-hall, where somebody is writing. The far shore shows one or two lights. The ferry lies east, the road west.',
    exits: {
      west: { to: 'bintenne_hasalaka', stamina: 3 },
      east: { to: 'bintenne_alutnuwara', stamina: 3, msg: 'You step on to the planks. The ferrymen lay hold of the cane rope and walk the ferry across, hand over hand, leaning back against the river, which takes the two canoes by the bows and tries to turn them. Nobody speaks until the far bank.' },
    },
    details: {
      ferry: 'Two canoes, each hollowed from a single trunk, with a floor of planks pegged across them and a rail of cane. It carries twenty people, or six bullocks, or one elephant that has agreed to it; and it has never been lost, though the rope has parted twice in the ferryman’s lifetime.',
      'rest-hall': 'Sixteen pillars of jak-wood, each carved with a different knot, holding a roof of small flat tiles. There are no walls and no doors, so that nobody can be shut out of it; and the floor is raised just so high that a man may sit on the edge with his feet on the ground, which is all that the builders thought any traveller entitled to.',
      river: 'It comes down brown from the mountains and goes on north for a hundred miles to the sea. In the rains it rises twenty feet in a night, and the ferry is hauled up into the trees.',
      island: 'A long bar of white sand, a hundred paces below the crossing. In the dry months the river runs so low on either side of it that cattle are driven over, and a man can wade.',
      weeds: 'Flowers, leaves and whole small plants, pressed flat between sheets of grey paper under a board with stones on it. Each has a slip of writing pinned to it. The rest-hall woman has been forbidden to tidy them, and looks at them a great deal.',
    },
    nodes: ['bamboo_clump', 'deadfall', 'tamarind_tree'],
    discover: ['The ferry of Weragantota', 50],
  },
  // ─────────────────────────────── Alutnuwara and the holy places ───────────────────────────────
  {
    id: 'bintenne_alutnuwara', region: 'bintenne', title: 'Alutnuwara of Bintenne', terrain: 'town', flags: ['safe', 'market'], stations: ['fire'], xy: [3, 0],
    ambient: ['A file of pilgrims in white goes up the street, the foremost carrying flowers on a brass tray above his head.', 'Two carriers come in from the east with a pole between them, and on the pole a load of yellow wax in cakes.', 'A stall-keeper beats the dust out of a bolt of cloth, and the whole street sneezes.'],
    desc: 'The ferry sets you down in the one town of the low country, and it is a town of a single street. Alutnuwara means the New City, and was new when the kings came down here to hide from the Portuguese. It has a rest-house of the King’s with a tiled roof; a tribute-store raised on stone legs against the white ants; a row of thatched stalls kept by Moormen from the coast; and at the north end, filling the sky, the great dagoba to which all the rest is a doorstep. Pilgrims in white go up the street in files; carriers come down it with wax and deer-horn; and in the shade of the tribute-store the King’s officer for this country sits on a mat and watches both. A cart-track leads east past the last house into the chena lands. A path goes south toward the hills of Uva, and the ferry lies west.',
    descNight: 'Lamps burn before the stalls and at the gate of the dagoba court, and the street between them is dark and soft with dust. Pilgrims are singing somewhere, turn and turn about, a line at a time. Ways lead north, east and south, and west to the ferry.',
    exits: {
      west: { to: 'bintenne_weragantota', stamina: 3, msg: 'The ferrymen walk the two canoes back across on the cane rope, leaning against the river.' },
      north: { to: 'bintenne_dagoba', stamina: 2 },
      east: { to: 'bintenne_chena', stamina: 3 },
      south: { to: 'bintenne_south_track', stamina: 4 },
    },
    details: {
      'tribute-store': 'A long granary of timber and clay on stone legs, each leg capped with a flat stone to defeat the ants. Into it go the dues of Bintenne: wax in cakes, honey in gourds, dried venison, deer-horn, and now and then a pair of tusks carried by four men. The King is entitled to all of it. The officer who counts it lives on what the King does not notice.',
      stalls: 'Six or seven, open-fronted, each with a Moorman sitting cross-legged among his goods: salt, cloth, brass pots, needles, dried fish, and beads for the forest people, who like blue ones.',
      'rest-house': 'Built for the King’s own lodging when he comes to worship, which the present King has never done. A watcher sweeps it every morning all the same.',
      street: 'Dust to the ankle in the dry months and mud to the knee in the wet, with a drain down one side that the pariah dogs regard as theirs.',
      pilgrims: 'They have come down the two thousand steps, or up from the coast, or across from the north by the old tank roads; some have been a month on the way. They do not look tired. They look like people who have arrived.',
    },
    nodes: ['tamarind_tree', 'wood_apple_trees'],
    discover: ['Alutnuwara, the pilgrim town of Bintenne', 60],
  },
  {
    id: 'bintenne_dagoba', region: 'bintenne', title: 'The Great Dagoba of Mahiyangana', terrain: 'town', flags: ['safe', 'sacred'], xy: [3, 1],
    ambient: ['An old woman goes round the dome with her palms together, and her lips moving, and a grandchild holding to her cloth.', 'A flame leans over in a clay lamp on the altar, and straightens.', 'Parakeets go screaming across the court and settle in the bo-tree, where they are suddenly quiet.'],
    desc: 'A paved court, cracked and lifted by the roots of a bo-tree, and in the middle of it the dagoba: a dome of brick as tall as a palm, raised (the monks say) over a lock of the Buddha’s hair and the bone of his neck, on the spot where he came down through the air to drive the demons out of this island, before there was a Kandy or a Colombo or any king at all. It has been built over, burst, mended and made larger by twenty kings, and wants only a twenty-first to be as it was. It is the holiest place east of the mountains, and the court is never empty. A long altar of stone stands before the dome, heaped with flowers. Sellers of offerings sit by the gate. The house of the god Saman lies east across the court, and a path goes on north to the old tank. The town is south.',
    descNight: 'A hundred small lamps burn along the altar and round the foot of the dome, and above them the great shape goes up into the dark until it puts out the stars. People are still walking round it; you hear their feet on the stone. The town is south, the devale east, and the tank path north.',
    exits: {
      south: { to: 'bintenne_alutnuwara', stamina: 2 },
      east: { to: 'bintenne_devale', stamina: 1 },
      north: { to: 'bintenne_sorabora', stamina: 4 },
    },
    details: {
      dome: 'Brick, laid in clay, in rings. It has no door and no room in it, and was never meant to have: it is a hill that somebody made, with a treasure at its heart that nobody will ever see again. The monks walk round it with their right shoulder toward it, and so does everybody else.',
      'bo-tree': 'Grown from a cutting of the great tree at Anuradhapura, which was grown from a cutting of the tree under which the Buddha sat. Its roots have lifted half the pavement, and nobody would dream of stopping them.',
      court: 'Slabs of grey stone, worn into hollows by bare feet. Here and there one is carved with a lotus, or with letters that the monks themselves can only half read.',
      gate: 'Two pillars and a lintel, with a moonstone step worn nearly smooth: a half-circle of carved stone in which a ring of geese can still be made out, each holding a flower.',
    },
    features: [
      { id: 'altar', name: 'flower-altar', keywords: ['altar', 'flower-altar', 'slab', 'lamps', 'flowers'],
        desc: 'A long slab of stone on four short legs before the dome, heaped with flowers in every stage of freshness, and blackened at one end by a thousand years of lamps. (With a leaf of temple flowers in your hand, you could WORSHIP here.)',
        actions: [
          { verbs: ['worship', 'pray', 'kneel'], item: 'bintenne_flower_tray', consume: true, cooldown: 1800,
            do: [{ msg: 'You lay your flowers among the others, touch the edge of the stone, and stand a moment with your hands together, as everybody does. Nobody looks at you. The flowers will be dead by evening: that, the monk at the gate would tell you, is the whole of the sermon. You come away lighter than you went.', roomMsg: '{name} lays flowers on the altar before the great dagoba.', status: ['blessed', 1800], xp: 25, rep: ['sangha', 1] }] },
        ] },
      { id: 'white_dome', name: 'whitened dome', keywords: ['dome', 'dagoba', 'whitened', 'white', 'terrace'], if: { worldFlag: 'bintenne_dagoba_restored' },
        desc: 'The dome is whole and white from the terraces to the spire, and throws back the light like a cloud. The pavement round it has been swept by so many feet that it shines. (You could CIRCLE the dagoba three times, as the pilgrims do.)',
        actions: [
          { verbs: ['circle', 'circumambulate', 'round'], cooldown: 900,
            do: [{ msg: 'You walk three times round the great white dome with your right shoulder toward it, at the pace of the old woman in front of you, which is the proper pace. The heat comes up off the stone; the lime is almost too bright to look at. By the third round, whatever you were carrying when you began seems to weigh rather less.', roomMsg: '{name} walks three times round the great dagoba.', heal: 40, stamina: 60, status: ['blessed', 1800] }] },
        ] },
    ],
    discover: ['The great dagoba of Mahiyangana', 80],
  },
  {
    id: 'bintenne_devale', region: 'bintenne', title: 'The Devale of Saman', terrain: 'building', flags: ['safe', 'sacred', 'indoors', 'bank'], xy: [4, 1],
    ambient: ['A drum is beaten in the inner room, slowly, behind the painted cloth.', 'The smell of sandalwood and of old timber comes and goes.', 'A man sets down a coconut, a comb of plantains and three copper coins before the curtain, and backs away.'],
    desc: 'East of the dagoba court, in a walled yard of its own, stands the house of the god Saman: a long low building of timber and clay with a roof of flat tiles, carved door-posts, and a painted cloth hung before the inner room, which no layman passes. Saman is the god of the holy mountain in the west and the guardian of this place in the east; it was to him, the monks say, that the Buddha gave the lock of hair, so that he is older here than the dagoba. He is an easy god, fond of white, of elephants and of fair dealing. His officers keep the keys of a strong-room built into the thickness of the back wall, where the valuables of pilgrims may lie beside the god’s own. On the wall of the outer room there is a bracket of carved and gilded wood. The court of the dagoba lies west.',
    exits: { west: { to: 'bintenne_dagoba', stamina: 1 } },
    details: {
      cloth: 'Painted with the god himself, white as milk, holding a red lotus, with his white elephant behind him and the holy mountain behind the elephant. The paint is new. The cloth is renewed every year at the festival, by a family that has no other duty.',
      'door-posts': 'Each is a single timber carved with a climbing vine, and at the foot of each a small fat dwarf holds up the whole weight on his head, grinning.',
      'strong-room': 'A door of jak planks four inches thick, studded with iron, with three locks whose keys are held by three different officers. (DEPOSIT, WITHDRAW, BALANCE.)',
      yard: 'Swept sand, a well, and an elephant-post worn smooth at the height of an elephant’s shoulder.',
    },
    features: [
      { id: 'bracket', name: 'gilded bracket', keywords: ['bracket', 'wall', 'gilded', 'stand', 'insignia'],
        desc: [
          { if: { questDone: 'bintenne_nidhan' }, text: 'A bracket of carved and gilded wood, set in the wall at the height of a man’s head; and on it, on a fold of new red cloth, lies the golden arrow of the god, with a lamp burning before it. People who come in look at it first, and then at one another.' },
          { text: 'A bracket of carved and gilded wood, set in the wall at the height of a man’s head, with two cups to hold something long. It holds nothing. A lamp is lit before it every evening all the same, as it has been every evening for seven-and-thirty years.' },
        ] },
    ],
    discover: ['The devale of Saman at Alutnuwara', 60],
  },
  {
    id: 'bintenne_sorabora', region: 'bintenne', title: 'Sorabora Wewa: the Giant’s Tank', terrain: 'lake', fish: 'tank', xy: [3, 2],
    ambient: ['A cormorant on a drowned branch hangs out its wings to dry, like washing.', 'Buffalo are lying in the shallows with only their nostrils and the curve of their horns above water.', 'A fish jumps, far out, and the rings take a long time to reach the bank.'],
    desc: 'North of the dagoba the path climbs a bank of earth, and from the top of it you look out over a sheet of water a mile across, full of drowned trees with a cormorant on every branch. A king had it made, they say, for the watering of the temple lands; but the man who made it was a giant called Bulata, who carried the earth of the bank in a basket on his head between one chew of betel and the next. What nobody can explain away is the sluice. Where the bank meets a ridge of rock, the water is let out not through any work of masonry but through the living rock itself, by a cleft cut down through forty feet of it as cleanly as a knife goes through a cake; and below the cleft the water runs away over a floor of flat slabs toward fields that have been jungle since before the Portuguese came. The path goes back south to the dagoba.',
    descNight: 'The tank is a sheet of dull pewter with black trees standing in it. Frogs are going like a mill. From the foot of the bank comes the thin, steady sound of water running over stone. The path goes south.',
    exits: { south: { to: 'bintenne_dagoba', stamina: 4 } },
    details: {
      bank: 'Half a mile of earth, forty feet high, grown over with trees as old as any in the forest. It has never been breached. The villagers say that this is because a giant built it; the smiths of Hasalaka say that it is because he knew where to put it.',
      giant: 'They show the place where Bulata set down his basket to rest, and it is a hill. They say also that he asked no wages of the king but a chew of betel a day, and that the tank is named for it. He is still spoken of in the present tense.',
      trees: 'Dead, grey and barkless, standing where they stood when the water rose. Each has its cormorant, and the larger ones a fishing-eagle as well.',
      fields: 'Forest, with here and there the straight line of an old bund showing under the trees, like a seam in a patched cloth.',
    },
    features: [
      { id: 'sluice', name: 'rock sluice', keywords: ['sluice', 'cleft', 'slab', 'slabs', 'floor', 'channel', 'rock'],
        desc: [
          { if: { flag: 'bintenne_key_found' }, text: 'A cleft four feet wide, cut straight down through the ridge, with the water of the tank sliding through the bottom of it over a floor of flat slabs. The last slab, where the paving ends and the stream bed begins, has been levered up and let down again askew.' },
          { text: 'A cleft four feet wide, cut straight down through the ridge: you can see the marks of the wedges on either wall, as regular as the teeth of a comb. The water of the tank slides through the bottom of it over a floor of flat slabs, laid by the same hands to keep the rock from being eaten away; and where the paving ends and the stream bed begins, the last slab sits a little higher than its fellows, in a drift of silt and gravel. (With something to dig with, you could EXCAVATE under the last slab.)' },
        ],
        actions: [
          { verbs: ['excavate', 'unbury', 'dig'], if: { tool: 'shovel' }, else: 'The slab is bedded in silt and river gravel as hard as a road. You would want a mammoty, or a shovel of some kind.', once: true, done: 'There is nothing more under the slab but the river’s gravel.',
            do: [
              { msg: 'You dig the gravel away from the lower edge of the slab, get the blade under it, and heave. It lifts a hand’s breadth, and cold water runs in. Under it the old builders left a hollow, as builders do; and in the hollow, where no light has come since some frightened man knelt here in the dark and pushed it in as far as his arm would go, lies a key of black iron and one gold coin, to pay the giant for the keeping of it.',
                roomMsg: '{name} levers up a slab at the foot of the rock sluice, and reaches under it.', giveItem: 'bintenne_refuge_key', setFlag: 'bintenne_key_found', xp: 220 },
              { giveItem: 'ancient_kahavanu' },
            ] },
        ] },
    ],
    nodes: ['lotus_pond', 'clay_bank', 'deadfall', 'stone_quarry'],
    spawns: [{ creature: 'wild_buffalo', max: 2, respawn: 500 }, { creature: 'mugger_crocodile', max: 1, respawn: 600 }, { creature: 'peafowl', max: 1, respawn: 400 }, { creature: 'elephant', max: 1, respawn: 900, chance: 0.5 }, { creature: 'bintenne_river_crocodile', max: 1, respawn: 800, chance: 0.4 }],
    discover: ['Sorabora Wewa, the giant’s tank', 60],
  },
  {
    id: 'bintenne_south_track', region: 'bintenne', title: 'The Path to the Hills of Uva', terrain: 'road', xy: [3, -1],
    ambient: ['A file of salt-carriers goes by southward, bent under their bags, each with a hand on the load of the one before.', 'The rags on the wishing-tree lift all together in a breath of wind, and fall.', 'Thunder is talking to itself somewhere up in the hills.'],
    desc: 'South of the town a path leaves the river-flat and makes for the mountains, which stand along the whole of the southern sky like a wall with a cloud laid on top of it. It follows a stream bed between rocks and scrub, climbing so gently that you would not know it climbed, toward a gap where the hills of Uva begin; the King’s granaries at Badulla lie three days beyond. Salt goes up this way, and soldiers come down it. At a turn of the path stands a tree hung with rags, and under it a heap of stones, where carriers ask the god of the gap for a road without elephants. The town is back north.',
    descNight: 'The mountains are a black wall under the stars, with a fire burning very small and very high up on them, where there cannot be a village. The path is a pale thread. The town lies north.',
    exits: { north: { to: 'bintenne_alutnuwara', stamina: 4 } },
    details: {
      mountains: 'Uva: a country of grass hills and deep valleys, where the King keeps his best soldiers and his surest granaries. From here it is a blue wall. The carriers say that it is cold enough up there, at night, to make a low-country man weep.',
      tree: 'An old tamarind, every twig within reach tied with a strip of somebody’s cloth. The heap of stones under it has been growing for longer than the tree.',
      gap: 'A notch in the wall, three days off, with cloud pouring through it like milk over the lip of a bowl.',
    },
    fixtures: [
      { id: 'hollow', item: 'hollow_tree', name: 'hollow in the wishing-tree', desc: 'On the side of the old tamarind away from the path, behind a curtain of rags, there is a hollow the size of a rice-pot. Carriers who cannot afford the god’s good will in advance leave their thanks here on the way down.', hidden: 15, open: true,
        contents: [{ item: 'voc_duit', qty: [3, 9] }, { item: 'betel_quid', qty: [1, 3], chance: 0.8 }, { item: 'sea_salt', qty: [1, 3], chance: 0.7 }, { item: 'copper_bangle', chance: 0.4 }, { item: 'jaggery', qty: [1, 2], chance: 0.5 }, { item: 'blessed_thread', chance: 0.3 }],
        restock: 18000 },
    ],
    nodes: ['timber_trees', 'maana_grass', 'stone_quarry', 'deadfall'],
    spawns: [{ creature: 'wild_buffalo', max: 1, respawn: 500 }, { creature: 'bintenne_great_boar', max: 1, respawn: 600 }, { creature: 'elephant', max: 1, respawn: 900, chance: 0.4 }, { creature: 'leopard', max: 1, respawn: 900, chance: 0.4, if: { time: ['night', 'dusk'] } }],
    discover: ['The path to the hills of Uva', 45],
  },
  // ─────────────────────────────── The chenas, the park country and the forest people ───────────────────────────────
  {
    id: 'bintenne_chena', region: 'bintenne', title: 'The Chenas of Ulhitiya', terrain: 'field', flags: ['farmland'], stations: ['fire'], plots: 6, xy: [4, 0],
    ambient: ['A wooden clapper rattles from one of the watch-huts, and a cloud of parakeets gets up out of the millet.', 'Smoke drifts across the clearing from a stump that has been burning since the spring.', 'A woman goes along the rows with a sickle, taking the ripe heads and leaving the green.'],
    desc: 'East of the town the rice stops, because the water stops; and what feeds the people after that is the chena. Every year a village cuts a piece of the forest, lets it lie through the dry months, and burns it; and in the ash, among the black stumps, they dibble in kurakkan, maize, gourds and chillies, and take one crop, or two, before the jungle has the ground back. This year’s clearing lies on both sides of the cart-track: twenty acres of rust-brown millet standing ripe between charred trunks, ringed by a fence of thorn that keeps out nothing larger than a hare. At each corner a watch-hut stands on four tall legs, with a ladder, a fire on a clay hearth, and a wooden clapper on a string; and the people who sleep in them are not there to sleep. The track goes west to the town, and east into the open park country.',
    descNight: 'Four small fires hang in the air at the corners of the clearing, each on its platform; and from one or another of them, all night long, comes a shout, a rattle of the wooden clapper, and the crash of something heavy going out through the fence. The track goes west and east.',
    exits: {
      west: { to: 'bintenne_alutnuwara', stamina: 3 },
      east: { to: 'bintenne_park', stamina: 4 },
    },
    details: {
      'watch-hut': 'A floor of sticks twelve feet up, thatched, and just large enough for one person and a fire. From dusk to dawn the watcher shouts, sings and rattles the clapper, to tell the pig, the deer and the elephant that the field has an owner. The pig does not always believe it.',
      stumps: 'Burned black and left standing, since nobody has the strength to grub them and the crop does not mind. Some are still warm.',
      fence: 'Thorn branches piled as high as a man’s waist. It is broken down in three places, each as wide as a boar.',
      millet: 'Kurakkan: a short stiff grass, each stem ending in a brown head curled like a closing hand. It will grow in ash and dust, on one shower, where rice would die in a week.',
      plots: 'A few beds at the edge of the clearing have been cut over and lie in clean ash, waiting for the next rain and for anybody with seed. (PLANT, TEND and HARVEST here.)',
    },
    nodes: ['bintenne_ripe_chena', 'yam_bank', 'wild_cotton', 'deadfall'],
    spawns: [{ creature: 'bintenne_great_boar', max: 2, respawn: 420, if: { time: ['night', 'dusk'] } }, { creature: 'wild_boar', max: 1, respawn: 300 }, { creature: 'hare', max: 1, respawn: 300 }, { creature: 'peafowl', max: 1, respawn: 400 }],
    discover: ['The chena clearings of Ulhitiya', 50],
  },
  {
    id: 'bintenne_park', region: 'bintenne', title: 'The Park Country', terrain: 'plain', xy: [5, 0],
    ambient: ['A herd of spotted deer lifts its heads all together, like one animal with forty necks.', 'Heat comes off the grass in waves, and the far trees swim in it.', 'A peacock gets up almost under your feet and goes off low, trailing six feet of tail.'],
    desc: 'Beyond the last chena the forest opens, and for a day’s walk the country looks as if somebody had laid it out for a great lord’s pleasure: lawns of coarse grass, burned yellow, with single trees standing in them, each in its own pool of shade, and here and there a rock like a grey whale left stranded. It is nobody’s park. Fire made it: the fires that the forest people and the chena people have set every dry season for longer than the dagoba has stood, to bring up green grass for the deer. The deer are here in hundreds, and everything that eats deer is here also. A cart-track of a sort crosses from west to east. The grass on either hand is trodden into lanes, by feet a great deal larger than yours.',
    descNight: 'The grass is grey under the stars, and the single trees stand in it like sentries. Eyes show green at the edge of sight, and are gone. The track goes west and east.',
    exits: {
      west: { to: 'bintenne_chena', stamina: 4 },
      east: { to: 'bintenne_dambana', stamina: 4 },
    },
    details: {
      trees: 'Mostly the three physicians’ trees, aralu, bulu and nelli, with here and there a black-trunked ebony left standing because no fire can touch it. The deer stand under them at noon as cattle stand under oaks.',
      lanes: 'Elephant roads. They go straight from water to water; they are older than any path of men; and the King’s own road follows one for half its length, because nobody could find a better line.',
      rocks: 'Grey, bare and rounded, hot enough at noon to cook on. From the top of one you can see the smoke of the chenas behind you, and before you a line of darker green that does not open again.',
      grass: 'Waist-high where it has not been burned, and sharp enough along the edge to cut a careless hand.',
    },
    nodes: ['maana_grass', 'wood_apple_trees', 'herb_patch', 'berry_bushes', 'kobbe_stand'],
    spawns: [{ creature: 'spotted_deer', max: 2, respawn: 300 }, { creature: 'sambar', max: 1, respawn: 400 }, { creature: 'wild_buffalo', max: 1, respawn: 500 }, { creature: 'peafowl', max: 1, respawn: 400 }, { creature: 'elephant', max: 1, respawn: 900, chance: 0.6 }, { creature: 'bintenne_great_boar', max: 1, respawn: 600, chance: 0.6 }, { creature: 'leopard', max: 1, respawn: 900, chance: 0.4, if: { time: ['night', 'dusk'] } }],
    discover: ['The park country of Bintenne', 55],
  },
  {
    id: 'bintenne_dambana', region: 'bintenne', title: 'Dambana: the Clearing of the Forest People', terrain: 'village', flags: ['safe'], stations: ['fire', 'workbench'], xy: [6, 0],
    ambient: ['A child looks at you round the edge of a hut, and is withdrawn by an unseen hand.', 'The old man turns the stave over, sights along it, and goes on scraping.', 'The yellow hound gets up, turns round twice, and lies down again with its back to you.'],
    desc: 'The track ends at a rise of bare rock with a few huts upon it, and you understand at once that you have come among a different people. The huts are of bark and grass over bent poles, and could be put up in a morning and left without regret in an afternoon. There is no field. There is no temple, no fence, and no dog that barks: a lean yellow hound looks at you, and looks away. Strips of meat are drying on a frame over a slow fire; a bow as tall as a man leans in a doorway; and children who had been making a great noise are suddenly nowhere at all. These are the Vedda, who call themselves the people of the forest, and who were hunting this country when the first king’s ship came to the island. They have come out to its edge, this far and no farther, to meet a world that will not leave them alone. A path goes north to the rock where they shelter in the rains. East, the forest begins.',
    descNight: 'A fire burns on the bare rock, and the people sit round it close together with their bows beside them. Nobody keeps watch, and nobody is surprised to see you. The forest is one wall of noise to the east. Paths go west, north and east.',
    exits: {
      west: { to: 'bintenne_park', stamina: 4 },
      north: { to: 'bintenne_rock_shelter', stamina: 3 },
      east: { to: 'bintenne_deep_forest', stamina: 4 },
    },
    details: {
      huts: 'A frame of saplings bent over and tied, covered with sheets of bark and bundles of grass. Inside there is a hearth, a deerskin, a gourd, and nothing else; the forest is the store-room, and it is never locked.',
      frame: 'Green sticks lashed in a grid at the height of a man’s chest, over a fire that gives more smoke than flame. The meat on it is venison, cut along the grain into strips as long as an arm.',
      hound: 'Yellow, prick-eared, silent, and worth more to its master than anything else he has. A good dog is given with a daughter in marriage, and remembered longer.',
      rock: 'Bare gneiss, hot by day and warm half the night. The people choose it because nothing can come up to it unseen, and because the white ants cannot live in it.',
      bow: 'Taller than its owner, and as thick at the grip as a child’s wrist. He strings it with his foot against the lower limb. You might bend it; you would not hold it.',
    },
    nodes: ['yam_bank', 'deadfall'],
    discover: ['Dambana, at the edge of the Vedda country', 70],
  },
  {
    id: 'bintenne_rock_shelter', region: 'bintenne', title: 'The Rock of the Unapane People', terrain: 'cave', flags: ['safe', 'sacred'], stations: ['fire'], xy: [6, 1],
    ambient: ['The bees can be heard in the cliff overhead, a sound like a far-off waterfall.', 'A woman rakes the embers together on one of the hearths, and lays a single stick across them.', 'A drop falls from the brow of the rock, a long way out from the wall, and makes a small crater in the dust.'],
    desc: 'A cliff of grey gneiss leans out over its own foot, and under the lean there is a floor of dry earth fifty paces long that no rain has touched since the rock was made. A groove has been cut along the brow of the overhang, to turn the drip; under the groove are a few letters in a square old script; and it is plain that monks lived here once, a very long time ago, and went away. The forest people were here before the monks, and are here after them. In the rains the whole clan moves in under the rock: each family has its own hearth-place along the wall, marked by nothing whatever, and never mistaken. The back wall is grey with drawings done in ash. At the dry end, clay seals the mouths of three hollow logs. A path goes down south to the clearing, and a hunters’ way leads east along the foot of the rocks.',
    descNight: 'Firelight moves on the underside of the overhang, forty feet up, and makes the ash-drawings walk. Somebody is singing, low and steady, a song with very few words in it. The clearing is south; the hunters’ way goes east.',
    exits: {
      south: { to: 'bintenne_dambana', stamina: 3 },
      east: { to: 'bintenne_honey_rock', stamina: 4 },
    },
    details: {
      groove: 'A channel a finger deep, cut along the whole brow of the rock, so that the rain runs to the ends and falls clear instead of creeping in along the roof. It is a monk’s device. The forest people have had the benefit of it for two thousand years, and think it a very sensible habit of the rock.',
      drawings: 'Done with a finger dipped in wet ash: a man with a bow; a beast with antlers; a beast with a tail and a row of dots, which may be a leopard; a sun; and a creature all legs that is probably a centipede, since everybody has reason to remember centipedes. The women say that they draw them to pass the time when the rain goes on. The old man says nothing about them at all.',
      logs: 'Each is the hollow trunk of a tree, laid on its side, filled with strips of meat packed in honey, and sealed at the mouth with clay. It is the one thing these people put by. A log opened in the hungry months, when the rain has driven off the game, has kept a family alive.',
      hearths: 'Three stones and a patch of ash, a few paces apart all along the wall. A stranger could not tell one from another. A child of four knows which is his grandmother’s.',
    },
    features: [
      { id: 'inscription', name: 'letters under the drip-ledge', keywords: ['letters', 'inscription', 'script', 'ledge', 'drip-ledge', 'writing'],
        desc: 'A single line of letters cut into the rock under the groove, each as long as a finger, square and plain, of a kind that was already old when the great dagoba was built. Lichen has filled some of them. (READ the letters.)',
        read: 'You cannot read them, and neither can anybody under this rock. But a monk of the dagoba once walked out here to look at them, and the old man’s wife remembers what he said they said, because she thought it so strange a thing to cut in a stone: “The cave of the chief Tissa, son of the chief Abaya, is given to the monks of the four quarters, present and to come.” She adds that the monks of the four quarters have been some time in coming, and that meanwhile the roof is sound.' },
    ],
    discover: ['The rock shelter of the Unapane people', 70],
  },
  {
    id: 'bintenne_honey_rock', region: 'bintenne', title: 'The Honey Cliffs', terrain: 'mountain', xy: [7, 1],
    ambient: ['A scrap of old comb comes spinning down the face of the cliff and breaks on the stones.', 'The whole cliff hums, on one note, like a great bowl that has been struck.', 'A honey-buzzard hangs in front of the rock, considering.'],
    desc: 'The hunters’ way comes out at the foot of a cliff that goes up a hundred feet and then leans out; and under the lean, far beyond the reach of any bear, the rock bees have hung their combs: a row of them, black and half-round, each as long as a man is tall, alive with a slow crawling that makes the whole cliff seem to shiver. This is the bambara, the great bee, which nobody keeps and nobody has ever tamed. The honey is taken in the dark of the moon. A man goes over the edge on a ladder of cane, with a bundle of smouldering leaves and a wooden blade, and hangs in the smoke over nothing, and sings to the bees while he cuts; and what he sings is not addressed to the bees only. The foot of the cliff is littered with fallen wax, and with the tracks of everything that likes sweetness. The way leads back west; a game-path goes down south into the tall forest; and to the east the cliff ends in a ruin of fallen rocks.',
    descNight: 'The cliff is a blackness that blots out half the stars. High up in it a point of red fire swings slowly, like a lamp at a masthead, and a man’s voice comes down, singing. The way goes west; the game-path goes south.',
    exits: {
      west: { to: 'bintenne_rock_shelter', stamina: 4 },
      south: { to: 'bintenne_deep_forest', stamina: 4 },
      east: { to: 'bintenne_lair', stamina: 6, if: { any: [{ questActive: 'bintenne_man_eater' }, { questDone: 'bintenne_man_eater' }] }, blocked: 'East of the honey cliffs the rocks are piled one upon another like a fallen house, with thorn in every gap. You can see no way in among them, and you have been given no reason to look for one.', msg: 'You go in among the fallen rocks by the way the pugs lead: over a slab, under a slab, and down into a hollow where the air does not move.' },
    },
    details: {
      combs: 'Each hangs from the bare rock by its upper edge, a half-moon of wax as thick as a bolster, covered three deep with bees that move all together, in waves, like wind going over a field. The honey is in the top hand’s-breadth, next the rock. The rest is brood and bread.',
      ladder: 'Two canes as thick as a thumb, with rungs of stick knotted between them at every cubit, made fast round a tree at the top of the cliff. A second, thinner cane hangs beside it: that is for the basket.',
      wax: 'Old comb, grey and brittle, trodden into the dust. The bears have turned every stone here looking for better.',
      song: 'The honey-men will tell you that it is sung to the bees, to make them drowsy. If you know them better, they will tell you that it is sung to the dead of their own people, who are thought to live in such rocks, to ask their leave. If you know them very well indeed, they will not tell you anything.',
    },
    nodes: ['bintenne_honey_cliff', 'stone_quarry'],
    spawns: [{ creature: 'sloth_bear', max: 1, respawn: 400 }, { creature: 'bintenne_old_bear', max: 1, respawn: 480 }],
    discover: ['The honey cliffs', 60],
  },
  {
    id: 'bintenne_lair', region: 'bintenne', title: 'The Fallen Rocks', terrain: 'mountain', xy: [8, 1],
    ambient: ['A fly goes round and round in the still air, very loud.', 'Somewhere under the rocks a pebble shifts, and then nothing does.', 'A crow looks down into the hollow from the highest boulder, and does not come any lower.'],
    desc: 'A hollow among boulders the size of houses, floored with sand, shut in on every side and open only to the sky. Nothing grows in it. The sand is patterned all over with one track, going and coming: the pug of a great cat, and beside every fourth print a smear, where a foot has been set down that cannot bear weight. Under the lean of the largest rock there is a bed of dry leaves pressed into a shape; and round it lie things that no deer ever carried: a brass water-pot crushed flat, a woman’s comb, a strip of checked cloth. The air does not move. The only way out is the way you came in, back west over the slabs.',
    exits: { west: { to: 'bintenne_honey_rock', stamina: 6 } },
    details: {
      track: 'Three clean pugs as broad as your hand, and a fourth that drags. Whatever happened to that foot happened a year ago, and has not mended.',
      bed: 'Leaves, pressed flat, and tawny hairs caught among them. It is still warm.',
      comb: 'Horn, with a crescent back, such as the chena women wear in their hair. You leave it where it lies.',
    },
    spawns: [{ creature: 'man_eater', max: 1, respawn: 1800 }],
    discover: ['The lair of the Man-Eater', 80],
  },
  {
    id: 'bintenne_deep_forest', region: 'bintenne', title: 'The Tall Forest', terrain: 'jungle', xy: [7, 0],
    ambient: ['A dry leaf comes down from a great height, turning, and you hear it land.', 'Something large moves parallel to you for a little while, a stone’s throw off, and then does not.', 'A bar of sunlight stands in the green dusk like a pillar, full of small flies.'],
    desc: 'East of the clearing the trees close overhead and the day goes green. This is the old forest, which has never been cut for chena: ebony, satin and halmilla standing a hundred feet without a branch, hung with creepers as thick as cables, over a floor of dry leaves on which a careless foot can be heard for a furlong. There are no paths in it that you would call paths. There are, if somebody shows you how to see them, a great many: a twig bent over, a leaf turned pale side up, a scrape on a root, each saying to those who can read it that a man went this way, and when, and whether he carried meat. Game-paths lead north to the honey cliffs, south to a dry river, and east to a place where the trees thin and the earth is trodden bare. The clearing is back west.',
    descNight: 'There is no night like this one anywhere under an open sky. You cannot see your hand. The forest goes about its business all round you, very busily, and takes no notice.',
    exits: {
      west: { to: 'bintenne_dambana', stamina: 4 },
      north: { to: 'bintenne_honey_rock', stamina: 4 },
      south: { to: 'bintenne_stream_bed', stamina: 4 },
      east: { to: 'bintenne_salt_lick', stamina: 5 },
    },
    details: {
      trees: 'The ebony has a bark like black crocodile-skin, and a heart that sinks in water. The King claims every one of them, and has not the smallest idea how many there are.',
      creepers: 'Looped from tree to tree like the rigging of a ship that has been a long time in harbour. Monkeys use them as roads; so, at need, does the leopard.',
      signs: 'A twig snapped and left hanging, at the height of a man’s hand: he went this way. Two twigs crossed on the path: do not follow. A leaf pinned to a trunk with a thorn: meat is cached here, and is somebody’s. You begin to see them everywhere, and to suspect how many you are missing.',
      floor: 'Dry leaves a hand deep, with the earth of ant-hills showing through them like red rocks in a brown sea.',
    },
    nodes: ['timber_trees', 'ebony_trees', 'kobbe_stand', 'vine_tangle', 'medicinal_grove', 'hollow_bee_tree', 'rattan_thicket'],
    spawns: [{ creature: 'bintenne_old_bear', max: 1, respawn: 600, chance: 0.7 }, { creature: 'bintenne_forest_python', max: 1, respawn: 700, chance: 0.5 }, { creature: 'sambar', max: 1, respawn: 400 }, { creature: 'giant_squirrel', max: 1, respawn: 300 }],
    discover: ['The tall forest of the Vedda', 60],
  },
  {
    id: 'bintenne_stream_bed', region: 'bintenne', title: 'The Dry River', terrain: 'river', xy: [7, -1],
    ambient: ['Bees are drinking at the damp sand of the bend, in a row, like cattle at a trough.', 'A kumbuk leaf as big as a plate comes down on to the sand with a clap.', 'Something has crossed the bed since you last looked: there is a new line of prints, and the edges are still falling in.'],
    desc: 'The game-path drops down a bank of roots on to a river with no water in it: a road of white sand forty paces wide, winding between walls of kumbuk trees whose roots hold up the banks like the fingers of a hand. In the rains this is a torrent. In the dry months it is the best-kept register in Bintenne, for everything that walks comes down to it sooner or later, to dig for water at the bend where the sand stays dark; and whatever comes down writes its name. The forest people bring their sons here to learn their letters. Somebody has been teaching lately: beside one line of marks, three twigs have been laid in the shape of an arrow, which is how the hunters say, read this. The dry bed leads on east. The game-path climbs back north into the forest.',
    descNight: 'The sand is a pale road between black walls of trees. At the bend, something is digging, with a steady scooping sound, and stops when you stop. The bed leads east; the path climbs north.',
    exits: {
      north: { to: 'bintenne_deep_forest', stamina: 4 },
      east: { to: 'bintenne_poacher_camp', stamina: 5 },
    },
    details: {
      bend: 'The elephants dug it, kneeling, with their fore-feet, down to where the sand weeps; and when they have drunk, the deer, the pig, the bear and the bees come in their turn, in an order that nobody has ever seen disputed.',
      kumbuk: 'Great pale trees with a bark that peels like paper. Where a kumbuk stands there is water under the sand, however dry the bed; the forest people dig beside its roots and are never wrong.',
      sand: 'White, fine, and printed all over: the slots of deer, sharp as if cut with a chisel; the round pads of a cat; a peacock’s three-toed arrow; and the dragged line of something with a tail.',
    },
    features: [
      { id: 'tracks', name: 'tracks beside the three twigs', keywords: ['tracks', 'track', 'twigs', 'prints', 'marks', 'spoor', 'line', 'lesson'],
        desc: [
          { if: { flag: 'bintenne_tracks_read' }, text: 'The line of prints goes up the bed and over the bank: broad, in-toed, with the claws set well ahead of the pad. You could not now mistake them for anything else. The three twigs have been taken away; the lesson is over.' },
          { text: 'Three twigs laid like an arrow point at a line of prints going up the bed. They are broad and short, and turned inward at the toes, as a small child walks; each shows five long claws set well ahead of the pad, and the hind foot is long in the heel, almost like the mark of a man walking barefoot on his heels. The line wanders. It stops at an ant-hill as hard as a brick, which has been torn open to its roots; and again under a rock, where a fallen comb has been licked off the stone. Farther on, the bark of a tree is scored in long parallel lines as high as you can reach. (ANSWER what made the tracks.)' },
        ],
        answer: {
          accept: ['bear', 'a bear', 'sloth bear', 'a sloth bear', 'the bear', 'honey bear', 'honey-bear', 'an old bear', 'old bear', 'walaha', 'bears'],
          wrong: 'You say it aloud, to the sand. The twigs go on pointing, with great courtesy. It is not that.',
          flag: 'bintenne_tracks_read',
          solved: [
            { msg: 'A bear. In-toed, long in the heel, with claws like a rake: it walked up the bed last night, broke the ant-hill for the grubs, cleaned the comb off the rock, and sharpened its claws on the tree as it went up the bank. You say so; and from the top of the bank, where you would have sworn there was nobody, a young man’s voice says one word in his own language, which plainly means: yes. Then he comes down, and shows you the rest of the page: which foot was lame, how long ago, and how to tell that the beast was a male and in no hurry. It takes an hour. You will never look at sand in the same way again.',
              roomMsg: '{name} has read something in the sand of the dry river.', xp: 320, skillXp: ['hunting', 300], discover: ['bintenne_sand_read', 'The reading of the sand in the dry river', 70], title: 'Reader of the Sand' },
          ],
        } },
    ],
    nodes: ['deadfall', 'herb_patch', 'yam_bank'],
    spawns: [{ creature: 'bintenne_great_boar', max: 1, respawn: 500 }, { creature: 'spotted_deer', max: 1, respawn: 300 }, { creature: 'jungle_fowl', max: 1, respawn: 300 }, { creature: 'leopard', max: 1, respawn: 900, chance: 0.35, if: { time: ['night', 'dusk'] } }],
    discover: ['The dry river', 50],
  },
  {
    id: 'bintenne_salt_lick', region: 'bintenne', title: 'The Elephants’ Salt-Lick', terrain: 'plain', xy: [8, 0],
    ambient: ['A puff of grey dust goes up from the far side of the hollow, and hangs.', 'A sambar stag comes to the edge of the bare earth, tests the wind for a long time, and steps down to lick.', 'There is a sound like distant thunder, which is somebody’s stomach, and that somebody weighs four tons.'],
    desc: 'The trees draw back from a hollow of bare grey earth an acre across, pitted and scooped like a quarry and trodden as hard as a threshing-floor. The earth is salt. Every creature in the forest comes here to eat it, and the elephants come every evening: forty or fifty of them, the cows and calves together and the big bulls standing off by themselves, kneeling to gouge at the bank with their tusks and blowing the dust over their backs. They are the King’s, every one, as all elephants are; his catchers come for them in the dry weather with tame decoys and ropes of hide. Lately somebody else has been coming, with a gun, and not for live ones. Forty feet up a great tree at the edge of the hollow there is a platform of sticks. The forest lies west; a trampled way leads south into thorn; and east the country opens toward a haze like steam.',
    descNight: 'The hollow is full of great grey shapes that move without any sound but breathing, and a rumble now and then like a cart on a far-off bridge. A calf squeals, and is answered. You stand very still at the edge of it. Ways lead west, south and east.',
    exits: {
      west: { to: 'bintenne_deep_forest', stamina: 5 },
      south: { to: 'bintenne_poacher_camp', stamina: 4 },
      east: { to: 'bintenne_maha_oya', stamina: 6 },
    },
    details: {
      earth: 'Grey, greasy, and bitter on the tongue. The bank on the north side has been dug back into a cave by nothing but tusks, a little every evening for some hundreds of years.',
      bulls: 'They stand apart from the herd and from each other, each under his own tree, swinging one forefoot. Perhaps one in a hundred carries tusks. The rest have none at all; and it is the one in a hundred that the men with guns have come for.',
      catchers: 'The King’s elephant-men come in the dry season with trained cows, slip a noose of deer-hide round a hind leg while the wild one is thinking of other things, and make it fast to a tree. Then they wait, a month if need be, until the beast will take food from a hand. They would call what is done here now a waste, among other things.',
    },
    features: [
      { id: 'platform', name: 'watching platform', keywords: ['platform', 'tree', 'ladder', 'perch', 'machan', 'sticks'],
        desc: 'A floor of sticks lashed in the fork of a great tree, forty feet up, reached by pegs driven into the trunk. The King’s catchers built it to count the herd from, and the forest people use it when they want to look at the world. From it, the whole hollow lies under you like a bowl. (At dusk or by night you could WATCH from the platform.)',
        actions: [
          { verbs: ['watch', 'observe'], if: { time: ['dusk', 'night'] }, else: 'You climb the pegs and look down. In the heat of the day there is little to see: a cow or two dozing on their feet in the shade at the edge of the trees, and a peacock walking across the hollow as if he owned it. The herd comes at evening.', cooldown: 1800,
            do: [{ msg: 'You climb the pegs and lie flat on the sticks, and wait. The light goes yellow, and then grey. First comes one old cow, alone, and stands at the edge of the trees for the length of a prayer with her trunk up, reading the air. Then, as if she had spoken, the forest gives up the rest: cows with calves under them, half-grown bulls jostling, a baby no higher than a table that falls into a hole and is lifted out by three trunks at once. They kneel to the bank and dig. They blow dust. They talk the whole time, in a rumble you feel in the sticks under your chest rather than hear. Last of all a great bull walks in from the east with ivory to his knees, and the others make room for him without looking round. Nobody who has seen this could shoot into it. You stay until you cannot see, and climb down very quietly.',
              roomMsg: '{name} climbs to the watching platform, and lies there a long time.', xp: 140, skillXp: ['hunting', 40], discover: ['bintenne_herd_seen', 'The gathering of the elephants at the salt-lick', 90] }] },
        ] },
    ],
    nodes: ['bintenne_lick_earth', 'maana_grass'],
    spawns: [{ creature: 'elephant', max: 2, respawn: 900 }, { creature: 'tusker', max: 1, respawn: 1800, chance: 0.35 }, { creature: 'sambar', max: 1, respawn: 400 }, { creature: 'spotted_deer', max: 1, respawn: 300 }, { creature: 'bintenne_ivory_poacher', max: 2, respawn: 500, if: { time: ['night', 'dusk'] } }],
    discover: ['The elephants’ salt-lick', 70],
  },
  {
    id: 'bintenne_poacher_camp', region: 'bintenne', title: 'The Camp in the Thorn', terrain: 'forest', stations: ['fire'], xy: [8, -1],
    ambient: ['Flies rise from the empty drying-frame, and settle again.', 'The sail-cloth overhead lifts in a breath of wind and comes down with a flap.', 'A twig cracks in the thorn, and you find that your hand has gone to your weapon.'],
    desc: 'The trampled way ends in a thicket of thorn that has been hollowed out from the inside, like a rotten tooth: a space the size of a room, roofed with a dirty sail-cloth, where men have been living for some weeks without wishing to be found. There is a fire-place of three stones, a frame for drying meat with nothing on it but flies, a litter of powder-papers, and a smell that the forest does not make. Whoever camps here did not come for venison. Against the back of the hollow lies a heap of cut branches. The way goes back north to the salt-lick; the dry river-bed leads off west.',
    descNight: 'A fire burns low under the sail-cloth, and throws the shadow of the thorn outward on every side, like the bars of a cage. The way goes north; the dry river-bed lies west.',
    exits: {
      north: { to: 'bintenne_salt_lick', stamina: 4 },
      west: { to: 'bintenne_stream_bed', stamina: 5 },
    },
    details: {
      'sail-cloth': 'Coast canvas, patched and tarred, with a sail-maker’s mark in one corner. It has come a long way to keep the rain off a hole in a thorn-bush.',
      frame: 'Sticks lashed in a grid over a dead fire. The men who built it have not troubled to dry meat for a week: they have had something better to carry.',
      papers: 'Twists of coarse grey paper, each of which held a charge of powder and a ball. There are a great many of them.',
    },
    features: [
      { id: 'cache', name: 'heap of cut branches', keywords: ['heap', 'branches', 'cache', 'tusks', 'tusk', 'ivory', 'case', 'tin', 'pile'],
        desc: [
          { if: { questDone: 'bintenne_paper_forest' }, text: 'The branches have been thrown aside, and are turning brown. Where the tusks lay there are four long dents in the leaf-mould, with the prints of many bare feet about them: the King’s people have been for their ivory, with a pole and eight men. Nothing else is left here but the flies.' },
          { if: { flag: 'bintenne_book_found' }, text: 'Under the branches lie four tusks, the least of them as long as your arm, sawn off rough at the root and still dark there. The tin case that lay beside them is open and empty. The tusks are the King’s, and a day’s load for eight men; they will lie here until his officer sends for them.' },
          { text: 'Green branches, cut within the week, thrown over something long and pale. Where they have slipped you can see what it is: a tusk; and beyond it another. Something of dull metal shows among the leaves beside them. (You could SEARCH THE HEAP.)' },
        ],
        actions: [
          { verbs: ['search', 'rummage', 'clear'], if: { objectiveOpen: ['bintenne_paper_forest', 'proof'] }, else: 'You lift a branch. Four tusks lie under it, sawn off rough, with a battered case of black tin beside them. It is the King’s business, or his officer’s; and nobody has yet asked you to make it yours.', once: true, done: 'There is nothing more here but the tusks, and those are no load for one person.',
            do: [{ msg: 'You drag the branches off. Four tusks: the least as long as your arm, the greatest a load for two men, every one sawn off rough at the root. You have seen the animals they came from, or their sisters, and you find that you would rather not look for long. Beside them lies a flat case of black japanned tin, with a strap, its lock broken by a blow from a gun-butt: the men who took it hoped for money. What they found, and threw back, is a green notebook swollen with damp. It is full of drawings of flowers. It is also full of something else.', roomMsg: '{name} drags a heap of green branches aside, and stands looking at what is under them.', giveItem: 'bintenne_field_book', setFlag: 'bintenne_book_found', questProgress: ['bintenne_paper_forest', 'proof'], xp: 180 }] },
        ] },
    ],
    fixtures: [
      { id: 'stores', item: 'crate', name: 'powder-box under the sail-cloth', desc: 'A sea-chest of deal, tarred at the seams, with rope beckets: the poachers’ store. They have been living out of it for weeks.', open: true,
        contents: [{ item: 'gunpowder', qty: [1, 2] }, { item: 'lead_balls', qty: [4, 10] }, { item: 'dried_venison', qty: [1, 3], chance: 0.7 }, { item: 'arrack', chance: 0.6 }, { item: 'coir_rope', chance: 0.5 }, { item: 'cartridge_paper', qty: [1, 3], chance: 0.5 }],
        restock: 14400 },
    ],
    nodes: ['deadfall'],
    spawns: [{ creature: 'bintenne_ivory_poacher', max: 2, respawn: 420 }],
    discover: ['The poachers’ camp in the thorn', 60],
  },
  // ─────────────────────────────── The hot wells and the coast track ───────────────────────────────
  {
    id: 'bintenne_maha_oya', region: 'bintenne', title: 'The Seven Hot Wells', terrain: 'plain', flags: ['campable'], xy: [9, 0],
    ambient: ['A bubble comes up through the sand of the nearest well, breaks, and is followed by another.', 'The rags on the bushes stir in the warm air that rises off the water.', 'A litter is set down at the edge of the wells, and four bearers squat beside it to get their breath.'],
    desc: 'A haze stands over a flat of scorched grass; and under it, in a space no larger than a threshing-floor, the earth has seven mouths. Each is a pool a few paces across, walled round at some time with rough stone; each is fed from below, so that the sand at the bottom dances; and no two are of the same heat. In one, frogs live. In another, a pilgrim’s bag of rice will cook while he says his prayers. Nobody knows who walled them. The sick are carried here from as far as the coast, on litters, to be put into the water by degrees; and there is a right order in which to take the wells, which the old attendants taught and the carriers still half remember. Rags are tied to every bush. The track comes in from the west and goes on east to the halting-place of the caravans; a path leads south into the physicians’ forest.',
    descNight: 'Steam goes up white in the starlight from seven places, and a smell of hot stone, with something of eggs in it, lies over the flat. A frog speaks from the nearest well. Ways lead west, east and south.',
    exits: {
      west: { to: 'bintenne_salt_lick', stamina: 6 },
      east: { to: 'bintenne_tavalam_halt', stamina: 4 },
      south: { to: 'bintenne_nilgala', stamina: 5 },
    },
    details: {
      rags: 'Vows. A strip from the garment of somebody sick, tied where the steam will pass through it. Some are new, and some have weathered to grey threads; one hopes that those belong to people who got well, and forgot.',
      haze: 'On a cold morning it stands up like the smoke of a burning village, and can be seen from the caravan track a mile away.',
      walls: 'Rough blocks, laid dry, and furred with a pale crust wherever the water has splashed them. Whoever built them knew which well was which, and made the hottest the deepest.',
    },
    features: [
      { id: 'wells', name: 'seven hot wells', keywords: ['wells', 'well', 'pools', 'springs', 'frog', 'child', 'elder', 'brass', 'rice', 'sand', 'serpent', 'flat stone'],
        desc: [
          { if: { flag: 'bintenne_wells_solved' }, text: 'Seven pools in a ragged ring: FROG, CHILD, ELDER, BRASS and RICE, with the dry SAND well and the SERPENT well, which are let alone. You know the round now as the old attendants knew it, and your body remembers it gratefully.' },
          { text: 'Seven pools in a ragged ring, each with a name that the carriers of the sick still use. The FROG well, where small green frogs sit along the lip and go in with a plop as you come near. The CHILD well, in which a mother will wash an infant. The ELDER well, where old men with stiff joints sit to the chin for an hour, and come out the colour of boiled prawns. The BRASS well, where a pot let down on a string for a little while comes up too hot to hold. And the RICE well, in which a bag of rice is cooked by the time its owner has said his prayers. Two more are not used: the SAND well, which is choked and dry; and the SERPENT well, in whose stones a cobra lives, and is given milk, and left in peace. A flat stone at the edge of the ring is cut with a few lines of writing. (READ the stone. BATHE in a well.)' },
        ],
        read: 'The letters are Tamil, and not very old. A bullock-driver resting by the wells spells them out for you: “Let the body be taught as a child is taught, little by little. Go first where the cold-blooded are at ease. Go last where the grain is softened. Whoever begins at the end will end at the beginning, and be carried home.”',
        sequence: {
          verb: 'bathe', steps: ['frog', 'child', 'elder', 'brass', 'rice'], decoys: ['sand', 'serpent'], flag: 'bintenne_wells_solved',
          progress: 'You let yourself down into the water, and stay until it has stopped feeling like anything at all. When you climb out, the air of Bintenne strikes almost cool.',
          fail: 'It will not do. Whether it is the heat of the water, or the want of it, or the look of what lives among the stones, your body refuses before you are well begun; and you must sit a while in the grass, and start the round again from the beginning.',
          solved: [
            { msg: 'You go into the last well a finger’s breadth at a time, as into a thing that might change its mind, and find to your surprise that you can bear it; that you can sit in it; that after a little the heat stops being outside you at all. The round is done as it was meant to be done: frog, child, elder, brass, rice, each making ready for the next. When you come out, the carriers are looking at you with the respect that is paid to a person who knows the old way of a thing. Every ache you brought into Bintenne has been left in one pool or another, and you feel as if you had been taken apart, washed, and put together by somebody who understood the work.',
              roomMsg: '{name} comes up out of the hottest of the wells, scarlet, and smiling like a fool.', heal: 80, stamina: 100, cure: ['poison', 'bleeding', 'weakened'], status: ['fortified', 1800], xp: 380, discover: ['bintenne_wells_rite', 'The right order of the seven wells', 80], title: 'Bather in the Seven Wells', rumor: '{name} has taken the seven hot wells in the old order, which the carriers of the sick had half forgotten.' },
          ],
        } },
      { id: 'bathing_place', name: 'bathing-place', keywords: ['bathing-place', 'bath', 'bathing', 'steps'], if: { flag: 'bintenne_wells_solved' },
        desc: 'Now that you know the round, the wells are a bath-house to you: a step cut in the wall of each, a flat stone to lay your things on, and all the hot water in the world. (You could SOAK here.)',
        actions: [
          { verbs: ['soak'], cooldown: 900,
            do: [{ msg: 'You take the wells in their order, quickly, as an old hand does, and finish in the hot one with your head against the stones and your eyes shut. A frog sings. Nobody wants anything of you at all.', roomMsg: '{name} soaks in the hot wells with every sign of contentment.', heal: 50, stamina: 80 }] },
        ] },
    ],
    nodes: ['herb_patch', 'clay_bank', 'maana_grass'],
    spawns: [{ creature: 'peafowl', max: 1, respawn: 400 }, { creature: 'hare', max: 1, respawn: 300 }, { creature: 'jackal', max: 1, respawn: 500 }, { creature: 'spotted_deer', max: 1, respawn: 400 }],
    discover: ['The seven hot wells of Maha Oya', 80],
  },
  {
    id: 'bintenne_tavalam_halt', region: 'bintenne', title: 'The Halting-Place of the Caravans', terrain: 'road', flags: ['safe', 'campable', 'bank'], stations: ['fire'], xy: [10, 0],
    ambient: ['A bullock gets to its feet, shakes its bell, and is told in Tamil to lie down again.', 'Somebody is frying salt fish with chillies, and the smoke of it makes the whole grove cough.', 'A driver goes along the ring of bags, counting them with a stick, as he has done at every halt since the coast.'],
    desc: 'Under a grove of tamarinds planted by some forgotten benefactor, the pack-bullock caravans of the coast make their last halt before the forest. Sixty or eighty bullocks lie chewing in a ring, each with its pair of bags stacked beside it. The drivers, who are Moormen of Batticaloa, cook in a row of three-stone fire-places as old as the trees; and a trader of their people keeps a shed here the year round, to buy what comes out of the forest and to sell what goes in. From this place it is four days east to the lagoon of Batticaloa, where there is an English fort and a collector; so that this grove is, in a manner of speaking, the edge of two kingdoms, though neither has ever put up so much as a post to say so. The track goes back west, to the hot wells.',
    descNight: 'The fires are in a row, and the bullocks are a ring of horns and slow breathing round them. A driver is telling a story in Tamil, and at each pause the others say “um”, to show that they are awake. The track goes west.',
    exits: { west: { to: 'bintenne_maha_oya', stamina: 4 } },
    details: {
      bullocks: 'Small, humped, and patient, each branded on the flank with its owner’s mark. A bullock carries a hundredweight and a half, in two bags, and has opinions about more.',
      bags: 'Going in: salt, salt fish, cotton cloth, coconuts and a little copper. Coming out: wax, honey, deer-horn, hides and areca. The same bags serve for both, and smell of everything.',
      track: 'East it goes on, four days through forest that belongs to nobody, to the Batticaloa lagoon. You have no business on the coast today; and the drivers say that the road wants a caravan’s numbers, for the elephants.',
      shed: 'Posts, a thatch, and a floor of beaten earth raised a foot above the ground. A beam-scale hangs from the ridge-pole, and under it sits the only man within forty miles who will tell you what a thing is worth in money.',
    },
    nodes: ['tamarind_tree', 'deadfall'],
    discover: ['The caravan halt on the Batticaloa track', 60],
  },
  {
    id: 'bintenne_nilgala', region: 'bintenne', title: 'Nilgala: the Physicians’ Forest', terrain: 'plain', xy: [9, -1],
    ambient: ['A ripe fruit drops through the leaves and bounces in the grass.', 'The air has a sour, clean smell, like a medicine-chest left open.', 'Something has been turning over the fallen fruit with a long snout: the grass is ploughed in a wandering line.'],
    desc: 'South of the hot wells the ground rises into low hills covered with a wood unlike any other in the island: small grey trees standing well apart, in grass, like an orchard that has been let go. It is an orchard, of a kind. These are the aralu, the bulu and the nelli, the three fruits with which every prescription in the Sinhalese books begins; and they grow here together over forty square miles, by nobody’s planting. The King’s physicians send for them every year. So do the monks, and the village doctors, and the bears, who do not trouble about the dose. In the season the ground under the trees is covered with fruit. The path goes back north to the wells.',
    descNight: 'The little trees stand in the starlight like a congregation. Something is eating, not far off, with a great deal of noise and no manners. The path goes north.',
    exits: { north: { to: 'bintenne_maha_oya', stamina: 5 } },
    details: {
      trees: 'None is taller than a house, and each stands by itself in its own circle of grass, as if it had been asked to keep its distance. The fires that sweep the grass every year go round them and do them no harm.',
      fruit: 'Aralu, wrinkled and yellow; bulu, round and grey as a musket-ball; nelli, pale green and sour. The physicians dry them, and the dose is by weight. The bears eat them where they fall, and the dose is until they can hold no more.',
      hills: 'Low, rounded and open, with a rock on every crest. From the top of one you can see the steam of the wells to the north, and southward a blue wall that is Uva.',
    },
    nodes: ['bintenne_myrobalan_grove', 'medicinal_grove', 'snakeroot_bank', 'herb_patch', 'neem_tree'],
    spawns: [{ creature: 'sloth_bear', max: 1, respawn: 400 }, { creature: 'bintenne_old_bear', max: 1, respawn: 600 }, { creature: 'spotted_deer', max: 1, respawn: 300 }, { creature: 'peafowl', max: 1, respawn: 400 }, { creature: 'russells_viper', max: 1, respawn: 500 }],
    discover: ['Nilgala, the physicians’ forest', 60],
  },
];

const nodes: NodeDef[] = [
  {
    id: 'bintenne_honey_cliff', name: 'the honey cliff', keywords: ['cliff', 'honey', 'comb', 'combs', 'bees', 'bambara', 'ladder', 'rock'],
    desc: 'A hundred feet of overhanging rock, streaked black with the wax of generations, where the combs of the rock bee hang in a row. A ladder of cane has been made fast to a tree at the top.',
    verb: 'climb', skill: 'climbing', difficulty: 16, tool: 'smoker', stamina: 12, time: 6, charges: [4, 6], respawn: 1500, xp: 16,
    yields: [{ item: 'honey_comb', qty: [1, 2] }, { item: 'beeswax', qty: 1, chance: 0.6 }],
    success: 'You go over the edge with the smoke-pot swinging below you, and down the cane ladder into a roar. The smoke rolls up under the comb, and the bees pour off it like water off a rock. You cut along the top, where the honey is, and the slab comes away into the basket, dripping, as heavy as a child.',
    fail: 'The wind takes your smoke the wrong way. You hang on the cane with your face in your elbow while several hundred bees explain the matter to you, and then you come up again, a good deal faster than you went down.',
    hazard: { chance: 0.15, do: [{ msg: 'The ladder turns on its canes, and swings you in against the rock under the comb. For a moment you are inside the swarm.', damage: 12 }] },
  },
  {
    id: 'bintenne_ripe_chena', name: 'the ripe kurakkan', keywords: ['kurakkan', 'millet', 'chena', 'crop', 'grain', 'heads', 'field'],
    desc: 'Between the black stumps the kurakkan stands waist-high and rust-brown, each head curled like a closing hand.',
    verb: 'harvest', skill: 'farming', difficulty: 10, tool: 'sickle', stamina: 5, time: 4, charges: [9, 13], respawn: 600, xp: 9,
    yields: [{ item: 'kurakkan', qty: [1, 2] }],
    success: 'You take the heads one at a time between finger and blade, as the women do, leaving the green ones for next week, and drop them into the fold of your cloth. It is slow. It is meant to be: a chena is reaped six times, not once.',
    fail: 'You cut a handful of straw and shake most of the grain on to the ground. A dozen small brown birds are very much obliged to you.',
  },
  {
    id: 'bintenne_myrobalan_grove', name: 'the three-fruit trees', keywords: ['aralu', 'nelli', 'bulu', 'trees', 'tree', 'fruit', 'fruits', 'grove', 'three-fruit'],
    desc: 'Small grey trees stand apart in the grass, and the ground under them is scattered with fallen fruit: wrinkled yellow aralu and pale green nelli.',
    verb: 'gather', skill: 'foraging', difficulty: 12, stamina: 4, time: 4, charges: [7, 10], respawn: 600, xp: 10,
    yields: [{ item: 'aralu_nut', qty: [1, 2] }, { item: 'bintenne_nelli', qty: [1, 3], chance: 0.8 }],
    success: 'You go from tree to tree, taking the sound fruit from the grass and leaving what the bears and the ants have already claimed.',
    fail: 'Everything under this tree has been trodden, bitten or carried half-way down an ant-hole. You come away with sour fingers and nothing else.',
  },
  {
    id: 'bintenne_lick_earth', name: 'the salt earth', keywords: ['earth', 'salt', 'lick', 'bank', 'clods', 'crust', 'nitre'],
    desc: 'Where tusks have broken the bank, the grey earth lies in loose clods, and a white crust has sweated out of them in the sun.',
    verb: 'dig', skill: 'mining', difficulty: 14, tool: 'shovel', stamina: 7, time: 5, charges: [3, 5], respawn: 1200, xp: 11,
    yields: [{ item: 'clay', qty: [1, 2] }, { item: 'saltpetre', qty: 1, chance: 0.45 }],
    success: 'You break out a basket of the grey clods from under the bank, where the herd has loosened them, and pick over the heap for the white crust that the powder-makers pay for. The rest is good potter’s earth, if a little bitter.',
    fail: 'You dig where the herd has dug before you, and find that the herd has had the best of it. What you turn up is only earth.',
  },
];

const recipes: RecipeDef[] = [
  {
    id: 'bintenne_r_honey_meat', name: 'honey-cured venison', skill: 'cooking', rank: 0, category: 'Larder', learned: true,
    inputs: [['venison', 2], ['honey_comb', 1]], output: 'bintenne_honey_meat', qty: 3, time: 5, xp: 14,
    desc: 'Venison cut along the grain into strips, dried a day over smoke, and packed down in wild honey until no air can come at it: the forest people’s one way of keeping meat, and a better one than salt.',
  },
  {
    id: 'bintenne_r_talapa', name: 'kurakkan talapa', skill: 'cooking', rank: 0, category: 'Pot dishes', station: 'fire', tools: ['pot'],
    inputs: [['kurakkan', 1]], output: 'bintenne_talapa', qty: 3, time: 4, xp: 8,
    desc: 'Millet pounded to flour and stirred into boiling water until the spoon stands up in it, then rolled into balls with a wet hand.',
  },
  {
    id: 'bintenne_r_arrow_blade', name: 'iron arrow-blades', skill: 'smithing', rank: 0, category: 'Tools and ironware', station: 'forge', tools: ['hammer'],
    inputs: [['iron_ingot', 1]], output: 'bintenne_arrow_blade', qty: 6, time: 5, xp: 14,
    desc: 'A bar of soft iron drawn down, cut into lengths, and each length beaten out thin to a leaf with a long tang: the blade that the smiths of Hasalaka lay on the barter stone.',
  },
  {
    id: 'bintenne_r_triphala', name: 'three-fruit decoction', skill: 'alchemy', rank: 10, category: 'Decoctions', station: 'fire', tools: ['pot'],
    inputs: [['aralu_nut', 2], ['bintenne_nelli', 2], ['honey_comb', 1]], output: 'bintenne_triphala', qty: 2, time: 6, xp: 18,
    desc: 'The physicians’ fruits crushed, boiled in three waters until one remains, and sweetened with wild honey.',
  },
];

export const pack: ContentPack = {
  regions: [region],
  rooms,
  items,
  creatures,
  nodes,
  recipes,
  npcs: bintennePeople,
  quests: bintenneQuests,
  projects: [
    {
      id: 'bintenne_dagoba_white', name: 'The Whitening of the Great Dagoba', room: 'bintenne_dagoba',
      desc: 'The plaster has fallen from the whole north side of the great dagoba of Mahiyangana, grass grows on the shoulder of the dome, and a fig has its roots in the spire. No king has mended it within living memory, and the present one has never seen it. The monks have the will, and the village has the hands; but lime, cane, rope and stone must come from somewhere, and there is merit in the bringing.',
      needs: [{ item: 'chunam', qty: 30 }, { item: 'lime_mortar', qty: 12 }, { item: 'bamboo_pole', qty: 24 }, { item: 'coir_rope', qty: 10 }, { item: 'cut_stone', qty: 12 }],
      labor: 340, flag: 'bintenne_dagoba_restored',
      site: 'On the north side of the dome the plaster has fallen away in sheets, showing brick the colour of dried blood, and grass grows on the shoulder. A scaffolding of bamboo has been begun against it and left at the height of a man, with a few pots of lime standing under a mat. (PROJECTS)',
      done: 'The dome is whole again, and limewashed from the terraces to the spire: so white that at noon it cannot be looked at. They say that it can be seen from the top of the two thousand steps.',
      complete: 'The Great Dagoba of Mahiyangana is white again! The last basket of lime went up the scaffolding at sunrise; the spire has been washed by a man hanging in a sling of cane; and the forest people have come in from Dambana to walk three times round it with their bows on their shoulders, as their fathers did for the kings.',
      rewards: { xp: 700, coins: 100, rep: [['sangha', 6], ['kandy', 3]], title: 'Whitener of the Great Dagoba' },
    },
  ],
  events: [
    {
      id: 'bintenne_honey_month', name: 'The Honey Moon of Bintenne', kind: 'competition', region: 'bintenne',
      desc: 'In the dry months, at the dark of the moon, the combs of the rock bee are full; and every cliff in Bintenne has a man on it at night, swinging in the smoke on a ladder of cane. The forest people cut for themselves and for the King’s tribute, and the villages for the caravans. Every comb brought down from any rock or tree of the low country is counted to the one who cut it.',
      schedule: { everyDays: 6, offset: 1, hour: 6, hours: 12 },
      start: 'The moon is dark, and smoke is going up from every cliff in Bintenne: the Honey Moon has begun! Every comb cut in the low country before nightfall is counted to its cutter.',
      end: 'The honey-men are coming down off the rocks with their eyes swollen shut and their baskets full. The Honey Moon is over; the bees may build again.',
      score: { type: 'gather', target: 'honey_comb', mode: 'sum', label: 'combs of honey cut', region: 'bintenne', min: 6 },
      prizes: [
        { rank: 1, coins: 380, items: [['bintenne_cane_ladder', 1]], title: 'First Climber of the Honey Rocks', xp: 560 },
        { rank: 2, coins: 190, items: [['bintenne_honey_meat', 4]], xp: 320 },
        { rank: 3, coins: 100, xp: 200 },
      ],
      participation: { xp: 50 },
      gossip: ['A honey-man of Dambana cut eleven combs from one rock last dark moon, and was stung so that his own dog did not know him.', 'The bears know the season as well as we do. Go to the cliffs with company, or with a gun.', 'The King takes his tribute of Bintenne in wax. Without the bees of this country there would not be a candle in the Temple of the Tooth.'],
    },
    {
      id: 'bintenne_vedi_perahera', name: 'The Procession of the Forest People', kind: 'festival', region: 'bintenne',
      desc: 'Once in the season the Vedda come in from the forest to Alutnuwara, as they have done since before there were kings to see it: the men in a long file with their bows on their shoulders and poles in their hands, led by their old men, to walk three times round the great dagoba and strike the ground before the house of Saman. It is the oldest procession in the island. Nobody commands it; nobody has ever known it to fail.',
      schedule: { everyDays: 9, offset: 5, hour: 15, hours: 9 },
      start: 'Drums are beating at Alutnuwara, and a long file of men with bows on their shoulders is coming in along the chena track: the Procession of the Forest People has reached the great dagoba.',
      end: 'The forest people have struck their poles on the ground before the god for the last time, and gone back along the chena track without looking behind them. The procession is over.',
      mods: { xp: 1.1 },
      gossip: ['They say the Buddha himself made over this country to the forest people’s god when he drove the demons out; so it is theirs to walk round, and ours to watch.', 'Did you see the old man who led them? He did not look at the Korala once. He looked at the dagoba, and at the trees.', 'The Moormen sell a great many blue beads on procession day. It is the one day in the year the forest comes shopping.'],
    },
    {
      id: 'bintenne_coast_caravan', name: 'The Great Caravan from the Coast', kind: 'market', region: 'bintenne',
      desc: 'Twice in the season a caravan of three hundred bullocks comes up from Batticaloa with the salt for half the King’s country, and goes back loaded with whatever Bintenne has to sell. For a day the Moormen will buy any hide that is offered them, and are not particular about the price.',
      schedule: { everyDays: 5, offset: 2, hour: 7, hours: 10 },
      start: 'Three hundred bullock-bells are ringing on the Batticaloa track: the Great Caravan is in from the coast, and wants a return load. Hides of every kind are fetching more than they should, anywhere in Bintenne.',
      end: 'The Great Caravan has loaded and gone east, with its bells and its dust. The traders of Bintenne have remembered that they are poor men.',
      score: { type: 'sell', target: 'tag:hide', mode: 'sum', label: 'hides sold', region: 'bintenne', min: 6 },
      prizes: [
        { rank: 1, coins: 340, items: [['old_arrack', 1]], title: 'Purveyor to the Great Caravan', xp: 460 },
        { rank: 2, coins: 180, xp: 280 },
        { rank: 3, coins: 95, xp: 170 },
      ],
      participation: { xp: 40 },
      mods: { sell: 1.15 },
      gossip: ['The coast will take every deer-hide we can send. They make shoes of them for the English soldiers, who wear out a pair in a month.', 'Sell your hides while the caravan is in. Tomorrow the Moormen will weigh them wet and price them dry.'],
    },
  ],
};
