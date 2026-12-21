import type { ContentPack, CreatureDef, ItemDef, NodeDef, RecipeDef, RegionDef, RoomDef } from '../../engine/types';
import { creature } from '../core/creatures';
import { food, item, tool, weapon, wear } from '../kit';
import { negomboPeople, negomboQuests } from './negombo_people';

/**
 * Negombo and the Cinnamon Coast, 1802: a day's walk north of Colombo along the old Dutch
 * canal. A small fort at a lagoon mouth, a town of Catholic fishermen, the finest cinnamon
 * gardens on the island at Kadirana, toddy palms, and the drowned paddy-fields of Muthurajawela.
 * It is where a newcomer learns the lagoon, the bark and the palm.
 */

const region: RegionDef = {
  id: 'negombo',
  name: 'Negombo and the Cinnamon Coast',
  desc: 'A Dutch fort at a lagoon mouth, a town of fishermen who have been Catholics for ten generations, and behind them the cinnamon gardens of Kadirana. The old canal runs south through the salt marsh to Colombo.',
  level: [3, 8],
  climate: 'wet',
  faction: 'fishers',
  infirmary: 'negombo_church',
  ambient: [
    'The wind shifts, and for a moment the air is sweet with cinnamon.',
    'Far off a church bell rings the Angelus, and for a moment the whole country seems to listen.',
    'A brahminy kite circles overhead on rust-red wings, watching for anything that moves.',
    'The sea-wind gets up and sets every palm frond within hearing rattling like rain.',
    'A straggling line of crows goes over, bound for the fish-beach and its leavings.',
    'Somewhere a coconut drops with a thud, and a dog barks at it for some time.',
  ],
};

const beast = ['beast'];

const creatures: CreatureDef[] = [
  creature('negombo_deacon', 'the Deacon', 9, 'boss', 'An old marsh crocodile, fourteen feet of black armour, with a rope of weed trailing from its jaw. When it moves, something inside it clanks dully, the marsh people swear it is the handbell of the sexton it took off the canal bank in the Dutch time.',
    {
      article: '', keywords: ['deacon', 'crocodile', 'croc', 'kimbula'], tags: [...beast, 'crocodile'], damageType: 'bite', armor: 5, tough: 2.2, worth: 4,
      attacks: [
        { name: 'bite', dmg: [8, 16], type: 'bite', status: ['bleeding', 20, 0.35], msg: '{creature} lunges, and its jaws slam shut on {target}' },
        { name: 'tail sweep', dmg: [6, 13], type: 'crush', status: ['stunned', 3, 0.25], msg: '{creature} swings its tail like a boom into {target}' },
        { name: 'death roll', dmg: [10, 18], type: 'bite', weight: 0.4, msg: '{creature} seizes {target} and rolls in the black water' },
      ],
      loot: [{ item: 'negombo_deacons_bell' }, { item: 'crocodile_tooth', qty: [3, 5] }],
      skin: [{ item: 'crocodile_skin', qty: [2, 3] }],
      arrive: 'The reeds part without a sound. Something very long is lying in the water that was not there before.',
      death: 'The Deacon thrashes once, twice, and turns slowly belly-up among the lilies. Something inside it gives a last dull clank.',
    }),
  creature('negombo_pond_heron', 'pond heron', 1, 'skittish', 'A dull brown bird hunched at the water’s edge, which turns startlingly white the instant it opens its wings.',
    { tags: [...beast, 'bird', 'game'], damageType: 'pierce', nocorpse: true, loot: [{ item: 'fowl_feather', qty: [1, 3] }], death: 'The heron crumples into the shallows.' }),
  creature('negombo_otter', 'lagoon otter', 3, 'passive', 'A sleek brown otter with a pale throat, turning over and over in the water with a prawn held to its chest.',
    { tags: beast, damageType: 'bite', protected: 'The fishermen count an otter in the kraal as luck, and a man who kills one as a fool. It looks at you with bright, incurious eyes, and you let it be.' }),
];

const items: ItemDef[] = [
  // Eating and drinking
  food('negombo_prawn_fry', 'paper of fried prawns', 0.3, 5, 11, 'Lagoon prawns fried whole in coconut oil with chilli and a squeeze of lime, twisted up in a scrap of plantain leaf. You eat the heads too.', { article: 'a' }),
  food('negombo_breudher', 'slice of breudher', 0.2, 6, 9, 'A slice of the Dutch Burghers’ yeasted butter-cake, baked in a fluted brass mould and eaten with a sliver of Edam on feast days.', { article: 'a' }),
  food('negombo_dried_prawns', 'dried prawns', 0.1, 3, 5, 'A handful of small prawns dried pink and hard on mats in the sun. Salty, chewy, and they keep for ever.', { article: 'some', plural: 'dried prawns', stack: 20 }),
  // Arms and gear
  weapon('negombo_oruwa_paddle', 'oruwa paddle', 'clubs', [3, 7], 'crush', 2.9, 3, 20, 'A long-shafted paddle of jak wood with a leaf-shaped blade, dark with oil and handling. Every fisherman on this shore has settled an argument with one.', { level: 3, article: 'an' }),
  weapon('negombo_gutting_knife', 'Karava gutting knife', 'blades', [3, 7], 'slash', 2.2, 0.6, 52, 'A broad, short-bladed fish knife with a horn grip, ground so often that the edge has gone hollow. It is as sharp as bad news.', { level: 4, tool: ['knife', 'skinning_knife'] }),
  wear('negombo_scapular', 'fisherman’s scapular', 'neck', 0, 0.05, 30, 'Two small squares of brown wool joined by cords, with a picture of Our Lady stitched on one and a boat on the other. The Negombo men will not put to sea without one.', { bonus: { luck: 1 }, skillBonus: { fishing: 2 } }),
  tool('negombo_koketta', 'brass koketta', ['peeling_knife'], 0.4, 160, 'The cinnamon peeler’s own tool: a small curved blade with a brass rubbing-rod set in the same handle, to loosen the bark before the cut. This one is old and beautifully balanced, its handle worn to the shape of a hand.', { tier: 2, skillBonus: { peeling: 3 } }),
  item('negombo_dark_lantern', 'dark lantern', 'light', 1.4, 130, 'A blackened tin lantern with a sliding shutter, so that it can be made to show a light in one direction only, and to nobody else. It smells faintly of cinnamon.', { light: { minutes: 70, fuel: 'lamp_oil' }, keywords: ['lantern', 'lamp'] }),
  // Things carried for other people
  item('negombo_medicine_basket', 'covered basket of physic', 'misc', 1.5, 0, 'A small covered basket packed by Father Caetano: a bottle of fever draught wrapped in cloth, a twist of sugar, a clean bandage and a wax candle.', { bound: true, keywords: ['basket', 'physic', 'medicine'] }),
  item('negombo_cellar_key', 'rusted magazine key', 'key', 0.3, 0, 'A heavy iron key, brown with rust, with the letters VOC cut into the bow. A tag of rotten leather still hangs from it.', { bound: true, keywords: ['key'] }),
  item('negombo_commendation', 'letter of commendation', 'book', 0.05, 0, 'A half-sheet of official paper, folded and sealed with the wafer of the Negombo garrison.', { bound: true, keywords: ['letter', 'commendation', 'commandant’s letter'],
    read: 'Negombo Fort.; The bearer has rendered a material service to Government in the matter of the Cinnamon Investment, and is to be shown civility by all officers, headmen and renters of this District.; J. Peverell, Lieut., Commanding.' }),
  // Things found only here
  item('negombo_deacons_bell', 'sexton’s handbell', 'treasure', 2, 260, 'A brass handbell, green and pitted, its wooden handle long since digested. Round the lip runs a worn inscription: S. SEBASTIAÕ ORA PRO NOBIS. It is the bell the Deacon swallowed with the sexton of the old canal chapel, and it still rings, flat, but it rings.', { unique: true, keywords: ['bell', 'handbell'] }),
  item('negombo_voc_seal', 'silver Company seal', 'treasure', 0.3, 420, 'A paymaster’s desk seal of heavy silver with an ebony grip. The face is cut with the monogram of the Dutch East India Company and the letter N for Negombo. Nobody has pressed it into wax since 1796.', { unique: true, keywords: ['seal'] }),
  item('negombo_lockmasters_call', 'lock-master’s silver call', 'treasure', 0.1, 150, 'A boatswain’s whistle of Dutch silver on a rotted lanyard, engraved with a canal barge and the date 1731. Blown, it still gives a thin, piercing note that makes every dog on the towpath bark.', { unique: true, keywords: ['call', 'whistle'] }),
  item('negombo_delft_tile', 'blue Delft tile', 'treasure', 0.6, 90, 'A glazed tile painted in blue with a windmill, a skater and a very small dog. One corner is chipped. Somebody prised it out of a Dutch wall in a hurry.', { keywords: ['tile', 'delft'] }),
  item('negombo_carved_saint', 'carved Saint Sebastian', 'treasure', 0.8, 180, 'A figure of the martyr a span high, carved from one piece of jak wood: bound to his tree, pierced with arrows, and looking (as Juse Mendis carves all his saints) mildly surprised. The eyes are slivers of mother-of-pearl, and seem to follow you.', { unique: true, keywords: ['saint', 'sebastian', 'statue', 'figure'] }),
];

const rooms: RoomDef[] = [
  // ─────────────────────────────── The canal and the marsh ───────────────────────────────
  {
    id: 'negombo_canal_road', region: 'negombo', title: 'The Canal Road', terrain: 'road', xy: [0, 0],
    desc: 'A raised road of sand and shell runs beside the old Dutch canal, straight as a ruled line through coconut gardens. The water is the colour of strong tea and hardly moves; now and then a padda-boat creeps along it under a thatched roof, poled by two men who look asleep. To the north the palms thin out and the land falls away into marsh.',
    descNight: 'The canal lies black and still beside the road, and the palms stand over it like a roof. Frogs are shouting in the marsh to the north.',
    exits: { north: 'negombo_marsh_edge' },
    details: {
      canal: 'Dug by the Dutch to carry cinnamon and areca down to Colombo without risking the surf. It is said they dug it so close to the sea that the salt came in, and the rice-fields of Muthurajawela have been dying ever since.',
      'padda-boat': 'A long flat barge with a roof of plaited palm leaf, loaded to the gunwale with coconuts, salt fish and firewood.',
      palms: 'Coconut palms, every one notched up the trunk with footholds and marked with its owner’s sign.',
    },
    nodes: ['coconut_husks', 'deadfall'],
    spawns: [{ creature: 'giant_squirrel', max: 1, respawn: 300 }, { creature: 'land_crab', max: 2, respawn: 240 }],
  },
  {
    id: 'negombo_marsh_edge', region: 'negombo', title: 'The Edge of Muthurajawela', terrain: 'swamp', xy: [0, 1],
    desc: 'The road crosses the marsh on a causeway hardly wider than a cart. On either hand lie miles of reed, sedge and standing water under an enormous sky, land that was the richest paddy in the low country until the salt crept in. The old field-bunds still show as long straight ridges going nowhere. The causeway runs north to the canal towpath and south to the palm gardens; eastward a line of stepping-stumps leads off into the reeds.',
    descNight: 'The marsh is all sound at night: frogs, the plop of things going into water, a bittern booming far off. The causeway is a pale strip leading north and south. To the east the reeds stand black.',
    exits: { south: 'negombo_canal_road', north: 'negombo_towpath', east: 'negombo_reed_channels' },
    details: {
      bunds: 'Low dykes that once divided rice-field from rice-field. Somebody’s grandfather ploughed here behind buffaloes.',
      stumps: 'A row of palm-trunk stumps driven into the mud for a footway. They are slimy, and some of them rock.',
      sky: 'Flat country gives you all of it at once. Brahminy kites are turning in it, rust-red against the blue.',
    },
    nodes: ['lotus_pond', 'herb_patch'],
    spawns: [
      { creature: 'water_monitor', max: 2, respawn: 300 },
      { creature: 'negombo_pond_heron', max: 2, respawn: 200 },
      { creature: 'land_crab', max: 2, respawn: 240 },
    ],
    discover: ['Muthurajawela, the drowned fields', 20],
  },
  {
    id: 'negombo_reed_channels', region: 'negombo', title: 'The Reed Channels', terrain: 'swamp', flags: ['water'], fish: 'lagoon', xy: [1, 1],
    desc: 'Narrow lanes of brown water wind between walls of reed twice the height of a man. The stepping-stumps give out here; you go on by old bunds, by tussocks, and at last knee-deep. Dragonflies hang in the still air. Something has flattened a broad slide in the mud of the bank, leading down into the water. Fish rise here through the day, and a line cast from the bank would do well. The causeway is back to the west; eastward the channels open toward a stand of dead trees.',
    descNight: 'Between the reed walls it is as dark as a cellar, and the water is warm about your knees. Every splash sounds enormous. The causeway is back to the west; the channels wind on east.',
    exits: { west: 'negombo_marsh_edge', east: { to: 'negombo_marsh_heart', msg: 'You wade on between the reeds, feeling for the old bund with your feet. The water smells of rot and salt.' } },
    details: {
      slide: 'A smooth trough in the mud, a yard wide, with the marks of claws down either side. It is fresh.',
      reeds: 'Bulrush and elephant-grass, rattling drily overhead. A man could hide a regiment in them. Men have hidden other things.',
      dragonflies: 'Scarlet ones and blue ones, perching on the reed-tips with their wings spread like drying washing.',
    },
    nodes: ['vine_tangle'],
    spawns: [
      { creature: 'fishing_cat', max: 1, respawn: 600 },
      { creature: 'water_monitor', max: 1, respawn: 300 },
      { creature: 'mugger_crocodile', max: 1, respawn: 900, chance: 0.6 },
      { creature: 'negombo_otter', max: 1, respawn: 600 },
      { creature: 'smuggler', max: 2, respawn: 240, if: { time: ['night', 'dusk'] } },
    ],
  },
  {
    id: 'negombo_marsh_heart', region: 'negombo', title: 'The Drowned Chapel', terrain: 'swamp', flags: ['water'], fish: 'lagoon', xy: [2, 1],
    desc: 'In the middle of the marsh a hummock of firm ground carries the stump of a building: four courses of coral-stone wall, a doorway without a door, and a stone cross lying broken in the mud. This was the canal chapel, where the bargemen heard Mass in the Dutch time, before the water rose. Dead trees stand round it, white as bone, and a wide black pool lies before the door, without a ripple. Something turns beneath the surface now and then: good water for a line. The only way out is back west through the reeds.',
    descNight: 'The ruined chapel is a darker shape on a dark hummock, and the pool before it holds a few drowned stars. It is very quiet here. It is the quiet of something listening.',
    exits: { west: 'negombo_reed_channels' },
    details: {
      cross: 'Coral-stone, snapped across the shaft. Someone has laid a fresh frangipani flower on it, the marsh people do not forget their dead.',
      pool: 'Black, deep, and too still. A raft of water-lily covers half of it. The lilies on the near side have been pushed under by something heavy.',
      trees: 'Killed by the salt, years ago. Cormorants sit in them with their wings held out.',
      wall: 'The chapel walls stand to the height of your chest. Inside, the floor is mud, but mud that has been walked on lately, and by boots.',
    },
    features: [
      { id: 'altar_step', name: 'altar step', keywords: ['altar', 'step', 'slab'],
        desc: 'A single slab of stone at the east end, where the altar stood. Boot-prints in the mud lead to it and away again.' },
    ],
    fixtures: [
      { id: 'cache', item: 'stone_cist', name: 'hollow under the altar step', desc: 'The altar slab pivots on a rounded stone. Under it is a dry cist lined with palm-leaf matting, smelling powerfully of cinnamon.', hidden: 12, open: false,
        contents: [{ item: 'cinnamon_bark', qty: [4, 8] }, { item: 'arrack', qty: [1, 2], chance: 0.7 }, { item: 'negombo_delft_tile', chance: 0.6 }, { item: 'voc_duit', qty: [3, 9] }, { item: 'lamp_oil', qty: [1, 2], chance: 0.5 }],
        restock: 14400 },
    ],
    spawns: [
      { creature: 'negombo_deacon', max: 1, respawn: 1800 },
    ],
    discover: ['The drowned chapel of Muthurajawela', 40],
  },
  {
    id: 'negombo_towpath', region: 'negombo', title: 'The Towpath at the Old Lock', terrain: 'road', flags: ['water'], fish: 'lagoon', xy: [0, 2],
    ambient: ['A padda-boat is poled slowly into the lock, low in the water under its thatched roof.', 'A kingfisher drops off a mooring pole like a thrown jewel.', 'The lock gates groan, and the water between them begins to climb.'],
    desc: 'Here the canal is stepped up from the marsh by a lock of Dutch brick, its timber gates black with age and bearded with fern. A lock-keeper’s cottage with a stepped gable stands beside it, and a line of barges waits its turn, the bargemen cooking rice on their decks. Beside the lower gate three iron sluice-wheels are set in a brick pier, each with a word cast into its rim. A line cast here seldom waits long, for the water is thick with fish. The towpath runs north toward the town and south across the marsh; a sandy track leads west to the lagoon shore.',
    descNight: 'A lamp burns in the lock-keeper’s window, and the barges are moored nose to tail for the night, each with its cooking-fire down to embers. The lock gates drip in the dark. The towpath runs north and south; a track leads west.',
    exits: { south: 'negombo_marsh_edge', north: 'negombo_town_gate', west: 'negombo_prawn_kraals' },
    details: {
      lock: 'Brick below, timber above, and built to last: the mortar is harder than the bricks. A stone let into the wall reads G. TOUSSAINT SLUYSMEESTER 1731.',
      cottage: 'One room and a loft, lime-washed, with a Dutch half-door and a bed of marigolds. The gable is cut in steps, like the houses along a canal in Holland.',
      barges: 'Padda-boats out of Colombo and Puttalam. The bargemen are Moors and Sinhalese mixed, and play draughts with bottle-stoppers while they wait.',
    },
    features: [
      { id: 'sluice_wheels', name: 'sluice wheels', keywords: ['wheels', 'wheel', 'sluice', 'sluices', 'pier'],
        desc: [
          { if: { flag: 'negombo_sluice_solved' }, text: 'Three iron wheels in a brick pier, marked VAART, MEER and ZEE. The old side-chamber beyond them stands drained and open, its floor a mess of black mud and broken crockery.' },
          { text: 'Three spoked iron wheels, each as wide as a cart-wheel, set side by side in a brick pier. Words are cast into their rims: on the first ZEE, on the second MEER, on the third VAART. Behind the pier is a second, smaller lock-chamber, long disused and brim-full of black water. The wheels are stiff, but they would TURN.' },
        ],
        sequence: {
          verb: 'turn', steps: ['vaart', 'meer', 'zee'], flag: 'negombo_sluice_solved',
          progress: 'The wheel grinds round a quarter-turn and sticks fast. Deep in the brickwork, water begins to run.',
          fail: 'The wheel turns, and somewhere below a paddle bangs shut. The water in the old chamber shivers and settles back exactly where it was. Wrong order.',
          solved: [
            { msg: 'The third wheel comes round with a shriek of rust. With a long sucking roar the old side-chamber empties itself through the sluices (first into the canal, then the lagoon cut, then away toward the sea) and in a minute you are looking down at a floor of black mud that has not seen daylight in sixty years. Half-sunk in it is an iron-bound box: the toll-chest that went into the lock, the bargemen say, with the lock-master’s whistle and the lock-master’s temper, the night of the great flood of ’39.',
              giveItem: 'negombo_lockmasters_call', xp: 180, discover: ['negombo_toll_chest', 'The drowned toll-chest of the old lock', 60], rumor: '{name} has drained the old lock at Negombo and brought up the lock-master’s lost toll-chest.' },
            { giveItem: ['voc_duit', 20] }, { giveItem: ['silver_ducatoon', 3] }, { rep: ['merchants', 2] },
          ],
        } },
      { id: 'lock_stone', name: 'builder’s stone', keywords: ['stone', 'inscription', 'builder'],
        desc: 'A slab of grey stone let into the lock wall, the letters cut deep and filled with lead.',
        read: 'G. TOUSSAINT SLUYSMEESTER 1731. And beneath, smaller: “Eerst de vaart, dan het meer, dan de zee, zo vindt het water zijn weg.”' },
    ],
    spawns: [{ creature: 'negombo_pond_heron', max: 1, respawn: 240 }],
  },
  {
    id: 'negombo_prawn_kraals', region: 'negombo', title: 'The Prawn Kraals', terrain: 'lake', flags: ['water'], fish: 'lagoon', xy: [-1, 2],
    ambient: ['A crow lands on a drying mat and is seen off by a very small child with a very large stick.', 'Something silver skips three times across the shallows and is gone.', 'A heron stands on a kraal stake, pretending to be part of the fence.'],
    desc: 'The lagoon opens before you, wide and shallow and the colour of pewter, fringed with mangrove. Out from the shore run the kraals: fences of split bamboo staked in the mud in long funnels and hearts, to lead the prawns at night into a trap they cannot find the way out of. Drying mats pink with prawns cover the beach, guarded by small children with sticks against the crows. The fishing here is spoken well of, and a baited line would prove it. A track runs east to the canal; the shore curves north toward the boat-builders’ yard.',
    descNight: 'Lights are moving out on the black lagoon: fishermen wading the kraals with torches of coconut frond, scooping the prawns that come to the flame. The water is warm and smells of mud and salt. A track runs east; the shore curves north.',
    exits: { east: 'negombo_towpath', north: 'negombo_boatyard' },
    details: {
      kraals: 'Ja-kotu, the fishermen call them; Malay fences. A leader-fence runs out from the shore; the prawns follow it into a heart-shaped pound and then into a smaller one, and there they stay.',
      mats: 'Thousands of small prawns spread to dry, turning from grey to coral in the sun.',
      mangrove: 'Stilt-rooted trees standing in the mud at the lagoon’s edge. Mud crabs live among the roots, and so do the people who catch them.',
      children: 'Solemn, naked and armed. No crow has taken a prawn from these mats in living memory.',
    },
    nodes: ['driftwood', 'tideline'],
    spawns: [{ creature: 'land_crab', max: 3, respawn: 200 }, { creature: 'negombo_otter', max: 1, respawn: 900 }, { creature: 'negombo_pond_heron', max: 1, respawn: 240 }],
  },
  // ─────────────────────────────── The town ───────────────────────────────
  {
    id: 'negombo_boatyard', region: 'negombo', title: 'The Boat-Builders’ Yard', terrain: 'beach', flags: ['safe'], stations: ['workbench'], xy: [-1, 3],
    desc: 'A stretch of beach under tamarind trees, deep in wood-chips, where the outrigger canoes of the whole coast are born. A hull lies on the stocks: one great log hollowed to the thickness of a hand, with washstrakes sewn onto it, sewn, with coir cord through bored holes, for there is not a nail in an oruwa. Adzes ring. A bin of offcuts stands by the stocks, picked over for kindling. A pot of fish-oil and resin smokes over a fire. The lagoon shore runs south to the prawn kraals, the fish-beach lies north, and the town is east.',
    descNight: 'The yard is deserted, the unfinished hull a long pale shape on its stocks. The embers under the resin-pot glow when the wind touches them. The shore runs south and north; the town lies east.',
    exits: { south: 'negombo_prawn_kraals', east: 'negombo_town_gate', north: 'negombo_fish_beach' },
    details: {
      hull: 'A dug-out of breadfruit wood forty feet long and barely wide enough for a man’s hips. The outrigger float, a shaped log, is lashed out to one side on two curved booms.',
      stitches: 'Coir cord, drawn tight through pairs of holes and caulked with coconut fibre and resin. It gives with the sea; a nailed boat would crack.',
      chips: 'Ankle-deep and sweet-smelling. The yard’s hens scratch in them.',
      pot: 'Dummala resin and shark-liver oil, boiled together: it stinks, and nothing that swims will bore through it.',
    },
    fixtures: [
      { id: 'offcuts', item: 'crate', name: 'bin of offcuts', desc: 'A plank bin where the builders throw what is too short for a boat and too good for the fire.', open: true,
        contents: [{ item: 'plank', qty: [1, 2], chance: 0.7 }, { item: 'rough_timber', chance: 0.5 }, { item: 'coir_fibre', qty: [1, 3], chance: 0.8 }], restock: 2400 },
    ],
    nodes: ['coconut_husks'],
  },
  {
    id: 'negombo_town_gate', region: 'negombo', title: 'The Canal Head', terrain: 'town', flags: ['safe'], xy: [0, 3],
    desc: 'The canal ends in a square basin walled with coral-stone, where the barges unload under a row of rain trees. Porters wade back and forth with sacks; a toll-clerk sits under an umbrella writing everything down. From the basin a street of low, deep-eaved houses leads north into the town. The towpath goes back south along the canal, the boat-builders’ beach is west, and a red road strikes east toward the cinnamon country.',
    descNight: 'The basin is full of moored barges and the reflections of their lamps. A watchman dozes against a bollard. The street north into the town is dark; the towpath runs south, the beach is west, and the red road goes east.',
    exits: { south: 'negombo_towpath', west: 'negombo_boatyard', north: 'negombo_market', east: 'negombo_cinnamon_road' },
    details: {
      basin: 'Built by the Dutch, like everything here that is square. The mooring rings are worn thin as wire.',
      clerk: 'He taxes coconuts, areca, salt fish and firewood, and looks at every bale of anything else as if it might be cinnamon.',
      houses: 'Tiled roofs coming down low over deep verandas, each with a little shrine to a saint beside the door and a fishing net over the rail.',
    },
    features: [
      { id: 'proclamation', name: 'proclamation post', keywords: ['post', 'proclamation', 'notice', 'board'],
        desc: 'A post at the basin’s edge with a notice-frame nailed to it, under a little roof of tiles.',
        read: 'NOTICE.; Mr. HAMILTON, Agent of Revenue, is by order of His Excellency surveying the line of a NEW CANAL from the Kelani River to the Negombo Lagoon, for the draining of the Mootoo Rajawelle and the recovery of its fields. Labourers are wanted.; All CINNAMON remains the property of Government. Persons found carrying bark by night will answer for it at the Fort.; A REWARD of one rix-dollar is offered for the great crocodile of the canal marsh, lately grown bold.' },
    ],
  },
  {
    id: 'negombo_market', region: 'negombo', title: 'Negombo Bazaar', terrain: 'town', flags: ['safe', 'market'], xy: [0, 4],
    desc: 'The town’s one broad street, roofed along both sides with verandas and choked down the middle with baskets. Everything here either came out of the water this morning or is meant to go into it: fish in heaps, nets in bales, hooks, floats, tar, coir cord by the fathom. Between the fish-stalls a Moorish trader keeps a deep, dim shop that sells everything else. At the fish-stalls’ end an offal tub buzzes with flies, emptied to the crows at dusk. The fort gate stands at the north end of the street; the fish-beach is west, a tavern’s sign swings to the east, and the canal head is back south.',
    descNight: 'The bazaar is shuttered, the baskets stacked, and the cats in possession. A lamp shows at the tavern to the east and another at the fort gate to the north. The beach is west; the canal head is south.',
    exits: { south: 'negombo_town_gate', west: 'negombo_fish_beach', east: 'negombo_tavern', north: 'negombo_fort' },
    details: {
      baskets: 'Seer and paraw, sprats by the bushel, crabs tied with a twist of palm leaf, and a ray the size of a cart-wheel that three women are arguing over.',
      nets: 'Cast-nets, drag-nets, and the great shore-seine (the ma-dela) that takes forty men to haul.',
      shop: 'Sacks, jars, coils, bundles and a smell of camphor. A brass scale hangs in the doorway.',
    },
    fixtures: [
      { id: 'fish_scraps', item: 'barrel', name: 'offal tub', desc: 'A tub where the fish-women throw heads and guts. The cats regard it as theirs.', open: true,
        contents: [{ item: 'cut_bait', qty: [1, 3], chance: 0.9 }, { item: 'small_fish', chance: 0.3 }], restock: 1200 },
    ],
  },
  {
    id: 'negombo_fish_beach', region: 'negombo', title: 'The Lellama', terrain: 'beach', flags: ['market'], fish: 'harbour', xy: [-1, 4],
    ambient: ['Women pass in a line with flat baskets of fish on their heads, calling prices as they go.', 'Far out, a string of canoes rides the swell, waiting on the shoal.', 'An outrigger comes in through the surf on the back of a wave, and twenty men run down to haul her up.'],
    desc: 'The fish-beach: a wide slope of sand where the canoes run in through the surf at dawn and the catch is sold where it is thrown down. A hundred outriggers lie drawn up in ranks, their sails spread on the sand to dry like the wings of enormous moths. Out beyond the surf, a line of white water marks the reef. A fisherman’s log-raft lies at the water’s edge for anyone bold enough to paddle it out west. The bazaar is east, the boat-yard south, and the shore runs north to the lagoon mouth.',
    descNight: 'The beach is ranked with dark hulls. Down at the water’s edge a few men are loading nets by torchlight for the night fishing, and the surf comes in white out of the blackness. The reef mutters to the west. The bazaar is east, the boat-yard south, the lagoon mouth north.',
    exits: {
      east: 'negombo_market', south: 'negombo_boatyard', north: 'negombo_lagoon_mouth',
      west: { to: 'negombo_reef', stamina: 6, msg: 'You push the log-raft out through the shallows, fling yourself on it and paddle for your life. Three waves break over you; the fourth lets you through. Beyond the surf the sea heaves slow and green, and the reef is a shadow under you.' },
    },
    details: {
      canoes: 'Oruwas: a hollowed log, an outrigger, a square sail of brown cotton on two bamboo sprits. They sail either end first, and faster than a frigate.',
      sails: 'Tanned with mangrove bark until they are the colour of dried blood.',
      raft: 'A theppam: five logs lashed side by side with a paddle stuck under the lashing. The boys go out to the reef on them for crabs.',
      reef: 'A long brown shadow under a line of breaking water, a few hundred yards out.',
    },
    nodes: ['tideline', 'driftwood'],
    features: [
      { id: 'auction_stone', name: 'auction stone', keywords: ['stone', 'auction', 'rock'],
        desc: 'A flat rock at the top of the beach, polished by generations of bare feet. Whoever stands on it at dawn is selling, and everyone else is buying.' },
    ],
    spawns: [{ creature: 'land_crab', max: 2, respawn: 240 }],
    discover: ['The Lellama, the fish-beach of Negombo', 15],
  },
  {
    id: 'negombo_reef', region: 'negombo', title: 'The Reef off Negombo', terrain: 'sea', flags: ['water', 'deep', 'nocamp'], fish: 'reef', xy: [-2, 4],
    desc: 'You ride the swell over a garden. A fathom down, the reef spreads in domes and antlers of coral, brown and violet and dull gold, with fish moving over it in drifts. Where the swell meets the outer edge it stands up and breaks with a roar; inside, the water is slick and clear. The raft tugs at its stone anchor. The beach is a white line to the east.',
    descNight: 'Black water, a sky full of stars, and the reef breaking pale along its edge. When your paddle dips, the sea lights up green around it. The beach is a row of small fires to the east.',
    exits: { east: { to: 'negombo_fish_beach', stamina: 4, msg: 'You pick your wave, paddle hard, and let the surf carry the raft in. It dumps you on the sand in a welter of foam, to the applause of several small boys.' } },
    details: {
      coral: 'Brain-coral in domes a yard across, staghorn in thickets. The lime-burners would give a good deal for a boatload of it.',
      fish: 'Parrot-fish the colours of a bazaar, a cloud of silver fry, and a grouper watching you from a hole with an expression of settled dislike.',
      anchor: 'A holed stone on a coir rope. It is all the anchor an oruwa ever carries.',
      ledge: 'Where the reef drops away to the north there is a shelf of dead rock, three fathoms down, crusted with big wing-shells. Their insides flash green and rose when a fish turns one over. (DIVE LEDGE)',
    },
    nodes: ['sponge_reef', 'negombo_shell_ledge'],
    spawns: [{ creature: 'stingray', max: 1, respawn: 900, chance: 0.6 }, { creature: 'sea_turtle', max: 1, respawn: 900 }],
    discover: ['The reef off Negombo', 25],
  },
  {
    id: 'negombo_tavern', region: 'negombo', title: 'The Three Herrings', terrain: 'building', flags: ['safe', 'indoors', 'inn'], stations: ['fire'], xy: [1, 4],
    desc: 'A Dutch tavern that has outlived the Dutch: a long low room with a floor of red brick, a rack of clay pipes, and a clock that has said ten past four since the surrender. Three brass herrings hang over the door. The place smells of arrack, fried prawns and pipe-smoke, and the tables are shared without comment by Burgher clerks, Malay soldiers off duty and fishermen who have sold well. The bazaar is west; a door leads south to the red road, another east into the palm gardens, and a lane goes north toward the church.',
    exits: { west: 'negombo_market', south: 'negombo_cinnamon_road', east: 'negombo_coconut_estate', north: 'negombo_church' },
    details: {
      clock: 'A tall Friesland clock with a painted moon. The landlord stopped it himself, the afternoon the British marched in, and has not found a reason to start it.',
      pipes: 'Long clay churchwardens, each with its owner’s mark scratched on the bowl. Several of the owners are in the churchyard.',
      herrings: 'Brass, and polished weekly. The landlord says they are the arms of Enkhuizen. Nobody here has ever seen a herring.',
    },
    features: [
      { id: 'surrender_print', name: 'framed paper', keywords: ['paper', 'frame', 'framed', 'print', 'capitulation'],
        desc: 'A yellowed sheet of Dutch print in a black frame, hung where the landlord can see it from behind his counter.',
        read: '“ARTICLES of CAPITULATION of the Fort of NEGOMBO, the 9th of February 1796.” Most of it is about the garrison marching out with the honours of war. Someone has underlined, in old brown ink, the article providing that the Company’s chest and papers be delivered up, and written in the margin, in Dutch: “The papers, yes.”' },
    ],
  },
  {
    id: 'negombo_fort', region: 'negombo', title: 'The Fort at the Lagoon Mouth', terrain: 'town', flags: ['safe'], xy: [0, 5],
    desc: 'A small, neat, five-sided fort of coral-stone and earth, built by the Dutch to guard the cinnamon and now garrisoned by half a company of the Malay Regiment under a British subaltern. You enter under an arched gateway with a date cut over it, into a sandy parade ringed by a barrack, a store and the commandant’s house. In the corner by the rampart an iron grating closes a flight of steps going down. The bazaar lies south through the gate; a sally-port opens west onto the lagoon mouth, a path leads east to the church, and the Chilaw road leaves by the north gate.',
    descNight: 'The fort gate is shut but the wicket stands open, with a Malay sentry leaning on his firelock beside it. A lantern burns over the guard-room door. The bazaar is south, the lagoon mouth west, the church east, and the north gate gives on the Chilaw road.',
    exits: {
      south: 'negombo_market', west: 'negombo_lagoon_mouth', east: 'negombo_church', north: 'negombo_chilaw_road',
      down: { to: 'negombo_fort_cellar', if: { hasItem: 'negombo_cellar_key' }, blocked: 'An iron grating closes the stair to the old magazine, fastened with a padlock the size of a ham. It wants its key.', msg: 'The key turns with a squeal. You drag the grating open and go down into the dark, and the smell of old damp comes up to meet you.' },
    },
    details: {
      rampart: 'Earth faced with coral-stone, twelve feet high, with four old Dutch guns pointing at a lagoon full of fishing canoes.',
      barrack: 'A long tiled shed. The Malays keep it cleaner than any barrack in Colombo, and grow chillies in pots along the veranda.',
      grating: 'Rusted bars over a stair that goes down under the rampart. The padlock on it is Dutch, and has not been opened in a long while.',
      sentry: 'A small, straight-backed man in a green jacket, with a kris in his sash as well as the Crown’s bayonet.',
    },
    features: [
      { id: 'gate_date', name: 'gateway inscription', keywords: ['gateway', 'gate', 'date', 'inscription', 'arch', 'cartouche'],
        desc: 'Over the arch is a stone cartouche, weathered but sharp: a date, and under it the place where the Company’s monogram has been chiselled away.',
        read: 'ANNO 1678.' },
    ],
    discover: ['Negombo Fort', 20],
  },
  {
    id: 'negombo_fort_cellar', region: 'negombo', title: 'The Old Powder Magazine', terrain: 'cave', flags: ['indoors', 'dark'], xy: [0, 5],
    desc: 'A vaulted brick chamber under the rampart, built to hold the garrison’s powder and holding now only darkness, damp and a great many rats. Rotten barrel-staves litter the floor. Against the far wall, where the driest powder would have been stacked, stands an iron chest bolted to the masonry, its lid secured not by a keyhole but by four small brass wheels, each engraved with the figures nought to nine. The steps lead back up.',
    exits: { up: 'negombo_fort' },
    details: {
      vault: 'Dutch brick, lime-washed once. The roof is furred with white mould and hung with the nests of mud-wasps.',
      staves: 'What sixty years of damp leaves of a powder barrel. The copper hoops have been taken by someone thrifty.',
    },
    features: [
      { id: 'pay_chest', name: 'iron chest', keywords: ['chest', 'iron', 'wheels', 'lock', 'box', 'coffer'],
        desc: [
          { if: { flag: 'negombo_paychest_found' }, text: 'The paymaster’s chest stands open and empty, its four brass wheels still showing the year the fort was built.' },
          { text: 'A paymaster’s chest of black iron, bolted to the wall. Four brass wheels are set in the lid, each turning through the figures 0 to 9, and under them a line is engraved in Dutch: “HET GEBOORTEJAAR VAN DIT FORT”, the birth-year of this fort. (You could ANSWER it with a number.)' },
        ],
        answer: { accept: ['1678', 'sixteen seventy-eight', 'sixteen seventy eight'], wrong: 'You set the wheels and try the lid. It does not stir. A rat watches you with interest.', flag: 'negombo_paychest_found',
          solved: [
            { msg: 'You turn the wheels to 1-6-7-8, and the lid gives with a click as crisp as the day it was made. The Company’s chest, the one the capitulation said should be handed over, and never was. The paymaster seems to have paid the garrison out of it before he hid it: there is little left but the bottom layer, and the seal of his office in a wash-leather bag.',
              giveItem: 'negombo_voc_seal', xp: 220, discover: ['negombo_paychest', 'The paymaster’s chest of Negombo Fort', 80], rumor: '{name} has opened the lost Dutch pay-chest under Negombo Fort.' },
            { giveItem: ['silver_ducatoon', 5] }, { giveItem: ['voc_duit', 24] },
          ] } },
    ],
    spawns: [{ creature: 'wharf_rat', max: 3, respawn: 240 }, { creature: 'bandicoot', max: 1, respawn: 400 }],
  },
  {
    id: 'negombo_church', region: 'negombo', title: 'The Church of Our Lady by the Sea', terrain: 'building', flags: ['safe', 'indoors', 'sacred'], xy: [1, 5],
    desc: 'A long barn of a church with walls of coral-stone and a roof of palm thatch, raised by the fishermen with their own hands the year the Dutch laws against the Mass were lifted. There are no benches: the people kneel on the sand floor. Painted saints stand in niches along the walls with fishing floats and little silver boats hung before them, thank-offerings for men who came home. It is cool, and smells of wax and the sea. A side room serves as an infirmary. The fort is west and a lane runs south to the tavern.',
    exits: { west: 'negombo_fort', south: 'negombo_tavern' },
    details: {
      saints: 'Carved in jak wood on the island of Duwa and painted in colours no saint ever wore in Italy. Saint Sebastian has the most candles: he is the fishermen’s own.',
      boats: 'Tiny canoes beaten out of silver rupees, each hung up by a wife or a mother. There are a great many.',
      floor: 'Clean sea-sand, raked every Saturday.',
      infirmary: 'Three rope cots, a shelf of bottles, and a crucifix. The Father doctors bodies with the same brisk impartiality as souls.',
    },
    features: [
      { id: 'candle_stand', name: 'candle stand', keywords: ['candles', 'stand', 'candle'],
        desc: 'An iron stand before Saint Sebastian, thick with the wax of a thousand small flames.',
        actions: [
          { verbs: ['light', 'offer'], item: 'candle', consume: true, cooldown: 1800,
            do: [{ msg: 'You light your candle from another and fix it on the stand among the rest. For a moment it is only one more small flame; then you find that you are oddly comforted.', status: ['blessed', 900], roomMsg: '{name} lights a candle before Saint Sebastian.' }] },
        ] },
    ],
  },
  {
    id: 'negombo_lagoon_mouth', region: 'negombo', title: 'The Lagoon Mouth', terrain: 'beach', flags: ['water'], fish: 'lagoon', xy: [-1, 5],
    ambient: ['A canoe shoots the channel under sail, a man standing in the bow to read the water.', 'The tide turns in the channel with a sound like a long breath let out.', 'The footbridge to Duwa bounces under a woman with a basket, who does not notice.'],
    desc: 'Under the fort’s western wall the lagoon pours itself into the sea through a channel a stone’s throw wide, running like a river with the tide. Canoes shoot through it under sail with a man standing in the bow to read the water. On the far side lies the low green island of Duwa, joined to this shore by a footbridge of palm trunks lashed to stakes. The fort’s sally-port is east; the fish-beach lies south, and the bridge goes west.',
    descNight: 'The channel runs black and fast under the fort wall, sucking at the bridge stakes. No lamp shows on this side of the fort. It would be a good place to pass unseen, if a person had something to pass. The sally-port is east, the beach south, the bridge west.',
    exits: { east: 'negombo_fort', south: 'negombo_fish_beach', west: 'negombo_duwa' },
    details: {
      channel: 'Deep, green and quick. On the ebb it would carry a canoe out past the reef in the time it takes to say a Hail Mary.',
      bridge: 'Coconut trunks laid end to end on crossed stakes, with a hand-rope of coir. It bounces.',
      wall: 'The fort’s seaward face, stained with damp. The embrasure above you has no gun in it, and the grass on the rampart is uncut.',
    },
    onEnter: [
      { if: { all: [{ objectiveOpen: ['negombo_night_boats', 'watch'] }, { time: ['night', 'dusk'] }] },
        do: [{ msg: 'You settle into the shadow of the fort wall and wait. The tide turns. And then, with no more sound than a fish makes, three canoes come down the channel on the ebb (no sails, no lights, paddles muffled) each riding low under long bundles wrapped in matting. As the last one passes, the wind brings you the smell of it: cinnamon. A man steps out of the dark at the bridge-foot to see them through. He has seen you too.',
          setFlag: 'negombo_saw_boats', questProgress: ['negombo_night_boats', 'watch'] }] },
    ],
    spawns: [{ creature: 'land_crab', max: 2, respawn: 240 }],
  },
  {
    id: 'negombo_duwa', region: 'negombo', title: 'The Island of Duwa', terrain: 'village', flags: ['safe'], fish: 'lagoon', stations: ['workbench'], xy: [-2, 5],
    desc: 'A sandbank with a village on it: forty palm-thatched houses, a chapel, and more boats than people. Every Lent the whole island turns actor, and plays the Passion of Our Lord from Thursday night to Saturday dawn with life-sized wooden figures, as the Oratorian fathers taught their great-grandparents. The figures live the rest of the year in a long shed by the chapel, where an old man is generally to be found carving another. Fish shoal in the shallows, easy work for a line. The footbridge leads back east.',
    descNight: 'Duwa sleeps early: the men will be on the water before the stars go. A single lamp burns in the carver’s shed, and the tide talks under the bridge to the east.',
    exits: { east: 'negombo_lagoon_mouth' },
    details: {
      shed: 'Through the open side you can see a row of wooden people standing in the gloom: apostles, soldiers, a Pilate with a Dutch governor’s wig.',
      chapel: 'Hardly bigger than a boat-shed, with a wooden cross on the gable and nets drying on its fence.',
      figures: 'Life-sized, jointed at shoulder and elbow so that they can be made to gesture. In the half-dark they are extremely convincing.',
    },
    nodes: ['coconut_palms', 'tideline'],
    discover: ['Duwa, the island of the Passion play', 25],
  },
  {
    id: 'negombo_chilaw_road', region: 'negombo', title: 'The Chilaw Road', terrain: 'road', xy: [0, 6],
    desc: 'Beyond the north gate the road runs along the neck of land between sea and lagoon, through an endless grove of coconuts. Pingo-bearers jog past with loads of salt fish balanced on shoulder-poles. A wayside cross, garlanded with marigolds, marks where the parish ends. The fort lies south; northward the road goes on toward Chilaw and the dry country.',
    descNight: 'The road is a pale ribbon under the palms, with the surf on one hand and the lagoon lapping on the other. The fort’s north gate shows a light to the south.',
    exits: { south: 'negombo_fort' },
    details: {
      cross: 'A wooden cross twice the height of a man, tarred against the weather. Travellers touch its foot as they pass, whatever their religion.',
      'pingo-bearers': 'Each carries his own weight in dried fish on a springy pole, at a trot, for twenty miles a day.',
    },
    nodes: ['king_coconut_palms', 'coconut_husks', 'cashew_trees'],
    spawns: [{ creature: 'jackal', max: 1, respawn: 600 }, { creature: 'hare', max: 1, respawn: 300 }],
  },
  // ─────────────────────────────── The cinnamon country ───────────────────────────────
  {
    id: 'negombo_cinnamon_road', region: 'negombo', title: 'The Red Road to Kadirana', terrain: 'road', xy: [1, 3],
    desc: 'A cart-road of red gravel leaves the town between hedges of pineapple and climbs gently out of the sand into firmer country. The air changes as you go: less salt, and under it something warm, sweet and dry that you taste before you know you smell it. A stand of jungle timber has been left along the stream here, and bamboo below it. The canal head is back west, the cinnamon gardens lie east, and a side-door of the tavern opens on the road to the north.',
    descNight: 'The red road is grey by starlight, and the hedges are full of fireflies. The smell of cinnamon is stronger in the cool. The town is west, the gardens east, and the tavern’s side-door shows a crack of light to the north.',
    exits: { west: 'negombo_town_gate', east: 'negombo_kadirana', north: 'negombo_tavern' },
    details: {
      hedges: 'Pineapples planted close, their leaves a fence no goat will try twice.',
      stream: 'A brown trickle under the trees, with a plank across it.',
      smell: 'Cinnamon. Once you have noticed it you cannot stop noticing it.',
    },
    nodes: ['timber_trees', 'bamboo_clump', 'pineapple_patch'],
    spawns: [{ creature: 'hare', max: 2, respawn: 240 }, { creature: 'jungle_fowl', max: 2, respawn: 240 }, { creature: 'jackal', max: 1, respawn: 600 }],
  },
  {
    id: 'negombo_kadirana', region: 'negombo', title: 'The Cinnamon Gardens of Kadirana', terrain: 'jungle', xy: [2, 3],
    desc: 'The finest cinnamon in the world grows here, in white quartz sand that would not feed a goat. The bushes are kept coppiced to the height of a man (a sea of glossy leaves, the new shoots flushing scarlet) and between them move the peelers, each with a curved knife and a brass rod, cutting the two-year sticks and sliding the bark off whole. Government watchers stand at the corners. The red road leads back west; the peelers’ village lies east, and a path goes north into the coconut gardens.',
    descNight: 'The gardens are silent, and the white sand between the bushes glimmers. A watcher’s fire burns at the far corner. Nobody is supposed to be here at night. The road is west, the village east, the palm gardens north.',
    exits: { west: 'negombo_cinnamon_road', east: 'negombo_peelers_village', north: 'negombo_coconut_estate' },
    details: {
      bushes: 'Kurundu. Crush a leaf and it smells of cloves; scrape a twig and it smells of what the whole world wants.',
      sand: 'White as salt. The Dutch found that the worse the soil, the finer the bark.',
      watchers: 'Lascarins with staves. Under the Dutch, the penalty for cutting a cinnamon bush without leave was the loss of a hand, and for selling a stick of it, death. The English have made it a fine and a flogging, and think themselves merciful.',
      shoots: 'The flush of new leaf is the colour of a cock’s comb. When it turns green the sap is running and the bark will slip: that is the peeling season.',
    },
    nodes: ['cinnamon_bushes', { node: 'old_cinnamon_grove', respawn: 900 }],
    spawns: [{ creature: 'peafowl', max: 1, respawn: 400 }, { creature: 'hare', max: 2, respawn: 240 }, { creature: 'cobra', max: 1, respawn: 900, chance: 0.5 }],
    discover: ['The cinnamon gardens of Kadirana', 30],
  },
  {
    id: 'negombo_peelers_village', region: 'negombo', title: 'The Peelers’ Village', terrain: 'village', flags: ['safe', 'farmland'], plots: 4, stations: ['workbench', 'fire'], xy: [3, 3],
    desc: 'A village of the Salagama people, the cinnamon peelers: mud-walled houses under jak and breadfruit trees, each with a peeling-shed open on one side. In the sheds whole families sit cross-legged over the day’s cut, scraping the outer skin from the bark with a small blade, fitting the curls one inside another into quills as long as an arm, laying them on string hammocks to dry. A basket of bark scrapings waits at every shed door, kept for the oil-boilers. A few vegetable plots are hoed out behind the houses. The gardens are back to the west.',
    descNight: 'The peeling-sheds are empty, the quills taken in out of the dew. Lamps show in the houses, and somewhere a woman is singing a child to sleep. The gardens lie west.',
    exits: { west: 'negombo_kadirana' },
    details: {
      sheds: 'Thatch on four posts. The floor is strewn with scrapings, and the air in them is so thick with cinnamon that it catches in your throat.',
      quills: 'Each one is many thin barks rolled together, straight as a flute and the colour of a fawn. A quill should ring faintly when you flick it.',
      plots: 'Chillies, brinjals, a few pumpkins. The peelers are forbidden to own cinnamon; nobody has yet forbidden them a pumpkin.',
      houses: 'Poor, and very clean. The peelers serve the Government for their land as their fathers served the Company and the King before it, and are paid, they will tell you, in rice and promises.',
    },
    nodes: ['fruit_trees', 'jak_tree', 'betel_vines'],
    fixtures: [
      { id: 'scrapings', item: 'barrel', name: 'basket of bark scrapings', desc: 'A wide basket of the outer bark and broken chips the Department will not buy. The peelers burn it against mosquitoes.', open: true,
        contents: [{ item: 'firewood', qty: [1, 2], chance: 0.8 }, { item: 'cinnamon_bark', chance: 0.25 }], restock: 2400 },
    ],
  },
  {
    id: 'negombo_coconut_estate', region: 'negombo', title: 'The Toddy Gardens', terrain: 'field', stations: ['still', 'fire'], xy: [2, 4],
    desc: 'A coconut garden where nobody looks at the ground. High overhead, from crown to crown, run pairs of coir ropes (one for the feet, one for the hands) and along them the toddy-tappers walk from palm to palm all morning with a knife, a mallet and a gourd, never coming down. Below, under a lean-to black with smoke, a pot-still drips arrack into a jar. The tavern is west; a path runs south into the cinnamon gardens.',
    descNight: 'The palms rattle overhead in the night wind, and the rope-walks are thin lines against the stars. The still is cold. The tavern’s lights are west; a path runs south.',
    exits: { west: 'negombo_tavern', south: 'negombo_kadirana' },
    details: {
      ropes: 'Athura, the tappers call the rope-walk. Sixty feet up, without a net, and they sing while they do it.',
      still: 'A copper pot, a clay head, a bamboo pipe run through a trough of water. What goes in is this morning’s toddy; what comes out will take the varnish off a table.',
      gourds: 'Each tapped flower-stalk drips into a gourd hung under it. The sap is sweet at dawn, toddy by noon, and vinegar by tomorrow.',
    },
    nodes: ['coconut_palms', 'toddy_palms', 'coconut_husks'],
    spawns: [{ creature: 'toque_macaque', max: 2, respawn: 300 }, { creature: 'giant_squirrel', max: 1, respawn: 300 }, { creature: 'palm_civet', max: 1, respawn: 600, if: { time: 'night' } }],
  },
];

/** Worked places that belong to this coast alone. */
const nodes: NodeDef[] = [
  {
    id: 'negombo_shell_ledge', name: 'the shell ledge', keywords: ['ledge', 'shell', 'shells', 'shelf', 'pearl'],
    desc: 'North of the raft the reef drops to a ledge of dead rock crusted with wing-shells.',
    verb: 'dive', skill: 'diving', difficulty: 10, stamina: 10, time: 4, charges: [3, 5], respawn: 900, xp: 10,
    yields: [{ item: 'mother_of_pearl', qty: 1, chance: 0.6 }, { item: 'seashell', qty: [1, 2] }, { item: 'coral_chunk', qty: 1, chance: 0.3 }],
    success: 'You swim down the face of the reef to the ledge, prise at the crusted shells with your fingers until your ears sing, and kick up toward the light.',
    fail: 'The swell lifts you off the ledge before you can get a grip on anything, and you come up with a handful of sand.',
    hazard: { chance: 0.05, do: [{ msg: 'A surge throws you against the coral, which opens your forearm like a rasp.', damage: 4, status: ['bleeding', 30] }] },
  },
];

/** Things this coast knows how to make. */
const recipes: RecipeDef[] = [
  {
    id: 'negombo_r_quills', name: 'cinnamon quills', skill: 'peeling', rank: 8, category: 'The peeling-shed', station: 'workbench', tools: ['peeling_knife'],
    inputs: [['cinnamon_bark', 4]], output: 'cinnamon_quills', time: 5, xp: 16, learned: true,
    desc: 'Scrape the outer skin from the bark, pack the pieces one inside another, and roll them tight to dry. Taught by the Duraya of Kadirana.',
  },
  {
    id: 'negombo_r_prawn_fry', name: 'Negombo prawn fry', skill: 'cooking', rank: 6, category: 'Plain fare', station: 'fire',
    inputs: [['lagoon_prawns', 2], ['coconut_oil', 1], ['chillies', 1]], output: 'negombo_prawn_fry', qty: 3, time: 4, xp: 12,
    desc: 'Lagoon prawns tossed in hot coconut oil with red chilli until they curl.',
  },
  {
    id: 'negombo_r_dried_prawns', name: 'dried prawns', skill: 'cooking', rank: 3, category: 'Larder',
    inputs: [['lagoon_prawns', 2], ['sea_salt', 1]], output: 'negombo_dried_prawns', qty: 4, time: 4, xp: 8,
    desc: 'Prawns salted and laid out on a mat in the sun, the way the kraal-women keep them.',
  },
];

export const pack: ContentPack = {
  regions: [region],
  rooms,
  items,
  creatures,
  nodes,
  recipes,
  npcs: negomboPeople,
  quests: negomboQuests,
  projects: [
    {
      id: 'negombo_parish_boat', name: 'The Parish Sea-Boat', room: 'negombo_boatyard',
      desc: 'The parish wants a great ma-dela boat of its own (a sewn plank-boat big enough to carry the shore-seine and forty men) so that the widows’ share of every haul need no longer be begged from the boat-owners. Manuel Tissera will build her for nothing but his rice, if the timber, cord and canvas can be found.',
      needs: [{ item: 'plank', qty: 40 }, { item: 'rough_timber', qty: 12 }, { item: 'coir_rope', qty: 10 }, { item: 'coir_fibre', qty: 40 }, { item: 'canvas', qty: 8 }],
      labor: 260, flag: 'negombo_parish_boat_built',
      site: 'On a second set of stocks a broad keel-plank has been laid, with a few ribs standing up from it like the bones of a fish. (PROJECTS)',
      done: 'A great plank-built seine-boat lies on the sand above the tide-line, her sewn seams black with resin and a cross painted on her bow. She belongs to the parish, and the widows’ share of the catch is paid out of her.',
      complete: 'The Parish Sea-Boat of Negombo has been launched! Father Caetano blessed her from the surf with the water up to his waist, and the first haul of the great seine was given whole to the widows of the shore.',
      rewards: { xp: 420, coins: 90, rep: [['fishers', 6]], title: 'Boat-Builder of Negombo' },
    },
  ],
  events: [
    {
      id: 'negombo_dark_moon_prawns', name: 'The Dark-Moon Prawn Run', kind: 'competition', region: 'negombo',
      desc: 'On the darkest nights the prawns run thickest in Negombo lagoon, and the fishers make a contest of it: whoever lands the most prawns between dusk and dawn takes the purse.',
      schedule: { everyDays: 3, offset: 1, hour: 18, hours: 11 },
      start: 'Torches are being lit along Negombo lagoon: the Dark-Moon Prawn Run has begun! Every prawn landed counts until first light.',
      end: 'Dawn over Negombo lagoon. The torches are doused, the baskets are counted, and the Prawn Run is over.',
      score: { type: 'catch', target: 'lagoon_prawns', mode: 'sum', label: 'prawns landed', region: 'negombo', min: 4 },
      prizes: [
        { rank: 1, coins: 180, items: [['fine_cast_net', 1]], title: 'Lord of the Kraals', xp: 300 },
        { rank: 2, coins: 90, xp: 180 },
        { rank: 3, coins: 45, xp: 100 },
      ],
      participation: { xp: 40, items: [['negombo_prawn_fry', 2]] },
      gossip: ['The prawns are running tonight. Every torch on the lagoon is lit.', 'Maria Kurera says she will pay a bonus for the heaviest basket. She says that every Prawn Run.'],
    },
    {
      id: 'negombo_feast_sebastian', name: 'The Feast of Saint Sebastian', kind: 'festival', region: 'negombo',
      desc: 'Negombo keeps the feast of the fishermen’s saint with a sung Mass, a procession of boats and a great deal to eat.',
      schedule: { days: [20], hour: 6, hours: 16 },
      start: 'Bells are ringing along the Negombo shore: it is the Feast of Saint Sebastian. The boats are dressed with flowers, and nobody will fish today.',
      end: 'The last candle gutters before the saint. Negombo’s feast is over, and the boats will go out with the morning star.',
      mods: { price: 0.9, xp: 1.1 },
      gossip: ['No boat puts out on the saint’s day. The fish may have the day off too.', 'Have you seen the procession of boats? The whole lagoon is flowers.'],
    },
  ],
};
