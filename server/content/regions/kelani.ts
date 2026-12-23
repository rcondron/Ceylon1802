import type { ContentPack, CreatureDef, ItemDef, NodeDef, RecipeDef, RegionDef, RoomDef } from '../../engine/types';
import { creature } from '../core/creatures';
import { food, item, weapon, wear } from '../kit';
import { kelaniPeople, kelaniQuests } from './kelani_people';

/**
 * The Kelani Valley, 1802: the great river of the low country, followed up from the ferry
 * above Colombo to the thorn-gate of the Kandyan kingdom. A temple the Portuguese pulled down
 * and a king put back, timber rafts, a Dutch fort on a bluff, plumbago pits, kitul palms, and
 * the jungle-grown ruins of Sitawaka, the city of the Lion King. Here a traveller learns the
 * axe, the pick, the gun and the gem-basket, and first sees the frontier.
 */

const region: RegionDef = {
  id: 'kelani',
  name: 'The Kelani Valley',
  desc: 'The great river of the low country, from the ferry above Colombo to the thorn-gate of the King’s country: a temple raised again from its ruins, rafts of timber on the brown water, a Dutch fort on a bluff, and the lost city of Sitawaka under the jungle.',
  level: [5, 10],
  climate: 'wet',
  faction: 'crown',
  infirmary: 'kelani_kaduwela',
  ambient: [
    'A flight of green parakeets goes over, shrieking, and is gone.',
    'The air is heavy and sweet with wet earth; rain is never far off in this valley.',
    'Cicadas start up all at once, as if at a signal, and the whole valley rings with them.',
    'A hawk-eagle hangs on the warm air above the tree-tops, turning its head from side to side.',
    'Thunder mutters somewhere over the hills to the east, where the King’s country begins.',
    'A jungle crow lands near you, considers your belongings, and thinks better of it.',
  ],
};

const beast = ['beast'];

const creatures: CreatureDef[] = [
  creature('kelani_kessler', 'Sergeant Kessler', 11, 'boss', 'A big, fair, pock-marked man in the wreck of a blue coat with yellow facings: a Swiss of the old de Meuron regiment, who sold his service to three flags in turn and then to none. He carries a short heavy hanger and a pistol, and he has not lasted six years in these ruins by being slow with either.',
    {
      article: '', keywords: ['kessler', 'sergeant', 'swiss', 'deserter'], tags: ['human'], damageType: 'slash', armor: 4, tough: 2.1, worth: 4, coins: [90, 180],
      attacks: [
        { name: 'hanger cut', dmg: [9, 17], type: 'slash', status: ['bleeding', 20, 0.3], msg: '{creature} cuts backhanded at {target} with his hanger' },
        { name: 'pistol shot', dmg: [13, 22], type: 'shot', weight: 0.35, msg: '{creature} jerks a pistol from his sash and fires at {target}' },
        { name: 'boot', dmg: [6, 11], type: 'crush', weight: 0.5, status: ['stunned', 3, 0.3], msg: '{creature} drives a boot into {target}' },
      ],
      loot: [{ item: 'kelani_kesslers_hanger' }, { item: 'kelani_meuron_gorget', chance: 0.5 }, { item: 'paper_cartridge', qty: [4, 8] }, { item: 'arrack', qty: [1, 2] }],
      nocorpse: true,
      arrive: 'A whistle sounds among the broken pillars, and a big man in a blue coat steps out with a hanger in his hand. “Visitors,” he says, in an accent you cannot place. “I do not like visitors.”',
      death: 'Kessler goes down on one knee, tries to rise, and cannot. “Three flags,” he says thickly. “And killed by nobody at all.” Then he pitches forward among the stones of a king’s floor, and lies still.',
    }),
  creature('kelani_grey_boar', 'the Grey Boar', 8, 'aggressive', 'An old boar the height of a calf, grey as ash along the spine, with one tush broken off short and the other as long as a sickle. The Mulleriyawa people say it has been eating their paddy since their fathers were boys, and that musket balls only make it thoughtful.',
    {
      article: '', keywords: ['boar', 'grey', 'pig', 'hog'], tags: [...beast, 'game'], damageType: 'pierce', armor: 3, tough: 1.7, worth: 2.5,
      attacks: [
        { name: 'gore', dmg: [7, 14], type: 'pierce', status: ['bleeding', 20, 0.3], msg: '{creature} hooks upward at {target} with its long tush' },
        { name: 'charge', dmg: [8, 13], type: 'crush', status: ['stunned', 2, 0.2], msg: '{creature} comes through the paddy like a cart downhill and slams into {target}' },
      ],
      loot: [{ item: 'boar_meat', qty: [2, 4] }, { item: 'boar_tusk', qty: 2 }], skin: [{ item: 'boar_hide', qty: 2 }],
      arrive: 'The paddy at the edge of the field is moving against the wind. Something big is coming through it.',
      death: 'The Grey Boar staggers, sits down like a tired dog, and rolls over in the mud with a long sigh.',
    }),
  creature('kelani_leaf_monkey', 'purple-faced leaf monkey', 2, 'passive', 'A long-tailed black monkey with a white ruff of whiskers and a solemn dark face, sitting high in the canopy and stripping leaves with the air of a magistrate reading a petition.',
    { keywords: ['monkey', 'wandura', 'langur'], tags: beast, damageType: 'bite', protected: 'The monks at Kelaniya feed these, and nobody in the valley will eat with a man who kills one. The monkey looks down at you gravely, and you lower your hand.' }),
];

const items: ItemDef[] = [
  // Eating and drinking
  food('kelani_polos_curry', 'bowl of polos curry', 0.5, 6, 13, 'Young jak-fruit cooked dark and slow with roasted spices until it is as rich as meat, ladled over rice in a plantain-leaf cup. It is what the rest-houses of the river road feed to carters, and carters know.', { article: 'a' }),
  // Arms and gear
  weapon('kelani_raft_pole', 'raftsman’s pole', 'polearms', [4, 9], 'crush', 3.1, 3.5, 48, 'A ten-foot bamboo shod with an iron spike and a hook, for fending rafts off rocks and crocodiles off rafts. The men of the Timber Reach are said to be able to pick a mango with one.', { level: 5, w: { twoHanded: true } }),
  weapon('kelani_kesslers_hanger', 'Kessler’s hanger', 'blades', [7, 14], 'slash', 2.5, 2.3, 760, 'A short, heavy, slightly curved infantry sword with a brass hilt, notched along the back from use as a camp tool. The blade is engraved, very small, RÉGIMENT DE MEURON, and under it someone has scratched three flags and struck each one through.', { level: 10, unique: true, article: '', keywords: ['hanger', 'sword', 'kessler'] }),
  wear('kelani_meuron_gorget', 'de Meuron gorget', 'neck', 2, 0.3, 340, 'A crescent of gilt brass worn at the throat by officers of the Swiss regiment that garrisoned Colombo for the Dutch and then changed masters for arrears of pay. Kessler was never an officer. He seems to have felt he should have been.', { unique: true, bonus: { presence: 1 }, keywords: ['gorget'] }),
  wear('kelani_tappers_belt', 'tapper’s belt', 'waist', 0, 0.5, 70, 'A broad belt of plaited kitul fibre with loops for a knife and a sap-pot, polished black by twenty years of one man’s sweat. A climber wearing it leans back into nothing with perfect confidence.', { skillBonus: { climbing: 3 } }),
  wear('kelani_hunters_bracelet', 'elephant-hair bracelet', 'wrist', 0, 0.02, 60, 'Three black hairs from an elephant’s tail, knotted into a ring. The hunters of the valley say it lends a man the beast’s patience, and its luck with leopards.', { article: 'an', skillBonus: { hunting: 2, stealth: 1 } }),
  wear('kelani_naga_amulet', 'Naga-king amulet', 'neck', 0, 0.05, 220, 'A disc of old bronze no bigger than a thumbnail, cast with a seven-hooded cobra rearing over an empty seat. It was left under the offering-stone at Kelaniya for whoever could name what the serpent kings gave up.', { unique: true, bonus: { willpower: 1 }, skillBonus: { lore: 3 }, keywords: ['amulet', 'naga'] }),
  wear('kelani_lion_signet', 'signet of the Lion King', 'finger', 0, 0.05, 900, 'A heavy ring of red gold, its bezel cut with a lion holding a sword. It sealed the orders of Rajasinha of Sitawaka, who drove the Portuguese back to the walls of Colombo and died of a bamboo splinter in his foot. It is too big for any finger you have, and you find yourself wearing it anyway.', { unique: true, bonus: { presence: 2 }, skillBonus: { diplomacy: 3 }, keywords: ['signet', 'ring'] }),
  // Things carried for other people
  item('kelani_lancet_case', 'surgeon’s lancet case', 'misc', 0.4, 0, 'A flat case of worn green leather holding two lancets, a square of lint and a dozen ivory points, each tipped with a dried brown speck and wrapped in a twist of paper. Mr. Lourensz handles it as if it held the Regalia.', { bound: true, keywords: ['case', 'lancet', 'lancets'] }),
  item('kelani_areca_tally', 'carriers’ tally-cord', 'book', 0.1, 0, 'A length of coir cord knotted at intervals, with a strip of palm-leaf tied to it, scratched over in a carrier’s rough hand. It was lying among the gunny sacks in the ruins of Sitawaka.', { bound: true, keywords: ['tally', 'cord', 'tally-cord'],
    read: 'The knots are easy to count. Forty: “taken up at Ruwanwella, forty amunams, for Cassim Lebbe of Hanwella.” Then four, set apart, with a mark pressed into a dab of clay, a flat cap and a staff: “paid at the thorn-gate, the King’s tenth.” Then thirty-six: “passed the gate.” The Kandyans took their duty and let the load go by. Whoever emptied these sacks, it was done on this side of the frontier.' }),
  item('kelani_ensigns_chit', 'Ensign’s chit', 'book', 0.05, 0, 'A page torn from an order-book and signed with a flourish that has not quite made up its mind.', { bound: true, article: 'an', keywords: ['chit', 'paper'],
    read: 'Hanwella Post.; The bearer has brought in intelligence of the first consequence respecting the frontier, at some hazard, and is to be assisted by all persons in the pay of Government.; H. Fenwick, Ensign, 51st Regt.' }),
  item('kelani_gate_leave', 'talipot leaf of leave', 'book', 0.05, 0, 'A strip of talipot palm-leaf, written on with a stylus and rubbed with lamp-black, and tied with a thread of the King’s colours.', { bound: true, keywords: ['leaf', 'leave', 'talipot', 'pass'],
    read: 'In round Sinhala letters: “By the word of the Disawa of the Three Korales, given at the thorn-gate of Sitawaka. The bearer told the truth when a lie would have paid better. Let the watchers at the gates of the King’s country look at this face and remember it.”' }),
  // Things found only here
  item('kelani_silver_trident', 'silver trident of Bhairava', 'treasure', 0.4, 480, 'A trident a span long, of dark old silver, its three tines worn smooth by generations of thumbs. It was made to stand before a god who was never brought to his temple, and it has waited under the plinth of Berendi Kovil for two hundred years.', { unique: true, keywords: ['trident', 'trisula'] }),
  item('kelani_gaja_mutu', 'gaja-mutu', 'treasure', 0.05, 650, 'A dull, yellowish, perfectly round stone the size of a marble, heavier than it should be and faintly warm. The hunters say that once in a thousand years a pearl forms in the forehead of a great tusker, and that the man who carries it cannot be trampled. This is either that, or the reason somebody believed it.', { unique: true, keywords: ['pearl', 'gaja-mutu', 'gajamutu', 'stone'] }),
  item('kelani_sitawaka_fanam', 'gold fanam of Sitawaka', 'treasure', 0.01, 36, 'A scrap of gold no bigger than a lentil, struck with a lion so small you must tilt it to the light. It is the money of a kingdom that lasted seventy years and frightened the Portuguese for all of them.', { stack: 50, keywords: ['fanam', 'coin', 'gold'] }),
  item('kelani_rusted_hilt', 'rusted rapier hilt', 'treasure', 0.6, 55, 'The cup-hilt of a Portuguese sword, eaten to brown lace, with a hand’s breadth of blade still in it. Whoever carried it to Mulleriyawa in 1559 did not carry it home.', { keywords: ['hilt', 'rapier'] }),
];

const rooms: RoomDef[] = [
  // ─────────────────────────────── The ferry and the temple ───────────────────────────────
  {
    id: 'kelani_ferry', region: 'kelani', title: 'The Kelani Ferry', terrain: 'road', flags: ['water'], fish: 'river', xy: [0, 0],
    ambient: ['The ferry creaks out along its hawser, loaded to the planks with pilgrims and one unwilling bullock.', 'Washerwomen slap wet cloth on the river stones, in a rhythm like slow applause.', 'A kingfisher goes down the bank, a streak of blue too bright to be a real colour.'],
    desc: 'The road from Colombo comes down through plantain gardens to the bank of the Kelani, here two hundred yards wide, brown, and sliding seaward with deceptive calm. A ferry of two canoes lashed under a deck of planks plies across on a coir hawser to the north bank, where the white dome of the great temple shows above the palms. Bullock carts wait their turn in the shade; women beat washing on the stones. The fishing here is spoken well of, and a baited line would prove it. The road to Colombo runs west, the ferry crosses north, and a cart-track follows the south bank east, up-river.',
    descNight: 'The river is a wide darkness with a sound in it. A lantern swings on the ferry, moored for the night against the bank, and across the water a single lamp burns high up where the temple must be. The road runs west to Colombo; the cart-track follows the bank east.',
    exits: {
      north: { to: 'kelani_temple', msg: 'You step onto the ferry among the pilgrims. The ferryman leans on the hawser, hand over hand, and the double canoe crabs out across the brown water. Half-way over, the whole white temple stands up out of the palms at once.' },
      east: 'kelani_river_road',
    },
    details: {
      ferry: 'Two dug-out hulls with a platform between: a paruwa. It will carry a loaded cart, though the bullocks never believe it.',
      hawser: 'Coir rope as thick as your wrist, stretched bank to bank and black with tar. The ferryman pulls the boat along it against the push of the river.',
      carts: 'Hooped carts roofed with plaited palm-leaf, loaded with areca, jaggery and plantains for the Colombo bazaars.',
      river: 'Brown as strong tea and wider than it looks. Things come down it from the hills: logs, drowned buffaloes, whole floating islands of weed.',
    },
    nodes: ['deadfall'],
    spawns: [{ creature: 'water_monitor', max: 1, respawn: 300 }, { creature: 'land_crab', max: 2, respawn: 240 }],
    discover: ['The Kelani Ferry', 15],
  },
  {
    id: 'kelani_temple', region: 'kelani', title: 'The Temple of Kelaniya', terrain: 'village', flags: ['safe', 'sacred'], xy: [0, 1],
    ambient: ['A line of pilgrims in white files round the dagoba, each with a tray of jasmine.', 'Somewhere inside the image-house a brush taps three times on the rim of a paint-pot.', 'The bo-tree stirs, and all its thousand leaves turn over together with a sound like rain.'],
    desc: 'Above the ferry steps the temple stands in a wide court of raked sand: a dagoba shaped like a heap of winnowed rice, lime-white against the palms, and beside it a long image-house whose walls are being painted again after two hundred years of ruin. The Portuguese pulled this place down stone by stone and built a church of the pieces; the King in Kandy sent money to raise it again, and the Dutch, for a wonder, let him. A bo-tree spreads over the wall, hung with rags of prayer. By the dagoba steps lies an old offering-stone with letters cut round its edge. The ferry is down the steps to the south.',
    descNight: 'The dagoba floats in the dark like a low moon. Oil lamps burn in a ring round its base, and the sand of the court is cool and marked with the day’s thousand footprints. The ferry steps go down to the south.',
    exits: { south: { to: 'kelani_ferry', msg: 'You go down the worn steps to the water, and the ferry carries you back across the river.' } },
    details: {
      dagoba: 'Solid brick under the lime-wash, they say, and older than anyone can prove. Its shape is called dhanyakara: the heap of paddy.',
      'bo-tree': 'A sacred fig, every branch tied with strips of white cloth. Each strip is a vow, or a child with fever, or a son at sea.',
      court: 'River sand, raked every morning into long curved lines that the pilgrims’ feet rub out by noon.',
      'image-house': 'Long, low and tiled. Inside, a scaffold of bamboo stands against a wall where gods, kings and demons are coming back out of the plaster in red, yellow and black.',
    },
    features: [
      { id: 'offering_stone', name: 'offering-stone', keywords: ['offering-stone', 'stone', 'offering', 'slab', 'letters', 'riddle'],
        desc: [
          { if: { flag: 'kelani_throne_solved' }, text: 'A slab of black stone by the dagoba steps, hollowed by centuries of flowers. The little cavity beneath its lip is empty now, and somebody has laid a fresh lotus across it.' },
          { text: 'A slab of black stone by the dagoba steps, hollowed on top by centuries of flowers. Letters run round its edge, cut so long ago that the corners have gone soft. Under the lip, at the north side, there is a seam that no mason left by accident. (You could READ it, and ANSWER it.)' },
        ],
        read: '“Two kings of the serpent people made war for me, uncle against nephew, and the waters stood up to watch. The Teacher came through the air, and both gave me up who had each wanted me for himself; and he sat. Name me, pilgrim, and take what was left for the one who would.”',
        answer: {
          accept: ['throne', 'a throne', 'the throne', 'gem throne', 'the gem throne', 'jewelled throne', 'the jewelled throne', 'a jewelled throne', 'gem-set throne', 'seat', 'the seat', 'a seat', 'chair'],
          wrong: 'You say it aloud, feeling slightly foolish. A pilgrim glances at you. The stone does nothing whatever.',
          flag: 'kelani_throne_solved',
          solved: [
            { msg: 'You say it under your breath: the throne. And because your hand is on the seam as you say it, you feel the little slab under the lip give, and slide. Behind it is a hollow no bigger than a betel-box, and in the hollow, on a bed of dust that was once flowers, a disc of bronze: a cobra with seven hoods, rearing over an empty seat.',
              giveItem: 'kelani_naga_amulet', xp: 160, discover: ['kelani_naga_throne', 'The riddle of the Naga throne', 50], rumor: '{name} has answered the old riddle on the offering-stone at Kelaniya.' },
            { rep: ['sangha', 2] },
          ],
        } },
      { id: 'murals', name: 'new murals', keywords: ['murals', 'mural', 'paintings', 'painting', 'wall', 'walls'],
        desc: 'Along the image-house wall the story is half painted. Two kings with cobra-hoods rising behind their heads face each other across a river, their armies drawn up in rows like beads; between them stands a throne crusted with painted gems, and above it (only sketched as yet, in a thin red line) a seated figure coming down through the air. The painter has got as far as the left-hand king’s moustache.' },
    ],
  },
  // ─────────────────────────────── The river road ───────────────────────────────
  {
    id: 'kelani_river_road', region: 'kelani', title: 'The River Road', terrain: 'road', xy: [1, 0],
    desc: 'The cart-track runs along the top of the river bank between areca palms, thin and straight as fishing rods, and gardens of plantain and betel. On the landward side the ground falls away to a wide green plain of paddy. Every half mile a path goes down to a bathing-place, and at every bathing-place a dog is asleep. The ferry lies west; the road goes on east toward Kaduwela, and a bund leads south across the fields.',
    descNight: 'The track is a pale line under the palms, with the river breathing on one side and the frogs of the paddy-fields shouting on the other. The ferry lies west and Kaduwela east; a bund leads south.',
    exits: { west: 'kelani_ferry', east: 'kelani_kaduwela', south: 'kelani_paddy' },
    details: {
      palms: 'Areca: a trunk no thicker than your arm, sixty feet high, with a tuft at the top and a hanging bunch of orange nuts. Half the wealth of the valley goes to Colombo in gunny sacks of these.',
      'bathing-place': 'A few stone steps, a flat rock for beating clothes, and a fence of stakes in the water against crocodiles.',
      gardens: 'Betel vines trained up stakes, plantains, a jak tree, a cow. Each garden has a fence of live sticks that have rooted and put out leaves.',
    },
    nodes: ['areca_palms', 'clay_bank', 'betel_vines'],
    spawns: [
      { creature: 'jungle_fowl', max: 2, respawn: 240 }, { creature: 'mongoose', max: 1, respawn: 300 },
      { creature: 'jackal', max: 1, respawn: 400, if: { time: ['night', 'dusk'] } },
    ],
  },
  {
    id: 'kelani_paddy', region: 'kelani', title: 'The Fields of Mulleriyawa', terrain: 'field', flags: ['farmland'], plots: 4, xy: [1, -1],
    ambient: ['A line of women moves across a flooded field, bent double, setting out rice-shoots and singing.', 'Egrets follow a ploughing buffalo, stepping high, like clerks behind a magistrate.', 'Wind crosses the young rice in long waves, turning it from green to silver and back.'],
    desc: 'A plain of rice-fields, flooded and brilliant, stepped one below another by low mud bunds and dotted with the thatched watch-huts of the cultivators, each on its four tall legs. It is the most peaceful country imaginable; and under it, the farmers say, lie more dead men than there are living in the korale. Along the southern edge the ground rises in a long low bank where the plough turns up rust. A leaning stone stands at the corner of the bund. The river road is north; a path runs east to the devale at Nawagamuwa.',
    descNight: 'The flooded fields hold the whole sky, star for star. From a watch-hut on stilts comes the knock of a wooden clapper, and now and then a shout, to keep the pigs off the rice. The river road is north; a path runs east.',
    exits: { north: 'kelani_river_road', east: 'kelani_devale' },
    details: {
      'watch-hut': 'A platform of sticks on four poles, roofed with straw, just big enough for one man, one clapper and one long night.',
      bank: 'A ridge along the field’s edge, thick with thorn. The cultivators do not plough it, and do not say why; the children dig in it for musket balls.',
      bunds: 'Mud walls a foot high, mended every season with hands and feet, that hold each field’s water like the rim of a tray.',
    },
    features: [
      { id: 'leaning_stone', name: 'leaning stone', keywords: ['stone', 'leaning', 'pillar', 'marker'],
        desc: 'A rough pillar of gneiss as high as your chest, leaning well out of true. One face has been dressed smooth and cut with a lion holding a sword, and under it a few lines of Sinhala. Somebody still daubs it with turmeric.',
        read: '“Here at Mulleriyawa the Lion fed. He was a boy of sixteen, and the foreigners were sixteen hundred, and the marsh was red to the river. Set up by the people of the Hewagam Korale, who saw it.”' },
    ],
    nodes: ['kelani_battle_ground', 'turmeric_patch', 'herb_patch'],
    spawns: [
      { creature: 'peafowl', max: 2, respawn: 300, if: { time: ['day', 'dawn'] } },
      { creature: 'hare', max: 2, respawn: 240 },
      { creature: 'wild_boar', max: 2, respawn: 300, if: { time: ['night', 'dusk'] } },
      { creature: 'kelani_grey_boar', max: 1, respawn: 1500, if: { time: ['night'] } },
    ],
    discover: ['The battlefield of Mulleriyawa', 25],
  },
  {
    id: 'kelani_kaduwela', region: 'kelani', title: 'Kaduwela Ferry and Rest-House', terrain: 'village', flags: ['safe', 'inn', 'water'], fish: 'river', stations: ['fire'], xy: [2, 0],
    ambient: ['A carter backs his bullocks into the shade, talking to them like a disappointed uncle.', 'The smell of frying onions and curry-leaf drifts out of the rest-house kitchen.', 'Somewhere behind the rest-house a rice-pounder thumps, steady as a heart.'],
    desc: 'A village strung along the river road where a second ferry crosses to the north bank. Its heart is a long, low rest-house with a veranda on three sides, where carters, pilgrims and pedlars eat off plantain leaves and sleep in rows. Beside it stand the four carved pillars and fallen roof of a much older wayside hall, an ambalama, with a jak tree growing up through the middle. Fish rise here through the day, and a line cast from the bank would do well. The road runs west toward Colombo and east toward Hanwella; a path goes north along the bank to the timber-men’s reach, and another south to the devale.',
    descNight: 'The rest-house veranda is a row of sleepers rolled in their cloths, with one lamp left burning for late comers. The river slides by below. The road runs west and east; paths go north and south.',
    exits: { west: 'kelani_river_road', east: 'kelani_hanwella_road', north: 'kelani_timber_reach', south: 'kelani_devale' },
    details: {
      'rest-house': 'Mud walls, a tiled roof the Dutch put on, and a kitchen at the back that never goes cold. Travellers have scratched their names on the veranda posts in five alphabets.',
      pillars: 'Four pillars of grey stone, each carved with a different dancer. The roof they held came down in a monsoon before anyone now living was born.',
      veranda: 'Beaten clay, polished by sleepers. A hollowed log at one end holds water for washing feet.',
    },
    discover: ['Kaduwela', 15],
  },
  {
    id: 'kelani_devale', region: 'kelani', title: 'The Pattini Devale at Nawagamuwa', terrain: 'village', flags: ['safe', 'sacred'], xy: [2, -1],
    ambient: ['A drum starts up inside the devale, quick and dry, and stops again.', 'A woman touches her forehead to the threshold and stays there a long moment.', 'The smell of camphor and bruised jasmine hangs under the trees.'],
    desc: 'A grove of old na-trees with a small tiled shrine in the middle of it: the devale of Pattini, goddess of the anklet, who guards the low country against pestilence and keeps wives faithful and husbands, if possible, alive. A red curtain hides her image. Before the door is a rounded black stone ringed with the white shards of a thousand coconuts, and the trees are hung with little clay figures of children, left by mothers. A path leads north to Kaduwela, and another west across the fields.',
    descNight: 'One lamp burns before the red curtain, and the na-trees stand round it very black and still. The little clay children turn slowly on their strings. Paths lead north and west.',
    exits: { north: 'kelani_kaduwela', west: 'kelani_paddy' },
    details: {
      curtain: 'Red cotton, faded to rose. Only the kapurala goes behind it. What is there, he says, is an anklet; and he says it in a way that ends the conversation.',
      figures: 'Thumb-sized children pinched out of river clay and hung up by a thread: one for each child the smallpox passed over, and one, sometimes, for each it did not.',
      trees: 'Ironwood, na: dark glossy leaves, young shoots red as blood, and a white flower with a golden heart that the goddess is said to like.',
    },
    features: [
      { id: 'breaking_stone', name: 'breaking-stone', keywords: ['breaking-stone', 'stone', 'coconut', 'shards'],
        desc: 'A rounded black stone before the devale door, shiny with old coconut-water. A pilgrim with a vow to make dashes a coconut on it, and reads the goddess’s mood in the way it splits. (With a coconut in your hand, you could OFFER it here.)',
        actions: [
          { verbs: ['offer', 'use', 'give'], item: 'coconut', consume: true,
            do: [{ msg: 'You raise the nut over your head in both hands and dash it on the stone. It splits clean into two white cups, and the water runs out toward the door. A woman beside you nods: the goddess has heard.', status: ['blessed', 900] }] },
        ] },
    ],
    nodes: ['fruit_trees', 'medicinal_grove'],
  },
  {
    id: 'kelani_timber_reach', region: 'kelani', title: 'The Timber Reach', terrain: 'river', flags: ['water'], fish: 'river', stations: ['workbench'], xy: [2, 1],
    ambient: ['A raftsman walks a floating log from end to end without looking down.', 'Two logs grind together in the eddy with a groan like a door in a ruined house.', 'An axe is ringing somewhere back in the trees, two strokes and a pause, two strokes and a pause.'],
    desc: 'Below a bend the river slackens into a long brown pool, and here the timber of the upper valley is gathered: whole trunks of halmilla, jak and nadun, branded with their owners’ marks and lashed with jungle-creeper into rafts a hundred feet long. The raftsmen live on them, in huts of leaf, and cook on hearths of clay. On the bank is a saw-pit and a rough bench; behind it the forest comes down to the water, already thinned by the axe. The water here is good fishing, and a patient hand with a line would not wait long. The path goes back south to Kaduwela.',
    descNight: 'The rafts lie along the bank like sleeping cattle, each with a spark of fire on it. The river is very quiet here at night; a careful man listens for paddles. The path goes back south.',
    exits: { south: 'kelani_kaduwela' },
    details: {
      rafts: 'Logs three and four feet through, floated down from the King’s forests when the river rises, and worth more than the men who ride them will see in their lives.',
      marks: 'Every log is branded on the butt: a fish, a wheel, three strokes. A log with its brand hacked off is a log somebody is going to be hanged about.',
      'saw-pit': 'A trench the length of a tree, with a frame over it. One sawyer stands on the log, the other in the pit underneath, eating sawdust.',
    },
    nodes: ['timber_trees', 'bamboo_clump', 'rattan_thicket', 'deadfall', 'teak_stand'],
    spawns: [
      { creature: 'water_monitor', max: 1, respawn: 300 },
      { creature: 'mugger_crocodile', max: 1, respawn: 900, chance: 0.5 },
      { creature: 'river_pirate', max: 2, respawn: 240, if: { time: ['night', 'dusk'] } },
    ],
  },
  {
    id: 'kelani_hanwella_road', region: 'kelani', title: 'The Road under the Jak Trees', terrain: 'road', xy: [3, 0],
    desc: 'East of Kaduwela the gardens give out and the road enters a tunnel of jak and wild breadfruit, their trunks hung with pepper vine. It is cool here and dim at noon. The ruts are deep; a broken cart-wheel lies in the ditch, and someone has cut a notch in a tree at the height of a man’s head, and then another, and another. The road runs west to Kaduwela and east to Hanwella; a wood-cutters’ path goes off south into the forest.',
    descNight: 'Under the trees the road is as black as the inside of a pot. Fireflies drift across it. This is the stretch the carters hurry over, singing loudly. West is Kaduwela, east Hanwella; a path goes south.',
    exits: { west: 'kelani_kaduwela', east: 'kelani_hanwella', south: 'kelani_labugama' },
    details: {
      notches: 'Seven of them, old and new. A carter would tell you each one is a robbery. A robber would tell you the same, with more pride.',
      wheel: 'Spoked, iron-tyred, and smashed at the hub. The cart it belonged to went on without it, or did not go on.',
      vines: 'Pepper, climbing by little roots, with strings of green berries turning red.',
    },
    nodes: ['jak_tree', 'pepper_vines', 'deadfall'],
    spawns: [
      { creature: 'toque_macaque', max: 2, respawn: 300 }, { creature: 'giant_squirrel', max: 1, respawn: 300 },
      { creature: 'footpad', max: 2, respawn: 300, if: { time: ['night', 'dusk'] } },
    ],
  },
  {
    id: 'kelani_labugama', region: 'kelani', title: 'The Labugama Forest', terrain: 'jungle', xy: [3, -1],
    ambient: ['Water drips from leaf to leaf to leaf, long after any rain.', 'High overhead a troop of leaf monkeys crashes away through the canopy, whooping.', 'A hornbill goes over with a noise like a saw.'],
    desc: 'The path climbs into real forest: trees so tall that their crowns are another country, buttressed like church walls and laced together with creepers as thick as a man’s leg. The light is green. Everything is wet, and the leaf-mould under your feet moves slightly, in a way you would rather not examine. Lac insects have crusted the twigs of a stand of trees beside the path; farther in, something large has been stripping bark. The path runs north to the road and on south, downhill, toward a sound of picks.',
    descNight: 'The forest at night is not dark so much as blind. Things tick, drip and breathe in it. The path runs north and south, if you can keep to it.',
    exits: { north: 'kelani_hanwella_road', south: 'kelani_plumbago_pits' },
    details: {
      trees: 'Hora and dun, a hundred and fifty feet to the first branch. The timber-men have not come this far yet. They will.',
      bark: 'A tree has been tusked and peeled to the height of your reach and half as high again. The droppings beside it are the size of loaves, and fresh.',
      'leaf-mould': 'Leeches. They stand up on their tails as you pass, like tiny black fingers, and lean toward your warmth.',
    },
    onEnter: [
      { if: { all: [{ not: { wearing: 'tag:leechproof' } }, { chance: 0.45 }] },
        do: [{ msg: 'Something cold is fastened to your ankle. Then you see the others: leeches, looping over the wet leaves toward you from every side.', status: ['leeches', 180] }] },
    ],
    nodes: ['lac_trees', 'medicinal_grove', 'rattan_thicket', 'hollow_bee_tree', 'orchid_branch', 'timber_trees', 'calamander_trees'],
    spawns: [
      { creature: 'kelani_leaf_monkey', max: 2, respawn: 300 },
      { creature: 'spotted_deer', max: 2, respawn: 300 },
      { creature: 'wild_boar', max: 1, respawn: 400 },
      { creature: 'hump_nosed_viper', max: 1, respawn: 600, chance: 0.5 },
      { creature: 'elephant', max: 1, respawn: 1800, chance: 0.3 },
    ],
    discover: ['The Labugama Forest', 25],
  },
  {
    id: 'kelani_plumbago_pits', region: 'kelani', title: 'The Plumbago Pits', terrain: 'mine', xy: [3, -2],
    ambient: ['A basket of black ore comes up a shaft on a creaking windlass.', 'Two men, silver-grey from head to foot, share a chew of betel on the lip of a pit.', 'A pick strikes rock somewhere below with a flat, dead sound.'],
    desc: 'In a clearing hacked out of the forest the earth has been opened in a dozen places: square shafts timbered with jungle poles, open cuts like wounds, and heaps of spoil that glitter greasily in the light. This is where the black lead comes from, the stuff the English want for their crucibles and their pencils. Everything here is coated with it; the men look as though they had been cast in pewter. A vein shows in the wall of the nearest cut. Beyond the last heap an old adit goes into the hill, and bats come out of it at dusk. The only path leads back north through the forest.',
    descNight: 'The pits are black holes in a grey clearing, and the windlasses stand over them like gallows. From the old adit comes a steady whisper of bat-wings. The path leads north.',
    exits: { north: 'kelani_labugama' },
    details: {
      spoil: 'Clay, quartz and chips of plumbago too small to pick over. Rub a chip between your fingers and they come away silver, and stay that way for a week.',
      shafts: 'Thirty and forty feet deep, held open with poles lashed in a square. The men go down by notches cut in a tree-trunk, with a basket on their heads.',
      adit: 'A tunnel driven by the Dutch after something they did not find. The floor is ankle-deep in bat dung, and the walls are furred white with a bitter salt.',
      windlass: 'A log on two forked sticks, turned by hand, with a rope of twisted creeper.',
    },
    nodes: ['kelani_shallow_seam', 'plumbago_seam', 'iron_outcrop', { node: 'nitre_earth', desc: 'The floor of the old adit is deep in the droppings of its bats, crusted white with nitre.' }, 'copper_vein'],
    spawns: [{ creature: 'scorpion', max: 2, respawn: 300 }, { creature: 'giant_centipede', max: 1, respawn: 400 }, { creature: 'fruit_bat', max: 2, respawn: 300, if: { time: ['night', 'dusk'] } }],
    gates: [{ key: 'adit', aliases: ['old adit', 'tunnel'], label: 'the old adit', to: 'kelani_plumbago_gallery', crawl: true,
      msg: 'You go in under the hill on your hands and knees, through a steady cold draught that smells of bats, until the timbering opens out around you.' }],
    discover: ['The plumbago pits', 20],
  },
  {
    id: 'kelani_plumbago_gallery', region: 'kelani', title: 'The Dutch Gallery', terrain: 'mine', flags: ['dark', 'indoors', 'nocamp'], xy: [4, -2],
    ambient: ['Bats pour past overhead in a soft, leathery river.', 'Water ticks from the roof timbers, one drop at a time.', 'Far back in the hill, rock settles with a sound like a cart on a bridge.'],
    desc: 'The adit opens into a gallery the Dutch drove and abandoned: a room of rough-hewn rock held up by timbers gone soft as cheese, never high enough to stand in. Whatever they were after, they found plumbago, and did not want it; the vein runs glittering along one wall where their picks left it. Broken gear lies where it was dropped a lifetime ago. The only way out is the low adit, back toward the daylight.',
    details: {
      timbers: 'Jungle poles and sawn Dutch planks together, furred with white mould. You would not lean on them.',
      gear: 'A broken windlass drum, a rotted basket, the rusted blade of a pick with no haft. Nothing worth the carrying.',
      vein: 'A band of plumbago as wide as a hand, soft and silver-black, running along the wall at a crawler\'s height.',
    },
    nodes: [{ node: 'plumbago_seam', desc: 'The abandoned vein glitters along the wall, soft enough to cut with a knife.' }, 'nitre_earth'],
    items: [{ item: 'plumbago', qty: 3, respawn: 1800 }],
    spawns: [{ creature: 'fruit_bat', max: 2, respawn: 300 }],
    exits: { out: { to: 'kelani_plumbago_pits', crawl: true, msg: 'You crawl out along the adit, chasing the grey coin of daylight until it opens into the clearing.' } },
    discover: ['The Dutch gallery under the plumbago pits', 35],
  },
  // ─────────────────────────────── Hanwella ───────────────────────────────
  {
    id: 'kelani_hanwella', region: 'kelani', title: 'Hanwella Fort', terrain: 'town', flags: ['safe'], stations: ['gunbench', 'fire'], xy: [4, 0],
    ambient: ['A sentry on the rampart grounds his musket and stares up-river, as he has stared all day.', 'From the armoury comes the scrape of a file, and a man whistling through his teeth.', 'The flag on its pole lifts once, thinks better of it, and hangs.'],
    desc: 'A small star of earth and laterite on a bluff above the river, ditched and palisaded: the last post of the King of England on the Kelani, as it was the last of the Dutch Company and of the King of Portugal before that. Inside there is room for a guard-house, a magazine, an armourer’s shop under a lean-to and a single great tamarind, in whose shade stands a stone seat facing the water. From the rampart you can see the river coming down out of blue hills that belong to somebody else. The road comes in from the west; the bazaar lies below to the south, a path goes down north to the ford, and the frontier road leaves by the east gate.',
    descNight: 'The fort is shut down to one lantern at the guard-house and the slow tread of the sentry on the rampart. The river shines below. Gates lead west and east; steps go down south to the bazaar and north to the ford.',
    exits: { west: 'kelani_hanwella_road', south: 'kelani_hanwella_bazaar', north: 'kelani_elephant_ford', east: 'kelani_river_gorge' },
    details: {
      rampart: 'Earth faced with cabook, eleven feet high and crumbling at one angle. Two iron six-pounders point up the valley. One of them is honeycombed and would kill its own crew.',
      magazine: 'A squat tiled building with a double door and a notice in three languages about fire.',
      hills: 'Ridge behind ridge, each a paler blue, going up to where the clouds sit. Somewhere in them is a city with a king in it, and a lake, and a tooth.',
      armoury: 'A lean-to against the rampart: a bench with a vice, racks of firelocks awaiting flints, a tub of sperm oil and a stove for running ball.',
    },
    features: [
      { id: 'stone_seat', name: 'stone seat', keywords: ['seat', 'bench', 'stone'],
        desc: 'A bench of dressed stone under the tamarind, worn into two comfortable hollows and facing the finest view of the river in the low country.',
        read: 'Cut along the back, in letters filled with moss: “HIER RUST IK. I. G. VAN ANGELBEEK 1794.”; Here I rest. The last Dutch Governor liked the view. Two years later he signed the island away.' },
    ],
    discover: ['Hanwella Fort', 20],
  },
  {
    id: 'kelani_hanwella_bazaar', region: 'kelani', title: 'Hanwella Bazaar and Landing', terrain: 'town', flags: ['safe', 'market', 'water'], fish: 'river', stations: ['forge', 'fire', 'workbench'], xy: [4, -1],
    ambient: ['A smith’s hammer rings three times and stops while he looks at what he has done.', 'A string of pingo-bearers comes down to the landing at a jog, baskets swinging.', 'A clerk reads a deed aloud, very fast, to a man who cannot read and is not listening.'],
    desc: 'Under the fort bluff a single street runs down to a landing-place of logs, where padda-boats load for Colombo. It is a market for everything the frontier sends down: areca in mountains of gunny sacks, jaggery in leaf-wrapped cakes, wild honey, beeswax, deer-horn, and now and then something small and bright that changes hands under a cloth. A smithy stands open to the street, breathing heat. At the top of the street is the Mudaliyar’s walauwa, a deep veranda behind a white wall. Fish shoal in the shallows, easy work for a line. Steps climb north to the fort; a path leads east up to the kitul slopes.',
    descNight: 'The street is shuttered, the smithy fire banked to a red eye. Boats knock gently together at the landing. Steps climb north to the fort; a path leads east.',
    exits: { north: 'kelani_hanwella', east: 'kelani_kitul_hills' },
    details: {
      sacks: 'Areca-nut, bought by the amunam in the King’s country and carried down on men’s shoulders. A third of the island chews it; the other two-thirds would if they could afford to.',
      walauwa: 'A headman’s manor: thick walls, a tiled roof with deep eaves, and a veranda with carved pillars where the whole business of the korale is done in public.',
      smithy: 'A pit forge with goat-skin bellows worked by a boy’s feet, an anvil sunk in a tree-stump, and a trough of black water.',
      landing: 'Palm logs laid in the mud. The boats that tie up here are roofed like houses and steered with an oar as long as a mast.',
    },
  },
  {
    id: 'kelani_kitul_hills', region: 'kelani', title: 'The Kitul Slopes', terrain: 'forest', stations: ['fire'], xy: [5, -1],
    ambient: ['A tapper comes down a palm backwards, a pot of sap hung from his elbow.', 'The air under the palms is sweet and faintly sour at once, like a brewer’s yard.', 'A giant squirrel scolds from a frond and is answered from three hills away.'],
    desc: 'The ground climbs steeply into a forest of kitul palms: grey ringed trunks, and fronds that hang like enormous torn fish-tails. Each tree in bearing has a bamboo ladder lashed up its side and a clay pot tied under the cut flower-stalk, catching the slow drip of sap. In a clearing a shed of sticks shelters a wide iron pan over a fire that is never let out, where the sap is boiled to treacle and jaggery. Cardamom grows rank in the shade, and pepper climbs everything. A path leads down west to the bazaar and north to the river.',
    descNight: 'The palms are black fountains against the stars, and the boiling-shed is cold. Something small is lapping at a sap-pot overhead. Paths lead west and north.',
    exits: { west: 'kelani_hanwella_bazaar', north: 'kelani_river_gorge' },
    details: {
      ladders: 'A single bamboo with the branch-stubs left on for rungs, tied to the trunk with creeper. The tappers go up them twice a day, whatever the weather.',
      pan: 'Beaten iron, a yard across, crusted at the rim with burnt sugar. The froth on it is skimmed with half a coconut shell on a stick.',
      pots: 'Each one fills in a night, if the flower has been treated properly, and the secret of treating the flower is what a tapper leaves to his eldest son.',
    },
    nodes: ['kelani_ladder_palms', 'kitul_palms', 'kitul_grove', 'cardamom_thicket', 'pepper_vines'],
    spawns: [
      { creature: 'giant_squirrel', max: 2, respawn: 300 }, { creature: 'toque_macaque', max: 2, respawn: 300 },
      { creature: 'palm_civet', max: 2, respawn: 300, if: { time: ['night', 'dusk'] } },
      { creature: 'porcupine', max: 1, respawn: 500, if: { time: ['night'] } },
      { creature: 'slender_loris', max: 1, respawn: 900, chance: 0.5, if: { time: 'night' } },
    ],
  },
  {
    id: 'kelani_elephant_ford', region: 'kelani', title: 'The Elephant Ford', terrain: 'plain', flags: ['water'], fish: 'river', xy: [4, 1],
    ambient: ['A fish-eagle calls from a dead tree, a wild laughing yelp.', 'Deer come down to the far bank, drink with their ears turning, and are gone.', 'The river chuckles over the shingle, shallow and bright.'],
    desc: 'North of the fort the river spreads thin over a bar of shingle, and the bank on both sides is trodden into a broad road of mud. It was not made by people. Every footprint in it is the size of a winnowing-basket, and the trees on either hand are rubbed smooth and grey to twice the height of a man. A huge old kumbuk leans over the water, its roots standing out of the bank like a cage. The herds cross here at dusk, from the forest to the river meadows and back. The water moves with fish, and anyone with a line and patience would find them. The path climbs south to the fort.',
    descNight: 'The ford is a sheet of broken moonlight. Out in the middle of it something enormous is standing perfectly still. The path climbs south to the fort.',
    exits: { south: 'kelani_hanwella' },
    details: {
      footprints: 'Round fore-feet, oval hind-feet, sunk a hand deep. One set is half as big again as the rest.',
      trees: 'Polished by hides. Tufts of coarse black hair are caught in the bark.',
      kumbuk: 'A river tree with pale flaking bark, old enough to have seen the Portuguese. The current has washed out a hollow under its roots big enough to hide a man, or what a man wanted hidden.',
    },
    fixtures: [
      { id: 'root_hollow', item: 'stone_cist', name: 'hollow under the kumbuk roots', desc: 'Wedged far back among the roots, above the flood-line, is a hunter’s bag of deer-hide, stiff as a board and green with mould.', hidden: 14, open: false,
        contents: [{ item: 'kelani_gaja_mutu', chance: 0.35 }, { item: 'reed_arrow', qty: [3, 8] }, { item: 'snake_stone', chance: 0.5 }, { item: 'kelani_hunters_bracelet', chance: 0.4 }, { item: 'silver_ducatoon', qty: [1, 2], chance: 0.6 }],
        restock: 28800 },
    ],
    nodes: ['yam_bank', 'vine_tangle'],
    spawns: [
      { creature: 'spotted_deer', max: 2, respawn: 300 }, { creature: 'peafowl', max: 2, respawn: 300 },
      { creature: 'mugger_crocodile', max: 1, respawn: 900, chance: 0.4 },
      { creature: 'elephant', max: 2, respawn: 900, chance: 0.6, if: { time: ['night', 'dusk'] } },
    ],
    discover: ['The Elephant Ford', 25],
  },
  // ─────────────────────────────── The upper river and the lost city ───────────────────────────────
  {
    id: 'kelani_river_gorge', region: 'kelani', title: 'The Rapids below Sitawaka', terrain: 'river', flags: ['water'], fish: 'hill_stream', xy: [5, 0],
    ambient: ['Spray drifts off the rapid and hangs in the sun, with a piece of rainbow in it.', 'A man stands in the eddy up to his thighs, turning a basket round and round, round and round.', 'A mahseer rolls in the tail of the pool, bronze and as long as an arm.'],
    desc: 'Here the Kelani stops being a low-country river. It comes down between black rocks in a slope of white water, and below the rapid it has thrown up a long bar of gravel, grey and rust and wine-red, where every flood leaves something new. Men have been washing this gravel since before there were kings to take a share of what they found. The frontier road climbs the bank above the noise. The water moves with fish, and anyone with a line and patience would find them. Hanwella is west; the road goes on east toward Sitawaka; a path climbs south into the kitul hills.',
    descNight: 'The rapid is a long pale roar in the dark. The gravel bar shows grey beside it. The road runs west and east above the bank; a path climbs south.',
    exits: { west: 'kelani_hanwella', east: 'kelani_sitawaka_road', south: 'kelani_kitul_hills' },
    details: {
      bar: 'Water-rolled pebbles of every colour, sorted by the river more carefully than any jeweller could. Under the top layer is a blue-grey clay the washers call illam, and the stones are in that.',
      rocks: 'Black gneiss, polished like metal and bored into pot-holes you could bathe in.',
      rapid: 'Not high, but it never stops. The rafts come down it in the flood season with their crews lying flat and praying.',
    },
    nodes: ['gravel_bar', 'gem_pit', 'gold_stream', 'stone_quarry'],
    spawns: [{ creature: 'water_monitor', max: 1, respawn: 300 }],
  },
  {
    id: 'kelani_sitawaka_road', region: 'kelani', title: 'The Sitawaka Road', terrain: 'road', xy: [6, 0],
    desc: 'The road is narrower here and grown with grass down the middle: it is used by pingo-bearers, not carts. Wood-apple trees drop their hard grey fruit in the ruts, and areca palms stand in abandoned gardens gone to jungle. This is border country, where a village pays tax to whichever side sends for it first. A squared stone at the roadside carries two sets of marks. The road runs west down to the rapids and east toward a tumble of walls under the trees; a path goes north along a stream. And southward a well-trodden track leaves the road and climbs into the hills: the pilgrims’ way to Sabaragamuwa and the Peak.',
    descNight: 'The road is a grey thread through black country, and nothing on it is going your way. West are the rapids; east, the ruins; a path goes north, and the pilgrims’ track climbs south.',
    exits: { west: 'kelani_river_gorge', east: 'kelani_sitawaka', north: 'kelani_berendi' },
    details: {
      gardens: 'Somebody’s grandfather planted these palms. The house is a mound now, with a temple-flower tree growing out of it.',
    },
    features: [
      { id: 'boundary_stone', name: 'boundary stone', keywords: ['stone', 'boundary', 'marks', 'squared'],
        desc: 'A squared block set upright at the roadside. On the western face is cut the monogram of the Dutch Company; on the eastern, a sun and a moon.',
        read: 'West face: “VOC (1766) GRENS.” The frontier, as the Dutch agreed it after their war. East face: a sun and a moon, the King’s mark, which means: as long as these endure. Neither party asked the people who live between.' },
    ],
    nodes: ['wood_apple_trees', 'areca_palms', 'deadfall'],
    spawns: [
      { creature: 'peafowl', max: 1, respawn: 300 }, { creature: 'mongoose', max: 1, respawn: 300 },
      { creature: 'jackal', max: 2, respawn: 300, if: { time: ['night', 'dusk'] } },
    ],
  },
  {
    id: 'kelani_berendi', region: 'kelani', title: 'Berendi Kovil', terrain: 'ruin', flags: ['sacred', 'water'], fish: 'hill_stream', xy: [6, 1],
    ambient: ['The stream slides past the plinth with a sound like someone turning pages.', 'A peacock walks the length of the unfinished wall, trailing its train over the carvings.', 'A leaf comes down, turning, and settles on the bare stone where a god should be.'],
    desc: 'Beside a clear stream stands the most beautiful ruin in the low country, and it was never anything else. A king began this temple to the god Bhairava two hundred years ago, in black stone cut as crisply as wood: a moulded plinth, a flight of steps, the first courses of a wall, and there the work stops, the chisel-marks still sharp, the blocks for the next course still lying numbered in the grass. Three carved bosses stand out from the face of the plinth. Fresh ash and a few red flowers show that somebody still comes. Something turns beneath the surface now and then: good water for a line. The path runs back south to the road.',
    descNight: 'The black plinth drinks the starlight. The stream talks to itself. Whatever was meant to live here has had two hundred years to arrive, and you find you do not want to be standing on its steps when it does. The path runs south.',
    exits: { south: 'kelani_sitawaka_road' },
    details: {
      steps: 'Seven of them, with a moonstone at the foot left blank: the carver had marked out the lotus in charcoal lines that have somehow not washed away.',
      blocks: 'Squared and numbered in Tamil figures, waiting in the grass. A tree has grown up through the middle of the stack and lifted one of them a yard into the air.',
      wall: 'Two courses high. The moulding at the base runs round the whole plinth without a fault, and stops in the middle of a flower.',
      ash: 'A dab of sacred ash on each boss, and hibiscus flowers not yet wilted.',
    },
    features: [
      { id: 'plinth', name: 'carved plinth', keywords: ['plinth', 'bosses', 'boss', 'carvings', 'carving', 'panels', 'bull', 'serpent', 'lion'],
        desc: [
          { if: { flag: 'kelani_kovil_solved' }, text: 'Three bosses stand out from the plinth: a humped bull, a hooded serpent and a lion with a sword. The slab between the bull and the serpent stands open on a dry hollow, empty now.' },
          { text: 'Three bosses of black stone stand out from the face of the plinth, each the size of a man’s head: a humped BULL lying with its legs folded, a hooded SERPENT coiled on itself, and a LION holding a sword. Each sits in a socket a finger deeper than it need be. They would give, if you were to PRESS them.' },
        ],
        sequence: {
          verb: 'press', steps: ['bull', 'serpent', 'lion'], flag: 'kelani_kovil_solved',
          progress: 'The boss sinks a finger’s depth into its socket with a sound of stone on stone, and stays there.',
          fail: 'The boss sinks, and somewhere inside the plinth a weight drops. All three spring out again, flush. The god has not been addressed correctly.',
          solved: [
            { msg: 'The lion goes in last, and something that has waited two hundred years to move, moves. A slab in the face of the plinth turns on a pivot, and behind it is a hollow lined with copper, dry as a bone. In it, on a folded cloth that falls to dust as the air reaches it, lies a small trident of dark silver: the god’s own weapon, sent ahead to wait for him.',
              giveItem: 'kelani_silver_trident', xp: 240, discover: ['kelani_kovil_hollow', 'The hollow in the plinth of Berendi Kovil', 70], rumor: '{name} has found what the Lion King left under the plinth of Berendi Kovil.' },
            { giveItem: ['kelani_sitawaka_fanam', 4] },
          ],
        } },
      { id: 'kovil_inscription', name: 'worn inscription', keywords: ['inscription', 'writing', 'grantha', 'lines'],
        desc: 'Along the lowest moulding of the plinth, where the stream’s damp has got at it, runs a line of Tamil letters. Most have flaked away.',
        read: 'Most of it is gone. What is left says, as near as you can make out: “…him who carries… first… and at the throat… and the builder comes last, as is fitting for one who did not finish.”' },
    ],
    spawns: [{ creature: 'peafowl', max: 1, respawn: 300 }, { creature: 'cobra', max: 1, respawn: 600, chance: 0.5 }],
    discover: ['Berendi Kovil, the unfinished temple', 35],
  },
  {
    id: 'kelani_sitawaka', region: 'kelani', title: 'The Ruins of Sitawaka', terrain: 'ruin', xy: [7, 0],
    ambient: ['A monkey sits on a fallen capital, eating something and watching you.', 'Somewhere among the walls a stone shifts, and you cannot tell what shifted it.', 'Smoke is rising from behind the broken rampart, thin and blue: somebody is cooking.'],
    desc: 'The road walks straight into a city and does not notice. For a mile the jungle is full of walls: ramparts of fitted stone grown over with fig-roots, the stumps of pillars standing in rows, a flight of steps climbing grandly to nothing. This was Sitawaka, whose kings fought the Portuguese for seventy years and all but won; the Portuguese burned it at last, and the forest has finished what they began. But the paths between the walls are trodden, and there are gunny sacks stacked under a lean-to of branches, and the ash of a big fire. The road runs west, and on east toward the frontier; a paved way leads north through a broken gate.',
    descNight: 'The ruins are worse at night, because there is a fire among them and you cannot see who sits at it. The road runs west and east; a paved way leads north.',
    exits: { west: 'kelani_sitawaka_road', east: 'kelani_frontier', north: 'kelani_audience_hall' },
    details: {
      ramparts: 'Blocks as long as a man, laid without mortar. Two hundred years of roots have opened every joint and moved nothing.',
      pillars: 'Square, then eight-sided, then square again, in the old fashion. They held a roof of tiles once. The tiles are underfoot.',
      sacks: 'Gunny sacks, some full and some slit open. The spilled nuts are areca. On one sack a merchant’s mark is stencilled in red: a crescent and the letters C. L.',
      fire: 'Wide, careless, and fed with carved timber. Round it are mutton-bones, a broken bottle and a pack of greasy cards.',
    },
    onEnter: [
      { if: { objectiveOpen: ['kelani_areca', 'tally'] },
        do: [{ msg: 'The sacks under the lean-to are stencilled C. L.; Cassim Lebbe. You turn one over, and something falls out of its folds: a knotted cord with a strip of palm-leaf tied to it. A carriers’ tally. Whoever robbed them did not think it worth burning. (READ it.)',
          giveItem: 'kelani_areca_tally', setFlag: 'kelani_found_tally', questProgress: ['kelani_areca', 'tally'] }] },
    ],
    nodes: ['vine_tangle', { node: 'stone_quarry', desc: 'Behind the ramparts stands the face of banded grey gneiss the city was cut from, still scored by the wedges.' }],
    spawns: [{ creature: 'deserter', max: 3, respawn: 300 }, { creature: 'toque_macaque', max: 1, respawn: 400 }],
    discover: ['The lost city of Sitawaka', 40],
  },
  {
    id: 'kelani_audience_hall', region: 'kelani', title: 'The Audience Hall of the Lion', terrain: 'ruin', xy: [7, 1],
    desc: 'Beyond the broken gate a platform of dressed stone stands clear of the trees, a hundred feet long: the floor of the hall where the kings of Sitawaka sat in state. The roof is gone, but the carved bases of forty pillars still march down it two by two, and at the far end a dais of three steps rises to an empty place. Someone lives here now. There is a hammock slung between two pillars, a stand of muskets, and a keg used as a table. Behind the dais a stair goes down into the platform, and stops at a slab of stone carved with a lion. The paved way leads back south.',
    descNight: 'Starlight lies on the long stone floor, and the pillar-stumps throw no shadows. At the far end a lantern burns on a keg. The paved way leads back south.',
    exits: {
      south: 'kelani_sitawaka',
      down: {
        to: 'kelani_treasury', if: { all: [{ not: { mobHere: 'kelani_kessler' } }, { flag: 'kelani_lion_door' }] },
        blocked: [
          { if: { mobHere: 'kelani_kessler' }, text: 'The stair is behind the dais, and Sergeant Kessler is in front of it. He has not let a stranger walk behind him in six years, and he does not mean to begin with you.' },
          { text: 'The stair ends at a slab of stone carved with a lion holding a sword. It has no handle, no keyhole and no intention of moving. There are letters cut under the lion’s feet.' },
        ],
        msg: 'You go down the stair, past the lion, into the cool under the hall.',
      },
    },
    details: {
      dais: 'Three steps of black stone, the top one worn in the middle. Whatever throne stood here went to Colombo in a Portuguese baggage-cart, or into the river.',
      pillars: 'Each base is cut with a different beast: elephant, horse, goose, lion. The carvers of Sitawaka did not repeat themselves.',
      hammock: 'Ship’s canvas, much patched. Under it are a pair of boots that were good once, and a great many empty bottles.',
      muskets: 'Seven firelocks of three different patterns, clean and oiled. Their owners are not men who neglect the one thing that feeds them.',
    },
    features: [
      { id: 'lion_door', name: 'lion door', keywords: ['door', 'lion', 'slab', 'letters', 'stair'],
        desc: [
          { if: { flag: 'kelani_lion_door' }, text: 'The lion-slab has swung inward on its pivots, and the stair goes on down into the dark under the hall.' },
          { text: 'A slab of black stone closes the stair, carved in high relief with a lion holding a sword, its mane in tight formal curls. The pivots at top and bottom show that it turns. Under the lion’s feet is a line of Sinhala letters, deeply cut. (You could READ it, and ANSWER it.)' },
        ],
        read: '“I am the Lion. Let him who would come down to what I kept name the field where I first fed.”',
        answer: {
          accept: ['mulleriyawa', 'mulleriyawela', 'mulleriyawa wela', 'the field of mulleriyawa', 'field of mulleriyawa', 'the fields of mulleriyawa', 'fields of mulleriyawa', 'mulleriyawe', 'at mulleriyawa'],
          wrong: 'You speak, and your voice goes down the stair and comes back unchanged. The lion looks through you.',
          flag: 'kelani_lion_door',
          solved: [
            { msg: 'You say the name of a rice-field. For a moment nothing happens; then, with a long grinding sigh, the lion turns away from you on its pivots, and you understand that a counterweight has been hanging in the dark for two hundred years, waiting for a hand on the slab and a push in the one place a man would push who had been told what to say. The stair goes on down.',
              xp: 200, discover: ['kelani_lion_door', 'The Lion’s Door at Sitawaka', 60] },
          ],
        } },
    ],
    spawns: [{ creature: 'kelani_kessler', max: 1, respawn: 1800 }, { creature: 'deserter', max: 1, respawn: 400 }],
  },
  {
    id: 'kelani_treasury', region: 'kelani', title: 'The Lion’s Treasury', terrain: 'cave', flags: ['indoors'], xy: [7, 2],
    desc: 'A vault of fitted stone under the audience hall, dry and cold, lit by one blade of daylight that comes down through a crack in the paving overhead. Stone shelves run round three walls. Nearly all of them are bare: the kings of Sitawaka spent what they had on powder and elephants, and the last of them died in debt to his own soldiers. But the Portuguese never found this room, and so what was on the shelves the day the city fell is on them still. Great clay jars stand along the fourth wall. The stair goes back up.',
    exits: { up: 'kelani_audience_hall' },
    details: {
      shelves: 'Dust, and in the dust the clean rings where vessels stood until someone carried them up to pay an army.',
      crack: 'A slot between two paving-stones, no wider than a finger. A fig root has found it and hangs down into the vault like a bell-rope.',
    },
    onEnter: [
      { if: { notFlag: 'kelani_treasury_taken' },
        do: [
          { msg: 'On the middle shelf, alone, in a little dish of blackened silver, lies a ring. You pick it up into the blade of light. Red gold, and a lion with a sword. This sealed the orders that sent sixteen hundred Portuguese into the marsh at Mulleriyawa, and nobody has touched it since the hand that wore it went cold.',
            giveItem: 'kelani_lion_signet', setFlag: 'kelani_treasury_taken', xp: 260, discover: ['kelani_lion_treasury', 'The Lion’s treasury under Sitawaka', 90], rumor: '{name} has gone down through the Lion’s Door at Sitawaka and come up wearing a dead king’s ring.' },
          { giveItem: ['kelani_sitawaka_fanam', 8] },
        ] },
    ],
    fixtures: [
      { id: 'jars', item: 'stone_cist', name: 'row of clay jars', desc: 'Storage jars as high as your waist, sealed once with clay and cloth. Most hold only a black crust that was rice or oil. One or two rattle.', open: false,
        contents: [{ item: 'kelani_sitawaka_fanam', qty: [1, 4] }, { item: 'ancient_kahavanu', chance: 0.25 }, { item: 'portuguese_cruzado', qty: [1, 2], chance: 0.5 }, { item: 'saltpetre', qty: [1, 3], chance: 0.6 }, { item: 'bronze_lamp', chance: 0.2 }],
        restock: 21600 },
    ],
    spawns: [{ creature: 'fruit_bat', max: 2, respawn: 400 }, { creature: 'scorpion', max: 1, respawn: 400 }],
  },
  {
    id: 'kelani_frontier', region: 'kelani', title: 'The Thorn-Gate of the Three Korales', terrain: 'road', flags: ['safe'], xy: [8, 0],
    ambient: ['A watcher in the tree-hut above the gate shifts his weight, and the whole hut creaks.', 'On the far side of the thorns a drum taps out a short phrase, and is answered from a hill.', 'A string of carriers comes down to the gate from the King’s side and squats patiently to be counted.'],
    desc: 'The road comes to a river, a shallow tributary running over stones, and on the far bank it comes to an end. From the water’s edge to the forest on either hand the bank is planted with a hedge of thorn twenty feet thick, living and dead woven together, and the only way through it is a gap closed by a hurdle of the same thorn hung on a pole. This is a kadawata: a gate of the King of Kandy. There are no walls, no cannon and no flag. There is a watch-hut in a tree, a drum, and a man with a staff. Beyond the hurdle the same road goes on, in another country. Sitawaka lies back to the west.',
    descNight: 'The thorn hedge is a black wall beyond the glimmer of the stream. A fire burns under the tree-hut, and the hurdle is down across the gap. The road lies back to the west.',
    exits: { west: 'kelani_sitawaka' },
    details: {
      hedge: 'Thorn-bush cut and piled, and living thorn planted through it, for a quarter of a mile each way. A man could get through it in a morning with an axe. He would be heard in the first minute.',
      hurdle: 'A gate of thorn on a swinging pole. It is closed by letting it fall and opened by one man lifting it. There is no lock. The lock is the drum.',
      drum: 'A long drum slung under the tree-hut. Whatever it says is repeated from the next hill within a breath, and from the next, and is known in the city of Kandy before a runner could have put on his sandals.',
      stream: 'Clear, cold, and ankle-deep over pebbles. Half of it is the King of England’s.',
    },
    discover: ['The thorn-gate of the Kandyan frontier', 30],
  },
];

const nodes: NodeDef[] = [
  {
    id: 'kelani_ladder_palms', name: 'the laddered palms', keywords: ['ladder', 'laddered', 'ladders', 'palm', 'palms', 'sap', 'low'],
    desc: 'The nearest palms have bamboo ladders lashed up their trunks and their flower-stalks already bound and beaten: Ranhamy’s own trees, made easy for old legs.',
    verb: 'tap', skill: 'climbing', difficulty: 3, tool: 'tapping_knife', stamina: 6, time: 4, charges: [5, 7], respawn: 480, xp: 7,
    yields: [{ item: 'kitul_sap', qty: [1, 2] }],
    success: 'You go up the ladder hand over hand, pare a thin slice from the bound stalk, and hang the pot. By the time you have your breath back it is a third full of thin, sweet, cloudy sap.',
    fail: 'You climb, cut, and wait. The stalk weeps three drops and stops: you have sliced too thick and bruised it. The tree will sulk for a day.',
    hazard: { chance: 0.03, do: [{ msg: 'A rung turns under your foot and you come down the last six feet rather faster than you went up.', damage: 4 }] },
  },
  {
    id: 'kelani_shallow_seam', name: 'the open cut', keywords: ['cut', 'open', 'vein', 'wall'],
    desc: 'In the nearest open cut a vein of plumbago shows in the wall like a streak of wet slate, soft enough to mark your thumb.',
    verb: 'mine', skill: 'mining', difficulty: 5, tool: 'pickaxe', stamina: 8, time: 4, charges: [4, 6], respawn: 600, xp: 9,
    yields: [{ item: 'plumbago', qty: [1, 2] }, { item: 'clay', qty: 1, chance: 0.3 }],
    success: 'You work the point of the pick in along the vein and lever. The plumbago comes away in greasy silver-black slabs that leave your hands shining.',
    fail: 'The pick skids on quartz and brings down nothing but a shower of clay.',
    hazard: { chance: 0.04, do: [{ msg: 'A slab of the pit wall lets go without warning and catches you across the shoulder.', damage: 5 }] },
  },
  {
    id: 'kelani_battle_ground', name: 'the old battle-ground', keywords: ['battle-ground', 'battleground', 'battle', 'ground', 'bank', 'ridge'],
    desc: 'Along the southern edge of the fields runs a low thorny bank where the plough turns up more rust than stones.',
    verb: 'dig', skill: 'mining', difficulty: 3, tool: 'shovel', stamina: 7, time: 4, charges: [3, 5], respawn: 1200, xp: 8,
    yields: [{ item: 'clay', qty: 1 }, { item: 'iron_ore', qty: 1, chance: 0.45 }, { item: 'lead_balls', qty: 1, chance: 0.15 }, { item: 'kelani_rusted_hilt', qty: 1, chance: 0.12 }, { item: 'portuguese_cruzado', qty: 1, chance: 0.08 }],
    success: 'You dig into the bank. The earth is dark and full of small hard things: you sort through them on the blade of the hoe.',
    fail: 'Roots, thorn and a great many ants. You fill the hole in again.',
  },
];

/** Things this valley knows how to make. */
const recipes: RecipeDef[] = [
  {
    id: 'kelani_r_polos', name: 'polos curry', skill: 'cooking', rank: 7, category: 'Pot dishes', station: 'fire', tools: ['pot'],
    inputs: [['jackfruit', 1], ['coconut', 1], ['chillies', 1], ['turmeric', 1]], output: 'kelani_polos_curry', qty: 3, time: 5, xp: 14,
    desc: 'Young jak-fruit simmered half a day with roasted spice and coconut milk, the way the rest-houses of the river road make it.',
  },
  {
    id: 'kelani_r_raft_pole', name: 'raftsman’s pole', skill: 'carpentry', rank: 6, category: 'Whittling', tools: ['knife'],
    inputs: [['bamboo_pole', 2], ['iron_fittings', 1]], output: 'kelani_raft_pole', time: 4, xp: 12,
    desc: 'A long bamboo, cured over a fire and shod with an iron spike and hook.',
  },
];

export const pack: ContentPack = {
  regions: [region],
  rooms,
  items,
  creatures,
  nodes,
  recipes,
  npcs: kelaniPeople,
  quests: kelaniQuests,
  projects: [
    {
      id: 'kelani_ambalama', name: 'The Ambalama at Kaduwela', room: 'kelani_kaduwela',
      desc: 'The old wayside hall at Kaduwela, where any traveller might sleep for nothing under a carved roof, has been a ruin for sixty years. Engeltina Hamine at the rest-house wants it raised again on its four old pillars, for the pilgrims who cannot pay her, which, she says, is most of them.',
      needs: [{ item: 'plank', qty: 30 }, { item: 'cut_stone', qty: 16 }, { item: 'roof_tiles', qty: 30 }, { item: 'lime_mortar', qty: 10 }, { item: 'rough_timber', qty: 10 }],
      labor: 240, flag: 'kelani_ambalama_built',
      site: 'Four carved pillars stand in the weeds beside the rest-house, with the fallen roof-timbers of the old ambalama rotting between them. (PROJECTS)',
      done: 'Beside the rest-house stands the ambalama: a raised floor of stone under a roof of new red tiles, carried on four old carved pillars. Pilgrims sleep there for nothing, as their great-grandfathers did.',
      complete: 'The Ambalama at Kaduwela stands again! The first night under its new roof it sheltered forty pilgrims, two pedlars and a goat, and the monks of Kelaniya chanted pirit until dawn.',
      rewards: { xp: 420, coins: 80, rep: [['sangha', 5], ['crown', 2]], title: 'Builder of the Ambalama' },
    },
  ],
  events: [
    {
      id: 'kelani_great_felling', name: 'The Great Felling', kind: 'competition', region: 'kelani',
      desc: 'When the river rises the timber-men of the Kelani must have their rafts ready, and Sardiel Baas puts up a purse for whoever brings the most timber out of the forest before the flood.',
      schedule: { everyDays: 4, offset: 2, hour: 7, hours: 10 },
      start: 'Axes are ringing all along the Kelani: the Great Felling has begun! Every length of timber cut in the valley counts until sundown.',
      end: 'The last log is rolled to the bank and branded. The Great Felling is over, and the rafts are ready for the flood.',
      score: { type: 'gather', target: 'rough_timber', mode: 'sum', label: 'lengths of timber felled', region: 'kelani', min: 4 },
      prizes: [
        { rank: 1, coins: 200, items: [['felling_axe', 1]], title: 'First Axe of the Kelani', xp: 320 },
        { rank: 2, coins: 100, xp: 190 },
        { rank: 3, coins: 50, xp: 110 },
      ],
      participation: { xp: 45, items: [['kitul_treacle', 1]] },
      gossip: ['The river is rising. Sardiel Baas wants every log in the valley on the bank by sundown.', 'They say a man from the Timber Reach once felled forty trees in a day. They say his arms fell off the next morning.'],
    },
    {
      id: 'kelani_duruthu', name: 'The Duruthu Pilgrimage', kind: 'festival', region: 'kelani',
      desc: 'On the full moon of Duruthu the people of the low country cross the river in their thousands to the temple of Kelaniya, where the Teacher is said to have sat.',
      schedule: { days: [15], hour: 5, hours: 18 },
      start: 'Drums are beating at Kelaniya, and the ferry has not stopped since before dawn: it is the Duruthu Pilgrimage. The whole river road is white with pilgrims.',
      end: 'The last lamps burn down round the dagoba at Kelaniya. The pilgrims are going home along the river road, carrying sleeping children.',
      mods: { price: 0.92, xp: 1.1 },
      gossip: ['Every boat on the river is carrying pilgrims to Kelaniya today.', 'They have lit ten thousand lamps round the dagoba. You can see it from the Hanwella road.'],
    },
  ],
};
