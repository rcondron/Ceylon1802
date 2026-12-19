import type { ContentPack, CreatureDef, ItemDef, NodeDef, RecipeDef, RegionDef, RoomDef } from '../../engine/types';
import { creature } from '../core/creatures';
import { food, item, weapon, wear } from '../kit';
import { ratnapuraPeople, ratnapuraQuests } from './ratnapura_people';

/**
 * Ratnapura and the gem country, 1802: Sabaragamuwa, a province of the King of Kandy, where the
 * pits go down through the paddy-fields to the gravel the old rivers left, and the Kalu Ganga
 * carries the stones down to the sea in the waistcloths of Moorish traders. Above it all stands
 * Samanala Kanda, the Butterfly Mountain, with the Footprint on its summit and the pilgrim road
 * climbing to it by forest, cold water and iron chains. A country for diggers, washers, cutters,
 * tappers and pilgrims, and for anyone who can tell a sapphire from a piece of blue glass.
 */

const region: RegionDef = {
  id: 'ratnapura',
  name: 'Ratnapura and the Gem Country',
  desc: 'Sabaragamuwa, under the King of Kandy: steaming valleys where gem-pits are sunk through the rice-fields, the bazaar of the stone-dealers on the Black River, the god Saman’s great devale, and above them all the cone of the Butterfly Mountain, which four religions climb.',
  level: [10, 18],
  climate: 'wet',
  faction: 'gemmers',
  infirmary: 'ratnapura_madama',
  ambient: [
    'Cloud comes down the valley like a lid, and the rain begins without any warning at all.',
    'For a moment the cloud parts, and the Peak stands over everything, blue and very sharp.',
    'Water is running somewhere: under the path, down the bank, off every leaf.',
    'A leech stands up on a wet stone, waving, and feels the air for you.',
    'Somewhere out of sight people are singing as they walk: a line, and an answer, and a line.',
    'A yellow butterfly goes past, and then another, all going the same way: toward the mountain.',
  ],
};

const creatures: CreatureDef[] = [
  creature('ratnapura_purple_langur', 'purple-faced langur', 6, 'skittish', 'A big, long-tailed leaf monkey with a coat like wet soot and a dark face framed in white whiskers, which gives it the look of a disappointed elder. It lives in the tree-tops of the wet country and nowhere else in the world.',
    { tags: ['beast'], damageType: 'bite', keywords: ['langur', 'monkey', 'wandura'], loot: [{ item: 'mango', chance: 0.2 }] }),
  creature('ratnapura_green_viper', 'green pit viper', 12, 'territorial', 'A pala-polanga: a thick-bodied viper of a green so exact that it is simply a part of the branch until it moves. Its head is a flat arrow, patterned in black. The cardamom-pickers of the Peak forest lose a man or two to it every season.',
    {
      tags: ['beast', 'snake'], damageType: 'venom', tough: 0.8, keywords: ['viper', 'snake', 'polanga', 'pit viper'],
      attacks: [{ name: 'strike', dmg: [8, 14], type: 'venom', status: ['poison', 50, 0.55], msg: '{creature} strikes from the branch, a green blur, and hangs on to {target}' }],
      loot: [{ item: 'snake_fang', qty: [1, 2], chance: 0.85 }], skin: [{ item: 'snake_skin' }],
    }),
  creature('ratnapura_pit_robber', 'pit-robber', 13, 'aggressive', 'A mud-caked man with a rag tied over the lower half of his face and a miner’s iron bar in his hands. There are men who dig for stones, and there are men who wait by the path at night for the men who dig. He is one of the second kind.',
    {
      tags: ['human'], damageType: 'crush', coins: [14, 44], keywords: ['robber', 'pit-robber', 'thief', 'man'],
      nocorpse: true, death: 'The pit-robber drops his bar, slithers down the bank on his back and is gone among the reeds.',
      attacks: [
        { name: 'iron bar', dmg: [10, 17], type: 'crush', status: ['stunned', 2, 0.15], msg: '{creature} swings his iron bar two-handed at {target}' },
        { name: 'knife', dmg: [8, 14], type: 'pierce', weight: 0.6, status: ['bleeding', 20, 0.25], msg: '{creature} comes in low with a short knife at {target}' },
      ],
      loot: [{ item: 'rock_crystal', qty: [1, 3], chance: 0.5 }, { item: 'rough_garnet', chance: 0.25 }, { item: 'rough_moonstone', chance: 0.12 }, { item: 'torch', chance: 0.3 }, { item: 'arrack', chance: 0.2 }, { item: 'crowbar', chance: 0.06 }],
    }),
  creature('ratnapura_kalu_kotiya', 'Kalu Kotiya', 18, 'boss', 'A leopard as black as a hole in the forest. Only when the light falls slantwise can you see that the rosettes are there after all, black on black, like the watering in silk. He is old, and very large, and one ear is torn to a rag. He has stopped being afraid of fire, and of drums, and of people who walk in white and sing.',
    {
      article: '', keywords: ['kalu', 'kotiya', 'leopard', 'black', 'panther', 'cat'], tags: ['beast', 'cat'], damageType: 'claw', armor: 4, tough: 2.2, worth: 4,
      attacks: [
        { name: 'rake', dmg: [15, 26], type: 'claw', status: ['bleeding', 30, 0.45], msg: '{creature} rakes {target} with both forepaws, faster than seeing' },
        { name: 'pounce', dmg: [18, 30], type: 'crush', weight: 0.45, status: ['stunned', 3, 0.35], msg: '{creature} drops out of the dark above and bears {target} to the rock' },
        { name: 'bite', dmg: [14, 24], type: 'bite', weight: 0.7, msg: '{creature} gets his jaws on {target} and shakes' },
      ],
      loot: [{ item: 'ratnapura_black_pelt' }, { item: 'leopard_claw', qty: [3, 4] }, { item: 'ratnapura_saman_thread', chance: 0.5 }, { item: 'silver_anklet', chance: 0.3 }],
      death: 'The black leopard turns once, like a cat settling on a mat, and lies down across the mouth of his cave with his chin on his paws. The rain goes on falling on him. After a while a langur, high up, begins to call, and another answers it, and the whole forest takes it up.',
      nocorpse: true,
    }),
];

const items: ItemDef[] = [
  food('ratnapura_aggala', 'aggala', 0.3, 6, 18, 'A ball of pounded rice-flour, kitul treacle and a good deal of pepper, rolled hard between the palms. It is what pilgrims carry up the mountain, because it weighs little, keeps for a month, and warms a man from the inside at the cold stream.', { stack: 20, keywords: ['aggala', 'ball', 'sweet'] }),
  food('ratnapura_treacle', 'pot of kitul treacle', 0.8, 12, 16, 'A small clay pot of kitul sap boiled down to a dark syrup that smells of smoke and tastes of the whole forest. Eaten with curd, it is the best thing in Sabaragamuwa. Eaten with a finger, standing up, it is still very good.', { keywords: ['treacle', 'pot', 'peni', 'syrup'] }),
  weapon('ratnapura_pit_bar', 'gemmer’s pit-bar', 'clubs', [7, 15], 'crush', 3.2, 4.0, 640, 'Four feet of octagonal iron, chisel-ended, for prising boulders out of the gravel at the bottom of a pit. It has no balance at all and does not need any.', { level: 12, tool: ['crowbar'], keywords: ['bar', 'pit-bar', 'crowbar', 'iron'] }),
  weapon('ratnapura_pilgrim_staff', 'iron-shod pilgrim’s staff', 'polearms', [8, 16], 'crush', 3.0, 3.0, 700, 'A staff of kitul heartwood, black and heavy as horn, with an iron ferrule at the foot and a thong for the wrist. It has been up the mountain so many times that the grip is worn to the shape of a hand.', { level: 13, skillBonus: { climbing: 3 }, keywords: ['staff', 'stick', 'pole'] }),
  weapon('ratnapura_royal_piha', 'Mohottala’s piha', 'blades', [9, 19], 'pierce', 2.2, 0.9, 1700, 'A knife of the King’s own workshop: a heavy single-edged blade inlaid with silver creeper-work, a hilt of carved rock-crystal bound in gold, and a sheath of silver with a stylus tucked beside the blade for writing on palm-leaf. Such knives are not sold. They are given, by the Palace, and remembered.', { level: 16, unique: true, article: 'the', tool: ['knife'], bonus: { presence: 1 }, keywords: ['piha', 'knife', 'dagger'] }),
  wear('ratnapura_diggers_charm', 'Bahirawa charm', 'neck', 0, 0.05, 260, 'A pinch of gravel from the bottom of a lucky pit, sewn into a scrap of red cloth and worn on a black cord. It is not a prayer to Bahirawa, who keeps what lies in the earth. It is more in the nature of a receipt.', { level: 10, bonus: { luck: 1 }, skillBonus: { mining: 3 }, keywords: ['charm', 'cord', 'bahirawa'] }),
  wear('ratnapura_thumb_ring', 'lapidary’s thumb-ring', 'finger', 0, 0.05, 300, 'A broad ring of buffalo horn, grooved across the face by ten thousand strokes of the bow-string that drives the cutting wheel. The groove has been deepened, at some time, by another thumb than yours.', { level: 10, skillBonus: { lapidary: 3 }, keywords: ['ring', 'thumb-ring', 'horn'] }),
  wear('ratnapura_saman_thread', 'red thread of Saman', 'wrist', 0, 0.01, 40, 'Seven strands of red cotton twisted together and knotted seven times, tied on at the god’s door before a pilgrim sets out for the mountain, and worn until it falls off of its own accord.', { bonus: { willpower: 1 }, keywords: ['thread', 'red', 'string'] }),
  wear('ratnapura_peak_amulet', 'pilgrim’s crystal', 'neck', 0, 0.1, 140, 'A drop of clear rock-crystal, cut with a single flat face and capped in copper, on a twisted thread. Hold it up at dawn on the summit, the pilgrims say, and it remembers the light.', { level: 10, bonus: { willpower: 1 }, skillBonus: { lore: 2 }, keywords: ['crystal', 'amulet', 'pendant', 'drop'] }),
  wear('ratnapura_saman_lotus', 'Red Lotus of Saman', 'neck', 0, 0.1, 1300, 'A lotus bud no longer than a finger-joint, carved from a single red tourmaline and seated in a cup of pale gold. For the length of one perahera it lay in the hand of the god’s image, where a red lotus always lies. It is given, very seldom, to someone who has given the god more.', { level: 14, unique: true, article: 'the', bonus: { willpower: 2, presence: 1 }, keywords: ['lotus', 'bud', 'pendant', 'red'] }),
  wear('ratnapura_black_mantle', 'Kalu Kotiya’s mantle', 'outer', 6, 3.0, 2400, 'The pelt of the black leopard of the Peak forest, dressed soft, lined with red cloth and clasped at the shoulder with a silver pin. In shadow it is simply black. In sunlight the rosettes come up in it like a pattern in watered silk, and people stop talking.', { level: 18, unique: true, article: '', bonus: { agility: 1, presence: 1 }, skillBonus: { stealth: 3 }, keywords: ['mantle', 'pelt', 'cloak', 'leopard'] }),
  item('ratnapura_black_pelt', 'black leopard pelt', 'material', 6, 1500, 'The skin of a black leopard, enormous, with one ear torn to a rag. Tilt it to the light and the rosettes are there, black within black.', { tags: ['hide', 'fine', 'trophy'], keywords: ['pelt', 'skin', 'hide', 'leopard'] }),
  wear('ratnapura_captains_gorget', 'Portuguese captain’s gorget', 'neck', 2, 0.9, 1500, 'A crescent of steel to guard the throat, blued and damascened with gold: a cross of the Order of Christ in the middle and, round the rim, a running pattern of little castles. Two hundred years in an oiled wrapping have not put a speck of rust on it.', { level: 14, unique: true, bonus: { presence: 1 }, keywords: ['gorget', 'collar', 'steel', 'crescent'] }),
  item('ratnapura_bahirawa_eye', 'Bahirawa’s Eye', 'treasure', 0.1, 2400, 'A cat’s-eye as big as a pigeon’s egg, the colour of honey held up to a lamp, with a line of white light down the middle of it that slides across the dome as you turn it, exactly as if something were looking round the room. The old gemmers gave it back to the earth rather than carry it to a king.', { unique: true, article: '', keywords: ['eye', 'cats-eye', 'cat’s-eye', 'stone', 'bahirawa'] }),
  wear('ratnapura_peak_butterfly', 'Butterfly of the Peak', 'neck', 0, 0.1, 1900, 'A butterfly of gold wire no bigger than a real one, its wings filled with slivers of yellow sapphire so thin that the light comes through them. It was made to the order of a king who climbed the mountain on foot, and left where only someone who looked the other way would find it.', { level: 12, unique: true, article: 'the', bonus: { luck: 1, willpower: 1 }, skillBonus: { climbing: 2 }, keywords: ['butterfly', 'samanala', 'pendant', 'gold'] }),
  item('ratnapura_weralupe_blue', 'Weralupe Blue', 'misc', 0.2, 0, 'A water-worn lump of sapphire the size of a hen’s egg, still half in its skin of yellow clay. Where the skin has rubbed away the stone is the blue of the sky straight overhead an hour after sunset, and when you hold it to the light there is no flaw in it that you can find. It is heavier than it should be. Everything about it is more than it should be.', { bound: true, article: 'the', keywords: ['blue', 'stone', 'sapphire', 'weralupe', 'lump'] }),
  item('ratnapura_kings_sannasa', 'talipot warrant', 'book', 0.1, 0, 'A strip of talipot leaf a cubit long, written with a stylus, blackened, and tied with a cord from which hangs a small seal of the lion.', { bound: true, unique: true, keywords: ['warrant', 'sannasa', 'leaf', 'talipot', 'ola'],
    read: 'It is in the round Sinhalese of the Palace secretaries, and somebody has pencilled the sense beneath it in a trader’s Tamil and worse Portuguese: “By order of the Maha Wasala. The bearer delivered into the King’s hand, of free will and unasked, a blue stone of the first water from the pits of Weralupe in the Nawadun Korale. Let no officer of the Four Korales, the Three, the Seven or of Sabaragamuwa hinder the bearer on road, ferry or mountain. Let the bearer be given rice and a roof.”' }),
];

const rooms: RoomDef[] = [
  // ─────────────────────────────── The hill road and Kuruwita ───────────────────────────────
  {
    id: 'ratnapura_kuruwita_road', region: 'ratnapura', title: 'The Thorn-Gate of Sabaragamuwa', terrain: 'road', flags: ['safe'], xy: [0, 3],
    ambient: ['A string of pilgrims in white comes down to the gate singing, and the watcher counts them through without getting up.', 'A pack-bullock, belled, shoulders through the gap with a sack of areca on either flank.', 'Somewhere up the hill a drum says a few words and is answered.'],
    desc: 'The road from Sitawaka climbs out of the Kelani country by a pass between two wooded hills, and at the top of the pass it comes to a hedge of thorn and a hurdle on a pole. This is a gate of the King of Kandy, and beyond it lies his province of Sabaragamuwa. It is a quieter gate than most. Two kinds of people go through it every day without question: pilgrims in white, bound for the Peak, and Moormen with pack-bullocks, bound for the gem bazaar. Everybody else is looked at. From the gap the road runs away south, downhill into a steaming valley of palms and paddy, and over the valley, sixty miles of forest away, stands a blue cone with its head in cloud. The Kelani country lies back to the north.',
    descNight: 'A fire burns under the watch-hut, and the hurdle is down. Beyond it the valley is a pit of darkness with one or two sparks at the bottom. The road goes south, down; the Kelani country lies north.',
    exits: { south: 'ratnapura_kuruwita' },
    details: {
      hedge: 'Thorn cut and piled and living thorn grown through it, chest-deep and a bowshot thick. It keeps out nothing that is determined. It makes a great deal of noise about it, however.',
      hurdle: 'A gate of woven thorn on a swinging pole. One man lifts it. It has no lock but the drum in the hut.',
      cone: 'Samanala Kanda: the Butterfly Mountain. The Moors and Christians call it Adam’s Peak, and say the first man stood there on one foot for a thousand years. It is the wrong shape to be real; it looks like something a child has drawn.',
      valley: 'Green upon green, with threads of smoke going straight up. Where the paddy shows there are little thatched roofs standing in the middle of the fields with nothing under them: those are the pit-heads.',
    },
    nodes: ['timber_trees', 'vine_tangle', 'deadfall', 'rattan_thicket'],
    discover: ['The Thorn-Gate of Sabaragamuwa', 30],
  },
  {
    id: 'ratnapura_kuruwita', region: 'ratnapura', title: 'Kuruwita', terrain: 'village', flags: ['safe'], stations: ['fire'], xy: [0, 2],
    ambient: ['A tapper comes down a kitul palm backwards with a bamboo of sap slung at his hip.', 'Treacle is boiling somewhere, and the whole village smells of burnt sugar and wood-smoke.', 'A woman pounds rice in a wooden mortar: thud, and thud, and thud.'],
    desc: 'A village of mud walls and deep thatch strung along the road under jak and areca, with the forest standing over it on both hands. This is kitul country. Every third tree is one of the great fishtail palms, each with a bamboo ladder lashed up its trunk and a pot hung under the flower, and before every house a broad iron pan is simmering over a slow fire, boiling the sap down to treacle and the treacle to jaggery. An old physician keeps a herb-garden behind a fence of live sticks. The road runs north, up to the gate, and south toward the gem fields; a path goes west to the sound of falling water, and another climbs east through the trees to a cave the monks keep.',
    descNight: 'The fires under the treacle-pans are banked to a red glow, one before every house, like a row of lamps. The forest is loud. The road runs north and south; paths go west to the falls and east up the hill.',
    exits: {
      north: 'ratnapura_kuruwita_road', south: 'ratnapura_gem_fields', west: 'ratnapura_bopath_falls',
      east: { to: 'ratnapura_diva_cave', stamina: 6, msg: 'You climb a path of roots and wet stone under dripping trees, for longer than seems reasonable, to a ledge under an overhanging cliff.' },
    },
    details: {
      pans: 'Shallow iron pans a yard across. The sap goes in thin and pale as water, and is skimmed and stirred for half a day until it will draw a thread between two fingers.',
      ladders: 'A single bamboo sixty feet long, with the stubs of its branches left on for rungs, tied to the palm with creeper. The tappers go up them with a pot and a knife and do not use their hands.',
      garden: 'Rows of small labelled plants, each with a stick beside it and a rag on the stick. The colours of the rags mean something to somebody.',
      palms: 'Kitul: the fishtail palm. The trunk makes the hardest wood in the island, the flower gives sap, the pith gives flour, and the fibre at the leaf-base makes rope that will hold an elephant.',
    },
    nodes: ['kitul_palms', 'kitul_grove', 'jak_tree', 'areca_palms', 'betel_vines'],
    discover: ['Kuruwita', 20],
  },
  {
    id: 'ratnapura_bopath_falls', region: 'ratnapura', title: 'The Bo-Leaf Falls', terrain: 'river', flags: ['water'], fish: 'hill_stream', xy: [-1, 2],
    ambient: ['Spray drifts across the pool and wets you without your noticing.', 'A kingfisher goes down the stream like a thrown jewel.', 'The roar of the fall changes note for a moment, as if it had taken a breath.'],
    desc: 'The Kuru Ganga comes out of the forest over a ledge of black rock, pinched at the lip and spreading as it falls, so that the white water takes the exact shape of a leaf of the bo-tree, point downward: Bopath Ella. At its foot is a round, deep pool the colour of bottle-glass, and below the pool the stream goes away over gravel bars between boulders as big as huts. The village says a hoard is hidden behind the fall, and that the price of it is a first-born son; nobody has yet paid. But the gemmers will tell you soberly that a pool under a fall is the river’s own washing-basket, and that the potholes in its floor have been catching heavy stones since before there were kings. The path goes back east to Kuruwita.',
    descNight: 'The fall is a pale leaf hanging in the dark, and the noise of it fills the whole hollow. Fireflies drift over the pool. The path goes back east.',
    exits: { east: 'ratnapura_kuruwita' },
    details: {
      pool: 'Green, cold and very deep under the fall. Where the sun strikes in you can see the bottom: rock, scooped into round holes like the inside of a pot.',
      ledge: 'Black gneiss, polished like metal by the water. Ferns grow in every crack of it, trembling.',
      boulders: 'Carried down by floods that nobody now alive has seen. The gravel packed behind them is the kind the gemmers call illam.',
    },
    nodes: ['ratnapura_pothole', 'gravel_bar', 'bamboo_clump', 'herb_patch'],
    spawns: [{ creature: 'water_monitor', max: 1, respawn: 300 }, { creature: 'ratnapura_purple_langur', max: 2, respawn: 300 }, { creature: 'fishing_cat', max: 1, respawn: 600, if: { time: ['night', 'dusk'] } }],
    discover: ['Bopath Ella, the Bo-Leaf Falls', 35],
  },
  {
    id: 'ratnapura_diva_cave', region: 'ratnapura', title: 'The Cave of the Lamp', terrain: 'cave', flags: ['indoors', 'sacred'], xy: [1, 2],
    ambient: ['Water falls, one drop at a time, into a stone basin that it has made for itself.', 'The flame of the stone lamp leans, and straightens, in a draught from somewhere inside the hill.'],
    desc: 'A great overhang of rock, deep enough to shelter a hundred people, with the forest hanging over its lip like a curtain. This is Batatota-lena, which the monks call Diva Guhava, the Cave of the Lamp: the tradition is that the Buddha rested here after he had set his foot on the mountain. A drip-ledge has been cut along the brow of the rock to turn the rain, and under it the hermits of a thousand years have left the marks of their keeping: a lime-washed wall, a reclining image no longer than a man, a stone lamp that pilgrims feed. At the very back, where the roof comes down, a low passage goes in under the hill, and beyond the reach of the lamp it is quite dark. The path goes down west to the village.',
    exits: { west: { to: 'ratnapura_kuruwita', stamina: 3, msg: 'You go down the path of roots, holding on where you can, into the smoke of the treacle-fires.' }, in: { to: 'ratnapura_diva_inner', msg: 'You stoop under the lip of the rock and go in, one hand on the wall. The light of the stone lamp follows you for six paces and then gives up.' } },
    details: {
      'drip-ledge': 'A groove chiselled along the brow of the cave so that rain runs off the lip instead of down the wall. It is the mark of a hermitage, and there are letters cut beneath it in a script nobody in the village can read.',
      image: 'A sleeping Buddha of brick and plaster, painted long ago. The paint has gone to the colour of the rock, all but the soles of the feet, which someone keeps red.',
      lamp: 'A bowl hollowed in a block of stone, black with a thousand years of oil. The wick is burning. It is always burning: a monk walks up from the valley at every quarter of the moon.',
      passage: 'It goes back a long way, and bends. The floor is trodden smooth, and not by bats.',
    },
    fixtures: [
      { id: 'niche', item: 'stone_cist', name: 'hermit’s niche', desc: 'A square hole cut in the rock wall at the height of a seated man’s hand, with a slab of slate leaned across it for a door. A hermit kept what little he owned here. People who shelter in the cave still leave something for the next comer.', open: false,
        contents: [{ item: 'clay_lamp' }, { item: 'lamp_oil', qty: [1, 2] }, { item: 'tinderbox', chance: 0.6 }, { item: 'ratnapura_aggala', qty: [1, 3], chance: 0.7 }, { item: 'blessed_thread', chance: 0.4 }, { item: 'herbal_tonic', chance: 0.3 }],
        restock: 14400 },
    ],
    discover: ['Diva Guhava, the Cave of the Lamp', 50],
  },
  {
    id: 'ratnapura_diva_inner', region: 'ratnapura', title: 'The Hermits’ Passage', terrain: 'cave', flags: ['dark', 'indoors', 'sacred', 'nocamp'], xy: [2, 2],
    ambient: ['Bats shift and settle in the roof with a sound like dry leaves.', 'Somewhere further in, water is dripping into water.'],
    desc: 'The passage runs back into the hill for thirty paces, never quite high enough to stand in, and then opens into a cell the hermits cut: a chamber the size of a bullock-cart, with a sleeping-ledge left in the living rock along one side and a niche for a lamp at its head. The floor is trodden smooth. The roof is furred with bats, and their droppings lie in a white-crusted drift against the far wall. It is as still in here as the inside of a jar. Somebody has been living in it lately: there is a leaf that held rice, a water-gourd, and a clay lamp that has burned dry. The passage leads back out to the cave.',
    exits: { out: { to: 'ratnapura_diva_cave', msg: 'You feel your way back along the passage toward a grain of yellow light, which grows into the stone lamp.' } },
    details: {
      ledge: 'A bed of rock, worn into a shallow trough by a thousand years of men who had given up softer ones.',
      lamp: 'A saucer lamp of red clay, quite dry, the wick burned down to the rim. Whoever lit it had no more oil, and has sat in the dark since.',
      leaf: 'A plantain leaf, scraped clean, and not yet withered. The physician’s rice, perhaps.',
      bats: 'Hundreds, hanging in the roof like dark fruit. They do not mind you. They have seen hermits.',
    },
    nodes: ['nitre_earth'],
    spawns: [{ creature: 'fruit_bat', max: 2, respawn: 300 }],
    discover: ['The hermits’ cell behind the Cave of the Lamp', 30],
  },
  // ─────────────────────────────── The gem fields ───────────────────────────────
  {
    id: 'ratnapura_gem_fields', region: 'ratnapura', title: 'The Gem Fields of Weralupe', terrain: 'field', flags: ['water'], xy: [0, 1],
    ambient: ['A basket of grey mud comes up a pit on a rope, and is carried off dripping to the washing-pond.', 'A washer straightens, picks something from his basket, looks at it against the sky, and throws it away.', 'Under the nearest thatch a pump of hollowed kitul trunk gasps and spits water into the paddy.'],
    desc: 'You would take it for an ordinary reach of rice-field, flat and bright green between wooded hills, if it were not for the roofs. A dozen of them stand out in the paddy, squares of thatch on four posts with nothing beneath but a hole: a shaft six feet across, cribbed with logs and fern, going down thirty and forty feet through the clay to the gravel an old river left there. Men go down these with a basket and come up grey from head to foot. The gravel, which they call illam, is carried to a dammed pond by the road and washed in wide shallow baskets by men standing to the waist in water, and beside the pond lie heaps of what the washers have thrown out. By the largest pit a ladder of lashed bamboo goes down into the dark, and before it stands a little shrine of sticks. The road runs north to Kuruwita and south to the bazaar; a track goes east to some older workings.',
    descNight: 'The pit-roofs stand black in the starlit paddy like a village on stilts. A watchman’s fire burns by the washing-pond, and frogs fill the whole valley. The road runs north and south; a track goes east.',
    exits: {
      north: 'ratnapura_kuruwita', south: 'ratnapura_bazaar', east: 'ratnapura_old_pits',
      down: { to: 'ratnapura_deep_pit', stamina: 5, msg: 'You go down the bamboo ladder, rung after rung, with the square of daylight shrinking over your head and the walls sweating. At the bottom you step off into a hand’s depth of water.' },
    },
    details: {
      pond: 'A stream dammed with clay to make a pool thigh-deep. The water is the colour of milk. A man can wash his gravel here as well as in any river. (WASH)',
      baskets: 'Watti: shallow cones of split cane, a yard across. The washer spins one just under the water, with a turn of the wrists that takes a year to learn, and the mud goes over the rim while the heavy stones crawl to the centre.',
      roofs: 'Thatch on four posts, to keep the rain from filling the shaft faster than the pump can empty it.',
      pump: 'A kitul trunk hollowed from end to end, with a leather flap inside and a boy on the end of the handle. It gasps like something dying, all day, and the pit stays just workable.',
    },
    features: [
      { id: 'pit_shrine', name: 'shrine of sticks', keywords: ['shrine', 'sticks', 'board', 'offering', 'stand', 'pideni'],
        desc: 'Four sticks and a platform of plaited leaf, breast-high, at the lip of the great pit. On it are the remains of an offering: a clay lamp, a sheaf of betel, a pot with a crust of boiled-over milk. No pit in Sabaragamuwa is opened without it. Nailed to one of the sticks is a little board with letters burnt into it. (You could READ it.)',
        read: 'The board is burnt with a hot nail, in careful letters, by somebody who had it from his father: “To the one who keeps what lies below. First the LAMP is lit. Then the BETEL is laid. Then the MILK is poured. Only then does the MAMMOTY break the ground. Who brings a coin insults him. Who brings a sword is a fool.”' },
    ],
    nodes: ['gem_pit', 'ratnapura_illam_heap', 'clay_bank'],
    spawns: [{ creature: 'bandicoot', max: 1, respawn: 300 }, { creature: 'rat_snake', max: 1, respawn: 400 }],
    discover: ['The gem fields of Weralupe', 30],
  },
  {
    id: 'ratnapura_deep_pit', region: 'ratnapura', title: 'The Bottom of the Great Pit', terrain: 'mine', flags: ['dark', 'indoors', 'nocamp'], xy: [-1, 1],
    ambient: ['Water runs down the cribbing in threads and drips into the sump.', 'High overhead the pump gasps, and the level round your ankles sinks a finger’s breadth.', 'A prop creaks, considers, and holds.'],
    desc: 'Forty feet down, the shaft opens into a low chamber propped with logs of kitul, where the clay ends and the gravel begins: a band of rounded pebbles, grey and rust and milk-white, packed in blue mud. This is the illam, and men have followed it outward from the foot of the ladder in drifts no higher than a crouching man. Most are worked today. One, on the far side, is old: the props in it are black, and it ends after a few paces at a slab of dressed stone set upright in the clay, carved with six small figures. The ladder goes up.',
    exits: { up: { to: 'ratnapura_gem_fields', stamina: 7, msg: 'You climb the bamboo, hand over hand, toward a square of light that takes a long time to grow.' } },
    details: {
      gravel: 'Every pebble in it is harder than iron and as round as an egg; that is how the gemmers know it. Soft stones do not survive an old river.',
      props: 'Kitul trunks, which do not rot in wet ground. The newer ones are yellow. Somebody has tied a rag of red cloth to the oldest.',
      drifts: 'Tunnels the width of a man’s shoulders. A candle burns at the end of one, and something scrapes.',
      sump: 'A hole in the floor where the water gathers, and where the foot of the kitul pump stands sucking.',
    },
    features: [
      { id: 'bahirawa_slab', name: 'carved slab', keywords: ['slab', 'stone', 'figures', 'carving', 'carved', 'door', 'niche'],
        desc: [
          { if: { flag: 'ratnapura_slab_solved' }, text: 'A slab of dressed stone standing open on a pivot, like a door a hand’s breadth thick. Behind it is a niche the size of a rice-pot, lined with clean river sand, and empty. Four of the six little figures on the slab are pressed in.' },
          { text: 'A slab of dressed stone set upright in the clay at the end of the old drift, where no slab has any business to be. Six small figures are carved on it in a row, each on its own raised boss: a LAMP, a COIN, a sheaf of BETEL, a SWORD, a pot of MILK and a MAMMOTY. The bosses are worn smooth, and each of them gives a little under the thumb. Whoever worked this drift did not finish by taking something out. They finished by putting something back. (You could PRESS them.)' },
        ],
        sequence: {
          verb: 'press', steps: ['lamp', 'betel', 'milk', 'mammoty'], decoys: ['coin', 'sword'], flag: 'ratnapura_slab_solved',
          progress: 'The boss sinks a finger’s depth into the stone and stays there. Somewhere behind the slab, sand trickles.',
          fail: 'The boss sinks — and every one of them comes back out together, with a knock like a knuckle on a door. Somewhere overhead a prop creaks. That was not the order of the rite.',
          solved: [
            { msg: 'The mammoty goes in last, and the whole slab turns on a stone pivot as if it weighed nothing. Behind it is a niche lined with clean white sand, and on the sand, by itself, lies a stone the colour of honey. A line of light opens down the middle of it as your lamp comes near, and follows you.',
              giveItem: 'ratnapura_bahirawa_eye', xp: 360, discover: ['ratnapura_bahirawa_niche', 'The offering the old gemmers gave back', 80], rumor: '{name} has opened the old gemmers’ niche at the bottom of the great pit of Weralupe.' },
          ],
        } },
    ],
    nodes: ['deep_gem_pit', 'gem_pit'],
    spawns: [{ creature: 'fruit_bat', max: 2, respawn: 300 }, { creature: 'giant_centipede', max: 1, respawn: 400 }, { creature: 'python', max: 1, respawn: 900, chance: 0.4 }],
    discover: ['The bottom of the great pit', 45],
  },
  {
    id: 'ratnapura_old_pits', region: 'ratnapura', title: 'The Drowned Pits', terrain: 'swamp', flags: ['water'], xy: [1, 1],
    ambient: ['A bubble rises in one of the old shafts, and breaks, and the scum closes over it.', 'A water-hen walks across the lotus leaves on enormous feet.', 'Something that was sitting on the bank is not sitting there any more.'],
    desc: 'Here the gravel was followed, a generation ago, until the pumps could no longer keep the water down; and then the pits were left. The paddy has not been planted since. A score of old shafts stand open among the reeds, brimful of brown water, each with the stumps of its four roof-posts round it, and the spoil-heaps between them have grown a skin of grass. Lotus has taken the largest. People still come here: boys, to pick over the old heaps for what their grandfathers’ washers missed, and by night another sort, who find it convenient that no honest man will walk this track after dark. The track goes back west to the working fields.',
    descNight: 'The drowned shafts shine like dull coins among the reeds. There is a smell of mud and lotus, and, from somewhere close, of a pipe that has just been knocked out. The track goes back west.',
    exits: { west: 'ratnapura_gem_fields' },
    details: {
      shafts: 'Six feet across and nobody knows how deep now. The cribbing has gone soft as cheese. Do not stand near the edge.',
      heaps: 'Gravel that was washed once, carelessly, by men who were looking for sapphires and nothing else. There is garnet in it, and crystal, and sometimes better.',
      reeds: 'Taller than a man, and trodden in places into narrow paths that do not lead to any pit.',
    },
    fixtures: [
      { id: 'cache', item: 'stone_cist', name: 'hollow under a roof-post', desc: 'Where one of the old roof-posts has rotted through, there is a hole under its stump, lined with a piece of oiled cloth. Somebody has been using it as a cupboard.', hidden: 14, open: true,
        contents: [{ item: 'rock_crystal', qty: [2, 5] }, { item: 'rough_garnet', qty: [1, 2], chance: 0.7 }, { item: 'rough_zircon', chance: 0.35 }, { item: 'geuda', chance: 0.3 }, { item: 'arrack', chance: 0.6 }, { item: 'torch', qty: [1, 2] }, { item: 'silver_ducatoon', chance: 0.25 }],
        restock: 18000 },
    ],
    nodes: ['ratnapura_illam_heap', 'gem_pit', 'lotus_pond'],
    spawns: [{ creature: 'water_monitor', max: 1, respawn: 300 }, { creature: 'mugger_crocodile', max: 1, respawn: 900, chance: 0.4 }, { creature: 'ratnapura_pit_robber', max: 2, respawn: 300, if: { time: ['night', 'dusk'] } }],
    discover: ['The drowned pits', 35],
  },
  // ─────────────────────────────── The town ───────────────────────────────
  {
    id: 'ratnapura_bazaar', region: 'ratnapura', title: 'The Gem Bazaar of Ratnapura', terrain: 'town', flags: ['safe', 'market', 'bank'], xy: [0, 0],
    ambient: ['Two dealers bargain with their hands clasped under a cloth, and neither face moves.', 'A man opens a twist of paper, and four heads bend over it at once.', 'A pack-bullock sneezes in the dust, and all its bells go off together.'],
    desc: 'Ratnapura: the City of Gems. It is one broad street of red earth between the river and the hill, with a banyan in the middle of it, and under the banyan, from the time the mist lifts until an hour before noon, sits the richest market in the island. There are no stalls. Men squat in the shade in twos and threes, each with a fold of white paper in his waistcloth, and what is in the paper is shown on the palm of the hand, in the morning light only, to a buyer who says nothing at all. The Moorish dealers have their houses along the east side, with barred windows. Opposite, under a canopy of white cloth, the King’s gem-officer keeps his scales and his registers; next to him a shop sells everything a pit needs. The road runs north to the gem fields and south toward the river; a lane of cutters opens to the east, and to the west a wide avenue leads to the god’s devale.',
    descNight: 'The banyan is a black cloud over an empty street. Lamps burn behind the bars of the dealers’ houses, where the day’s buying is being sorted, and a watchman walks from one end of the bazaar to the other, coughing so that nobody shall mistake him. The road runs north and south; the cutters’ lane is east, the devale west.',
    exits: { north: 'ratnapura_gem_fields', east: 'ratnapura_cutters_lane', west: 'ratnapura_devale', south: 'ratnapura_madama' },
    details: {
      banyan: 'Its aerial roots have come down and thickened into a hall of pillars. The ground under it is polished by generations of men sitting on their heels.',
      papers: 'A square of white paper folded in a particular way, so that it can be opened with one hand. A dealer of forty years’ standing carries his whole capital in six of them.',
      canopy: 'White cloth on four lacquered poles, the mark of the King’s business. Under it are a low desk, a pair of scales in a box, and a stack of palm-leaf registers bound in boards.',
      houses: 'Whitewashed, thick-walled, with an iron-barred window to the street and the real door somewhere round the back.',
    },
    discover: ['Ratnapura, the City of Gems', 30],
  },
  {
    id: 'ratnapura_cutters_lane', region: 'ratnapura', title: 'The Lane of the Wheel', terrain: 'town', flags: ['safe'], stations: ['workbench'], xy: [1, 0],
    ambient: ['A dozen bows saw back and forth along the lane, and a dozen wheels answer with a thin steady singing.', 'A goldsmith blows through his pipe into the charcoal, and his whole face lights up red.', 'A cutter holds a stone up to the sky on its stick, breathes on it, and puts it back to the wheel.'],
    desc: 'A narrow lane running east from the bazaar, roofed almost over by the eaves of the houses, and in every doorway a man sits cross-legged at a hanaporuwa: a wheel of lead and emery on a wooden axle, spun back and forth by a bow. In his other hand is a stick with a stone cemented to its end, and he leans it to the wheel, and looks, and leans it again, a thousand times a day. This is where the mud of the pits is turned into the thing a king wears. The goldsmiths have the far end of the lane, squatting over pots of charcoal; and between a cutter and a goldsmith, behind a counter with a brass grille, sits the man who lends money on whatever the others produce. The bazaar is west. At its eastern end the lane becomes the pilgrim road, which goes off northeast toward the mountain.',
    descNight: 'The wheels are still, and the lane smells of charcoal and lamp-oil. Behind one shutter a bow is still sawing: somebody has a stone that will not wait for daylight. The bazaar is west; the pilgrim road goes northeast.',
    exits: { west: 'ratnapura_bazaar', northeast: 'ratnapura_gilimale' },
    details: {
      wheels: 'A disc of lead as broad as a plate, charged with powdered emery and water. It turns half a turn one way and half a turn back, and it is the back-stroke that cuts.',
      grille: 'Brass bars as thick as a finger, with a slot at the bottom wide enough for a hand and a stone, and not for anything more.',
      eaves: 'So close overhead that the lane is dry in any rain, and so low that a tall man learns to stoop.',
    },
    fixtures: [
      { id: 'wheel', item: 'cutting_wheel', name: 'pupil’s wheel', desc: 'A cutting-wheel at the mouth of the lane, older than the rest and a little out of true, at which anyone may sit who is willing to be laughed at. (CUT a rough stone here, with the stone in your hand.)' },
      { id: 'brazier', item: 'smithy_forge', name: 'goldsmith’s charcoal pot', desc: 'A clay pot of glowing charcoal with a blow-pipe leaning against it, kept alight all day at the goldsmiths’ end of the lane.' },
    ],
    discover: ['The Lane of the Wheel', 25],
  },
  {
    id: 'ratnapura_devale', region: 'ratnapura', title: 'The Great Devale of Saman', terrain: 'town', flags: ['safe', 'sacred'], xy: [-1, 0],
    ambient: ['A conch sounds from the inner court, three long notes, and the pigeons go up off the roof together.', 'A woman lays a red flower on the step, touches the step, and touches her forehead.', 'The temple elephant shifts his weight under his shed and sighs like a bellows.'],
    desc: 'A broad avenue of iron-wood trees leads from the bazaar to a long flight of steps, and at the top of the steps, on a terrace above the river, stands the Maha Saman Devale: the house of Sumana Saman, lord of the mountain, who rides a white elephant and holds a red lotus. Its roofs rise one behind another in tiers of small flat tiles, and its pillars are of carved wood, painted. It is not the first house the god has had here. The Portuguese pulled the old one down and built a fort and a church on the terrace; the kings of Kandy pulled those down in their turn, and the present devale stands on the stump of a bastion. Their masons were thrifty: a carved slab the Portuguese left is built into the wall of the outer court, and at the foot of the same wall, half buried, is an iron-bound box that nobody has ever opened. The avenue leads back east to the bazaar. A path goes west along the hill, and steps go down south to the god’s rice-fields.',
    descNight: [
      { if: { event: 'ratnapura_perahera' }, text: 'The whole terrace is alight. Torches of copra flare in iron cressets down both sides of the avenue, whip-crackers split the air, the drums have found the pace of a heart, and between two rows of dancers the temple elephant comes down the steps in a coat of red and gold, with the god’s casket rocking under a canopy on his back. The avenue goes east, if you could get through the crowd.' },
      { text: 'One lamp burns at the head of the steps and another before the inner door, and the tiered roofs stand black against the stars. The river is loud below the terrace. The avenue leads east; a path goes west, and steps go down south.' },
    ],
    exits: { east: 'ratnapura_bazaar', west: 'ratnapura_plumbago_hill', south: 'ratnapura_devale_fields' },
    details: {
      roofs: 'Three tiers of flat clay tiles, each row lapped on the next like the scales of a fish, with a brass finial at the peak that catches the first light.',
      pillars: 'Jak-wood, carved with dancers, creepers and geese, and painted in red, yellow and a blue that has gone grey.',
      elephant: 'An old tusker with pink freckled ears, who carries the god’s casket once a year and stands the rest of it under a shed, being fed by pilgrims. He belongs to the devale and so, in a sense, do they.',
      steps: 'Forty of them, of river stone, each worn into a shallow dish in the middle.',
    },
    features: [
      { id: 'pinhao_slab', name: 'Portuguese slab', keywords: ['slab', 'carving', 'portuguese', 'soldier', 'warrior', 'inscription', 'wall'],
        desc: 'A slab of grey stone as tall as a man, built into the wall of the outer court. On it, in high relief, a soldier in a morion and breastplate stands with his sword raised over a fallen warrior, on whose body he has planted his foot. It was cut to boast, by the victors of one afternoon; the god’s people set it in his wall, low down, where the rain drips on it. Round the border runs a line of Portuguese lettering. (You could READ it.)',
        read: 'The letters are worn, and it is the devale’s old lay-custodians who have kept the sense of them, having had it from a friar the King’s men took in the fort: “WITH THIS SWORD I OVERCAME THIS MAN. IT IS TWENTY-THREE YEARS THAT I HAVE GONE ABOUT IN INDIA, AND FIFTEEN THAT I HAVE SERVED AS CAPTAIN. — I, SIMÃO PINHÃO.” Twenty-three in the East; fifteen as a captain.' },
      { id: 'captains_box', name: 'iron-bound box', keywords: ['box', 'iron-bound', 'coffer', 'chest', 'dial', 'plate'],
        desc: [
          { if: { flag: 'ratnapura_box_solved' }, text: 'A coffer of black wood strapped with iron, sunk to half its height in the foot of the bastion wall. The lid stands back on its hinges, and there is nothing inside but a square of old oiled silk.' },
          { text: 'A coffer of black wood strapped with iron, sunk to half its height in the foot of the old bastion wall, where the King’s masons found it and left it. It has no keyhole. In the lid is set a brass plate with a ring of numerals from I to XXX and a pointer that turns stiffly under the hand, and round the plate is engraved, in the same lettering as the slab above it: QVANTOS ANNOS ESPEREI. The kapurala will tell you what the friar said that meant. (You could ANSWER it.)' },
        ],
        read: 'QVANTOS ANNOS ESPEREI. — “How many years I waited.” Waited for what, the plate does not say. The slab over your head may.',
        answer: {
          accept: ['8', 'eight', 'viii', 'oito', 'eight years', '8 years'],
          wrong: 'You turn the pointer to it. Nothing whatever happens, and the soldier on the slab above you goes on looking pleased with himself.',
          flag: 'ratnapura_box_solved',
          solved: [
            { msg: 'Twenty-three years in the East, and fifteen of them a captain: he waited eight. You turn the pointer to VIII. Something inside the lid falls with a clack that has been two hundred years coming, and the lid lifts. In a wrapping of oiled silk, as bright as the day it was put away, lies a crescent of blued steel worked with gold; and under it, a few coins of a king who has been dead since before the Dutch came.',
              giveItem: 'ratnapura_captains_gorget', xp: 300, discover: ['ratnapura_captains_box', 'The captain’s box in the devale wall', 70], rumor: '{name} has opened the Portuguese captain’s box at the Saman Devale, which nobody had opened in two hundred years.' },
            { giveItem: ['portuguese_cruzado', 3] },
          ],
        } },
    ],
    discover: ['The Maha Saman Devale', 35],
  },
  {
    id: 'ratnapura_plumbago_hill', region: 'ratnapura', title: 'The Black-Lead Diggings', terrain: 'mountain', xy: [-2, 0],
    ambient: ['A pick rings on rock inside the hill, and the sound comes out of three holes at once.', 'Everything here leaves a grey shine on your fingers: the path, the leaves, the air.', 'A porcupine has been at the foot of a tree, and left a litter of chewed bark.'],
    desc: 'The path climbs a steep hillside of boulders and scrub jungle, and half-way up it the ground turns grey. Trenches have been driven into the slope along a seam of something black and greasy that marks whatever touches it: kalu-miniran, black-lead, which the Dutch bought for their crucibles and the smiths of the country use to dress a mould. The diggings are nobody’s in particular; a man comes up with a pick when he needs a load. Higher up, rust-red stone shows where iron lies, and a face of grey rock has been quarried in steps. From here you can see the whole valley, the river looping through it, and the tiered roofs of the devale below. The path goes down east.',
    descNight: 'The trenches are black mouths in a grey hillside. Something heavy is moving about in the scrub above, snuffling, taking its time. The path goes down east to the devale.',
    exits: { east: 'ratnapura_devale' },
    details: {
      seam: 'A vein a hand’s breadth wide, soft enough to cut with a knife, with a shine on it like a new musket-ball.',
      trenches: 'Chest-deep and roughly propped. They go in until the digger loses his nerve, and then somebody else starts another.',
      valley: 'The Kalu Ganga coming down in loops as brown as a snake, the green squares of paddy, and far to the northeast, over everything, the mountain.',
    },
    nodes: ['plumbago_seam', 'iron_outcrop', 'stone_quarry', 'deadfall'],
    spawns: [{ creature: 'porcupine', max: 1, respawn: 400 }, { creature: 'wild_boar', max: 1, respawn: 400 }, { creature: 'russells_viper', max: 1, respawn: 600, chance: 0.5 }, { creature: 'sloth_bear', max: 1, respawn: 900, chance: 0.4, if: { time: ['night', 'dusk'] } }],
    discover: ['The black-lead diggings', 30],
  },
  {
    id: 'ratnapura_devale_fields', region: 'ratnapura', title: 'The God’s Fields', terrain: 'field', flags: ['farmland', 'water'], plots: 6, xy: [-1, -1],
    ambient: ['A line of women moves backward across a flooded plot, setting out seedlings to a song.', 'An egret stalks along the bund, stabs, and swallows.', 'A boy on a platform bangs a clapper, and a cloud of rice-birds lifts and settles again.'],
    desc: 'Below the devale terrace the valley floor is laid out in rice-fields: small plots, stepped very slightly one below another, each ringed with a bund of grassed mud along which people walk. These are the god’s lands. The villages that hold them owe the devale their service in return — one the drummers, one the torch-bearers, one the men who wash the elephant — and it is arranged so that nobody quite knows whether he is a tenant or a servant, which suits everybody. The tenants will let a stranger take a corner for a season, for a share. Steps climb north to the devale; a path follows the bund east to the rest-house.',
    descNight: 'The plots are squares of grey water with stars in them. A watcher in a tree-hut calls to another across the fields, to keep the pig out and himself awake. Steps climb north; the bund path goes east.',
    exits: { north: 'ratnapura_devale', east: 'ratnapura_madama' },
    details: {
      bunds: 'Banks of mud a foot wide and a foot high, kept in repair with the feet. Every one of them is somebody’s boundary and has been argued over.',
      plots: 'Some are under water, some green, and one or two stand in stubble with a buffalo tethered in them. (PLANT, TEND and HARVEST here.)',
      platform: 'A hut on four tall poles where a boy sits all day with a wooden clapper and a sling, earning his rice.',
    },
    nodes: ['yam_bank', 'turmeric_patch', 'fruit_trees'],
    spawns: [{ creature: 'peafowl', max: 1, respawn: 400 }, { creature: 'bandicoot', max: 1, respawn: 300 }, { creature: 'wild_boar', max: 1, respawn: 600, if: { time: ['night'] } }],
  },
  {
    id: 'ratnapura_madama', region: 'ratnapura', title: 'The Rest-House by the River', terrain: 'village', flags: ['safe', 'inn'], stations: ['fire'], xy: [0, -1],
    ambient: ['A pot of rice is drained in the cook-house with a great hiss.', 'Two women at the end of the veranda are playing a board game with seeds, very fast, without a word.', 'A bullock driver snores under his cart with his head on a sack of salt.'],
    desc: 'South of the bazaar the road comes down to the river bank, and here, under three enormous mango trees, stands a madama: a rest-house of the country, built by some pious person long ago for the comfort of travellers and kept ever since by whoever had the cooking of it. It is a long hall open on all four sides, with a floor of beaten clay raised a step above the mud, a roof of thatch as thick as a man’s arm is long, and a cook-house behind. Half the people on its mats are pilgrims and the other half are in the gem trade, and they do not talk to each other much. The road goes north to the bazaar and south to the boat-landing; a path runs west along the rice-fields, and the high road to the east follows the river toward Pelmadulla.',
    descNight: 'A single lamp hangs from the ridge-pole, and under it the hall is carpeted with sleepers rolled in their cloths. Somebody is telling a story in a low voice to somebody else who is not asleep. The road goes north and south; paths go west and east.',
    exits: { north: 'ratnapura_bazaar', west: 'ratnapura_devale_fields', south: 'ratnapura_ghat', east: 'ratnapura_pelmadulla' },
    details: {
      hall: 'No walls, and so no doors, and so nobody can be turned away from it: that was the builder’s idea. The pillars are whole tree-trunks, and each has a ring of grease at the height of a seated man’s shoulders.',
      mangoes: 'Three trees, each as wide as a house, planted in a row by the same hand. The fruit is small, sour and free.',
      'cook-house': 'A lean-to of mud and thatch, black inside, with three hearths and a row of pots that never go quite cold.',
    },
    nodes: ['fruit_trees'],
    discover: ['The rest-house at Ratnapura', 20],
  },
  {
    id: 'ratnapura_ghat', region: 'ratnapura', title: 'The Boat-Landing on the Black River', terrain: 'river', flags: ['water'], fish: 'river', xy: [0, -2],
    ambient: ['A padda-boat swings out into the stream, finds the current, and is gone round the bend in a breath.', 'Men wade out with sacks of areca on their heads and tip them into a boat like water into a pot.', 'The river sucks at the foot of the landing-stage and lets go.'],
    desc: 'The Kalu Ganga, the Black River, comes round a bend here broad and strong, the colour of strong tea, and on the inside of the bend is a landing of logs where the padda-boats lie: long, flat, mat-roofed, twenty of them nosed into the bank like cattle at a trough. Everything the gem country sells that is not a gem goes down from this place — areca nut, jaggery, black-lead, rattan — and everything it buys comes up: salt, dried fish, cloth, iron. Two days will take a boat down to the sea at Kalutara, running on the flood like a leaf. Ten will bring it back, poled every yard. The road goes north to the rest-house.',
    descNight: 'The boats lie along the bank with a spark of fire on each, and the river goes by in the dark with a sound like a great many people whispering. The road goes north.',
    exits: { north: 'ratnapura_madama' },
    details: {
      boats: 'Flat-bottomed, forty feet long, with a house of bent cane and matting amidships and a steering-oar as long as the boat. They are built to be dragged over rapids and to float in a foot of water.',
      landing: 'Coconut logs pinned into the bank and floored with split bamboo, greasy with mud and jaggery.',
      sacks: 'Areca nut, mostly: the hard little nut that all Asia chews with betel. Sabaragamuwa grows the best of it, and the Moors carry it to the coast by the boatload.',
    },
    nodes: ['clay_bank', 'bamboo_clump', 'deadfall'],
    spawns: [{ creature: 'water_monitor', max: 1, respawn: 300 }, { creature: 'mugger_crocodile', max: 1, respawn: 900, chance: 0.4, if: { time: ['night', 'dusk'] } }, { creature: 'river_pirate', max: 1, respawn: 600, chance: 0.5, if: { time: ['night'] } }],
    discover: ['The boat-landing on the Black River', 25],
  },
  // ─────────────────────────────── The road to the east ───────────────────────────────
  {
    id: 'ratnapura_pelmadulla', region: 'ratnapura', title: 'Pelmadulla', terrain: 'village', flags: ['safe'], stations: ['forge', 'workbench', 'fire'], xy: [1, -1],
    ambient: ['A hammer rings on an anvil, three light strokes and one heavy.', 'A woman spreads areca nuts to dry on a mat, turning them with her foot.', 'Pepper vines rustle on their standards as a squirrel runs up one.'],
    desc: 'A village at a meeting of roads, a morning’s walk up the river from Ratnapura, where the valley opens into gardens. Areca palms stand over every roof, as slender and straight as ruled lines, with pepper trained up their trunks; there are jak and coconut, and plots of betel under shades of plaited leaf. It is a comfortable place, and the reason is a smithy: the best in Sabaragamuwa, they say, which makes the mammoties, the pit-bars and the pump-irons for the whole gem country, and for people who ask politely, other things. The high road goes west to Ratnapura and east, up the valley of the Weganga, toward Balangoda and the wall of the Uva hills.',
    descNight: 'The smithy fire is a red eye under its thatch, never quite shut. Dogs bark the length of the village and back again. The high road goes west and east.',
    exits: { west: 'ratnapura_madama', east: 'ratnapura_weganga' },
    details: {
      smithy: 'A shed open on three sides, with a clay forge, a pair of goatskin bellows worked by a boy with his feet, and an anvil that is simply a block of iron let into a tree-stump.',
      gardens: 'Every house stands in its own: an untidy, shady wealth of palm, vine, fruit and root, with a well in the middle and a fence that keeps nothing out.',
      roads: 'One follows the river down to Ratnapura. One goes east to Balangoda. A third, which is only a footpath, goes south over the hills to the Rakwana country.',
    },
    nodes: ['areca_palms', 'pepper_vines', 'jak_tree', 'betel_vines', 'coconut_palms'],
    discover: ['Pelmadulla', 20],
  },
  {
    id: 'ratnapura_weganga', region: 'ratnapura', title: 'The Gravel Bars of the Weganga', terrain: 'river', flags: ['water'], fish: 'hill_stream', xy: [2, -1],
    ambient: ['A sambar belling, somewhere up the valley, sounds like a man shouting one word.', 'The stream sorts its gravel with a continual small clatter.', 'A fish-eagle sits on a dead tree over the water, saying nothing.'],
    desc: 'East of the gardens the road takes to the bed of a river: the Weganga, a clear, quick stream that comes down out of the hills in braids, between banks of shingle as white as bone. The road fords it four times in a mile. There are no villages here and no pits; the King’s officers do not come so far, and so the bars are worked, when they are worked at all, by a man alone with a basket who does not give his name. He will tell you that this stream carries more than stones. In the black sand that gathers behind the boulders there is, now and then, a colour that is not mica. The road goes west to Pelmadulla and east toward the pass.',
    descNight: 'The shingle shines under the stars, and the water runs loud and cold over the fords. Eyes show green at the edge of the trees, a pair, and then another pair. The road goes west and east.',
    exits: { west: 'ratnapura_pelmadulla', east: 'ratnapura_balangoda_pass' },
    details: {
      shingle: 'Quartz, mostly, rolled as round as eggs. Turn a few over and there is garnet among them like spilt seed.',
      'black sand': 'Heavy and fine, the last thing the water lets go of. It is iron for the most part. For the least part it is something else, and men have gone mad over the difference.',
      fords: 'Knee-deep in the dry weather. The bullock-drivers pile a cairn at each one, and add a stone to it for luck.',
    },
    nodes: ['gravel_bar', 'gold_stream', 'deadfall', 'bamboo_clump'],
    spawns: [{ creature: 'sambar', max: 1, respawn: 500 }, { creature: 'spotted_deer', max: 2, respawn: 400 }, { creature: 'python', max: 1, respawn: 900, chance: 0.35 }, { creature: 'ratnapura_pit_robber', max: 1, respawn: 600, chance: 0.5, if: { time: ['night'] } }],
    discover: ['The gravel bars of the Weganga', 30],
  },
  {
    id: 'ratnapura_balangoda_pass', region: 'ratnapura', title: 'The Balangoda Road', terrain: 'road', xy: [3, -1],
    ambient: ['A caravan of pack-bullocks winds down out of the east, bells first, dust after.', 'The wind off the hills is suddenly dry, and smells of grass instead of leaves.', 'A hawk hangs over the road without moving a feather.'],
    desc: 'The valley narrows, the forest thins, and the road begins to climb beside the stream. Ahead of you the whole east is shut by a wall: the scarp of the Uva hills, grey-blue and immensely high, with waterfalls hanging down it like white threads and cloud pouring over its lip. Somewhere up there a pass goes through to the open grass country beyond, and it is the only road for a hundred miles. The wet country ends about here. The trees have smaller leaves, the grass stands in tall yellow clumps, and the air has stopped dripping. A lean-to of bullock-drivers’ making stands by the road with a pile of pack-saddles beside it. The road goes back west toward Pelmadulla.',
    descNight: 'The scarp is a black wall across half the sky, with one fire burning impossibly high up on it. The road is empty. Jackals are calling from the grass on both sides. The road goes back west.',
    exits: { west: 'ratnapura_weganga' },
    details: {
      scarp: 'Four thousand feet of rock and forest, standing up out of the plain like the side of a table. The pass over it is called Haputale by those who have come down it alive.',
      waterfalls: 'A dozen of them, so far off that they make no sound and do not seem to move.',
      'lean-to': 'Four posts and a roof of grass, with a ring of stones for a fire. It belongs to the tavalam men, the Moors who carry salt up to Uva on bullocks and bring down whatever Uva has.',
    },
    nodes: ['maana_grass', 'lac_trees', 'deadfall', 'stone_quarry'],
    spawns: [{ creature: 'jackal', max: 2, respawn: 300 }, { creature: 'russells_viper', max: 1, respawn: 600, chance: 0.5 }, { creature: 'dacoit', max: 2, respawn: 400, if: { time: ['night', 'dusk'] } }],
    discover: ['The Balangoda road, under the wall of Uva', 30],
  },
  // ─────────────────────────────── The pilgrim road ───────────────────────────────
  {
    id: 'ratnapura_gilimale', region: 'ratnapura', title: 'Gilimale: the Last Fields', terrain: 'village', flags: ['safe', 'inn'], stations: ['fire'], xy: [2, 1],
    ambient: ['A band of pilgrims sets off for the mountain, their leader calling the line of a song and the rest answering.', 'An old woman is being carried past in a chair of creepers by two grandsons, on her way up.', 'Somebody is counting heads: “Forty-one. Forty-one. Who is not here?”'],
    desc: 'The pilgrim road leaves the last of the gardens behind and comes to a wide green bowl of rice-fields ringed by forest: Gilimale, the Swallowed Village, the last cultivated ground this side of the mountain. Its fields were given long ago to feed those who climb, and its people have been feeding them ever since. A big ambalama stands at the edge of the paddy, a pilgrims’ hall of stone pillars and tiles, and round it in the season is a camp of several hundred people in white: whole villages travelling together under a leader, with their cooking pots, their sick and their grandmothers. Beyond the fields a river crosses the road. The stumps of a bridge stand in it; the pilgrims wade. The road goes back southwest toward Ratnapura; the ford lies northeast, and beyond it the forest.',
    descNight: 'Fires burn all round the ambalama, and round each a ring of white-clothed people is singing the verses of the road, one band answering another across the dark. Nobody sleeps much at Gilimale. The road goes southwest; the ford is northeast.',
    exits: {
      southwest: 'ratnapura_cutters_lane',
      northeast: { to: 'ratnapura_palabaddala', stamina: 8, check: { skill: 'dodge', difficulty: 10, fail: 'The river is thigh-deep and faster than it looks. Half-way over, a stone turns under your foot; you go down, and are rolled thirty yards before you can get a hand on a root and haul yourself out on the bank you started from.', damage: 4 }, msg: 'You wade in. The water is thigh-deep, brown and fast, and the stones of the bed roll under your feet, but you keep your face upstream and your feet apart, and come out on the far bank streaming. The road goes on under the trees, climbing.' },
      north: { to: 'ratnapura_palabaddala', if: { worldFlag: 'ratnapura_bridge_built' }, blocked: 'Five stone piers stand in the river with nothing on them. There has been no bridge here since the last one went down the flood. (The pilgrims wade, to the northeast. Or see PROJECTS.)', msg: 'You cross the river dry-shod on planks that still smell of the saw, with the water tearing past under your feet, and take the road on under the trees.' },
    },
    details: {
      ambalama: 'Sixteen pillars of grey stone, each cut from a single block, under a roof of tiles. A king built it, the people say, and they name four different kings.',
      bowl: 'A round valley floor, flat as a plate, with the forest standing up all round it like the rim. The first cloud of the evening lies in it as in a cup.',
      piers: 'Five stumps of mortared stone, their tops furred with moss. The roadway they carried was timber, and the river has had it.',
    },
    nodes: ['fruit_trees', 'pineapple_patch', 'bamboo_clump'],
    discover: ['Gilimale, the last fields before the mountain', 25],
  },
  {
    id: 'ratnapura_palabaddala', region: 'ratnapura', title: 'Palabaddala: the Foot of the Mountain', terrain: 'jungle', stations: ['fire'], xy: [3, 2],
    ambient: ['The forest drips steadily, though it stopped raining an hour ago.', 'A leech loops across your foot with great determination.', 'From far up the mountain, very faint, comes the sound of a bell struck once.'],
    desc: 'The road is a road no longer. Beyond the river it becomes a path of roots and stones going up under trees so tall and so close that noon here is a green dusk, and after an hour of it you come to a ledge with a hut of leaves, a hearth and a heap of ashes: Palabaddala, where the plantain-leaf that a poor man once carried up for his dinner is said to have turned to gold. Here the bands rest, rub their legs with lime-juice and tobacco against the leeches, and count their people once more. From here it is all up. A hunter has built himself a platform in a tree beside the hut, and looks down from it at whoever passes. The path goes down to the river two ways, southwest to the ford and south to the bridge-piers, and climbs on up into the forest.',
    descNight: 'It is entirely dark under the trees: you could not see a hand held against your face. The hearth by the hut still has a red heart to it. Something goes by on the slope above, heavily, breaking sticks. The path goes down to the river and up into the forest.',
    exits: {
      southwest: { to: 'ratnapura_gilimale', stamina: 8, check: { skill: 'dodge', difficulty: 10, fail: 'The river takes your feet from under you at the second step and puts you back, wet through, on the bank you started from.', damage: 4 }, msg: 'You wade the river with your face upstream, feeling for each stone, and come out among the pilgrims’ fires.' },
      south: { to: 'ratnapura_gilimale', if: { worldFlag: 'ratnapura_bridge_built' }, blocked: 'There is no bridge: only the old piers standing in the water. The ford is to the southwest.', msg: 'You cross the new bridge, the planks drumming under your feet.' },
      up: { to: 'ratnapura_peak_forest', stamina: 8, msg: 'You climb. The path is a stair of roots, each step polished by a million bare feet, and it goes up without a pause for two hours.' },
    },
    details: {
      hut: 'Posts, a roof of talipot leaves, and a floor of ashes. Every band that stops here leaves a little firewood for the next.',
      platform: 'A floor of sticks in the fork of a tree, twenty feet up, with a roof of leaves and a notched pole to climb by. A bow hangs from a branch beside it.',
      trees: 'Hora, keena, the great dun: trunks like the pillars of a hall, going up eighty feet before the first branch. Everything below them lives on what light they let fall.',
    },
    nodes: ['cardamom_thicket', 'rattan_thicket', 'vine_tangle', 'bamboo_clump'],
    spawns: [{ creature: 'ratnapura_purple_langur', max: 2, respawn: 300 }, { creature: 'giant_squirrel', max: 1, respawn: 300 }, { creature: 'hump_nosed_viper', max: 1, respawn: 500, chance: 0.5 }],
    discover: ['Palabaddala', 30],
  },
  {
    id: 'ratnapura_peak_forest', region: 'ratnapura', title: 'The Peak Wilderness', terrain: 'jungle', xy: [3, 3],
    ambient: ['A branch you had your eye on moves, and is green, and has a head.', 'Langurs go crashing away through the tree-tops, whooping.', 'Cloud drifts between the trunks at the height of your knees.'],
    desc: 'This is the forest that belongs to the god. No tree in it may be felled and no beast hunted for sport, and so it stands as it stood before there were men: a wilderness of moss-hung trunks and tree-ferns, of orchids sitting in the forks of branches and wild cardamom underfoot, with cloud blowing through it like smoke. The path is the only human thing in it, and the path is hard: a ladder of rock and root with a stream running down the middle. Pilgrims go up it singing, to tell the forest they are coming. Near a great fallen tree a second track, much fainter, turns off east along the hillside; rags of white cloth have been tied across it at the height of a man’s chest, and there are no footprints on it going that way. The path goes down toward Palabaddala and up, steeply, toward the sound of water.',
    descNight: 'The forest is black and full of voices: frogs, crickets, something that saws, something that rings like a struck glass. The pilgrims’ torches go up the path in a broken line, each band keeping very close. The path goes down and up. To the east there is only a darker darkness.',
    exits: {
      down: { to: 'ratnapura_palabaddala', stamina: 5, msg: 'You go down the root-stair, your knees complaining at every step.' },
      up: { to: 'ratnapura_seetha_gangula', stamina: 10, msg: 'You climb on. The trees grow shorter and more twisted, the air colder; and then, quite suddenly, you hear running water and people laughing.' },
      east: { to: 'ratnapura_leopard_rock', stamina: 5, msg: 'You duck under the rags of white cloth and follow the faint track along the hillside. The singing on the pilgrim path falls behind you. After that it is very quiet.' },
    },
    details: {
      rags: 'Strips torn from pilgrims’ cloths and knotted across the side-track from tree to tree. It is the way people here say: not this way. One of them has a brown stain on it.',
      orchids: 'White, yellow and a purple like a bruise, each sitting in its fork with its roots in the air. The physicians of the valley pay well for one kind.',
      'fallen tree': 'A hora that came down in some storm and lies across the slope like a wall. Its upper side has been clawed, deeply, in long parallel strokes, higher than you can reach.',
    },
    nodes: ['medicinal_grove', 'orchid_branch', 'cardamom_thicket', 'snakeroot_bank', 'hollow_bee_tree'],
    spawns: [{ creature: 'ratnapura_green_viper', max: 2, respawn: 400 }, { creature: 'ratnapura_purple_langur', max: 2, respawn: 300 }, { creature: 'sambar', max: 1, respawn: 600 }, { creature: 'sloth_bear', max: 1, respawn: 900, chance: 0.4 }, { creature: 'leopard', max: 1, respawn: 1200, chance: 0.4, if: { time: ['night'] } }],
    discover: ['The Peak Wilderness', 40],
  },
  {
    id: 'ratnapura_leopard_rock', region: 'ratnapura', title: 'The Black Rock', terrain: 'jungle', flags: ['nocamp'], xy: [4, 3],
    ambient: ['Nothing is calling here. Not a frog; not a bird.', 'A pebble rattles down from somewhere above you, and stops.', 'There is a smell on the air like a wet dog, but sharper.'],
    desc: 'The track ends at the foot of a cliff of black, weeping rock, where a slab has split away from the face and leans against it to make a deep triangular cave. The ground before it is trampled bare. There are bones on it: sambar, mostly, and pig, and the long shin of something that was neither. Tied to a root at the cave’s mouth, absurdly, is a pilgrim’s bundle in a white cloth, unopened. The forest all round is perfectly silent, and you have the clear impression that you were heard coming a long time ago. The track goes back west.',
    descNight: 'You can see nothing at all. But two small green lamps, a hand’s breadth apart, have just been lit at the mouth of the cave, and they are not lamps. The track goes back west.',
    exits: { west: 'ratnapura_peak_forest' },
    details: {
      cave: 'Dry inside, and floored with dead leaves pressed flat into a bed as long as a man is tall, and longer.',
      bones: 'Cracked for the marrow, and old, most of them. Not all.',
      bundle: 'A cloth knotted at the four corners round a brass pot, a comb and a packet of betel. Whoever carried it up the mountain did not carry it down.',
    },
    spawns: [{ creature: 'ratnapura_kalu_kotiya', max: 1, respawn: 3600 }],
    discover: ['The lair of the black leopard', 60],
  },
  {
    id: 'ratnapura_seetha_gangula', region: 'ratnapura', title: 'Seetha Gangula: the Cold Stream', terrain: 'river', flags: ['safe', 'sacred', 'water'], stations: ['fire'], xy: [3, 4],
    ambient: ['A pilgrim wades in to the knees, gasps, and is laughed at by his whole village.', 'Somebody pours a pot of water over a small child, who is too astonished to cry.', 'Mist smokes off the pool where the sun touches it.'],
    desc: 'High on the shoulder of the mountain a stream comes down a stair of grey boulders, as clear as air and so cold that it hurts the teeth: Seetha Gangula, the Cold Stream. No pilgrim goes past it. Here everyone bathes, however old and however reluctant, and puts on a clean white cloth, and from here upward nobody speaks a rough word or calls a thing by an unlucky name. The banks are white with drying cloths. On a flat rock above the pool people have left what they will not carry further: a staff, a pair of sandals, a child’s rattle. The path goes down into the forest and up, out of the trees altogether, toward bare rock and sky.',
    descNight: 'The stream runs white in the torchlight, and steam goes up from the bathers as if they were horses. A hundred small lamps have been set on the boulders, each in a leaf. The path goes down and up.',
    exits: {
      down: { to: 'ratnapura_peak_forest', stamina: 6, msg: 'You go down into the trees again, and the warmth and the noise of the forest close over your head.' },
      up: { to: 'ratnapura_chains', stamina: 10, msg: 'You climb out of the last of the trees onto naked rock. The path is steps now, cut by hand, some of them knee-high, with the wind pulling at your cloth and the whole of the low country opening under your left elbow.' },
    },
    details: {
      pool: 'Waist-deep, floored with clean gravel, and cold enough to stop the breath. People come out of it a different colour.',
      rock: 'Staffs, sandals, a walking-chair, a blind man’s stick. Nobody will touch them; they belong to the mountain now, or to whoever needs them coming down.',
      cloths: 'White cotton, spread on every boulder and bush for a hundred yards. From above the place looks as if it had snowed.',
    },
    nodes: ['herb_patch'],
    discover: ['Seetha Gangula, the Cold Stream', 40],
  },
  {
    id: 'ratnapura_chains', region: 'ratnapura', title: 'The Iron Chains', terrain: 'mountain', flags: ['nocamp'], xy: [3, 5],
    ambient: ['The wind takes hold of a chain and rattles it the whole length of the cliff.', 'A cloud goes by below you, quite slowly, like a ship.', 'Above your head somebody’s grandmother is being handed up from one link to the next.'],
    desc: 'The steps end against the last cone of the mountain: a face of bare, grey, tilted rock, too steep to stand on, going up into the sky. Chains hang down it. They are of iron, each link as long as a forearm, riveted at the top into the living rock, and they are so old that the Moors will tell you Alexander of the Two Horns put them here when he came to pray on the peak, and the Sinhalese that it was a king whose name nobody remembers. The rock beside them is worn into a groove by the knees of pilgrims. Half-way up, where the wind is worst, a rag of every colour flaps on the chain: each one tied by somebody who thought, at that point, of turning back. The steps go down toward the Cold Stream. The only way on is up the chains.',
    descNight: 'Torches go up the cliff one above another, like sparks up a chimney, and the chains clank and ring in the dark. Below you there is nothing at all but a few lights that might be Ratnapura. The steps go down; the chains go up.',
    exits: {
      down: { to: 'ratnapura_seetha_gangula', stamina: 6, msg: 'You go down the hand-cut steps backwards where they are steepest, as the old women do.' },
      up: { to: 'ratnapura_summit', stamina: 12, check: { skill: 'climbing', difficulty: 12, fail: 'You get a third of the way up the chain. Then the wind swings you clean off your feet, and for a long moment you hang by your hands over the whole of Ceylon. You come down a great deal faster than you went up, and sit for a while with your back against the rock.', damage: 5 }, msg: 'You take hold of the cold iron and go up it, link by link, knees on the rock, not looking down, with the wind trying your grip at every yard. The chain ends. A hand comes over the edge and takes your wrist.' },
    },
    details: {
      chains: 'Black, pitted, and polished bright on the upper side by hands. The rivets at the top are as thick as a wrist and sunk in lead.',
      groove: 'A trough in the solid rock, a foot wide and a palm deep, running up beside the chain. Knees did that.',
      rags: 'Red, white, yellow, a strip of somebody’s good silk. The wind has frayed them all to threads.',
    },
    discover: ['The iron chains of the Peak', 50],
  },
  {
    id: 'ratnapura_summit', region: 'ratnapura', title: 'Samanala Kanda: the Sacred Footprint', terrain: 'mountain', flags: ['safe', 'sacred', 'nocamp'], xy: [3, 6],
    ambient: ['A pilgrim strikes the bell once for every time he has climbed the mountain: four, five, six.', 'The wind drops, and for a moment you can hear the whole island breathing below you.', 'A yellow butterfly crosses the terrace, labouring, and settles on the rock, and does not get up again.'],
    desc: 'The top of the mountain is a platform of bare rock no bigger than the floor of a house, walled round breast-high against the wind. In the middle of it, under a little open roof of wood, is a hollow in the stone, longer than a tall man, in the shape of a foot. The Buddhists say the Buddha left it when he visited the island; the Hindus, that it is Siva’s; the Moors and the Christians, that Adam stood here doing penance when he was put out of Paradise. All of them climb to it, by the same chains, and lay their foreheads on the same rock. A monk keeps the lamp. Beside the roof a bell hangs from a post, and behind the bell, on the western wall, lines of old writing are cut into a slab. Below you, on every side, is all Ceylon: the hills like a rumpled cloth, the rivers shining, and far off a bright line that is the sea. The only way down is by the chains.',
    descNight: 'The terrace is crowded with people wrapped to the eyes, all facing east, waiting. The lamp burns under its roof. When the sun comes it will come up out of the sea, and the pilgrims say it bows three times; but the old ones will tell you quietly to turn round at that moment, and look west instead. The only way down is by the chains.',
    exits: { down: { to: 'ratnapura_chains', stamina: 8, msg: 'You let yourself over the edge, feel for the first link with your foot, and go down the chain with your face to the rock.' } },
    details: {
      footprint: 'A hollow in the living rock, five feet and more from heel to toe, edged with a rim of plaster and strewn with flowers. Whatever made it, a great many people have worn it deeper with their foreheads.',
      bell: 'Bronze, green with weather, with a wooden striker on a cord. You ring it once for each time you have come. Some of the old people take a long while over it.',
      view: 'On a clear morning: the sea at Colombo to the west, the sea at Hambantota to the south, and northward range behind range of the King’s mountains, going away blue into Kandy.',
      roof: 'Four posts of iron-wood and a roof of planks, held down against the wind with chains.',
    },
    features: [
      { id: 'kings_verse', name: 'writing on the western wall', keywords: ['writing', 'slab', 'verse', 'wall', 'inscription', 'lines', 'riddle'],
        desc: [
          { if: { flag: 'ratnapura_verse_solved' }, text: 'Four lines of old writing cut into a slab of the western wall. Below them a stone the size of a brick has been drawn out, and the hole behind it is empty. A butterfly is sitting in it, out of the wind.' },
          { text: 'Four lines of old, square writing cut deep into a slab of the western wall, behind the bell, where nobody looks, because everybody here is looking east. The monk can read it and will tell you the sense. Under the last line one stone of the wall is not mortared like the rest. (You could READ it, and ANSWER it.)' },
        ],
        read: 'The monk reads it for you, following the letters with a finger: “I go up the mountain without feet when the sun is at your back. At dawn I lie down upon the clouds before you, sharp as a spear. No hand made me; yet I have the mountain’s own shape. Pilgrim, all the others look to the east. Say what I am, and take what a king left for the one who looked west.”',
        answer: {
          accept: ['shadow', 'the shadow', 'a shadow', 'the shadow of the peak', 'shadow of the peak', 'the shadow of the mountain', 'shadow of the mountain', 'the mountain’s shadow', 'the mountain\'s shadow', 'mountains shadow', 'the peak’s shadow', 'the peak\'s shadow', 'its shadow', 'the mountain shadow', 'sevanalla', 'chaya'],
          wrong: 'You say it. The wind takes the word off the terrace and over the edge, and the stone in the wall stays where it is.',
          flag: 'ratnapura_verse_solved',
          solved: [
            { msg: 'The shadow: the mountain’s own, which climbs the eastern sky at evening and at sunrise lies on the western clouds as a perfect dark triangle, while every pilgrim on the terrace has his back to it. You say it, and put your fingers to the loose stone. It comes out like a drawer. In the hollow behind it, in a nest of dry moss, sits a butterfly made of gold wire, with the morning shining through its wings.',
              giveItem: 'ratnapura_peak_butterfly', xp: 340, discover: ['ratnapura_kings_verse', 'What the king left on the western wall', 80], rumor: '{name} has read the old king’s verse on the summit of the Peak, and looked west.' },
          ],
        } },
      { id: 'summit_bell', name: 'pilgrims’ bell', keywords: ['bell', 'striker', 'post'],
        desc: 'A bronze bell hanging from a post beside the shrine, with a wooden striker on a cord. A pilgrim rings it once for each time he has stood on this rock. (You could RING it.)',
        actions: [
          { verbs: ['ring', 'strike', 'toll'], cooldown: 3600,
            do: [{ msg: 'You take the striker and ring the bell. The note goes out over the edge of the terrace and down into the cloud, and it seems a long time before it stops. An old man beside you nods, as to somebody who has done a thing properly.', roomMsg: '{name} rings the pilgrims’ bell, and the note goes out over all the low country.', status: ['blessed', 1800] }] },
        ] },
    ],
    discover: ['The summit of Samanala Kanda', 120],
  },
];

const nodes: NodeDef[] = [
  {
    id: 'ratnapura_pothole', name: 'potholes under the fall', keywords: ['pothole', 'potholes', 'pool', 'holes', 'fall', 'falls'],
    desc: 'Under the fall the rock floor of the pool is scooped into round holes as deep as a man’s arm, each with a fist of heavy gravel packed in the bottom.',
    verb: 'dive', skill: 'diving', difficulty: 14, stamina: 11, time: 5, charges: [4, 6], respawn: 1200, xp: 14,
    yields: [{ item: 'gem_gravel', qty: [1, 2] }, { item: 'rough_garnet', qty: 1, chance: 0.3 }, { item: 'rough_moonstone', qty: 1, chance: 0.18 }, { item: 'rough_zircon', qty: 1, chance: 0.15 }, { item: 'rough_blue_sapphire', qty: 1, chance: 0.04 }, { item: 'gold_nugget', qty: 1, chance: 0.02 }],
    success: 'You fill your chest and go down through water the colour of bottle-glass, with the fall thundering on your back, find a hole with your hands, scoop it out to the bottom, and come up with your fists full and your ears singing.',
    fail: 'The fall beats you down and the cold takes your breath, and you come up with nothing in your hands but a little sand.',
    hazard: { chance: 0.06, do: [{ msg: 'The undertow of the fall takes you and turns you over twice against the rock before it lets you up.', damage: 6, status: ['chilled', 60] }] },
  },
  {
    id: 'ratnapura_illam_heap', name: 'heaps of washed-out gravel', keywords: ['heap', 'heaps', 'gravel', 'spoil', 'tailings', 'illam'],
    desc: 'Grey heaps of gravel that have been through a washer’s basket once and thrown aside. A washer looks for sapphire, and for nothing else.',
    verb: 'gather', skill: 'mining', difficulty: 6, stamina: 4, time: 4, charges: [5, 8], respawn: 600, xp: 7,
    yields: [{ item: 'gem_chips', qty: [1, 3] }, { item: 'rock_crystal', qty: 1, chance: 0.5 }, { item: 'rough_garnet', qty: 1, chance: 0.14 }, { item: 'rough_tourmaline', qty: 1, chance: 0.06 }, { item: 'geuda', qty: 1, chance: 0.05 }],
    success: 'You squat by the heap and go through it by the handful, wetting each stone with your tongue to see its colour, as the boys do.',
    fail: 'You turn over a great deal of quartz and learn the look of it thoroughly.',
  },
];

const recipes: RecipeDef[] = [
  {
    id: 'ratnapura_r_treacle', name: 'kitul treacle', skill: 'cooking', rank: 6, category: 'Sweetmeats', station: 'fire', tools: ['pot'],
    inputs: [['kitul_sap', 3]], output: 'ratnapura_treacle', time: 5, xp: 12,
    desc: 'Kitul sap boiled slowly and skimmed until it draws a thread: the dark syrup of the hill villages.',
  },
  {
    id: 'ratnapura_r_aggala', name: 'aggala', skill: 'cooking', rank: 10, category: 'Sweetmeats', station: 'fire', tools: ['pot'],
    inputs: [['rice', 2], ['ratnapura_treacle', 1], ['pepper', 1]], output: 'ratnapura_aggala', qty: 4, time: 5, xp: 16,
    desc: 'Roasted rice-flour, treacle and pepper, rolled into hard balls for the mountain road.',
  },
  {
    id: 'ratnapura_r_pilgrim_staff', name: 'pilgrim’s staff', skill: 'carpentry', rank: 20, category: 'Whittling', station: 'workbench', tools: ['knife'], learned: true,
    inputs: [['kitul_heartwood', 2], ['iron_fittings', 1]], output: 'ratnapura_pilgrim_staff', time: 6, xp: 28,
    desc: 'A staff of kitul heartwood, shod with iron and balanced for a long climb: the pattern of the guides of Gilimale.',
  },
  {
    id: 'ratnapura_r_peak_amulet', name: 'pilgrim’s crystal', skill: 'jewelry', rank: 0, category: 'Charms and trophies', tools: ['jewelers_tools'],
    inputs: [['cut_crystal', 1], ['copper_ingot', 1], ['thread', 1]], output: 'ratnapura_peak_amulet', time: 5, xp: 16,
    desc: 'A cut rock-crystal capped in copper and strung on thread: the pendant every pilgrim buys in the Lane of the Wheel.',
  },
  {
    id: 'ratnapura_r_diggers_charm', name: 'Bahirawa charm', skill: 'tailoring', rank: 8, category: 'Clothing', tools: ['needle'], learned: true,
    inputs: [['gem_gravel', 1], ['cotton_cloth', 1], ['thread', 1]], output: 'ratnapura_diggers_charm', time: 4, xp: 14,
    desc: 'A pinch of pit gravel sewn into red cloth on a black cord, as the washers’ wives make them.',
  },
];

export const pack: ContentPack = {
  regions: [region],
  rooms,
  items,
  creatures,
  nodes,
  recipes,
  npcs: ratnapuraPeople,
  quests: ratnapuraQuests,
  projects: [
    {
      id: 'ratnapura_bridge', name: 'The Pilgrims’ Bridge at Gilimale', room: 'ratnapura_gilimale',
      desc: 'Every season the river at Gilimale drowns a pilgrim or two at the ford. The guides of the mountain mean to put a roadway back on the five old piers before the next rains: a work of merit, to which anyone on the road may set a hand.',
      needs: [{ item: 'plank', qty: 36 }, { item: 'rough_timber', qty: 16 }, { item: 'cut_stone', qty: 20 }, { item: 'lime_mortar', qty: 10 }, { item: 'coir_rope', qty: 12 }, { item: 'iron_nails', qty: 12 }],
      labor: 280, flag: 'ratnapura_bridge_built',
      site: 'Scaffolding of bamboo has gone up round the first of the old piers in the river, and a heap of stone and timber is growing on the bank. (PROJECTS)',
      done: 'A bridge of new timber crosses the river on the five old piers, railed with bamboo, and a string of mango leaves hangs across the middle of it for luck. The road north goes over it.',
      complete: 'The Pilgrims’ Bridge at Gilimale is finished! The first band went over it at dawn with drums, an old woman in front who had waded that ford forty times; and the guides of the mountain have cut the names of the builders into the last plank.',
      rewards: { xp: 560, coins: 100, rep: [['sangha', 6], ['gemmers', 3], ['kandy', 2]], title: 'Bridge-Builder of the Pilgrim Road' },
    },
  ],
  events: [
    {
      id: 'ratnapura_cutters_trial', name: 'The Trial of the Wheel', kind: 'competition', region: 'ratnapura',
      desc: 'Once in a while the dealers of the bazaar put up a purse, and every cutter in the Lane of the Wheel, master or pupil, sits down to the same morning’s work. Whoever brings the most stones off the wheel fit to sell takes the purse, and the dealers take the measure of the lane.',
      schedule: { everyDays: 6, offset: 2, hour: 7, hours: 10 },
      start: 'The bows are going in every doorway of the Lane of the Wheel at Ratnapura: the dealers have put up a purse, and the Trial of the Wheel has begun. Every stone cut before evening counts.',
      end: 'The wheels have stopped in the Lane of the Wheel, and the dealers are going down the row with their glasses. The Trial is over.',
      score: { type: 'craft', target: 'tag:cut_gem', mode: 'sum', label: 'stones cut', region: 'ratnapura', min: 3 },
      prizes: [
        { rank: 1, coins: 320, items: [['jewelers_loupe', 1], ['polishing_powder', 4]], title: 'Master of the Wheel', xp: 480 },
        { rank: 2, coins: 160, xp: 280 },
        { rank: 3, coins: 80, xp: 160 },
      ],
      participation: { xp: 70, items: [['polishing_powder', 1]] },
      gossip: ['Every wheel in the lane is turning today, and the dealers are watching whose hand shakes.', 'They say a pupil took the purse at the last Trial, and three masters have not spoken to him since.'],
    },
    {
      id: 'ratnapura_perahera', name: 'The Perahera of Saman', kind: 'festival', region: 'ratnapura',
      desc: 'The god of the mountain is carried in procession from his devale: drummers, dancers, whip-crackers and torch-bearers, and the temple tusker in red and gold with the casket on his back. The whole of Sabaragamuwa comes down to the river to see him pass.',
      schedule: { everyDays: 8, offset: 5, hour: 18, hours: 10 },
      start: 'Whips are cracking on the devale avenue at Ratnapura, and the drummers of the god’s villages are coming in by every road: tonight Saman goes in procession. The Perahera has begun.',
      end: 'The casket has gone back into the inner room, the elephant is being rubbed down, and the avenue is ankle-deep in trodden flowers. The Perahera of Saman is over.',
      mods: { xp: 1.1 },
      gossip: ['The god goes out tonight at Ratnapura. Get a place on the devale steps before dusk or you will see nothing but backs.', 'They have been oiling the tusker since yesterday. He knows perfectly well what it means, and is being difficult about it.'],
    },
    {
      id: 'ratnapura_season', name: 'The Opening of the Mountain', kind: 'festival', region: 'ratnapura',
      desc: 'When the rains draw off, the god’s insignia are carried up from the valley to the summit, the lamp is lit, and the pilgrim road is declared open. The first bands follow them up the same night.',
      schedule: { everyDays: 10, offset: 7, hour: 5, hours: 18 },
      start: 'The cloud has lifted off Samanala Kanda, and the god’s insignia have gone up from the valley under a white canopy: the mountain is open. Bands are setting out from Gilimale already, and every shop on the pilgrim road is selling at a pilgrim’s price.',
      end: 'The first bands are coming down the mountain, hoarse and happy, with wet cloths on their heads. The Opening is over; the road stays open.',
      mods: { price: 0.9 },
      gossip: ['The mountain is open. The whole low country is on the road to Gilimale with its grandmother on its back.', 'A man who climbs in the first week of the season has the merit of seven climbs, they say. The guides say it oftenest.'],
    },
  ],
};
