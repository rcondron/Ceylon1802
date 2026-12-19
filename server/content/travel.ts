import type { ContentPack, NpcDef } from '../engine/types';
import type { Link } from './index';
import { topic } from './kit';

/**
 * The roads, ferries and passages that join the regions together.
 *
 * Each region file describes only itself; this file says how one country leads into the
 * next. A link gives the room and direction on one side and the room on the other, and
 * the way back is added automatically. Sea passages and river boats are not exits: they
 * are sold by skippers and boatmen (`services.transport` on the people concerned).
 */
export const links: Link[] = [
  // ── Colombo ⇄ Negombo: over the Kelani mouth, then up the Dutch canal road ──
  {
    from: 'colombo_point', dir: 'north', to: 'negombo_canal_road',
    exit: { msg: 'A fisherman is taking his log canoe over the bar and lets you squat in the bow. The brown river slides under you, cold where it meets the sea. On the far bank a brick-edged canal runs away north under the palms, with a road beside it, and you take the road. Hours later the palms open on a wide green marsh.' },
    backExit: { msg: 'You walk the canal road south with the marsh at your back, hour after hour, palm gardens on one hand and the slow brown canal on the other, until the road ends at the Kelani. A canoe is crossing; the man poles you over to the sand-spit at Mutwal without being asked.' },
  },
  // ── Colombo ⇄ the Kelani Valley: the Grandpass road, east along the river bank ──
  {
    from: 'colombo_grandpass', dir: 'east', to: 'kelani_ferry',
    exit: {
      if: { any: [{ hasItem: 'travel_pass' }, { minLevel: 5 }] },
      blocked: 'A lascarin at the toll-bar looks you up and down and shakes his head. “Up-river? Not by yourself, and not as green as that. The jak-tree road eats newcomers. Come back with a pass from the Fort, or with a little more of the island on your boots.” (Level 5, or a travel pass.)',
      msg: 'You pass the toll-bar at Grandpass and take the river road east. For an hour it runs between garden walls; then the walls end, the river opens on your left, brown and enormous, and ahead of you a ferry is creeping across it on a rope.',
    },
    backExit: { msg: 'You follow the river road west, past the first garden walls and the toll-bar, into the noise and dust of Grandpass.' },
  },
  // ── Colombo ⇄ Galle and the southern coast: the Galle road, south from Colpetty ──
  {
    from: 'colombo_colpetty', dir: 'south', to: 'galle_kalutara',
    exit: {
      if: { any: [{ hasItem: 'travel_pass' }, { minLevel: 8 }] },
      blocked: 'A carter resting his bullocks under a tree watches you set off south, and calls you back. “The Galle road? Seventy miles, four rivers, and gentlemen at the ferries who are not gentlemen. You have not the look of it yet. Go when you have.” (Level 8, or a travel pass.)',
      msg: 'You take the Galle road south. It runs for mile upon mile under an unbroken roof of coconut palms, the surf never out of hearing on your right hand; you ferry two rivers, sleep at a wayside shed, and on the second day come down to a third and greater river, with a small white fort on a hill above it.',
    },
    backExit: { msg: 'You cross the Kalu Ganga by the ferry and take the road north, two days under the palms with the sea on your left, until the gardens of Colpetty close in and the flagstaff of Colombo shows over the trees.' },
  },
  // ── The Kelani Valley ⇄ Ratnapura and the gem country: the pilgrims’ track over the hills from Sitawaka ──
  {
    from: 'kelani_sitawaka_road', dir: 'south', to: 'ratnapura_kuruwita_road',
    exit: {
      if: { any: [{ minLevel: 10 }, { hasItem: 'pilgrim_whites' }] },
      blocked: 'Where the track leaves the road an old woman is selling limes to a band of pilgrims in white. She looks at you, and then at the hills. “To Sabaragamuwa? Like that? The King’s gate lets two kinds through, child: those the mountain has called, and those the road has already tried. You are not dressed as the one, and you have not the look of the other.” (Level 10, or carry a pilgrim’s white cloth.)',
      msg: 'You leave the Sitawaka road and take the pilgrims’ track south. It climbs all day through abandoned gardens and then through forest, over the shoulders of hills that grow steeper as the air grows wetter; you sleep at a wayside shed among strangers in white who sing before they sleep. On the second morning the track climbs to a gap between two wooded hills, and across the gap is a hedge of thorn.',
    },
    backExit: { msg: 'You pass the hurdle and take the track north, down out of the King’s hills: a day and a half of forest and old gardens, with the country opening and drying as you go, until the track drops into a grassy road beside a squared stone.' },
  },
  // ── The Kelani Valley ⇄ Kandy and the King’s country: through the thorn-gate of the Three Korales ──
  {
    from: 'kelani_frontier', dir: 'east', to: 'kandy_gravets',
    exit: {
      if: { any: [{ flag: 'kelani_frontier_leave' }, { minLevel: 14 }] },
      blocked: 'The man with the staff looks at you across the hurdle, and does not lift it. “The King’s country is not for everybody who has legs. Come with the Disawa’s leaf in your hand, or come when the road has made something of you; today you are neither.” (Level 14, or the leaf of leave that the gate-warden gives to a friend of the King.)',
      msg: 'The man with the staff lifts the hurdle on its pole, and lets it fall behind you. You wade the stream, which is colder than it looked. On the far bank the road is at once a different thing: a red trench two feet wide, worn knee-deep by bare feet, going up into forest by a stair of roots.',
    },
    backExit: { msg: 'You go down to the stream. A watcher lifts the thorn hurdle without a word, and you wade across into the King of England’s half of the water and up the bank on the other side.' },
  },
  // ── Negombo ⇄ the dry north: the Chilaw road, over the Deduru ferry to Puttalam ──
  {
    from: 'negombo_chilaw_road', dir: 'north', to: 'north_puttalam_road',
    exit: {
      if: { any: [{ hasItem: 'travel_pass' }, { minLevel: 11 }] },
      blocked: 'A salt-carter coming south pulls up his bullocks to look at you. “Puttalam? On foot, and alone? Four days of sand, friend, with a well every second day, and after that the country where the bears are. You have the look of the wet coast on you still. Go when the sun has had more of you.” (Level 11, or a travel pass.)',
      msg: 'You take the Chilaw road north. For two days it runs through coconut gardens that grow thinner and poorer, past Chilaw and its lagoon; then a wide brown river, and a ferry of two canoes lashed together. On the far bank the coconuts stop as though somebody had drawn a line, and the first palmyra stands up out of the thorn, black and rattling.',
    },
    backExit: { msg: 'You cross the river by the canoe ferry, and the country changes back as you watch: the thorn gives way to coconuts, the sand to gardens, and for two days you walk south under shade, with the sea coming and going on your right hand.' },
  },
  // ── Kandy ⇄ Bintenne and the Vedda country: by Hanguranketa and the stair of two thousand steps ──
  {
    from: 'kandy_hanguranketa_road', dir: 'east', to: 'bintenne_ford',
    exit: {
      if: { any: [{ questDone: 'kandy_arrival' }, { minLevel: 17 }] },
      blocked: 'One of the men at the watch-hut gets up, without hurry, and stands in the road. “To Bintenne? Whose leaf do you carry? Nobody’s. Then go back to the city and have your name written by the Lekam, as strangers must; or come when the road has made you somebody that we need not ask about. The stair kills the others, and then we must carry them up.” (Level 17, or have your name on the Lekam’s leaf at Kandy.)',
      msg: 'The men at the watch-hut ask where you are going, and remember it. You take the road east: a day over the shoulder of the hills, past the walls of the King’s second palace among its paddy-fields, and then to the lip of the world. The stair goes down from your feet into a brown haze. Two thousand steps, each a foot high; you count for the first three hundred. It takes the afternoon, and your knees will remember it for a week. At the bottom the air is like the breath of an oven, and smells of dust and of some flower you do not know.',
      stamina: 12,
    },
    backExit: {
      msg: 'You set your foot on the first of the two thousand steps, and climb. The forest drops away behind you, flat and grey-green to the rim of the sky; the stream beside the stair grows thin and cold; at the thousandth step there is a stone seat that a king had cut, and you are not too proud to use it. By evening the air is the air of the hills again. A day more, past Hanguranketa, and you add a stone to the cairn at the top of the rise.',
      stamina: 16,
    },
  },
  // ── Kandy ⇄ Rajarata and the dead cities: the salt road north by Matale and Dambulla ──
  {
    from: 'kandy_matale_road', dir: 'north', to: 'rajarata_dambulla_road',
    exit: {
      if: { any: [{ questDone: 'kandy_arrival' }, { minLevel: 19 }] },
      blocked: 'A man comes out of the watch-hut at the gap, chewing, and lays his staff across the road. “North? That is seven days of forest, and tanks with nobody living at them, and bears. The King does not care to have strangers dying on his salt road with no name to send home. Have yours written by the Lekam in the city; or come back when you look as if you could bury yourself.” (Level 19, or have your name on the Lekam’s leaf in Kandy.)',
      msg: 'The watch at the gap count you through the hurdle, and one of them says something to the others that makes them laugh. The road goes down in long loops, by the pepper-gardens of Matale, where the last cool night is; and then the hills simply stop. On the third day you are walking on flat red earth between thorn-trees, under a sky that has doubled in size, and the air has the smell of a kiln.',
      stamina: 12,
    },
    backExit: {
      msg: 'You take the road south. For a day it runs through the dry forest; then the ground begins to tilt, the thorn gives way to jak and pepper, and a stream is running beside you that is actually cold. On the third day the road climbs in loops to a gap in the hills, where four men and a thorn hurdle let you back into the King’s own country without comment.',
      stamina: 14,
    },
  },
  // ── The dry north ⇄ Rajarata: the old cart-track through the Vanni, from the Giant’s Tank to the Tank of the Clay Horses ──
  {
    from: 'north_vanni_road', dir: 'southeast', to: 'rajarata_vanni_track',
    exit: {
      if: { any: [{ questDone: 'north_arrival' }, { minLevel: 19 }] },
      blocked: 'A cultivator mending the watch-platform sees which way you are facing, and comes down to you in a hurry. “That way? No, no. Six days, and not one village that you could call a village. Elephants own that track, and where they do not, worse. Nobody goes into the Vanni who has not business there, and you do not yet look as if you had business anywhere.” (Level 19, or finish your errand for the tide-waiter at Puttalam.)',
      msg: 'You leave the great bank and take the old cart-track south-east. For six days it runs through the Vanni: forest, and then a tank with its bund breached and one family living where a thousand did; forest again; another tank, and nobody at all. You sleep in trees. You walk round elephants. On the sixth evening the palmyras come back, and a village fence, and a red glow that turns out to be a potter’s kiln; and on a bund under a banyan a whole regiment of clay horses is looking at you.',
      stamina: 14,
    },
    backExit: {
      msg: 'You take the cart-track north-west out of the village, with the clay horses at your back. Six days through the Vanni, from one dead tank to the next, sleeping in trees and giving the elephants the road. Then a bank stands up across the forest, as straight as a ruled line and as high as a house, and goes on to the right and left as far as you can see.',
      stamina: 14,
    },
  },
  // ── Galle and the south coast ⇄ Ruhuna, the dry south: the red road east of Dondra, by the runners’ sheds, to Tangalle ──
  {
    from: 'galle_dondra_road', dir: 'east', to: 'ruhuna_tangalle_road',
    exit: {
      if: { any: [{ minLevel: 23 }, { all: [{ questDone: 'galle_false_lights' }, { minLevel: 20 }] }] },
      blocked: 'A tavalam-man coming west with a string of pack-bullocks stops them to look at you, which a tavalam-man does not do for nothing. “East? Alone, and like that? Friend, beyond this there is no village with water to spare, and the hairy ones are on the road for want of fruit. The Government’s runners go armed, and they run. Go back to Dondra, and come again when you look as though the dry country would have to chew before it swallowed you.” (Level 23; or level 20, once you have finished the Master Attendant’s business at Galle.)',
      msg: 'You take the red road east. The last coconut palm falls behind within the hour, and after it there is no more shade than a thorn-bush gives. All day the road runs between the surf and the scrub, round rock headlands and over dry river-mouths barred with sand; you sleep at a runners’ shed, where a torch is kept burning and nobody asks your name. Late on the second morning there is a great tamarind ahead, with a hut under it, and a bell on a post.',
      stamina: 12,
    },
    backExit: {
      msg: 'You turn your back on the tamarind and take the road west: a day and a half between the thorn and the sea, with a night at a runners’ shed. Then, between one mile and the next, there are coconut palms again, and the smell of wet earth, and the red track has become the road to Dondra.',
      stamina: 12,
    },
  },

  // ── The gem country ⇄ Uva, the hills of the wind: up the wall of the scarp from the Balangoda road to the head of the Haputale pass ──
  {
    from: 'ratnapura_balangoda_pass', dir: 'east', to: 'uva_haputale_pass',
    exit: {
      if: { any: [{ minLevel: 28 }, { all: [{ questDone: 'ratnapura_blue' }, { minLevel: 26 }] }] },
      blocked: 'The Moorman under the lean-to looks up from his saddle, and then looks you over as he would a bullock that he had been asked to buy. “Up the wall? Six hours on a path where a beast that slips is not seen again; and at the top the King’s gate, and beyond the gate a country where the leopards take an ox out of the string by daylight. My brothers do not carry passengers whom the hills will keep, friend. It is bad for the name of the tavalam. Come back with more road behind you.” (Level 28; or level 26, once you have settled the matter of the Weralupe Blue.)',
      msg: 'You fall in behind a string of pack-bullocks and climb. The path leaves the stream and takes to the face of the scarp in zigzags, cut out of the rock in one place and built out over nothing in the next; within two hours the valley is a green crease far below you, and within four you are in cloud, in a wood where every branch drips and the leeches have given it up for the cold. The bells of the bullocks go on ahead, out of sight. Then the trees stop, the wind takes you by the collar, and the path goes through a notch of rock no wider than a cart, with nothing above it but sky.',
      stamina: 16,
    },
    backExit: {
      msg: 'You go down through the notch, and the grass country is gone behind you as if a door had been shut on it. For six hours the path drops by zigzags down the face of the scarp: out of the wind into cloud, out of the cloud into dripping forest, with the air thickening and warming at every turn until your ears sing with it. At the bottom there is a stream, a lean-to, and a pile of pack-saddles: the wet country, where nothing has ever been cold.',
      stamina: 11,
    },
  },

  // ── Bintenne ⇄ Uva: three days up the stream-bed from the rag-tree to the guard-house of the King’s Malays north of Badulla ──
  {
    from: 'bintenne_south_track', dir: 'south', to: 'uva_badulla_road',
    exit: {
      if: { any: [{ minLevel: 28 }, { all: [{ questDone: 'bintenne_paper_forest' }, { minLevel: 26 }] }] },
      blocked: 'A carrier resting his load under the rag-tree looks from you to the wall of the hills, and back again. “Three days, that is, with the gap in the middle of them. The god of the gap takes a stone from every traveller, and from some he takes more. And at the top there is a guard-house of the King’s foreign soldiers, who turn back whoever looks as if he would be a trouble to bury. Lay your stone on the heap and go home. Come again when you are harder to stop.” (Level 28; or level 26, once you have finished the Korala’s business of the Paper Forest.)',
      msg: 'You lay a stone on the heap and take the path south. For three days it climbs by the bed of a stream: through scrub, and then forest, and then a gorge where the water is loud and the sun comes late. You pass a string of salt-carriers going up, and a file of soldiers coming down, and neither has a word for you. The nights grow cold enough to wake you. On the third evening the valley closes to a gate with a tiled roof over it, a drum on a platform, and men cleaning long guns on a bench.',
      stamina: 14,
    },
    backExit: {
      msg: 'The Malays at the gate count you out as carefully as they would have counted you in. The road goes north and down for three days beside the stream: out of the cool into the heat, out of the forest into scrub, with the hills closing behind you like a wall with a cloud laid along the top of it. On the third afternoon there is a tree hung with rags at a turn of the path, and a heap of stones under it, and the river-flat of Bintenne beyond.',
      stamina: 12,
    },
  },

  // ── Ruhuna ⇄ Uva: through the thorn-gate above Kataragama and four days by the bullock-track to the rice country of Buttala ──
  {
    from: 'ruhuna_buttala_track', dir: 'north', to: 'uva_buttala',
    exit: {
      if: { any: [{ minLevel: 28 }, { all: [{ questDone: 'ruhuna_arrival' }, { minLevel: 26 }] }] },
      blocked: 'The watcher does not get up. He lays the butt of his spear across the gap in the thorn, without hurry, and looks at you for as long as it takes to tie a knot; and the knot he ties has a turn in it. “No. Four days of forest, two rivers, and elephants on the road at this season. If you die in it I must send to find out who you were, and that is a day’s work for a man who has none to spare. Go back to the god’s town.” (Level 28; or level 26, once you have carried the Hambantota packet where it was going.)',
      msg: 'The watcher ties you into his cord, and shifts the hurdle a hand’s breadth with the butt of his spear. Beyond the thorn the forest closes over the track, and it stays closed for four days. You ford two rivers, brown and quick; you sleep by the fires of a salt-caravan, to the sound of three hundred bullock-bells; one whole morning you wait, with everybody else, for a herd of elephants to finish crossing the road. On the fourth day the trees stand back, and there are rice-fields before you, and behind them a wall of hills with its head in the cloud.',
      stamina: 14,
    },
    backExit: {
      msg: 'You leave the last rice-field behind and go into the trees by the bullock-track. Four days of forest: two rivers to ford, the salt-carriers’ fires at night, and the heat rising to meet you as the ground falls. On the fourth evening there is a hedge of thorn across the way, and a lean man on the step of a watch-hut, who unties nothing and misses nothing. Beyond him a white dagoba stands up over the trees.',
      stamina: 12,
    },
  },
];

/**
 * People who live on a road rather than in a place: the boatmen and skippers whose passages
 * join one region to another. Each stands in one region and sells passage to another;
 * when only some regions are loaded, a passage to a region that is absent is left out.
 */
const travellers: NpcDef[] = [
  {
    id: 'travel_kalu_boatman', name: 'Elaris Tandale', short: 'a rangy boatman with a cloth tied round his head', pronoun: 'he', keywords: ['boatman', 'tandale', 'elaris', 'poler', 'man'],
    desc: 'A rangy, loose-jointed man with a cloth tied round his head and palms like the soles of feet. He is master of a padda-boat that goes up the Black River to the gem country, which is to say that he walks from Kalutara to Ratnapura once a month, backward, pushing a boat.',
    room: 'galle_kalutara_ghat', doing: 'is rubbing coconut oil into a boat-pole as long as a palm trunk', faction: 'fishers',
    schedule: [
      { from: 5, to: 20, room: 'galle_kalutara_ghat' },
      { from: 20, to: 5, room: '', leave: 'The boatman lays his pole along the gunwale, crawls under the mat roof of his boat, and is asleep before the river has finished rocking her.', arrive: 'A mat is thrown back on one of the padda-boats and the boatman climbs out, scratching, to look at the height of the river.' },
    ],
    greeting: [{ text: 'Up-river? I go when the salt is aboard, and the salt is aboard. Ten days to Ratnapura if the river is kind, and you walk round the rapids with the rest of us and haul on the rope. Passengers always think they will sit. Nobody sits.' }],
    topics: [
      topic('river|kalu|black river|rapids', 'The Kalu Ganga. Coming down, she carries you. Going up, you carry her, a pole’s length at a time. Seven rapids, and at each one we unload, drag the boat up on a rope of coir as thick as your arm, and load again. A boatman’s back is the price of every sapphire you ever saw.'),
      topic('ratnapura|gem country|up-river|passage', 'Ratnapura: the City of Gems, under the Peak. It is the King of Kandy’s country up there, not the Company’s, nor the English king’s; they let the boats in because they want the salt. Sixty challis, and bring your own rice. It is no country for the green: the forest comes down to the water and things come out of it. (TRAVEL)'),
      topic('cargo|salt|cloth|trade', 'Salt, salt fish and cloth going up. Areca, jaggery and black-lead coming down; and now and then a quiet Moorman with a sack of areca that he carries himself and never lets out of his sight. I do not ask what is in the middle of it.'),
      topic('pilgrims|peak|mountain', 'In the season half my passengers are pilgrims, low-country people who would rather be poled for ten days than walk for five. They sing the whole way. By the fourth rapid, so do I.'),
      topic('name|yourself|family', 'Elaris. Tandale of that boat, the one with the patched roof. My brother has the next one. Between us we know every stone in sixty miles of river, and most of them have had the skin off our shins.'),
    ],
    fallback: ['That is beyond the river, and so beyond me.', 'Ask it up at the town. I only know water going one way and work going the other.'],
    barks: ['sights along his pole for a warp, and grunts.', 'shouts something cheerful and rude to a boat coming in.'],
    services: {
      transport: [
        { to: 'ratnapura_ghat', label: 'Ratnapura, up the Black River', cost: 60, if: { minLevel: 10 },
          blocked: 'He looks you over, not unkindly, and shakes his head. “The gem country is no place to be put ashore until you can look after yourself. Get a little more of the island on you first.” (Level 10.)',
          msg: 'You pay your sixty challis and step aboard among the salt bags. For ten days the boat crawls up the Black River under the poles, the forest closing in until it meets overhead. At each of seven rapids you climb out with the crew and haul her up on a rope, waist-deep in brown water. You eat rice and salt fish, sleep on sacks, and learn four boat-songs. On the tenth evening the river bends, a ghat of stone steps comes down to it, and behind the palms a great blue cone stands with its head in cloud.' },
      ],
    },
    persona: 'A rangy, good-humoured low-country Sinhalese boat-master who poles a padda-boat up the Kalu Ganga from Kalutara to Ratnapura. Stoical about the brutal up-river work, amused by passengers who expect to sit.',
    knowledge: ['Padda-boats are poled up the Kalu Ganga from Kalutara to Ratnapura in about ten days, and dragged up seven rapids on ropes.', 'Salt, salt fish and cloth go up; areca, jaggery and plumbago come down.', 'Ratnapura lies in the King of Kandy’s territory.'],
  },
];

export const pack: ContentPack = { npcs: travellers };
