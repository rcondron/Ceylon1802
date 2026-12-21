import type { ContentPack, CreatureDef, ItemDef, NodeDef, RecipeDef, RegionDef, RoomDef } from '../../engine/types';
import { creature } from '../core/creatures';
import { food, item, weapon, wear } from '../kit';
import { gallePeople, galleQuests } from './galle_people';

/**
 * Galle and the Southern Coast, 1802: the Galle road from the arrack stills of Kalutara to the
 * southernmost stone of the island. Toddy-tappers walking ropes between the palms, the mask
 * carvers and devil-dancers of Ambalangoda, coral kilns and sewn ships at Dodanduwa, the great
 * Dutch fort on its rock, a wreck in the bay, herb hills, the lapidaries of Matara and the
 * thousand broken pillars of Dondra. A coast for divers, carvers, lace-makers and sailors.
 */

const region: RegionDef = {
  id: 'galle',
  name: 'Galle and the Southern Coast',
  desc: 'The long palm-shaded coast road south from Kalutara: arrack stills and rope-walking tappers, the mask-carvers of Ambalangoda, coral kilns, the walled Dutch city of Galle on its rock, a wreck in the bay, and beyond it Matara and the last cape of the island.',
  level: [8, 15],
  climate: 'coast',
  faction: 'crown',
  infirmary: 'galle_fort',
  ambient: [
    'The surf beats on the reef without a pause, like something breathing.',
    'The wind comes off the sea warm and wet, smelling of salt and drying fish.',
    'A sea-eagle works along the shore on stiff wings, looking down.',
    'Far out, a sail stands on the horizon, going east about.',
    'The palms lean seaward, every one, as if they were listening.',
    'Crows quarrel over something in the palm-tops, and it falls, and they quarrel over that.',
  ],
};

const creatures: CreatureDef[] = [
  creature('galle_wrecker', 'wrecker', 11, 'aggressive', 'A lean, hard man in a wet waistcloth with a cutlass through his belt and a hooked boat-pole in his hands. He has the look of somebody who has decided that the sea owes him a living and is not particular how it pays.',
    {
      tags: ['human'], damageType: 'slash', coins: [10, 36], keywords: ['wrecker', 'man', 'smuggler'],
      nocorpse: true, death: 'The wrecker has had enough: he lets his boat-pole fall, breaks for the dark and is gone.',
      attacks: [
        { name: 'cutlass', dmg: [8, 15], type: 'slash', msg: '{creature} chops at {target} with a cutlass' },
        { name: 'boat-pole', dmg: [6, 12], type: 'pierce', weight: 0.6, status: ['bleeding', 20, 0.25], msg: '{creature} hooks at {target} with an iron-shod boat-pole' },
      ],
      loot: [{ item: 'arrack', chance: 0.3 }, { item: 'coir_rope', chance: 0.25 }, { item: 'voc_duit', qty: [1, 4], chance: 0.5 }, { item: 'iron_cutlass', chance: 0.08 }],
    }),
  creature('galle_black_hendrik', 'Black Hendrik', 15, 'boss', 'A huge, slow-moving man with a shaved head and a beard plaited with tarred twine, once boatswain of a Company ship and now master of whatever the rocks bring him. He carries a heavy cutlass, and in his left hand, even here, a wreckers’ lantern: a tin box with one glass side and a shutter. He turns the light on you before he turns his eyes.',
    {
      article: '', keywords: ['hendrik', 'black', 'boatswain', 'wrecker', 'lampman'], tags: ['human'], damageType: 'slash', armor: 5, tough: 2.1, worth: 4, coins: [160, 300],
      attacks: [
        { name: 'cutlass', dmg: [12, 22], type: 'slash', status: ['bleeding', 25, 0.3], msg: '{creature} brings his cutlass down at {target} like a man splitting kindling' },
        { name: 'lantern', dmg: [8, 14], type: 'fire', weight: 0.4, status: ['burning', 12, 0.45], msg: '{creature} swings the hot lantern into {target}, and burning oil flies' },
        { name: 'pistol shot', dmg: [16, 26], type: 'shot', weight: 0.3, msg: '{creature} drags a brass-barrelled pistol from his belt and fires at {target}' },
      ],
      loot: [{ item: 'galle_hendriks_cutlass' }, { item: 'lantern' }, { item: 'silver_ducatoon', qty: [2, 5] }, { item: 'old_arrack', chance: 0.6 }, { item: 'galle_coral_bracelet', chance: 0.4 }],
      death: 'Black Hendrik sits down heavily on a bale, looks at the lantern in his hand as if he had forgotten what it was for, and lets it fall. It goes out. In the dark you hear him say, quite calmly, “That is the first one I ever put out myself,” and then nothing more.',
      nocorpse: true,
    }),
  creature('galle_maha_mora', 'Maha Mora', 16, 'boss', 'A tiger shark longer than the canoe, grey as a slate roof and striped along the flank with faded bars. One eye is white and blind; the other regards you without any interest whatever, which is worse. The divers of the south coast have been calling her Maha Mora, the Great Shark, for twenty years, and they speak of her politely.',
    {
      article: '', keywords: ['mora', 'shark', 'widow', 'maha'], tags: ['beast', 'sea', 'shark'], damageType: 'bite', armor: 4, tough: 2.2, worth: 4,
      attacks: [
        { name: 'bite', dmg: [14, 25], type: 'bite', status: ['bleeding', 30, 0.45], msg: '{creature} rolls on her side, and her jaws close on {target}' },
        { name: 'ram', dmg: [10, 18], type: 'crush', weight: 0.6, status: ['stunned', 3, 0.3], msg: '{creature} comes up under the canoe and throws it, and {target} with it' },
        { name: 'thrash', dmg: [8, 15], type: 'crush', weight: 0.4, msg: '{creature} lashes round, and her tail catches {target} like a flail' },
      ],
      loot: [{ item: 'shark_tooth', qty: [6, 10] }, { item: 'shark_skin', qty: [2, 3] }, { item: 'silver_ducatoon', qty: [2, 6] }, { item: 'galle_coral_bracelet', chance: 0.5 }, { item: 'pearl', chance: 0.25 }],
      death: 'The great shark turns belly-up in a spreading cloud, white as a sail, and the swell rocks her like something asleep. A long way off, on the bar, somebody in a canoe begins to beat a paddle on a gunwale, and another takes it up, and another.',
      nocorpse: true,
    }),
];

const items: ItemDef[] = [
  food('galle_kalu_dodol', 'slab of kalu dodol', 0.4, 9, 20, 'A dark, glossy, toffee-like sweet of kitul jaggery, rice flour and coconut milk, stirred over a fire for half a day by people with strong opinions about how it should be stirred.', { keywords: ['dodol', 'sweet', 'slab'] }),
  weapon('galle_boarding_axe', 'boarding axe', 'clubs', [7, 15], 'slash', 3.0, 3.6, 760, 'A short ship’s axe with a hooked beard and a spike on the back of the head, for cutting away wreckage, clearing a tangle of rigging, or discouraging people from coming over the side.', { level: 12, tool: ['axe'], keywords: ['axe', 'hatchet'] }),
  weapon('galle_fish_gig', 'three-tined fish-gig', 'polearms', [7, 15], 'pierce', 3.1, 4.4, 620, 'A long shaft of kitul wood ending in three barbed iron tines. The reef fishermen spear seer-fish with it by torchlight; it does not much care what it is used on.', { level: 11, w: { twoHanded: true }, keywords: ['gig', 'trident', 'spear'] }),
  weapon('galle_hendriks_cutlass', 'Black Hendrik’s cutlass', 'blades', [9, 18], 'slash', 2.9, 3.0, 1500, 'A broad, heavy Company cutlass with a shell guard of blackened iron and a grip bound in tarred twine. A row of small notches has been filed along the back of the blade near the hilt. There are eleven of them.', { level: 15, unique: true, article: '', keywords: ['cutlass', 'sword', 'hendrik'] }),
  weapon('galle_sharktooth_knife', 'Maha Mora’s tooth', 'blades', [8, 16], 'slash', 2.2, 0.6, 1400, 'A single tooth of the great shark, as long as a hand and serrated like a saw, set in a grip of ebony bound with silver wire by a Galle jeweller who would not at first believe where it came from.', { level: 14, unique: true, article: '', tool: ['knife', 'skinning_knife'], bonus: { luck: 1 }, keywords: ['tooth', 'knife', 'mora'] }),
  wear('galle_raksha_mask', 'raksha mask', 'head', 1, 0.8, 90, 'A demon’s face carved from light kaduru wood and painted red, yellow and black: bulging eyes, a lolling tongue, and a crown of cobras. It is hot to wear and hard to see out of, and children run from it shrieking with delight.', { keywords: ['mask', 'raksha', 'demon'] }),
  wear('galle_gurulu_mask', 'gurulu mask', 'head', 2, 1.0, 380, 'The mask of the Gurulu, the great bird that is the enemy of all serpents: a hooked beak, staring ringed eyes and a serpent held writhing in the jaws, lacquered until it shines. Snakes, the carvers say, will not look at it.', { level: 12, bonus: { willpower: 1 }, keywords: ['mask', 'gurulu', 'bird'] }),
  wear('galle_dancers_bells', 'string of dancer’s bells', 'ankle', 0, 0.4, 320, 'A band of red cloth sewn with forty small brass bells, worn above the ankle by the devil-dancers of the south. It teaches the wearer, very quickly, to put each foot exactly where it is meant to go.', { level: 9, bonus: { agility: 1 }, skillBonus: { dodge: 2 }, keywords: ['bells', 'anklet', 'string'] }),
  item('galle_lace', 'length of Galle lace', 'material', 0.05, 60, 'A hand’s breadth of pillow-lace as fine as frost, made with forty bobbins on a hard cushion: a craft the Portuguese left behind them and the women of Galle have never put down.', { stack: 20, keywords: ['lace', 'length'] }),
  wear('galle_lace_fichu', 'lace fichu', 'neck', 0, 0.1, 260, 'A triangular collar of Galle pillow-lace, worked in a pattern of ships and sea-birds. People who know what it cost in eyesight treat the wearer with a certain respect.', { level: 8, bonus: { presence: 1 }, skillBonus: { bartering: 2 }, keywords: ['fichu', 'collar', 'lace'] }),
  wear('galle_fishers_knot', 'Talpe fisherman’s knot', 'neck', 0, 0.05, 240, 'A hard little knot of tarred line with a shark’s vertebra worked into the middle of it, worn at the throat. The people of Talpe tie one for each man of the village when he first goes over the bar. They do not tie them for strangers.', { unique: true, bonus: { luck: 1 }, skillBonus: { fishing: 3 }, keywords: ['knot', 'charm'] }),
  wear('galle_coral_bracelet', 'red coral bracelet', 'wrist', 0, 0.1, 190, 'Beads of deep red coral on a thread of gold wire, salt-dulled. Coral of that colour does not grow on this coast: it came out from the Mediterranean in some officer’s sea-chest, a long time ago.', { bonus: { luck: 1 }, keywords: ['bracelet', 'coral', 'beads'] }),
  item('galle_avondster_plate', 'Avondster dish', 'treasure', 1.2, 900, 'A broad silver dish, black with a century and a half of sea, with the interlaced V.O.C. of the Dutch Company engraved in the well and, on the rim, the name of the yacht AVONDSTER, the Evening Star, lost on the bar of Galle in 1659.', { unique: true, keywords: ['dish', 'plate', 'silver', 'avondster'] }),
  item('galle_leper_kings_cup', 'Leper King’s cup', 'treasure', 0.5, 520, 'Half a king-coconut shell, polished as thin as porcelain and mounted on a foot of old worn silver. The rim is chased with a row of tiny palm trees. Whoever drank from this did so every day for a long time.', { unique: true, keywords: ['cup', 'shell', 'coconut'] }),
  wear('galle_blue_lily', 'Blue Water-Lily', 'neck', 0, 0.1, 1400, 'A sapphire the colour of deep water at noon, carved into an eight-petalled water-lily no bigger than a thumbnail and pierced for a cord. It was hidden when the thousand pillars of Dondra fell, by someone who meant to come back for it.', { level: 12, unique: true, article: 'the', bonus: { willpower: 2, luck: 1 }, keywords: ['lily', 'sapphire', 'lotus', 'pendant'] }),
  item('galle_ambergris', 'lump of ambergris', 'treasure', 0.8, 1400, 'A grey, waxy lump veined like marble, light enough to float, with a smell that is at first of the sea-shore at low water and then, unaccountably, of something sweet. The whales cast it up. The perfumers of Europe pay its weight in gold.', { keywords: ['ambergris', 'lump', 'amber'] }),
  item('galle_wreckers_book', 'salt-stained receipt book', 'book', 0.3, 0, 'A narrow chandler’s receipt book in a canvas cover, swollen with damp. It was wedged behind a water-cask in the cove under Rumassala.', { bound: true, keywords: ['book', 'receipt', 'receipts', 'ledger'],
    read: 'The entries are in a neat, small, commercial hand, in Dutch and English mixed. Most are dull. Three are not., “Paid the Talpe men, by H., for showing a light on the Point: 6 Rds.” The date is the night the Hopewell was lost.; Two days after: “Recd. by H., ex brig Hopewell of Madras: 14 bales piece-goods, 3 pipes Madeira, 1 chest (broken), to store.”; And at the foot of the page, initialled as approved: “C. A.” Every shopkeeper in Galle knows whose initials those are.' }),
  item('galle_commandants_letter', 'Commandant’s letter', 'book', 0.05, 0, 'A sheet of official foolscap, folded and sealed with the garrison seal.', { bound: true, keywords: ['letter', 'paper'],
    read: 'Galle.; The bearer has laid before me information touching the loss of the brig Hopewell which no officer of this Government had been at the pains to obtain. All persons in His Majesty’s service on this coast are desired to afford the bearer every assistance.; A. Lyle, Major, Commanding.' }),
  item('galle_deva_mask', 'Deva Sanniya mask', 'misc', 0.9, 0, 'The eighteenth mask of the sanni dance: not a demon’s face but a god’s, calm and golden, with a high crown. The paint is old and the wood is worn silk-smooth at the back by the foreheads of five generations of dancers.', { bound: true, keywords: ['mask', 'deva', 'sanniya', 'eighteenth'] }),
];

const rooms: RoomDef[] = [
  // ─────────────────────────────── Kalutara and the road south ───────────────────────────────
  {
    id: 'galle_kalutara', region: 'galle', title: 'Kalutara', terrain: 'town', flags: ['safe', 'market'], xy: [0, 6],
    ambient: ['A woman goes by with a tower of nested baskets on her head, as steady as a ship.', 'From the hill comes the flat tap of a garrison drum, practising.', 'The smell of fermenting toddy drifts up from the river, sweet and a little rotten.'],
    desc: 'Where the Kalu Ganga, the Black River, comes down wide and dark to the sea, a small Dutch fort sits on a green hill over the ferry, and under it a town of one long street. Every doorway is a basket shop: rush mats, hats, betel-bags and boxes woven from dyed palm-leaf in red and black, hung up in strings like fruit. This is the end of the Colombo road and the beginning of the Galle road. The highway runs north and south; a lane leads east down to the river landing.',
    descNight: 'The basket shops are shuttered, and a lamp burns at the fort gate on the hill. The river slides past, black as its name. The highway runs north and south; a lane goes east to the landing.',
    exits: { south: 'galle_toddy_groves', east: 'galle_kalutara_ghat' },
    details: {
      fort: 'A square of grassed ramparts on a hill, built by the Dutch on the terrace of a temple the Portuguese had pulled down. A sergeant’s guard keeps it now, and a great many goats.',
      baskets: 'Split palm-leaf dyed red, black and a soft purple, plaited so close that the smallest boxes would hold water. They nest one inside another, twelve deep.',
      river: 'A quarter of a mile wide, slow, and the colour of strong tea. They say it comes down from the gem country, and that when it floods you may pick sapphires out of the mud. Nobody you meet has done so.',
    },
    discover: ['Kalutara', 20],
  },
  {
    id: 'galle_kalutara_ghat', region: 'galle', title: 'The Arrack Landing', terrain: 'river', flags: ['water'], fish: 'river', stations: ['fire'], xy: [1, 6],
    ambient: ['A cooper drives a hoop down on a new cask with ringing blows.', 'A padda-boat drifts in to the landing, low in the water with pots of toddy.', 'The still-house breathes out a smell that makes your eyes water pleasantly.'],
    desc: 'A landing of coconut logs on the Black River, stacked with casks. Behind it stands a long shed of mud and thatch from which copper necks and bamboo pipes stick out at every angle: the still-house of the arrack renter, where the toddy of ten thousand palms is boiled down into the spirit that pays for half the government of Ceylon. Flat-bottomed boats lie nosed into the bank, their boatmen asleep under mat roofs. Something turns beneath the surface now and then: good water for a line. The lane climbs west to the town.',
    descNight: 'The still-fires are banked to a red glow. Casks stand along the landing like a row of fat sentries, and the river moves by without a sound. The lane climbs west.',
    exits: { west: 'galle_kalutara' },
    details: {
      casks: 'Halmilla-wood, bound with iron, branded with the renter’s mark and the Government’s. Each holds a leaguer: a hundred and fifty gallons of something you should not drink quickly.',
      boats: 'Padda-boats: long, flat and roofed with mats. They go up the Black River for days, poled against the stream, as far as the gem country under the Peak.',
      shed: 'Inside, six copper stills squat over fire-pits in a row, each with a clay head and a bamboo worm running through a trough of river water.',
    },
    fixtures: [{ id: 'still', item: 'pot_still', name: 'renter’s spare still', desc: 'The smallest of the copper stills stands a little apart from the rest, kept for trials and for anybody the renter thinks worth teaching.' }],
    nodes: ['deadfall', 'clay_bank'],
    spawns: [{ creature: 'water_monitor', max: 1, respawn: 300 }, { creature: 'land_crab', max: 2, respawn: 240 }, { creature: 'river_pirate', max: 1, respawn: 600, chance: 0.5, if: { time: ['night'] } }],
    discover: ['The arrack landing on the Black River', 20],
  },
  {
    id: 'galle_toddy_groves', region: 'galle', title: 'The Tappers’ Groves', terrain: 'forest', xy: [0, 5],
    ambient: ['A tapper passes overhead along the ropes, singing, a pot swinging at his hip.', 'Something small and sticky drips on you from forty feet up.', 'A mallet knocks steadily on a flower-stalk somewhere in the crowns.'],
    desc: 'For miles south of the river the road runs through one unbroken garden of coconut palms, and the life of it goes on overhead. Pairs of coir ropes are slung from crown to crown, one for the feet and one for the hands, and along them the tappers walk from tree to tree, forty feet up, from first light until the pots are full. Notched trunks show where they climb. One palm by the roadside, taller than the rest, has a rope ladder of sorts; you could try to go up it. The road runs north and south.',
    descNight: 'The palms stand black against the stars, and the ropes between them are invisible; only a pot left hanging catches the light. The road runs north and south.',
    exits: {
      north: 'galle_kalutara', south: 'galle_bentota',
      up: { to: 'galle_rope_walk', stamina: 8, check: { skill: 'climbing', difficulty: 16, fail: 'You get a third of the way up the notched trunk, look down, and find that your hands have made the decision for you. You slide back to the ground with your palms skinned.', damage: 3 }, msg: 'You go up the notched trunk with your toes in the cuts and your arms round the bole, and haul yourself, shaking, into the crown.' },
    },
    details: {
      ropes: 'Two ropes of twisted coir, a man’s height apart. From below they look like spider-thread. The tappers walk them with a pot in one hand.',
      notches: 'Cut into the trunk a foot apart, just deep enough for the edge of a foot. They are polished dark by soles.',
      pots: 'Clay pots hung under the cut flower-stalks, each catching a slow drip of sap. By noon the sap is toddy; by night it is vinegar; and in between, with a still, it is the Government’s revenue.',
    },
    nodes: ['toddy_palms', 'coconut_palms', 'coconut_husks', 'king_coconut_palms'],
    spawns: [{ creature: 'toque_macaque', max: 2, respawn: 300 }, { creature: 'giant_squirrel', max: 1, respawn: 300 }, { creature: 'palm_civet', max: 1, respawn: 400, if: { time: ['night', 'dusk'] } }],
  },
  {
    id: 'galle_rope_walk', region: 'galle', title: 'Among the Crowns', terrain: 'forest', flags: ['nocamp'], xy: [-1, 5],
    ambient: ['The whole crown sways a foot to leeward, and takes its time about coming back.', 'A parakeet lands on the rope beside you, looks you over, and leaves.', 'Far below, a bullock cart goes by, the size of a beetle.'],
    desc: 'You are sitting in the crown of a palm forty feet above the Galle road, among fronds that hiss and clash, with your arms wrapped round something that moves. From here the ropes run out on every side, from crown to crown, as far as you can see: a second road, hung in the air, with the sea shining through the trunks to the west and the Black River to the north. Wedged in the boss of the tree beside you, where no one on the ground would ever look, is a tapper’s gourd. The only way on is down.',
    descNight: 'The crown rocks under you in the dark. There are stars above and the fires of Kalutara below, and nothing whatever in between except a rope. The only way on is down.',
    exits: { down: { to: 'galle_toddy_groves', stamina: 4, msg: 'You go down the notched trunk a great deal more carefully than you came up it.' } },
    details: {
      ropes: 'The foot-rope is as thick as your wrist and as hard as wood. The hand-rope is thinner, and greasy from palms. It is forty yards to the next tree.',
      view: 'Palm-tops like a green sea, the real sea beyond them breaking white on a reef, and to the north the fort on its hill and the wide brown mouth of the river.',
    },
    fixtures: [
      { id: 'gourd', item: 'stone_cist', name: 'tapper’s gourd', desc: 'A big dry bottle-gourd stoppered with a plug of coir and tied into the crown with a cord. It is where a man who lives in the tree-tops keeps what he would rather not carry down.', open: false,
        contents: [{ item: 'old_arrack', chance: 0.5 }, { item: 'silver_ducatoon', qty: [1, 2], chance: 0.5 }, { item: 'betel_quid', qty: [2, 4] }, { item: 'galle_coral_bracelet', chance: 0.15 }, { item: 'tapping_knife', chance: 0.3 }],
        restock: 21600 },
    ],
    discover: ['The tappers’ road among the crowns', 45],
  },
  {
    id: 'galle_bentota', region: 'galle', title: 'The Bentota Rest-House', terrain: 'village', flags: ['safe', 'inn', 'water'], fish: 'lagoon', stations: ['fire'], xy: [0, 4],
    ambient: ['A pot lid lifts in the cook-house and a smell of ginger and frying onion walks out across the veranda.', 'The river and the sea argue quietly over the sand-bar.', 'Someone on the veranda laughs at a throw of the dice.'],
    desc: 'The road comes down to a river that runs for its last mile side by side with the sea, with only a spit of sand and palms between them. On the bank stands a rest-house the Dutch built for their travelling officers: a long tiled bungalow with a deep veranda, a cook-house behind, and tamarind trees in front. Every traveller on the Galle road stops here, if only for the oysters. Fish rise here through the day, and a line cast from the bank would do well. A ferry takes the road on across the river to the south; it runs back north through the palms.',
    descNight: 'Lamps burn along the rest-house veranda, and the surf shows pale across the spit. The ferryman sleeps in his boat with the rope tied to his foot. The road runs north and south.',
    exits: { north: 'galle_toddy_groves', south: 'galle_ambalangoda' },
    details: {
      veranda: 'Cool red tiles, cane chairs with long arms for putting your legs on, and a view of two waters at once.',
      spit: 'A long tongue of sand and coconut palms. On one side the river lies as still as oil; on the other the sea is breaking. You could throw a stone from one into the other.',
      oysters: 'They grow on the rocks at the river mouth and are brought up the bank in baskets every morning, still wet. The Dutch commandeurs used to send to Bentota for them from Colombo.',
    },
    nodes: ['tamarind_tree', 'tideline'],
    discover: ['Bentota', 20],
  },
  {
    id: 'galle_ambalangoda', region: 'galle', title: 'Ambalangoda of the Masks', terrain: 'village', flags: ['safe'], stations: ['workbench', 'fire'], xy: [0, 3],
    ambient: ['A chisel taps, pauses, and taps again.', 'A row of half-painted faces dries on a mat in the sun, grinning at the sky.', 'Somewhere a drum is being tuned: a tap, a tightening, a tap.'],
    desc: 'A fishing town on a rocky shore, and from every veranda a crowd of faces looks out at you: demons with bulging eyes and tusks, cobra-crowned kings, a policeman, a drunkard, a Dutchman with a red nose. These are the masks of Ambalangoda. The men who carve them sit cross-legged in the shade with blocks of pale wood between their feet, and the men who dance in them live next door, and are often the same men. A beaten circle of earth before the carvers’ sheds serves as a dancing-floor. The road runs north and south.',
    descNight: [
      { if: { event: 'galle_devil_dance' }, text: 'Torches flare all round the dancing-floor, and the drums have the whole town by the heart. In the smoke a figure in a black mask with a crown of flames is spinning, and stamping, and speaking in a voice that is not a man’s. The road runs north and south, though nobody is on it.' },
      { text: 'The masks hang in rows under the eaves, and the lamplight gives every one of them an expression. From a house down the lane come a drum and a sick man’s groaning. The road runs north and south.' },
    ],
    exits: { north: 'galle_bentota', south: 'galle_hikkaduwa' },
    details: {
      masks: 'Kolam masks for the comic plays, raksha masks for processions, and the eighteen sanni masks of the healing dance, one for each sickness that a demon can bring: the deaf one, the blind one, the lame one, the one with the twisted mouth.',
      wood: 'Kaduru: a tree of the marshes with wood as light as cork and as white as milk. It is smoked in the roof for a week before a chisel touches it.',
      floor: 'Beaten earth, swept in a circle. At its edge stand the stumps of old torches and a little altar of plantain stems.',
    },
    discover: ['Ambalangoda', 20],
  },
  {
    id: 'galle_hikkaduwa', region: 'galle', title: 'Dodanduwa Beach and the Coral Kilns', terrain: 'beach', flags: ['water'], fish: 'reef', stations: ['kiln', 'workbench', 'fire'], xy: [0, 2],
    ambient: ['A kiln is opened, and a breath of white dust goes down the beach.', 'Men wade in from the reef bent double under baskets of coral.', 'Adzes knock on timber, three or four together, never in time.'],
    desc: 'A wide beach behind a reef, white with more than sand. All along it stand kilns like squat towers, where coral broken from the reef is burnt with coconut-husk into lime, and the men who tend them are white to the eyebrows. Between the kilns, on a slip of palm logs, the builders of Dodanduwa make the great outrigger ships they call yathra: fifty feet of plank sewn together with coir, without one nail. Rafts lie on the sand for going out to the coral gardens, a short paddle to the west. A line cast here seldom waits long, for the water is thick with fish. The road runs north and south.',
    descNight: 'The kilns glow from within like lanterns the size of houses, and the reef breaks white under the stars. The road runs north and south; the rafts lie waiting on the sand.',
    exits: {
      north: 'galle_ambalangoda', south: 'galle_gintota',
      west: { to: 'galle_coral_garden', stamina: 4, msg: 'You drag a raft down into the shallows, kneel on it, and paddle out through the gap in the reef to where the water turns from green to blue.' },
    },
    details: {
      kilns: 'Coral and husk are stacked in layers and fired for two days. What comes out is quicklime, which slaked and beaten with jaggery-water makes a plaster as white and hard as marble. Every Dutch wall in Ceylon is made of this beach.',
      slip: 'Palm logs laid like rails down to the water. The keel of the last ship has left a groove in them.',
      rafts: 'Five logs pinned together and a paddle. They go out to the reef and come back awash.',
    },
    nodes: ['coral_bank', 'tideline', 'coconut_husks', 'driftwood'],
    spawns: [{ creature: 'land_crab', max: 2, respawn: 240 }, { creature: 'sea_turtle', max: 1, respawn: 900, if: { time: ['night'] } }],
    discover: ['The coral kilns of Dodanduwa', 20],
  },
  {
    id: 'galle_coral_garden', region: 'galle', title: 'The Coral Gardens', terrain: 'sea', flags: ['water', 'deep', 'nocamp'], fish: 'reef', xy: [-1, 2],
    ambient: ['A turtle surfaces beside the raft, breathes like a tired man, and sinks again.', 'A shoal turns all at once beneath you, and the whole sea flashes.', 'The swell lifts the raft, holds it, and sets it down.'],
    desc: 'The raft rides on water so clear that it seems to hang in air. Beneath you the reef goes away in terraces: stag-horn and brain coral, fans as tall as a child, purple and rust and a green like verdigris, with fish of every painted colour standing over it. Here and there the coral-breakers have left white scars. Out toward the edge, where the bottom falls away into blue, big shells lie in the sand of the channels. The beach is a line of white smoke to the east.',
    descNight: 'Black water, and under it a faint glow where the sand lies between the coral. Every stroke of the paddle stirs up green fire. The kilns burn in a row along the shore to the east.',
    exits: { east: { to: 'galle_hikkaduwa', stamina: 4, msg: 'You paddle in through the gap, catch a low swell, and ride it up onto the sand.' } },
    details: {
      coral: 'It looks like a garden and feels like a rasp. The divers come up with their shins in ribbons and think nothing of it.',
      channels: 'Lanes of white sand between the coral heads, three and four fathoms down. Chank shells plough slowly along them, leaving a track.',
    },
    nodes: ['sponge_reef', 'chank_bed'],
    spawns: [{ creature: 'sea_turtle', max: 1, respawn: 600 }, { creature: 'stingray', max: 1, respawn: 600 }, { creature: 'moray_eel', max: 1, respawn: 900, chance: 0.6 }, { creature: 'great_barracuda', max: 1, respawn: 900, chance: 0.4 }],
    discover: ['The coral gardens', 35],
  },
  {
    id: 'galle_gintota', region: 'galle', title: 'The Gin Ganga Ferry', terrain: 'road', flags: ['water'], fish: 'river', xy: [0, 1],
    ambient: ['The ferry-raft creaks over on its rope, loaded with bullocks.', 'A crocodile lies on the mud-bank with its mouth open, like a trap somebody has forgotten.', 'Cinnamon peelers pass in single file, each with a bundle of green sticks on his head.'],
    desc: 'The road is stopped by a broad, slow river coming down between banks of mangrove: the Gin Ganga, which rises under the Peak and is in no hurry to arrive. A raft on a rope takes carts across. On both banks the Company’s old cinnamon gardens run back from the water, gone half wild now, their red young leaves shining in the scrub. This is a lonely reach, and carters like to cross it in company. Small fish dimple the surface, and a man with a line could fill a basket. The road goes north along the coast and south toward the walls of Galle.',
    descNight: 'The ferry-raft is tied up on the far side, and the river is a wide dark road with no one on it. Something splashes under the mangroves. The road runs north and south.',
    exits: { north: 'galle_hikkaduwa', south: 'galle_fort_gate' },
    details: {
      raft: 'Two big canoes decked over with planks, hauled along a rope of twisted cane by four men who sing to keep the stroke.',
      gardens: 'Planted by the Dutch in rows, a generation ago. The peelers of the Mahabadda still cut here in the season, under a Government overseer.',
      mangroves: 'Stilt-rooted, dark, and full of small crabs that click. The mud under them is the colour and texture of wet ash.',
    },
    nodes: ['cinnamon_bushes', 'vine_tangle', 'clay_bank'],
    spawns: [{ creature: 'mugger_crocodile', max: 1, respawn: 900, chance: 0.5 }, { creature: 'water_monitor', max: 1, respawn: 300 }, { creature: 'smuggler', max: 2, respawn: 300, if: { time: ['night'] } }],
  },
  // ─────────────────────────────── The fort of Galle ───────────────────────────────
  {
    id: 'galle_fort_gate', region: 'galle', title: 'The Old Gate of Galle', terrain: 'town', flags: ['safe'], xy: [0, 0],
    ambient: ['A sentry grounds his musket with a clash that echoes under the arch.', 'A bullock cart grinds through the gate, its driver ducking from long habit.', 'Swifts scream in and out of holes in the rampart.'],
    desc: 'The road ends against a wall. It is of grey coral-stone, forty feet high and as thick as a house is long, and it runs from the bay on your left hand to the open sea on your right, shutting off the whole rocky headland on which the city of Galle stands. The way in is a single tunnel of a gate, dark and cool, with a guard-room in its thickness. Over the inner arch a great carved stone has been let into the wall. The gate leads south into the fort; the coast road runs back north, and a causeway goes east along the bay to the landing-place.',
    descNight: 'The gate is shut at gunfire, but the wicket stands open under a lantern, and a sentry looks at everyone who stoops through it. The fort is south; the road north; the landing east.',
    exits: { north: 'galle_gintota', south: 'galle_fort', east: 'galle_quay' },
    details: {
      wall: 'The Portuguese began it, the Dutch made it what it is, and the English have not yet thought of anything to add. Three great bastions face the land: the Sun, the Moon and the Star.',
      tunnel: 'Thirty paces long. The stones of the roof are black with the smoke of two hundred years of torches.',
      'guard-room': 'A stone bench, a rack of muskets, and a board scratched for a game with nine holes.',
    },
    features: [
      { id: 'arms', name: 'carved stone', keywords: ['stone', 'carving', 'arms', 'carved', 'cock', 'lions', 'crest'],
        desc: 'Over the inner arch, cut in a slab of pale stone, are the arms the Dutch Company gave this place. At the top a COCK stands crowing on a rock, for the Portuguese called the town Galo, and the pun has outlived them. Beneath it two LIONS hold up between them a shield with the great cipher V.O.C. And beneath the lions, on a curling SCROLL, is the date: ANNO MDCLXIX. Top to bottom: the bird, the beasts, the year.',
        read: 'ANNO MDCLXIX.; Sixteen hundred and sixty-nine. Above it, the lions; above them, the cock.' },
    ],
    discover: ['The Old Gate of Galle', 25],
  },
  {
    id: 'galle_fort', region: 'galle', title: 'Galle Fort', terrain: 'town', flags: ['safe'], xy: [0, -1],
    ambient: ['The church bell tells the half-hour in a cracked Dutch voice.', 'A file of sepoys marches past, their sergeant counting the step in Malay.', 'A Burgher lady crosses the square under a parasol carried by a very small boy.'],
    desc: 'Inside the walls is a Dutch town that the English have barely begun to disturb: straight streets of low white houses with deep pillared verandas, each with its stoep and its bench, shaded by old suriya trees. At the top of the rise stand the Groote Kerk, gabled and severe, and across from it the long house of the Commandeurs, where the British Commandant now keeps his office and the garrison surgeon his dispensary. Church Street runs south to the sea ramparts; Pedlar Street, where the traders are, opens to the east; the gate is to the north.',
    descNight: 'The white houses stand shuttered along the empty streets, and the suriya trees drip. One window is lit in the Commandant’s house. The gate is north, Pedlar Street east, and the ramparts south.',
    exits: { north: 'galle_fort_gate', east: 'galle_pedlar_street', south: 'galle_ramparts' },
    details: {
      houses: 'One storey, thick walls, a veranda on wooden pillars along the whole front, and a half-door that lets in the air and keeps out the dogs. Over several doors the date and a monogram are worked in plaster.',
      belfry: 'A square tower standing by itself at the corner, built in 1701. Its bell was rung for fire, for the fleet, and for the hour of locking the gate.',
      trees: 'Suriya, the tulip-tree of the coast: heart-shaped leaves and yellow flowers that turn purple by evening and fall in the night.',
    },
    features: [
      { id: 'gravestones', name: 'church floor', keywords: ['floor', 'gravestones', 'stones', 'church', 'kerk', 'graves', 'tombs'],
        desc: 'The floor of the Groote Kerk is paved from wall to wall with the gravestones of the Company’s dead: skulls, hour-glasses, coats of arms, and long inscriptions worn shallow by the congregation’s shoes. Commandeurs, their wives, their children, a great many children. Near the door is a plainer stone with a ship on it.',
        read: 'The stone with the ship: “HIER RUST (skipper of the Honourable Company’s yacht AVONDSTER) which broke her cable and was lost upon the bar of this bay, the 2nd of July 1659, with the Company’s plate still in her. He brought his people ashore and went back for his ship.” Somebody has scratched under it, much later and in English: SHE IS STILL THERE.' },
    ],
    discover: ['The fort of Galle', 25],
  },
  {
    id: 'galle_pedlar_street', region: 'galle', title: 'Pedlar Street', terrain: 'town', flags: ['safe', 'market', 'bank'], stations: ['workbench', 'fire'], xy: [1, -1],
    ambient: ['A gem-dealer unfolds a paper of stones under a customer’s nose, and folds it again.', 'Bobbins click behind a half-door, quick as rain on a tile.', 'A sailor is trying on a tortoise-shell comb, to the delight of the street.'],
    desc: 'The Dutch called this the street of the Moorish pedlars, and it is still where the fort keeps its shops. Gem-dealers sit cross-legged on their verandas with their stock folded in squares of paper. Comb-makers saw and polish plates of tortoise-shell; an old woman works lace on a cushion in a doorway; and at the corner a ship-chandler’s store spills cordage, lanterns and tarred canvas onto the pavement under a sign that still says, in faded Dutch, PROVISIEN. A side lane called the Rope Walk runs off toward the ramparts. The square is back to the west.',
    descNight: 'The verandas are empty and the half-doors barred. A lamp burns over the chandler’s door for the benefit of ships’ officers coming home late. The square is to the west.',
    exits: { west: 'galle_fort' },
    details: {
      combs: 'Cut from the shell of the hawksbill turtle, mottled gold and brown, and bent in hot water. The low-country gentlemen wear two apiece, one curved and one upright, and would as soon go out without a head as without them.',
      sign: 'PROVISIEN (TOUWWERK) SCHEEPSBEHOEFTEN. Provisions, cordage, ship’s necessaries. Under it, newer and smaller: C. ANTHONISZ.',
      'rope walk': 'Leyn Baan: a lane as straight as a ruled line and a furlong long, where the Company’s rope-makers walked backward all day paying out yarn.',
    },
    discover: ['Pedlar Street', 15],
  },
  {
    id: 'galle_ramparts', region: 'galle', title: 'The Flag Rock', terrain: 'town', flags: ['safe'], fish: 'reef', xy: [0, -2],
    ambient: ['A swell bursts on the rocks below and throws spray clean over the parapet.', 'The signal flags snap and strain at their halyards.', 'A boy runs along the top of the wall, arms out, for no reason but the wind.'],
    desc: 'The southernmost bastion of the fort is built out over the sea on a spur of black rock. The Dutch flew their signals from here, to warn ships off the reef that guards the bay, and the flagstaff still stands, with a locker of bunting at its foot and an old iron gun that is fired when a vessel comes too near the breakers. The whole circuit of the walls can be walked from this place. Below you the sea is breaking; behind you the roofs of the town lie red among their trees. The water moves with fish, and anyone with a line and patience would find them. Church Street leads back north.',
    descNight: 'The wind comes straight from the south, from nothing: there is no land between this wall and the ice. The reef shows as a line of pale thunder. Church Street leads back north.',
    exits: { north: 'galle_fort' },
    details: {
      flagstaff: 'A ship’s topmast stepped in masonry. From its yard the signalman can tell a pilot which channel to take, if the pilot is looking.',
      gun: 'A twelve-pounder with the Company’s cipher on the breech, its muzzle worn bright by salt. It points at the place where ships are lost.',
      reef: 'It lies right across the mouth of the bay, awash at half tide, with two crooked channels through it. On a clear day you can see the dark shape of something lying on the sand just inside the bar.',
    },
    fixtures: [
      { id: 'loose_stone', item: 'stone_cist', name: 'hollow behind a loose stone', desc: 'One block in the inner face of the parapet moves under your hand. Behind it some sentry of the old Company made himself a cupboard, and never came back to empty it.', hidden: 16, open: false,
        contents: [{ item: 'voc_duit', qty: [4, 12] }, { item: 'silver_ducatoon', qty: [1, 3], chance: 0.6 }, { item: 'spyglass', chance: 0.12 }, { item: 'old_arrack', chance: 0.4 }, { item: 'sailing_directions', chance: 0.25 }],
        restock: 28800 },
    ],
    discover: ['The Flag Rock', 30],
  },
  {
    id: 'galle_quay', region: 'galle', title: 'The Landing-Place of Galle', terrain: 'town', flags: ['safe', 'market', 'water'], fish: 'harbour', xy: [1, 0],
    ambient: ['A lighter bumps alongside and a dozen men begin to shout at once.', 'An outrigger canoe comes in at a run, drops her sail and coasts to the steps.', 'A clerk with a board walks down a row of bales, tapping each one.'],
    desc: 'Under the eastern wall of the fort a stone jetty runs out into the bay, and here everything that comes to the south of Ceylon by sea is landed: rice from Bengal, cloth from the Coast, and passengers green from the Cape passage. Indiamen lie at anchor out in the roads, inside the reef; dhonies and outrigger canoes crowd the steps. The Master Attendant’s office, a white box with a flagstaff, overlooks it all. Canoes can be had here to go out on the bay, to the southeast. Something turns beneath the surface now and then: good water for a line. The causeway runs west to the gate, and a road follows the shore east toward the headland of Rumassala.',
    descNight: 'Riding-lights swing out in the roads, and the jetty is a line of bollards against the faintly shining bay. A lamp burns in the Master Attendant’s window. The gate is west; the shore road goes east.',
    exits: {
      west: 'galle_fort_gate', east: 'galle_rumassala',
      southeast: { to: 'galle_wreck_bay', stamina: 4, msg: 'You step down into a hired canoe and paddle out across the bay, the outrigger slapping on the chop, until the walls of the fort are a grey line behind you and the reef is loud ahead.' },
    },
    details: {
      jetty: 'Built of coral-stone and repaired with whatever came to hand, including, in one place, a Dutch gravestone laid face down.',
      roads: 'The anchorage is deep and the holding good, but the bay is open to the south-west, and in the monsoon a ship must lie with three anchors down and her topmasts struck.',
      office: 'A room with a telescope on a stand, a slate of arrivals and departures, and a shelf of ledgers bound in sailcloth.',
    },
    nodes: [{ node: 'tideline', desc: 'Beside the jetty steps the tide has left a wrack of weed and shells on the shingle.' }],
    spawns: [{ creature: 'wharf_rat', max: 2, respawn: 240 }],
    discover: ['The landing-place of Galle', 20],
  },
  {
    id: 'galle_wreck_bay', region: 'galle', title: 'Over the Avondster', terrain: 'sea', flags: ['water', 'deep', 'nocamp'], fish: 'reef', xy: [2, -1],
    ambient: ['A barracuda hangs under the canoe like a dropped knife, perfectly still.', 'The reef roars to seaward, steady as a waterfall.', 'A length of weed comes up on your paddle, and with it a smell of old, wet iron.'],
    desc: 'Just inside the bar, in three fathoms, something long and dark lies on the white sand. When the sun is high you can see it plainly from the canoe: the ribs of a ship, standing out of the bottom like the bones of a whale, furred with weed and crusted with coral, with fish going in and out between them as if they owned the place. This is the Company’s yacht Avondster, where she has lain since 1659. To seaward, south, the bar breaks and the water beyond it is a darker blue. The jetty lies northwest; a canoe could also work along under the cliffs of the headland to the southeast.',
    descNight: 'The canoe lifts and falls on black water. Where the wreck lies there is only a darker patch in the dark, and now and then a pale flicker deep down, as something large turns. The jetty is northwest.',
    exits: {
      northwest: { to: 'galle_quay', stamina: 4, msg: 'You turn the canoe’s head for the fort and paddle in across the bay to the jetty steps.' },
      south: { to: 'galle_deep', stamina: 6, msg: 'You pick your moment between two swells and drive the canoe out through the gap in the bar. The water goes from green to a blue that is almost black, and the bottom is gone.' },
      southeast: { to: 'galle_smugglers_cove', stamina: 5, msg: 'You paddle along under the cliffs of Rumassala, close in, until a cleft opens in the rock that cannot be seen from the bay, and run the canoe through it onto a scrap of sand.' },
    },
    details: {
      wreck: 'A hundred feet of her, lying on her side. The guns went long ago, hauled up by the Company’s divers; what is left is in the sand under the ribs, where the weight of it took it. (DIVE)',
      bar: 'A ridge of coral and sand across the mouth of the bay, with two gaps. The yacht was lost a cable’s length inside the eastern gap, at anchor, on a calm night. Nobody has ever quite explained that.',
    },
    nodes: ['galle_wreck', 'sponge_reef'],
    spawns: [{ creature: 'great_barracuda', max: 1, respawn: 900, chance: 0.5 }, { creature: 'sea_snake', max: 1, respawn: 900, chance: 0.3 }, { creature: 'sea_turtle', max: 1, respawn: 600, chance: 0.5 }],
    discover: ['The wreck of the Avondster', 50],
  },
  {
    id: 'galle_deep', region: 'galle', title: 'Beyond the Bar', terrain: 'sea', flags: ['water', 'deep', 'nocamp'], fish: 'open_sea', xy: [2, -2],
    ambient: ['A flying-fish breaks from the face of a swell and skims a hundred yards.', 'The canoe climbs a long blue hill, and goes down the other side.', 'Something throws a shadow under you that takes too long to pass.'],
    desc: 'Outside the bar the bottom falls away at once into deep water, and the long swell of the Indian Ocean comes in unbroken from the south. The fort is a low grey wall behind you; ahead there is nothing at all. The big fish are here, where the current sweeps past the mouth of the bay: seer and tunny, and the things that eat them. The divers will tell you, without being asked, that there is one thing in particular which eats them, and that she has a white eye. The gap in the bar is to the north.',
    descNight: 'There is no light out here but the stars and the cold fire in the water. Every wave-crest glows as it breaks. The gap in the bar is north, if you can find it.',
    exits: { north: { to: 'galle_wreck_bay', stamina: 6, msg: 'You wait for a big swell, paddle for your life, and are carried in through the gap on its back.' } },
    details: {
      water: 'So blue it looks solid. A white rag dropped over the side can be watched going down for a full minute.',
      current: 'It sets east along the coast at the pace of a walking man. A canoe that loses its paddle here fetches up at Dondra, or does not fetch up.',
    },
    spawns: [{ creature: 'galle_maha_mora', max: 1, respawn: 2400 }, { creature: 'reef_shark', max: 1, respawn: 900, chance: 0.5 }],
    discover: ['The deep water beyond the bar of Galle', 45],
  },
  // ─────────────────────────────── Rumassala and the coast east ───────────────────────────────
  {
    id: 'galle_rumassala', region: 'galle', title: 'Rumassala', terrain: 'jungle', xy: [3, 0],
    ambient: ['Monkeys go crashing through the canopy and then sit very still, pretending they did not.', 'A smell of crushed leaves rises wherever you step: sharp, green and medicinal.', 'Far below, the sea booms in a cleft of the rock.'],
    desc: 'East of the bay a steep green headland stands out into the sea, wooded to the top, unlike anything else on this coast. The people say it is not part of Ceylon at all: when the monkey-god Hanuman was sent to the Himalaya for a healing herb and could not tell which it was, he tore up the whole mountain and carried it south, and here a piece of it fell. Certainly plants grow on this hill that grow nowhere else in the island, and the physicians of the south come here to gather them. At the seaward point an iron fire-basket stands on a pole. A goat-track drops down the cliff from there. The shore road runs west to Galle and east along the coast.',
    descNight: 'The hill is a black hump against the stars, loud with insects. From the point you can see the riding-lights of the ships in the roads, and a ship out at sea, looking for those lights, would see this point first. The road runs west and east.',
    exits: {
      west: 'galle_quay', east: 'galle_talpe',
      down: { to: 'galle_smugglers_cove', stamina: 5, check: { skill: 'climbing', difficulty: 9, fail: 'The track gives out on a slab of wet rock. You try it, slide a yard, and haul yourself back up by a root with your heart going like a drum.', damage: 4 }, msg: 'You go down the goat-track backwards, holding on by roots, until the cliff lets you off onto a scrap of sand walled in by rock.' },
    },
    details: {
      point: 'A bare shelf of rock above a long drop. From here the whole bay is laid out like a chart: the fort, the roads, the bar, and, to the east of it, the black teeth of the Rumassala rocks, on which no ship has any business.',
      track: 'A hand’s breadth of trodden earth going over the edge. Goats did not make it. Goats do not carry things heavy enough to cut a groove in the rock.',
    },
    features: [
      { id: 'cresset', name: 'iron fire-basket', keywords: ['fire-basket', 'cresset', 'basket', 'pole', 'beacon', 'iron', 'light'],
        desc: [
          { if: { questActive: 'galle_false_lights' }, text: 'An iron basket on a pole twice the height of a man, set up by the Dutch for a beacon and long out of use, or so the Master Attendant believes. The basket is black with fresh soot. The rock under it is spotted with coconut oil that has not had time to dry, and someone has left a horn shutter hooked on the pole, of the kind used to make a fixed light look like a ship’s lantern, swinging.' },
          { text: 'An iron basket on a pole twice the height of a man, set up by the Dutch for a beacon and long out of use. It is blacker with soot than a thing long out of use ought to be.' },
        ] },
    ],
    nodes: ['rumassala_slope', 'medicinal_grove', 'vine_tangle', 'herb_patch'],
    spawns: [{ creature: 'toque_macaque', max: 2, respawn: 300 }, { creature: 'hump_nosed_viper', max: 1, respawn: 400 }, { creature: 'wild_boar', max: 1, respawn: 400 }, { creature: 'porcupine', max: 1, respawn: 400, if: { time: ['night', 'dusk'] } }],
    discover: ['Rumassala, the fallen mountain', 35],
  },
  {
    id: 'galle_smugglers_cove', region: 'galle', title: 'The Cove under Rumassala', terrain: 'beach', flags: ['water'], fish: 'reef', xy: [3, -1],
    ambient: ['The swell sucks back through the cleft with a long, wet breath.', 'A crab the size of a plate walks sideways into a crack and looks out at you.', 'Something clinks, up among the rocks, and is quiet.'],
    desc: 'A pocket of sand at the foot of the cliff, shut in by walls of black rock and open to the sea only by a crooked cleft just wide enough for a canoe. Nobody would find it who did not know it. People know it: there is a ring-bolt leaded into the rock, the sand is trodden hard, and broken casks and scraps of baling-cloth lie above the tide-line with ship’s timbers that are still yellow where they split. A cave mouth opens in the cliff, with a track of drag-marks leading in. Fish rise here through the day, and a line cast from the bank would do well. The goat-track climbs the cliff; a canoe could be worked out through the cleft to the northwest.',
    descNight: 'The cove is a well of darkness with a floor of pale sand. A shuttered light shows for a moment at the cave mouth, and is gone. The goat-track climbs the cliff; the cleft leads out to the northwest.',
    exits: {
      up: { to: 'galle_rumassala', stamina: 7, check: { skill: 'climbing', difficulty: 9, fail: 'You get half-way up the cliff, lose the track, and come down again in a small landslide.', damage: 4 }, msg: 'You climb the goat-track by its roots and ledges, and come out panting on the point of Rumassala.' },
      northwest: { to: 'galle_wreck_bay', stamina: 5, msg: 'You shove a canoe off the sand, work it out through the cleft on the back of a swell, and paddle clear of the rocks into the bay.' },
      in: 'galle_sea_cave',
    },
    details: {
      timbers: 'Deck planking and a piece of a rail, the paint still on it: green, with a white line. Not a week in the water. Under the rail somebody has carved, with a knife and a good deal of time, the word HOPEWELL.',
      'ring-bolt': 'Iron, as thick as your thumb, set in lead. A boat could be held here against any swell.',
      casks: 'Staved in. They held Madeira; the sand round them still smells of it.',
    },
    onEnter: [
      { if: { objectiveOpen: ['galle_false_lights', 'book'] },
        do: [{ msg: 'Behind a water-cask at the back of the cove, wedged where the spray cannot reach it, is a narrow book in a canvas cover. Somebody has been keeping accounts down here. (READ it.)',
          giveItem: 'galle_wreckers_book', setFlag: 'galle_found_book', questProgress: ['galle_false_lights', 'book'] }] },
    ],
    nodes: ['tideline', 'driftwood'],
    spawns: [{ creature: 'land_crab', max: 2, respawn: 240 }, { creature: 'galle_wrecker', max: 3, respawn: 300, if: { time: ['night', 'dusk'] } }],
    discover: ['The wreckers’ cove under Rumassala', 60],
  },
  {
    id: 'galle_sea_cave', region: 'galle', title: 'The Wreckers’ Cave', terrain: 'cave', flags: ['dark', 'indoors'], xy: [4, -1],
    ambient: ['Water drips somewhere in the back of the cave, slow and exact.', 'The sea booms in the cleft outside, and the whole rock hums with it.'],
    desc: 'The cave runs back into the headland for thirty paces, high enough to stand in and dry underfoot. It is a warehouse. Bales in Madras cloth are stacked to the roof along one wall; there are wine-pipes, a ship’s binnacle, a heap of sailcloth, somebody’s sea-chest with the lock smashed. In an alcove at the back, by itself, stands a much older chest of black wood bound with green copper, which nobody has smashed, though by the dents in it somebody has tried. The way out is the cave mouth.',
    exits: { out: 'galle_smugglers_cove' },
    details: {
      bales: 'Fourteen of them, stencilled with a merchant’s mark and MADRAS. One has been slit to see what was in it: blue cloth, good, and not yet damp.',
      binnacle: 'A brass-bound box for a ship’s compass, with the compass still in it, still pointing north for a brig that will not need to know.',
    },
    features: [
      { id: 'chest', name: 'copper-bound chest', keywords: ['chest', 'copper-bound', 'black', 'bosses', 'lid', 'strongbox'],
        desc: [
          { if: { flag: 'galle_chest_solved' }, text: 'A chest of black wood bound with green copper, standing open and empty. On the lid five copper bosses stand in a row; three of them are pressed home.' },
          { text: 'A chest of black wood bound with green copper, salt-eaten and very old: it must have come out of the Avondster, a long time ago, in the days when the Company’s own divers worked her. It has no keyhole. On the lid, in a row, are five copper bosses, each cast with a device: an ANCHOR, a LION, a CROWN, a COCK and a SCROLL. Each will sink under a thumb. Somebody has scratched along the edge of the lid, in Dutch, with the point of a knife: ALS BOVEN DE POORT. As above the Gate.' },
        ],
        read: 'ALS BOVEN DE POORT, “as above the Gate.” Whoever locked this chest set it to something that every man in the Company’s service at Galle saw each time he came home.',
        sequence: {
          verb: 'press', steps: ['cock', 'lion', 'scroll'], decoys: ['anchor', 'crown'], flag: 'galle_chest_solved',
          progress: 'The boss sinks under your thumb with a click, and stays down.',
          fail: 'The boss sinks, and inside the lid something lets go with a snap. Every boss springs up again, flush. Whatever order the Company had in mind, that was not it.',
          solved: [
            { msg: 'The scroll goes down last, and a bar slides somewhere inside the wood with a sound like a sigh. The lid comes up as if it had been oiled yesterday. Inside, bedded in rotten baize, lies a broad dish of black silver with the Company’s cipher in the well, and under it a handful of coin that the sea has not managed to reach.',
              giveItem: 'galle_avondster_plate', xp: 320, discover: ['galle_avondster_chest', 'The Company’s chest from the Avondster', 80], rumor: '{name} has opened the old Company chest that Black Hendrik’s men could never break.' },
            { giveItem: ['silver_ducatoon', 6] },
          ],
        } },
    ],
    fixtures: [
      { id: 'bales', item: 'stone_cist', name: 'slit bale', desc: 'One of the Madras bales has been cut open, and a few odds and ends from the wreck have been thrown in on top of the cloth.', open: true,
        contents: [{ item: 'cotton_cloth', qty: [1, 3] }, { item: 'arrack', qty: [1, 2], chance: 0.7 }, { item: 'gunpowder', chance: 0.5 }, { item: 'lamp_oil', qty: [1, 2], chance: 0.6 }, { item: 'canvas', chance: 0.4 }],
        restock: 14400 },
    ],
    spawns: [{ creature: 'galle_black_hendrik', max: 1, respawn: 1800 }, { creature: 'galle_wrecker', max: 1, respawn: 400 }],
  },
  {
    id: 'galle_talpe', region: 'galle', title: 'Talpe', terrain: 'village', flags: ['safe', 'water'], fish: 'reef', stations: ['fire'], xy: [4, 0],
    ambient: ['A woman turns split fish on a drying-rack, one by one, without looking at you.', 'Children stop their game to watch you pass, and do not start it again.', 'A net hangs between two palms with a hole in it the size of a door.'],
    desc: 'A fishing hamlet of a dozen huts in a notch of the coast, with a shelf of flat rock running out into the surf in front of it. It is poorer than a place on this sea has any right to be. There are drying-racks with very little on them, and nets that want mending, and where the canoes should be drawn up there are only the grooves their keels left in the sand, and a notice on a post with the Government’s seal. People look at a stranger here, and then look away toward the headland in the west. The shore road runs west to Rumassala and east toward Koggala.',
    descNight: 'No lamps are lit in Talpe; oil costs money. The huts are darker shapes under the palms, and somebody is awake in every one of them. The road runs west and east.',
    exits: { west: 'galle_rumassala', east: 'galle_koggala' },
    details: {
      notice: 'In English, Dutch and Sinhala: the canoes of the village of Talpe, eight in number, are seized to the Crown for arrears of the fish-rent, and will be sold if the same be not paid within thirty days. It is dated five weeks ago.',
      grooves: 'Eight of them, side by side, running down into the sea. Small crabs have begun to live in them.',
      shelf: 'A table of rock just awash, pitted with pools. Men stand on it up to their waists and throw hand-nets: it feeds a family, on a good day.',
    },
    nodes: ['tideline', 'coconut_palms'],
    discover: ['Talpe', 20],
  },
  {
    id: 'galle_koggala', region: 'galle', title: 'Koggala Lake', terrain: 'lake', flags: ['water'], fish: 'lagoon', xy: [5, 0],
    ambient: ['A buffalo lies in the shallows with only its nose and horns showing.', 'A cormorant stands on a stake with its wings hung out to dry.', 'From one of the islands comes a thread of smoke, and the sound of a temple bell.'],
    desc: 'Behind the coast road, shut off from the sea by a bar of sand, lies a great still lake full of islands. Some are only rocks with a tree on them; some hold a hut and a patch of plantains; on one a small white temple stands among palms. Cinnamon grows wild along the shore, and men pole about among the reeds in dug-outs so narrow that they seem to be standing on the water. The lake is beautiful and not altogether safe: the buffalo are half wild, and they are not the largest things in it. Small fish dimple the surface, and a man with a line could fill a basket. The road runs west and east.',
    descNight: 'The lake holds the stars without a ripple, and the islands float on it like clouds. Frogs are calling in thousands. Something heavy goes into the water from the bank, and the frogs stop. The road runs west and east.',
    exits: { west: 'galle_talpe', east: 'galle_weligama' },
    details: {
      islands: 'A dozen or more. The nearest is a hump of rock covered with white birds; the farthest has a temple where, they say, a monk has lived alone for thirty years.',
      'dug-outs': 'A single log hollowed out, with boards sewn on to raise the sides, and an outrigger no thicker than a wrist.',
      bar: 'A bank of sand thrown up by the sea. In the rains the lake breaks through it, and for a week the fishing is past belief.',
    },
    nodes: ['lotus_pond', 'cinnamon_bushes', 'yam_bank', 'betel_vines'],
    spawns: [{ creature: 'water_monitor', max: 1, respawn: 300 }, { creature: 'mugger_crocodile', max: 1, respawn: 600 }, { creature: 'wild_buffalo', max: 1, respawn: 900, chance: 0.5 }, { creature: 'peafowl', max: 2, respawn: 300 }, { creature: 'fishing_cat', max: 1, respawn: 600, if: { time: ['night', 'dusk'] } }],
    discover: ['Koggala Lake', 25],
  },
  {
    id: 'galle_weligama', region: 'galle', title: 'Weligama Bay', terrain: 'beach', flags: ['water'], fish: 'open_sea', stations: ['fire'], xy: [6, 0],
    ambient: ['Women sit in a row beating soaked husk with mallets, in time, talking the whole while.', 'A catamaran comes in over the surf with its sail down and a seer-fish across the thwarts.', 'Coir yarn hangs drying in long golden skeins between the palms.'],
    desc: 'The road comes out on a broad, quiet bay, a sickle of sand with a small wooded island in the middle of it close enough to wade to. This is Weligama, the sandy village, and the whole of it smells of wet coconut husk: the husks are buried in pits along the shore to rot for half a year, then dug up and beaten into fibre and spun into the coir that rigs every ship in these seas. A little way inland, beside a spring, a figure twice the height of a man has been cut into the face of a boulder. The fishing here is spoken well of, and a baited line would prove it. The road runs west and east.',
    descNight: 'The bay is a curve of grey sand under the stars, and the little island a black cut-out. Lights move out on the water where the men are fishing by torch. The road runs west and east.',
    exits: { west: 'galle_koggala', east: 'galle_matara' },
    details: {
      island: 'A hump of rock and jungle a hundred yards from the beach. The fishermen call it Galduwa, the rock island, and say that cobras live on it which have never seen a man.',
      pits: 'Squares of black mud fenced with palm-stems. What is in them smells like the end of the world and is worth more by weight than rice.',
      spring: 'Cold and sweet, rising in a stone basin beside the carved rock. People fill their pots here, and touch the water to their foreheads first.',
    },
    features: [
      { id: 'leper_king', name: 'carved figure', keywords: ['figure', 'statue', 'king', 'leper', 'rock', 'carving', 'kusta', 'boulder', 'slab'],
        desc: [
          { if: { flag: 'galle_king_solved' }, text: 'A figure twice life size, cut in high relief in a niche of the boulder: a king or a god in a tall crown, hung with necklaces, one hand raised. The little stone door at his feet stands open on an empty hollow, and someone has left a king-coconut there with the top cut off.' },
          { text: 'A figure twice life size, cut in high relief in a niche of the boulder: a king or a god in a tall crown, hung with necklaces, one hand raised, worn by a thousand years of rain. The village calls him Kusta Raja, the Leper King. At his feet a slab no bigger than a book is set into the rock, with a line of letters cut round it, and a groove along its upper edge that looks very much as if it were meant for fingers. (You could READ it, and ANSWER it.)' },
        ],
        read: '“I came over the sea with a skin like the monitor’s, and the physicians of three kingdoms had done with me. A god spoke in my sleep and showed me a shore, and a tree upon it that I had never seen, and said: drink of that, and nothing else, three months. I did; I was made clean; and I planted that tree along this coast as far as a man may walk. Stranger, say what I drank.”',
        answer: {
          accept: ['coconut', 'a coconut', 'coconut water', 'coconut milk', 'the coconut', 'king coconut', 'a king coconut', 'king-coconut', 'thambili', 'tambili', 'king coconut water', 'the water of the coconut', 'water of the coconut', 'coconuts', 'pol'],
          wrong: 'You say it aloud. The Leper King goes on looking over your head at the sea, as he has for a thousand years.',
          flag: 'galle_king_solved',
          solved: [
            { msg: 'You say it, and it seems too simple, the commonest thing on the coast. But your fingers are in the groove, and the little slab tilts out on a pivot of stone as sweetly as a drawer. In the hollow behind it stands a cup: half a king-coconut shell, rubbed thin as an eggshell, on a foot of old silver.',
              giveItem: 'galle_leper_kings_cup', xp: 200, discover: ['galle_leper_king', 'The riddle of the Leper King', 60], rumor: '{name} has told the Leper King of Weligama what cured him.' },
          ],
        } },
    ],
    nodes: ['coconut_husks', 'coconut_palms', 'king_coconut_palms', 'tideline'],
    spawns: [{ creature: 'land_crab', max: 2, respawn: 240 }, { creature: 'cobra', max: 1, respawn: 600, chance: 0.4 }],
    discover: ['Weligama Bay', 25],
  },
  // ─────────────────────────────── Matara and Dondra ───────────────────────────────
  {
    id: 'galle_matara', region: 'galle', title: 'Matara', terrain: 'town', flags: ['safe', 'market', 'inn', 'bank'], stations: ['forge', 'workbench', 'fire'], xy: [7, 0],
    ambient: ['A cutting-wheel sings under a bow: a thin, wavering note, like an insect.', 'A hammer rings on a blade, pauses while it is looked at, and rings again.', 'An elephant goes down to the river to be washed, carrying its own chain.'],
    desc: 'The last town of the south stands where the Nilwala river comes to the sea: a long fort of grey ramparts between the river and the surf, and, across the water, a small perfect fortress in the shape of a star that the Dutch built after the Kandyans gave them a fright. Matara is a place of craftsmen. Lapidaries squat at their wheels along the main street, cutting the clear stones they call Matara diamonds; sword-cutlers work at open forges; and the Government’s elephant stables stand by the river, though they are half empty now. A rest-house fronts the green. The coast road runs west and east; a path follows the river north.',
    descNight: 'The Star Fort sits across the river like a dropped crown, with a lamp at its gate. The wheels are silent, and the forges are heaps of red ash. The road runs west and east; a path goes north.',
    exits: { west: 'galle_weligama', north: 'galle_nilwala', east: 'galle_dondra' },
    details: {
      'star fort': 'Six points, a moat with a drawbridge, and over the gate the arms of Governor van Eck with the date 1765. It would hold two hundred men and has never been attacked.',
      stables: 'Long sheds with tethering-posts as thick as masts. In the Dutch time the Matara hunt brought in a hundred wild elephants in a season for the Indian trade.',
      wheels: 'A disc of lead and emery on a wooden spindle, spun to and fro with a bow. The cutter holds the stone to it on the end of a stick, and judges his angles by eye.',
    },
    fixtures: [{ id: 'wheel', item: 'cutting_wheel', name: 'lapidary’s spare wheel', desc: 'A cutting-wheel on its frame at the edge of the veranda, kept for pupils, and for strangers who think the thing looks easy.' }],
    discover: ['Matara', 25],
  },
  {
    id: 'galle_nilwala', region: 'galle', title: 'The Nilwala Bank', terrain: 'river', flags: ['water'], fish: 'river', xy: [7, 1],
    ambient: ['A log drifting by the far bank opens one yellow eye.', 'A kingfisher goes upstream like a thrown jewel.', 'The reeds part and close again, though there is no wind.'],
    desc: 'North of the town the Nilwala winds through low, drowned country: paddy on one hand, reed-beds on the other, and between them a river the colour of jade that has the worst name in Ceylon. The washermen beat their clothes inside a fence of stakes; the cattle are watered from a trough. Above the bend a bar of gravel has built up where a stream comes in from the gem country of Morawaka, and men who do not mind the risk come here to wash it. Something turns beneath the surface now and then: good water for a line. The path leads back south to the town.',
    descNight: 'The river is perfectly quiet. Along the far bank, where the starlight catches them, there are a number of small paired reflections, low down on the water, that are not stars. The path leads back south.',
    exits: { south: 'galle_matara' },
    details: {
      fence: 'Stakes of kitul wood driven close together in a half-circle out from the bank. They are replaced every year, and some of them are scarred.',
      gravel: 'Washed down from the hills: quartz, ironstone, and the small heavy pebbles the gemmers call nambu. (DIG, then WASH what you get.)',
    },
    nodes: ['gravel_bar', 'clay_bank', 'lotus_pond'],
    spawns: [{ creature: 'mugger_crocodile', max: 2, respawn: 500 }, { creature: 'water_monitor', max: 1, respawn: 300 }, { creature: 'python', max: 1, respawn: 900, chance: 0.4 }, { creature: 'fishing_cat', max: 1, respawn: 600, if: { time: ['night', 'dusk'] } }],
  },
  {
    id: 'galle_dondra', region: 'galle', title: 'Dondra Head', terrain: 'ruin', flags: ['safe', 'sacred', 'water'], fish: 'open_sea', xy: [8, 0],
    ambient: ['The wind has come three thousand miles to reach this place and does not stop for it.', 'A pilgrim lays a blue water-lily on a fallen pillar, and stands a moment.', 'The sea breaks on three sides at once.'],
    desc: 'The island ends here. A low green point runs out into the surf, and beyond its last rock there is no land in all the world to the south. This was Devinuwara, the City of the Gods: a temple of a thousand pillars with a roof of gilded copper that sailors steered by, sacred to Upulvan, the god the colour of the blue water-lily. The Portuguese sacked it in a single day in 1587. What is left is a field of broken granite among the palms (pillars standing, pillars leaning, pillars lying like felled trees) one stone doorway upright among them, and a small new shrine where the lamp has been lit again. Something turns beneath the surface now and then: good water for a line. The road runs west to Matara and east along the coast.',
    descNight: 'A single lamp burns in the little shrine, and the broken pillars stand round it in the starlight like a crowd that has come to watch. The sea is very loud. The road runs west and east.',
    exits: { west: 'galle_matara', east: 'galle_dondra_road' },
    details: {
      pillars: 'Square shafts of granite, taller than a man, each cut with a band of lotus-petals. You begin to count them and give it up somewhere past two hundred.',
      shrine: 'Four walls and a tiled roof, built within living memory on a corner of the old platform. A blue curtain hangs before the image.',
      point: 'Black rocks, white water, and then nothing. A whale blows out there sometimes, the kapurala says, and once in a generation the sea leaves something on these rocks that is worth a village.',
    },
    features: [
      { id: 'doorway', name: 'stone doorway', keywords: ['doorway', 'door', 'gateway', 'jamb', 'lintel', 'stone', 'threshold', 'inscription'],
        desc: [
          { if: { flag: 'galle_lily_solved' }, text: 'A doorway of three great stones, standing alone among the ruins with no wall on either side of it. The small square stone in the threshold has been lifted and set down again a little crooked.' },
          { text: 'A doorway of three great stones, standing alone among the ruins with no wall on either side of it: the door of the god’s own chamber, which the Portuguese for some reason left upright. The jambs are cut with creepers and dancers. In the threshold a small square stone sits a little proud of the rest, and a line of old letters runs across the lintel. (You could READ it, and ANSWER it.)' },
        ],
        read: '“When the Teacher lay down to die he looked toward this island and said: there my word will stand five thousand years; let one of the gods take it in charge. And the king of the gods gave the charge to me. I am the colour of the water-lily. I have stood at the south door of Lanka since that day, and I stand here still, though my roof is in the sea. Pilgrim, name the keeper of the island.”',
        answer: {
          accept: ['upulvan', 'uppalavanna', 'upulwan', 'upul van', 'the god upulvan', 'vishnu', 'visnu', 'the god vishnu', 'lord vishnu', 'the blue god', 'the lily-coloured god', 'the lily coloured god', 'the god of the blue lily', 'the god of the water-lily'],
          wrong: 'You speak a name into the wind. The wind takes it away over the sea, and the doorway stands as it stood.',
          flag: 'galle_lily_solved',
          solved: [
            { msg: 'You say his name on his own threshold, and stoop, because it seems the thing to do, and the square stone under your hand rocks. It lifts as easily as the lid of a box. Beneath it, in a hollow lined with gold leaf that still shines, a single blue stone lies on a folded cloth: a sapphire, cut by some patient hand into an eight-petalled water-lily. Somebody hid the god’s own jewel under the god’s own door on the morning the Portuguese came, and did not live to fetch it.',
              giveItem: 'galle_blue_lily', xp: 380, discover: ['galle_blue_lily_found', 'The Blue Water-Lily of Dondra', 100], rumor: '{name} has lifted the threshold-stone at Dondra and found what was hidden there when the thousand pillars fell.' },
            { rep: ['sangha', 3] },
          ],
        } },
    ],
    fixtures: [
      { id: 'wrack', item: 'stone_cist', name: 'drift of wrack on the last rock', desc: 'On the outermost rock of the point, where the two seas meet, the swell has piled a drift of weed, cuttle-bone and broken shell as high as your knee. It is worth turning over.', hidden: 12, open: true,
        contents: [{ item: 'galle_ambergris', chance: 0.12 }, { item: 'seashell', qty: [2, 5] }, { item: 'cowrie_shells', qty: [1, 3], chance: 0.6 }, { item: 'mother_of_pearl', chance: 0.3 }, { item: 'coral_chunk', qty: [1, 2], chance: 0.5 }],
        restock: 21600 },
    ],
    nodes: ['tideline', 'coconut_palms'],
    discover: ['Dondra Head, the south end of the island', 50],
  },
  {
    id: 'galle_dondra_road', region: 'galle', title: 'The Road to the East', terrain: 'road', xy: [9, 0],
    ambient: ['A jackal trots across the road ahead, stops, looks back at you, and goes on.', 'The telegraph of the jungle goes before you: a langur’s bark, then a peacock’s scream.', 'Heat comes up off the road in a shimmer.'],
    desc: 'East of Dondra the coast changes. The palms thin out and fall behind; the gardens and the white churches are gone; the road becomes a track of red sand running between the sea on one hand and a low grey thorn-jungle on the other, with a sky over it that is suddenly very large. This is the edge of the dry country. Beyond lie the salt-pans, the elephant plains and the old lost kingdom of Ruhuna, and travellers go on from here in convoy, or armed, or both. The road leads back west toward Dondra.',
    descNight: 'The thorn-jungle presses close on the landward side, and it is full of small sounds. Nobody camps on this road who can help it. The lights of Dondra are back to the west.',
    exits: { west: 'galle_dondra' },
    details: {
      jungle: 'Thorn, cactus-like euphorbia and grey leafless scrub, as high as a man on horseback. Game-paths go into it like tunnels.',
      track: 'Red sand, printed with the feet of everything that has crossed it since the last rain: deer, pig, peafowl, a leopard, and a man with a cart.',
    },
    nodes: ['wood_apple_trees', 'deadfall', 'berry_bushes'],
    spawns: [{ creature: 'jackal', max: 2, respawn: 300 }, { creature: 'russells_viper', max: 1, respawn: 500 }, { creature: 'sambar', max: 1, respawn: 600 }, { creature: 'dacoit', max: 2, respawn: 400, if: { time: ['night', 'dusk'] } }],
  },
];

const nodes: NodeDef[] = [
  {
    id: 'galle_wreck', name: 'the wreck of the Avondster', keywords: ['wreck', 'avondster', 'ship', 'ribs', 'hull', 'timbers', 'dutchman'],
    desc: 'Three fathoms down, the ribs of the Avondster stand out of the sand, furred with weed, with dark hollows between them.',
    verb: 'dive', skill: 'diving', difficulty: 12, stamina: 11, time: 5, charges: [5, 7], respawn: 900, xp: 13,
    yields: [{ item: 'voc_duit', qty: [1, 4] }, { item: 'lead_bar', qty: 1, chance: 0.2 }, { item: 'iron_fittings', qty: 1, chance: 0.2 }, { item: 'silver_ducatoon', qty: 1, chance: 0.12 }, { item: 'portuguese_cruzado', qty: 1, chance: 0.03 }, { item: 'galle_coral_bracelet', qty: 1, chance: 0.03 }],
    success: 'You fill your chest, roll over the side, and swim down the slanting light to the wreck. You get a hand into the sand between two ribs, feel about among things that are hard and things that move, close your fist, and kick for the surface with your lungs on fire.',
    fail: 'You reach the wreck with nothing left, touch a rib that is all weed and coral, and have to turn for the surface with empty hands.',
    hazard: { chance: 0.06, do: [{ msg: 'Something in the hollow you are groping in takes your hand first. You tear it free and go up in a cloud of your own blood: a moray, as thick as your leg, looks out after you.', damage: 6, status: ['bleeding', 30] }] },
  },
];

const recipes: RecipeDef[] = [
  {
    id: 'galle_r_raksha_mask', name: 'raksha mask', skill: 'carpentry', rank: 0, category: 'Masks', tools: ['chisel'],
    inputs: [['rough_timber', 1], ['lac', 1]], output: 'galle_raksha_mask', time: 5, xp: 12,
    desc: 'A demon mask roughed out of soft wood with chisel and mallet, then painted and sealed with lac.',
  },
  {
    id: 'galle_r_gurulu_mask', name: 'gurulu mask', skill: 'carpentry', rank: 18, category: 'Masks', station: 'workbench', tools: ['chisel'], learned: true,
    inputs: [['rough_timber', 2], ['lac', 2], ['turmeric', 1]], output: 'galle_gurulu_mask', time: 6, xp: 26,
    desc: 'The serpent-eating bird of the processions, undercut so deeply that the snake in its beak stands free. A master’s pattern.',
  },
  {
    id: 'galle_r_lace', name: 'Galle lace', skill: 'tailoring', rank: 0, category: 'Thread and cloth', tools: ['needle'],
    inputs: [['thread', 2]], output: 'galle_lace', time: 5, xp: 10,
    desc: 'Pillow-lace worked with pins and bobbins on a hard cushion, a finger’s length at a sitting.',
  },
  {
    id: 'galle_r_lace_fichu', name: 'lace fichu', skill: 'tailoring', rank: 14, category: 'Clothing', tools: ['needle'],
    inputs: [['galle_lace', 4], ['thread', 1]], output: 'galle_lace_fichu', time: 6, xp: 22,
    desc: 'Four lengths of Galle lace joined into a collar, so that nobody can find the joins.',
  },
];

export const pack: ContentPack = {
  regions: [region],
  rooms,
  items,
  creatures,
  nodes,
  recipes,
  npcs: gallePeople,
  quests: galleQuests,
  projects: [
    {
      id: 'galle_yathra', name: 'The Yathra of Dodanduwa', room: 'galle_hikkaduwa',
      desc: 'Odiris Baas of Dodanduwa means to build a yathra dhoni, a great sewn outrigger ship of the old kind, fit to carry the coast’s cargoes to the Maldives and the Coromandel, and to show the English what the south could build before there were nails in Ceylon.',
      needs: [{ item: 'plank', qty: 40 }, { item: 'rough_timber', qty: 14 }, { item: 'coir_rope', qty: 20 }, { item: 'canvas', qty: 6 }, { item: 'coconut_oil', qty: 12 }],
      labor: 300, flag: 'galle_yathra_built',
      site: 'On the slip between the kilns lies a keel of jak-wood fifty feet long, with the first ribs lashed to it and a great deal of empty air where a ship ought to be. (PROJECTS)',
      done: 'A yathra dhoni lies off the beach at her moorings: a tall sewn hull with an outrigger like a second ship, her two masts raked forward, her plank-seams black with oil. Small boys swim out to touch her.',
      complete: 'The yathra of Dodanduwa is launched! They ran her down the slip on a spring tide with half the coast hauling on the ropes, and she floated as high and as sweet as a gull. Odiris Baas wept, and denied it.',
      rewards: { xp: 520, coins: 120, rep: [['fishers', 6], ['merchants', 3]], title: 'Shipwright of Dodanduwa' },
    },
  ],
  events: [
    {
      id: 'galle_great_ebb', name: 'The Great Ebb', kind: 'competition', region: 'galle',
      desc: 'On the lowest tide of the moon the bar of Galle stands nearly dry and the old wreck lies in barely two fathoms. The divers of the coast go out over her together, and the Master Attendant puts up a prize for whoever brings up the most Dutch copper.',
      schedule: { everyDays: 5, offset: 3, hour: 6, hours: 9 },
      start: 'The tide is running out of Galle bay as if a plug had been pulled: it is the Great Ebb! Every Dutch duit brought up from the wreck of the Avondster before the flood counts.',
      end: 'The tide is making again over the bar, and the wreck sinks back into the green. The Great Ebb is over.',
      score: { type: 'gather', target: 'voc_duit', mode: 'sum', label: 'duits brought up from the wreck', region: 'galle', min: 4 },
      prizes: [
        { rank: 1, coins: 260, items: [['horn_nose_clip', 1], ['divers_net_bag', 1]], title: 'Wreck-Diver of Galle', xp: 420 },
        { rank: 2, coins: 130, xp: 250 },
        { rank: 3, coins: 70, xp: 150 },
      ],
      participation: { xp: 60, items: [['ambul_thiyal', 1]] },
      gossip: ['The bar is nearly dry. You could wade to the old Dutchman, they say, if you did not mind what else is wading.', 'Every diver on the coast is out over the wreck today. The Master Attendant is counting copper on the jetty.'],
    },
    {
      id: 'galle_devil_dance', name: 'The Night of the Eighteen', kind: 'festival', region: 'galle',
      desc: 'When sickness will not leave a house, the dancers of Ambalangoda are sent for, and from dusk until dawn the eighteen sanni demons are called up one by one, mocked, bribed, and sent away. The whole coast comes to watch.',
      schedule: { everyDays: 6, offset: 1, hour: 18, hours: 11 },
      start: 'Drums are speaking at Ambalangoda, and torches are being lit round the dancing-floor: tonight is the Night of the Eighteen. The demons of sickness will be danced out before dawn.',
      end: 'The last mask has been taken off, and the drummers sit with their heads on their knees. At Ambalangoda the sick man is asleep, and the Night of the Eighteen is over.',
      mods: { xp: 1.1 },
      gossip: ['They are dancing the sanni at Ambalangoda tonight. The eighteenth mask is the one to wait for.', 'The demons are not driven out, mind. They are laughed at until they are ashamed to stay.'],
    },
    {
      id: 'galle_dondra_fair', name: 'The Fair at Dondra', kind: 'festival', region: 'galle',
      desc: 'Pilgrims from the whole south gather at the ruins on Dondra Head, and for a day and a night a town of booths stands among the broken pillars.',
      schedule: { everyDays: 9, offset: 4, hour: 6, hours: 16 },
      start: 'The road to Dondra is full of pilgrims in white, and booths are going up among the thousand pillars: the Fair at Dondra has begun. Traders along the whole coast are in a selling humour.',
      end: 'The booths at Dondra are coming down, and the pilgrims are going home along the coast road with their bundles. The fair is over.',
      mods: { price: 0.9 },
      gossip: ['Everything is cheaper while the Dondra fair lasts; the traders would rather sell than carry it home.', 'They have hung the god’s doorway at Dondra with blue lilies. You can smell them from the road.'],
    },
  ],
};
