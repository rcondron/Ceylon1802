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
 * when only some regions are loaded, a passage to a region that is absent is left out
 * (and so is anybody whose own landing is absent). For that reason a passage may ask only
 * for things that exist wherever it does: a level, a core item, or a quest of the region
 * its seller stands in.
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
          blocked: '(He looks you over, not unkindly, and shakes his head.) The gem country is no place to be put ashore until you can look after yourself. Get a little more of the island on you first. (Level 10.)',
          msg: 'You pay your sixty challis and step aboard among the salt bags. For ten days the boat crawls up the Black River under the poles, the forest closing in until it meets overhead. At each of seven rapids you climb out with the crew and haul her up on a rope, waist-deep in brown water. You eat rice and salt fish, sleep on sacks, and learn four boat-songs. On the tenth evening the river bends, a ghat of stone steps comes down to it, and behind the palms a great blue cone stands with its head in cloud.' },
      ],
    },
    persona: 'A rangy, good-humoured low-country Sinhalese boat-master who poles a padda-boat up the Kalu Ganga from Kalutara to Ratnapura. Stoical about the brutal up-river work, amused by passengers who expect to sit.',
    knowledge: ['Padda-boats are poled up the Kalu Ganga from Kalutara to Ratnapura in about ten days, and dragged up seven rapids on ropes.', 'Salt, salt fish and cloth go up; areca, jaggery and plumbago come down.', 'Ratnapura lies in the King of Kandy’s territory.'],
  },

  // ── The coasting trade ──
  // Six ports are joined in a ring round the island: Colombo, Galle, Hambantota, Trincomalee, Jaffna, Mannar.
  // At each of them somebody sells a passage to the next port either way, so a traveller can go right round
  // by sea (Nakhoda Seyadu, who is of Galle and lives in the Galle file, has the leg from Galle to Colombo).
  // A port is as hard to reach by water as it is by road: every passage asks what the road into that country asks.
  {
    id: 'travel_colombo_mestre', name: 'Mestre Jacinto Rozairo', short: 'a spry grey-whiskered seaman in a tarred straw hat', pronoun: 'he',
    keywords: ['mestre', 'jacinto', 'rozairo', 'skipper', 'captain', 'seaman', 'sloop'],
    desc: 'A spry little man of sixty, as brown as a nut and as dry, with grey whiskers, a tarred straw hat and a brass spy-glass stuck in his sash. He has the rolling walk of somebody who has not stood on anything level since he was a boy. His sloop lies out in the roads among the Indiamen like a duckling among swans, and he looks at her whenever he comes to the end of a sentence.',
    room: 'colombo_wharf', doing: 'is sitting on an upturned cask at the head of the jetty, splicing an eye into a rope without looking at it', faction: 'merchants',
    schedule: [
      { from: 4, to: 21, room: 'colombo_wharf' },
      { from: 21, to: 4, room: '', leave: 'Mestre Rozairo hails a passing lighter in three languages, steps down into her, and is rowed out toward the riding-lights.', arrive: 'A lighter bumps the jetty in the dark before dawn, and Mestre Rozairo climbs out of her with a coil of rope over his shoulder.' },
    ],
    greeting: [
      { if: { all: [{ maxLevel: 7 }, { lacksItem: 'travel_pass' }] }, text: 'Good day to you. — No, do not tell me: off the Indiaman, and not long since. You are still walking as if the jetty would roll. Then learn Colombo first. My sloop goes to harder places than this, and she will be going to them next month also.' },
      { text: 'Good day, good day. You are looking at the ships, and so you are looking at the wrong ones. Those great ladies go to Bengal and to England. The little one yonder, with the patch in her mainsail, goes where people really want to go: south to Galle, north to Mannar. Rozairo, master and owner.' },
    ],
    topics: [
      topic('passage|sloop|boa viagem|voyage|ship', 'The Boa Viagem. Forty tons, built on this shore of jak and teak, and for twenty years the Dutch Company’s packet to Chilaw, with me at her tiller. When the English came, everything the Company owned was sold on this jetty by inch of candle: anchors, cannon, account-books, and she. I bid my wages and my wife’s uncle’s savings, and the candle went out on my side. South to Galle or north to Mannar: you choose, and the wind gives its opinion afterwards. (TRAVEL)'),
      topic('galle|south|southern coast', 'Galle: five fanams, a day and a night if the wind is honest. We run down the land with the palms never out of sight; you will see the little fort on its hill at Kalutara, and the island off Barberyn where the Moors dry their fish. Off Galle we take the pilot, for that bay has more rocks in it than a Dutch pudding has raisins. It is rougher country than this, the south; do not go there as green as you came. (TRAVEL GALLE)'),
      topic('mannar|north|pearl|pearl banks|aripo|calpentyn', 'Mannar: nine fanams, three days, or four. Negombo; Chilaw; then the long sand-spit of Calpentyn with the Dutch fort at the end of it; then the pearl banks. In a fishery year you smell Aripo before you see it: ten million oysters rotting in the sun, my friend, and somewhere inside the stink, pearls. After that the channel, and the fort of Mannar on its island. A dry, hard country: sand, thorn and palmyra, and people who waste neither water nor words. (TRAVEL MANNAR)'),
      topic('weather|monsoon|wind|surf|roadstead|storm', 'Colombo is no harbour. It is a place where ships agree to stop. From May the south-west wind blows straight in at that jetty, and the great ones go round to Trincomalee or lie at Galle until October. I am small. I slip out between two squalls, and when I must I come in over the bar of the river at Mutwal, which no Indiaman could do if she prayed. But in a true blow nobody goes, and I do not argue about it with passengers.'),
      topic('dutch|company|english|flags|sale|candle', 'I have served three flags without once moving my bed. Born under the Dutch Company. Then the English Company of Madras, who taxed the coconut trees until the country rose against them. And since the first day of this year the King of England in his own person, with a Governor who answers to London. The flags change up there on the fort. The surf has never looked up to see.'),
      topic('portuguese|burgher|people|language|tupass', 'The Dutch called my people Tupasses, and the English say “Portuguese”, though not one of us has seen Portugal in two hundred years. Our fathers’ fathers came in the caravels and married here; the Hollanders took the forts, and we stayed, for where should we have gone? We are the shoemakers of this town, and its tailors, and its fiddlers, and a good half of its seamen. At home we speak our own Portuguese, which a man of Lisbon would laugh at. He may laugh. It has outlived his empire.'),
      topic('cargo|trade|letters|arrack|coir', 'Northward: arrack, coconut oil, coir rope, areca. Southward again: palmyra rafters, salt fish, Jaffna tobacco. And letters both ways, for the Government’s runners take nine days to Mannar and I take four. Once in a season there is a quiet gentleman coming down from the fishery with a small heavy bag, who sleeps sitting upon it. I charge him double and ask him nothing.'),
      topic('spy-glass|glass|telescope', 'Amsterdam work. The Company’s equipage-master gave it to me in the year eighty-two, for bringing the Chilaw packet in over the bar on a night when he had already written her off in his book. He had to scratch the entry out. A Dutchman hates that worse than drowning.'),
      topic('name|yourself|family|wife|daughters', 'Jacinto Rozairo; Mestre, because the sloop is mine. I live behind Kayman’s Gate with a wife who was a de Zilva and has not forgotten it, and four daughters. Four! A man with four daughters does not go to sea for pleasure, my friend. He goes for dowries.'),
      topic('newcomer|advice|pass|green', 'You want advice from an old man? Then take three things. Get a pass from the Fort: they give one to anybody who has been of use to them, and it opens doors that a full purse will not. Put what you do not need today with a shroff, not in your sash. And when a boatman tells you the sea is not fit, believe him. He is paid to go, and he is still saying no.'),
    ],
    fallback: ['That is a matter for the shore, and I only rent the shore.', 'Paciência. I know the coast from Galle to Mannar, and nothing whatever on either side of it.'],
    barks: [
      'pulls the spy-glass from his sash, looks at his sloop through it, and seems reassured.',
      'calls something in Portuguese to a boy on a lighter, who answers in Sinhalese, and both are satisfied.',
      'finishes his splice, tests it across his knee, and begins another.',
    ],
    gifts: {
      arrack: { affinity: 1, text: 'Arrack! Kalutara, by the nose. I have carried a thousand casks of it and been given, I think, three glasses. This makes four, and I shall remember who poured it.' },
      cheroot: { affinity: 1, text: 'A cheroot. You are a person of feeling. My wife allows no smoke in the house, and my sloop allows none near the powder; this jetty is the only place left to me.' },
      madeira: { affinity: 2, text: 'Madeira? Santo António. This crossed the Line twice to reach me. We shall not drink it today; we shall drink it when my eldest is married, and you shall be told the day.' },
    },
    react: { weapon: 'Put that away. I have been boarded twice by gentlemen from the Malabar side, and they at least had the manners to wait until we were out of sight of the fort.', returning: 'Ah, you again. She is still there; I have just looked.', friend: 'My friend! Sit, sit; take the cask, I have another. You go nowhere today until I have had your news.' },
    services: {
      transport: [
        { to: 'galle_quay', label: 'Galle, down the south-west coast', cost: 60, sea: true, if: { any: [{ hasItem: 'travel_pass' }, { minLevel: 8 }] },
          blocked: '(He looks you up and down, kindly enough, and shakes his head.) To Galle? Not yet. I should be landing you among strangers with nothing but your shoes. Show me a pass from the Fort, or come back with a little more of the island on you. (Level 8, or a travel pass.)',
          msg: 'You pay your five fanams and go out in a lighter to the sloop. She gets her anchor at the turn of the night, with the land-wind in her patched mainsail, and by sunrise the flagstaff of Colombo is under the horizon. All day the coast goes by like one long garden: palms, a white fort on a hill above a river-mouth, palms again, fishing-canoes scattering ahead of you like startled birds. At dusk the Mestre lashes the tiller and sings to it in Portuguese. In the morning there is a pilot shouting alongside, a rock with a flagstaff on it, and then the bay opens: Indiamen at anchor inside the reef, and a grey fort with a stone jetty under its eastern wall.' },
        { to: 'north_mannar_quay', label: 'Mannar, up the west coast by the pearl banks', cost: 108, sea: true, if: { any: [{ hasItem: 'travel_pass' }, { minLevel: 11 }] },
          blocked: '(He takes the spy-glass out of his sash, looks at you through the wrong end of it, and puts it back.) Mannar? Four days north, where the wells are a day apart and the bears come to them first. I do not land the newly come on that shore. A pass from the Fort, or more salt in your blood: one or the other. (Level 11, or a travel pass.)',
          msg: 'You pay your nine fanams and are rowed out to the sloop. She stands north with the land-wind. The first day is palms and the mouths of lagoons; the second, a spit of sand forty miles long with a small Dutch fort asleep at the end of it; on the third the palms are gone, and the shore is a low yellow line of thorn with here and there a palmyra standing up out of it like a pin. The water turns pale and shallow, and the Mestre sends a boy into the chains with the lead. On the fourth morning you raise an island as flat as a plate, a square fort at the edge of a channel, and a quay of coral-stone where sewn boats lie two and three deep.' },
      ],
    },
    persona: 'A spry, talkative Portuguese Burgher of Colombo, sixty, master and owner of the coasting sloop Boa Viagem; once steersman of a Dutch Company packet. Dry, worldly, fond of his sloop and worried about four dowries. Speaks fluent, slightly formal English with an occasional Portuguese exclamation.',
    knowledge: [
      'His sloop carries passengers from Colombo south to Galle (5 fanams) and north to Mannar (9 fanams).',
      'Colombo has only an open roadstead; from May to September the south-west monsoon closes it to large ships.',
      'The Dutch Company’s property at Colombo was sold when the English took the town in 1796; Ceylon has been a Crown colony since 1 January 1802.',
      'A travel pass from the Fort is given to those who have been useful to the Government.',
    ],
  },
  {
    id: 'travel_galle_juragan', name: 'Juragan Amat', short: 'a lean quiet seaman in a faded red head-cloth', pronoun: 'he',
    keywords: ['juragan', 'amat', 'skipper', 'malay', 'master', 'seaman', 'sampan'],
    desc: 'A lean, quiet man of forty with a faded red cloth bound round his head, a checked sarong kilted to the knee, and the wide, splayed feet of somebody who has gripped wet decks with them since childhood. He is juragan, master, of a Hambantota sampan that lies at the steps with salt-crust on her gunwales and an eye painted on either side of her bow. He speaks seldom, and looks at the sky first.',
    room: 'galle_quay', doing: 'is sitting cross-legged on the stern of a high-ended boat with painted eyes, mending a mat sail with a bone needle', faction: 'merchants',
    schedule: [
      { from: 4, to: 21, room: 'galle_quay' },
      { from: 21, to: 4, room: '', leave: 'The Malay skipper folds his sail, says his prayer on the stern with his face to the west, and lies down under a mat.', arrive: 'On the sampan at the steps a mat is thrown back, and her skipper comes up to look at the morning star and the set of the swell.' },
    ],
    greeting: [
      { text: 'Peace. You look at my boat. Look; everybody does. She is from Hambantota, with salt. When the rice is aboard she goes back, and you with her, if you have business in the dry country and the price of it.' },
    ],
    topics: [
      topic('passage|hambantota|sampan|boat|east|voyage', 'Hambantota: eight fanams. Two days, round the Head of Dondra, where the island ends and there is nothing to the south of you but water to the end of the world. Then the coast turns dry: no palms, only thorn and red rock, and at night the fires of the salt-watchers. I land you on the sand under the headland. There is no jetty; you will wet your knees. (TRAVEL HAMBANTOTA)'),
      topic('salt|cargo|lewaya|trade|rice', 'Salt is the Government’s. The sea makes it in the lewayas, the great shallow lagoons, when the dry wind blows; the people rake it; the Government buys it at its own price and sells it at its own price, and the difference pays for the soldiers. I only carry it. A sack of salt and a sack of rice weigh the same, and a boat does not care which king owns the cargo.'),
      topic('malay|people|java|home|family|name|yourself', 'Amat. Juragan is what a crew calls the one who answers for the boat. My grandfather came from Java in a Dutch ship, with a musket, and was not asked whether he wished to come. My father was born in the lines at Hambantota and never saw Java; nor have I. We keep the language, and the Friday prayer, and the way of building a boat high at both ends. It is enough to know yourself by.'),
      topic('eye|eyes|painted', 'So that she may see her road. You smile. The English smile also. But I have been thirty years at sea in boats with eyes, and I have never yet run upon a rock that the boat could have seen. That is all I say.'),
      topic('dondra|head|cape|devundara|temple', 'The Head of Dondra. The Sinhalese had a temple there once, to the god who guards this island, with a roof of gilded copper that ships steered by; the Portuguese pulled it down for the stone. Now there are a few pillars and a fishing village. Every boat that passes throws something into the sea for the god all the same: a coconut, a little rice. I am a Muslim, and I do not throw. But I do not laugh at the men who do.'),
      topic('dry country|ruhuna|yala|dangers|country|elephants', 'What is there in the dry country? Salt. Thorn. Elephants that come down to the lagoons at evening by fifties. Bears, in the fruit season. Inland, a holy place where every faith of this island goes on pilgrimage together and does not quarrel, which is its chief miracle. And not much water. Carry your own.'),
      topic('weather|monsoon|wind|sea|storm', 'From May the wind is in the south-west and this coast is all surf; I come to Galle then only when the salt-store is full and the Agent is shouting. From December it blows off the land, and my own coast is easy. In between, a week of glass. A sampan is light. She goes over the sea, not through it; but she must have somewhere to run to.'),
      topic('galle|master attendant|pilot|harbour', 'Galle is a good harbour with a bad door. The Master Attendant keeps a pilot-boat, and he is right to. — He is an angry man, that one; but he is angry at the rocks, not at people. I have known the other kind of port officer.'),
      topic('oemar|pawnbroker|baba|cousin', 'Baba Oemar, under the arch of the gate, is my mother’s cousin. When I am in Galle I eat at his house, and he tells me what my salt is worth before I sell it. He is never wrong, which is why he is rich and I am a boatman.'),
    ],
    fallback: ['I do not know. I know salt, wind and the road east.', 'Ask ashore. A boatman who talks about the land is only guessing.'],
    barks: [
      'draws a stitch tight, bites off the twine, and looks at the sky to the south-west.',
      'says a word to a boy on the sampan, who begins at once to bale.',
      'wets his thumb in the bay and tastes it, for no reason that he explains.',
    ],
    gifts: {
      coffee: { affinity: 2, text: 'Coffee. That is a gift for a man who must keep awake round Dondra. The boy shall boil it tonight, and your name will be said over the cup.' },
      betel_quid: { affinity: 1, text: 'I thank you. After the prayer.' },
    },
    react: { weapon: 'Not here. This is the Master Attendant’s jetty, and I must come back to it next month.', returning: 'Peace. The rice is not all aboard yet.', friend: 'Peace, friend. Come aboard and sit; the boy will make coffee.' },
    services: {
      transport: [
        { to: 'ruhuna_hambantota_quay', label: 'Hambantota, round Dondra Head', cost: 96, sea: true, if: { any: [{ minLevel: 23 }, { all: [{ questDone: 'galle_false_lights' }, { minLevel: 20 }] }] },
          blocked: '(He looks at you for a while, and then at the sky, as if the answer might be written there.) No. Where I go there is no fort to run to, and little water. I should only be carrying you to your burial, and the fare does not cover that. Come when you are harder. (Level 23; or level 20, once you have finished the Master Attendant’s business at Galle.)',
          msg: 'You pay your eight fanams and step down into the sampan among the rice-bags. She goes out through the channel on the ebb, and turns east. A wide bay passes, and a town at a river-mouth; at sunset the last point of the island slides by to the north of you, a low dark head with a few palms on it, and the crew throw a coconut into the wake without looking at their juragan. After that the land changes. By morning there is not a palm on it: only thorn, red rock, and a long white line of surf, with smoke going up here and there from fires you cannot see. On the second afternoon a headland stands out, and under its lee a half-moon of sand with boats lying stern-to. There is no jetty. You go over the side into four feet of warm water, and wade.' },
      ],
    },
    persona: 'A lean, sparing, devout Malay boat-master of Hambantota, grandson of a Javanese soldier brought by the Dutch. Carries Government salt west to Galle and rice back east. Watches the sky before he answers; dry, exact, tolerant of other men’s gods.',
    knowledge: [
      'His sampan carries passengers from Galle east to Hambantota for 8 fanams, landing them on the open beach.',
      'Salt is a Government monopoly, raked from the lewayas (salt lagoons) of the dry south-east.',
      'Boats passing Dondra Head make an offering to the sea for the god whose temple the Portuguese destroyed.',
      'The Malays of Hambantota descend from soldiers brought from Java by the Dutch.',
    ],
  },
  {
    id: 'travel_hambantota_patabendi', name: 'Davith Patabendi', short: 'a broad sun-blackened skipper with a tortoiseshell comb in his knot of grey hair', pronoun: 'he',
    keywords: ['davith', 'patabendi', 'skipper', 'master', 'boatman', 'dhoney', 'seaman'],
    desc: 'A broad, bow-legged man of fifty with a chest like a rice-mortar, burned nearly black, his grey hair drawn back in a knot and held with a comb of tortoiseshell. He is owner and master of a two-masted dhoney that lies with her stern to the beach, and he squats in the shade of her hull with his back against the planking, as if to feel through it whether she is content.',
    room: 'ruhuna_hambantota_quay', doing: 'is squatting in the shade of a dhoney’s hull, chewing betel and watching the salt go aboard sack by sack', faction: 'fishers',
    schedule: [
      { from: 4, to: 21, room: 'ruhuna_hambantota_quay' },
      { from: 21, to: 4, room: '', leave: 'Davith Patabendi spits red, gets up by stages, wades out to his dhoney and hauls himself in over the stern.', arrive: 'A lantern moves on one of the dhoneys, and her master comes wading ashore with his cloth kilted up, yawning enormously.' },
    ],
    greeting: [
      { text: 'Sit in the shade; there is room, and the hull is cool. You want Galle, or you want Trincomalee. Nobody waits on this beach for the pleasure of it. I am loading for whichever of them pays me first.' },
    ],
    topics: [
      topic('passage|dhoney|boat|voyage|ship', 'Two masts, an outrigger, forty years old and as tight as a drum. She has no name. The English writer wanted one for his book, and wrote down the Mary; let him. She knows who she is. I take salt west to Galle, or north to Trincomalee for the fleet: a man-of-war’s crew eats salt like a herd of cattle. Either way there is room on the sacks for a passenger who does not mind the smell of the bilge. (TRAVEL)'),
      topic('galle|west', 'West to Galle: eight fanams, a day and a night with this wind. Tangalle, Dondra, Matara, Weligama. You will have green on your right hand again by the first evening, and you will be surprised how you have missed it. (TRAVEL GALLE)'),
      topic('trincomalee|north|east coast|fleet', 'Trincomalee: a rix-dollar, and six days if we are lucky. That is the long road. East along the Yala shore, where there is no water and no people, only elephants walking on the sand; then out round the Basses; then north past Batticaloa, with the land low and the lagoons behind it. At the end there is a harbour that would hold every ship in the world, with a little town of soldiers beside it and a forest behind. (TRAVEL TRINCOMALEE)'),
      topic('basses|reef|reefs|rocks|wreck|danger', 'Two reefs, the Great and the Little, lying out in the sea off Yala where no reef has any business to be: miles from the land, awash, with the swell breaking on them in fine weather and nothing at all to show at night. The Portuguese named them, and left ships on them. So did the Dutch. I go outside both, by day, with a boy at the masthead, and I do not care who is in a hurry.'),
      topic('salt|writer|tally|government|agent', 'Every sack is the Government’s until the writer has made his mark for it, and after that it is mine to drown. He sits there under his umbrella from sunrise, that one, and he has never once miscounted in my favour. (He says this loudly, in the direction of the umbrella.)'),
      topic('patabendi|name|yourself|family|title|comb', 'Davith. Patabendi is the name of the house: one of my fathers was given a band of gold for his forehead by a king of Kotte, for some service at sea that nobody now remembers. We have kept the name and lost the gold. The comb is tortoiseshell. My wife says it is vanity, and she is right.'),
      topic('weather|monsoon|wind|sea|storm', 'This is the lee side when the south-west blows, which is why the salt is shipped from here at all. From December it is the other way about: the north-east wind comes down the whole length of the Bay of Bengal with nothing to stop it, and the east coast is no place for a sewn boat. Then I go west and only west, whatever the fleet may want.'),
      topic('elephants|yala|shore|country', 'You see them from the sea at evening, on the Yala sands: forty, fifty, with the calves in the middle, walking down to the lagoons as if they owned the island. They do own that part of it. Nobody has told them about the King of England.'),
      topic('sampans|malays|malay', 'The high-ended ones? The Malays’. They build them as their grandfathers did in Java, with never a pattern but the one in their heads. They are good seamen and quiet neighbours, and they pray five times a day, which is five times oftener than my crew.'),
    ],
    fallback: ['Who knows? Not a man who lives on salt-sacks.', 'Ask in the town, up the hill. They have opinions there; here we have only weather.'],
    barks: [
      'spits a red stream neatly between two sacks.',
      'shouts at the wading men to stow the salt further aft, and is ignored with great respect.',
      'lays his palm flat against the hull behind him, and leaves it there a moment.',
    ],
    gifts: {
      arrack: { affinity: 1, text: 'Arrack, on this beach, where a man sweats it out before he has swallowed it! Good. It goes under the stern-sheets, for the night off the Basses.' },
      toddy: { affinity: 1, text: 'Toddy! There is not a palm within a day of here to draw it from. You carried this a long way to give it to an old boatman, and he knows it.' },
      betel_quid: { affinity: 1, text: 'Ah. Sit, then; you are a person who knows how a conversation ought to begin.' },
    },
    react: { weapon: 'Put it up, child of somebody. The Malay guard is forty paces off, and they do not ask who began it.', returning: 'Back in the shade. Good; it is the only sensible place on this beach.', friend: 'Here, here, by me: this is the cool plank. I kept it.' },
    services: {
      transport: [
        { to: 'galle_quay', label: 'Galle, round Dondra Head', cost: 96, sea: true,
          msg: 'You pay your eight fanams and wade out to the dhoney with your bundle on your head. She hoists her mat sails to the land-breeze and stands west. The thorn country slides by, red and grey; then, at a low dark headland where the crew throw a handful of rice into the sea, the coast turns its corner, and the palms begin again as if they had never stopped. You sleep on salt. In the morning there is a river-mouth with a small fort; at noon a wide blue bay with an islet in it; and in the afternoon a pilot comes alongside and brings you in past a rock with a flagstaff, to a stone jetty under the wall of a great grey fort.' },
        { to: 'rajarata_trinco_quay', label: 'Trincomalee, up the east coast round the Basses', cost: 144, sea: true, if: { minLevel: 19 },
          blocked: '(He shakes his head slowly, and goes on chewing.) Six days in an open boat, and at the end of it a country of bears and dead cities. No. I carry salt there, not people who will need burying. (Level 19.)',
          msg: 'You pay your rix-dollar and wade out to the dhoney. For two days she runs east along a shore with no smoke on it: thorn, dunes, and once a line of elephants walking on the sand at sunset. On the third she stands far out to sea, and from the masthead a boy sings out for a patch of white water that seems to have nothing to do with any land; the old man watches it out of sight without a word. Then north, day after day, with a low green coast to port and the swell under her quarter. On the sixth morning she turns in between wooded headlands, and the sea goes suddenly as still as a tank. Hills close behind you. A frigate lies at anchor with her bowsprit over a road; and you step ashore on a quay of coral stone.' },
      ],
    },
    persona: 'A broad, slow-spoken, betel-chewing low-country Sinhalese dhoney-master of fifty, proud of an old family title and of an old boat. Carries Government salt from Hambantota west to Galle and north to Trincomalee. Cautious at sea, teasing ashore.',
    knowledge: [
      'His dhoney carries passengers from Hambantota west to Galle (8 fanams) and up the east coast to Trincomalee (1 rix-dollar).',
      'The Great and Little Basses are unmarked reefs miles off the Yala coast; careful masters pass outside them by daylight.',
      'The south-west monsoon (from May) makes Hambantota a lee; the north-east monsoon (from December) makes the east coast dangerous.',
    ],
  },
  {
    id: 'travel_trinco_tandel', name: 'Tandel Sinnathamby', short: 'a tall spare boat-master with gold studs in his ears', pronoun: 'he',
    keywords: ['tandel', 'sinnathamby', 'skipper', 'master', 'boat-master', 'boatman', 'thoni'],
    desc: 'A tall, spare man of forty-five, very upright, with three lines of ash across his forehead, gold studs in both ears and a white cloth girt up for work. He is tandel of a thoni from Valvettithurai in the north, a deep, sewn, two-masted vessel that makes the frigate’s boats look like toys, and he stands on the quay beside her watching his crew sleep, with an expression of settled disappointment.',
    room: 'rajarata_trinco_quay', doing: 'is standing on the quay with his arms folded, looking down at a crew asleep under their own boom', faction: 'jaffna',
    schedule: [
      { from: 4, to: 21, room: 'rajarata_trinco_quay' },
      { from: 21, to: 4, room: '', leave: 'The tandel steps down into his thoni, stirs one of the sleepers with his foot to keep the watch, and lies down in the place the man has warmed.', arrive: 'The tandel comes up on to the quay at first light, washes his face from a brass pot, and marks his forehead afresh with ash.' },
    ],
    greeting: [
      { text: 'Vanakkam. You are looking for a boat, and not a King’s boat, or you would be up at the dockyard with your hat in your hand. Mine goes south to Hambantota for salt, and north about to Jaffna. Which coast do you want?' },
    ],
    topics: [
      topic('passage|thoni|boat|voyage|ship', 'A thoni of Valvettithurai. My village builds them and sails them, and did so before any European knew that there was a Ceylon to come to: to the Coromandel, to Bengal, to the coast of Pegu for rice and teak. This one is small, for the island trade only. Even so she will carry six hundred bags, and you. (TRAVEL)'),
      topic('hambantota|south|salt', 'South to Hambantota: a rix-dollar, six days. Past Batticaloa, where the lagoon runs inland for thirty miles behind a bar of sand; then outside the two reefs they call the Basses; then west along a shore where nothing lives but elephants. A thirsty country at the end of it, all thorn and salt-pans. It is not for the newly come. (TRAVEL HAMBANTOTA)'),
      topic('jaffna|north|point pedro', 'North about to Jaffna: ten fanams, three days. Up the coast past Mullaitivu, round Point Pedro, which is the head of the island, and so west along the peninsula to the lagoon. I shall put you on the jetty under the fort. My own village we pass in the night; you will know it by the number of its lights, for nobody in Valvettithurai sleeps while a boat is out. (TRAVEL JAFFNA)'),
      topic('harbour|trincomalee|fleet|frigate|navy', 'The finest harbour God made, and for a hundred years the Europeans have been killing one another for the key of it: the Hollanders, the French, the English, and the French again. The English have it now and mean to keep it. For us it changes little. Whoever holds the fort needs rice, salt and firewood, and pays for them in silver, and argues about the price in a language we do not trouble to learn properly.'),
      topic('swami rock|temple|rock|pillars|siva', 'On the great rock over the sea there stood a temple of Siva with a thousand pillars; my grandmother’s grandmother could have told you who built it. The Portuguese threw it down the cliff, stone by stone, and made their fort of what was left. The pillars are in the sea still. And still, on certain days, the priest goes up among the English sentries with fruit and flowers, and makes the offering from the edge, and the soldiers let him. I will say that for them.'),
      topic('weather|monsoon|wind|sea|storm', 'This is the lee of the island from May to October: the south-west wind breaks its head on the mountains and reaches us as a breeze. Then the north-east comes, at the end of the year, and for three months this coast is all white, and only the inner harbour is quiet. In those months I lie here and scrape her bottom, and my crew grow fat, and I grow poor.'),
      topic('crew|sleep|sleeping|nephews', 'They are my sister’s sons, all four, and they can sleep on a rope. At sea I have no complaint of them. It is only harbours that ruin a sailor.'),
      topic('name|yourself|family|village|valvettithurai', 'Sinnathamby, which means the little brother; I was the youngest of seven, and five of us are tandels. In my village a boy is given a toy boat before he is given a name. They call me Tandel here as they would call another man Captain: it means the one who is blamed.'),
      topic('ash|forehead|faith', 'The ash is Siva’s. It is put on each morning to remind a man what he will come to, and that he had better steer straight in the meantime. A seaman needs the reminder less than most; the sea says the same thing daily.'),
      topic('widow|chandler|dutch lady|warehouse', 'The Dutch lady? I have dealt with her for twelve years, and neither of us has yet been cheated or thanked. That is what I call an honest house.'),
    ],
    fallback: ['That I do not know, and I do not guess. Guessing drowns people.', 'Ask in the pettah. On the quay we know the price of salt and the hour of the tide.'],
    barks: [
      'looks at his sleeping crew, then at the sun, and draws a long breath through his nose.',
      'tests a mooring-rope with his foot.',
      'says four quiet words in Tamil; one sleeper, without opening his eyes, moves his leg out of the bilge.',
    ],
    gifts: {
      betel_quid: { affinity: 1, text: 'Thank you. (He tucks it into his cheek, and for a moment looks almost content.)' },
      tobacco_leaf: { affinity: 1, text: 'Leaf! Not Jaffna leaf, but I shall not be rude about another country’s tobacco while I am smoking it.' },
      jaggery: { affinity: 1, text: 'For the boys, then. They will wake for jaggery. I have known them wake for nothing else.' },
    },
    react: { weapon: 'Not on this quay. There are forty marines within call, and they have wanted something to do for a month.', returning: 'Vanakkam. The wind has not changed, and nor have I.', friend: 'Vanakkam, vanakkam. Come down into the boat; it is cooler, and there is buttermilk.' },
    services: {
      transport: [
        { to: 'ruhuna_hambantota_quay', label: 'Hambantota, down the east coast round the Basses', cost: 144, sea: true, if: { minLevel: 23 },
          blocked: '(He considers you from head to foot, without hurry and without unkindness.) No. Six days of sea, and then a shore where the wells are bitter and the elephants hold the road. I have put people ashore there who were not ready, and I heard afterwards what became of them. Not again. (Level 23.)',
          msg: 'You pay your rix-dollar and step down into the thoni. She works out between the headlands on the last of the land-wind, and turns south. For three days a low green coast goes by to starboard, with lagoons shining behind it and now and then the smoke of a village. Then the tandel takes her far out, and for a whole afternoon everybody on board watches a patch of broken water that has no land near it, until it is safely astern. After that the shore is a different shore: dunes and grey thorn, without a hut. On the sixth day a headland lifts, with white heaps along the lagoon behind it that are not sand. She lets go her anchor in four feet of water off a half-moon beach, and you go over the side and wade.' },
        { to: 'north_jaffna_quay', label: 'Jaffna, north about by Point Pedro', cost: 120, sea: true,
          msg: 'You pay your ten fanams and step down into the thoni. She goes north along a coast of forest and long empty beaches, past one small fort with a flag on it and nothing else for a day on either side. On the second night she rounds the head of the island; the tandel points with his chin at a long scatter of lights on the shore, says the name of his village, and nothing more. Then west, with the palmyras standing up along the land like the teeth of a comb. On the third day the sea shoals to green and then to yellow, low islands open one behind another, and she feels her way in on the flood, past a little fort on a rock in mid-channel, to a stone jetty under a rampart, where boats lie about on the mud like stranded fish.' },
      ],
    },
    persona: 'A tall, austere, dryly humorous Tamil thoni-master from Valvettithurai on the Jaffna coast, a devout Saivite. Carries salt, rice and passengers between Trincomalee, Hambantota and Jaffna. Exasperated by his sleeping nephews; respects exact dealing above friendliness.',
    knowledge: [
      'His thoni carries passengers from Trincomalee south to Hambantota (1 rix-dollar) and north about to Jaffna (10 fanams).',
      'Trincomalee’s harbour has been fought over by the Dutch, French and English; the English have held it since 1795.',
      'The Portuguese destroyed the temple of Siva on the Swami Rock; offerings are still made from the cliff.',
      'The north-east monsoon, from the end of the year, closes the east coast to small craft.',
    ],
  },
  {
    id: 'travel_jaffna_owner', name: 'Sivakami Ammal', short: 'a small upright old woman in the plain white of a widow', pronoun: 'she',
    keywords: ['sivakami', 'ammal', 'owner', 'widow', 'woman', 'lady', 'shipowner'],
    desc: 'A small, very upright woman of sixty in the plain white cloth of a widow, without one ornament, her white hair drawn tightly back. She sits on a folding stool at the head of the jetty, under a palm-leaf umbrella held by a grandson, with a bundle of ola accounts in her lap and an iron style in her fingers. Two of the dhonis lying off the jetty are hers. So, it is understood, are the men in them.',
    room: 'north_jaffna_quay', doing: 'is sitting on a stool at the head of the jetty under a palm-leaf umbrella, scratching figures on a strip of ola with an iron style', faction: 'jaffna',
    schedule: [
      { from: 5, to: 19, room: 'north_jaffna_quay' },
      { from: 19, to: 5, room: '', leave: 'Sivakami Ammal ties up her bundle of accounts, says a word to the men in the dhonis that makes them all look busier, and goes away through the sally-port with her grandson carrying the stool.', arrive: 'A boy comes out of the sally-port with a stool and an umbrella; and behind him, at her own pace, Sivakami Ammal.' },
    ],
    greeting: [
      { text: 'Come under the umbrella; the sun on this jetty is not a thing to stand talking in. — Now. Two of those dhonis are mine: the one with the green sternpost goes east about to Trincomalee, and the other down the coast to Mannar. You will wish to know the fares. Everybody does, and then they wish to argue. I do not argue.' },
    ],
    topics: [
      topic('passage|dhoni|dhonis|boats|fares|voyage', 'Two boats; two tindals, both my late husband’s kinsmen, both honest because I keep the accounts. To Trincomalee, ten fanams. To Mannar, six. You pay me, here; my tindal is told; you go aboard. Nobody pays on the water. On the water a fare has a way of becoming a different fare. (TRAVEL)'),
      topic('trincomalee|east|point pedro', 'East about: out by Kayts, along the north shore, round Point Pedro and down the other coast to the great harbour. Three days. There is deep water at Trincomalee and a deep purse, the King of England’s; my rice goes there, and my palmyra timber, and comes back as silver. The country behind that town is forest, tanks without villages, and old cities with trees growing through them. See that you are fit for it. (TRAVEL TRINCOMALEE)'),
      topic('mannar|south|pearl|pilgrims', 'Down the lagoon and the coast to Mannar: a day and a night, in water so shallow that my tindal could wade and push. Pilgrims go that way for the crossing to Rameswaram; and in a fishery year every man in Jaffna who can borrow ten rix-dollars goes to gamble them on oysters. I send the boat full, and it comes back full of men who have learned something. (TRAVEL MANNAR)'),
      topic('widow|husband|owner|property|dowry|custom|law', 'You are wondering how a woman comes to own boats. In this country what a wife brings to her marriage is hers, and stays hers: land, jewels, or two dhonis from her father’s yard. It is the custom of the land. The Hollanders wrote it all down in a book ninety years ago and called it a law, as though they had thought of it. My husband sailed the boats while he lived. I owned them. It was a good arrangement, and I miss him at every tide.'),
      topic('accounts|ola|style|ledger|leaf', 'Palm leaf and an iron point. It does not blot, it does not burn easily, and white ants dislike it. The Collector’s clerks use paper, and every monsoon they lose a year of revenue to the damp. I have my father’s accounts back to the year of the great storm, and can tell you what a bag of paddy fetched on any day in them.'),
      topic('tobacco|palmyra|trade|cargo|rice', 'Jaffna tobacco, which the King of Travancore buys by the shipload; palmyra rafters, that no white ant will touch; and in a bad year I bring rice from the Coast, because this soil is too thin to feed us all. Everything this peninsula eats or sells crosses water. That is why a dhoni is worth more here than a rice-field.'),
      topic('lagoon|shallow|islands|kayts|delft', 'Shallow enough that a man may wade to the nearest island at low water with his cloth dry. The boats are built for it: flat in the floor, and sewn, so that they sit on the mud without hurt. The big thonis lie out at Kayts, where the channel is. If it is boat-building you want to see, go there; the shore is all ribs and adzes.'),
      topic('name|yourself|family|grandson|boy', 'Sivakami. Ammal is what people add when they are being polite to an old woman with money. That is my grandson holding the umbrella. He is learning the business; by which I mean that he is learning to keep still for six hours, which is half of it.'),
      topic('english|dutch|collector|government|duties', 'I have paid the Hollanders’ duties, then the Madras Company’s, and now the King’s. The Hollanders counted every leaf of tobacco and were civil. The Madras gentlemen sent renters who counted nothing and took what they liked. These new ones seem inclined to count again. I prefer to be counted; it is cheaper than being guessed at.'),
    ],
    fallback: ['That is not in my accounts, so I have no opinion on it.', 'Ask in the pettah. I deal in boats, and in what goes in them.'],
    barks: [
      'scratches a figure on her leaf, considers it, and scratches a smaller one beside it.',
      'says something short to the boy, who straightens the umbrella by an inch.',
      'looks out at her two dhonis as a general looks at two regiments.',
    ],
    gifts: {
      mango: { affinity: 1, text: 'A mango, and a ripe one. The boy shall have half, for holding still. No: he shall have the stone. I had forgotten how I like these.' },
      sandalwood_paste: { affinity: 2, text: 'Sandal-paste. That goes to the temple this evening, and your name shall be said when it is given. I do not forget a courtesy; I enter it.' },
    },
    react: { weapon: 'Put that away. I have buried a husband and outlasted three governments; I am not to be hurried by ironmongery.', returning: 'You again. Good; come under the umbrella. The fares are as they were.', friend: 'Ah, it is you. Boy, move: let our friend have the shade. Have you eaten? Truly eaten?' },
    services: {
      transport: [
        { to: 'rajarata_trinco_quay', label: 'Trincomalee, east about by Point Pedro', cost: 120, sea: true, if: { minLevel: 19 },
          blocked: '(She looks at you over her leaf for some time.) No. I have sent that boat to Trincomalee two hundred times and never yet had a passenger die of the country behind it, and you shall not be the first; it is bad for the name of a house. Go and grow. (Level 19.)',
          msg: 'You pay your ten fanams into her hand; she makes a scratch on her leaf, and a man in the green-sterned dhoni lifts one finger. You wade out to her. She drops down the lagoon on the ebb, threads the islands, and takes the open sea along a shore ruled with palmyras. Round the head of the island the swell changes: longer, and from the east. Then south for two days, off beaches where no smoke rises and the forest comes down to the sand. On the third morning she turns in between wooded headlands, and the sea goes as still as a well. Hills close behind you; a frigate lies at anchor with her bowsprit over a road; and the tindal puts you ashore on a quay of coral stone, and asks you to tell the old lady that he did.' },
        { to: 'north_mannar_quay', label: 'Mannar, down the lagoon and the coast', cost: 72, sea: true,
          msg: 'You pay your six fanams into her hand; she makes a scratch on her leaf, and a man in the second dhoni lifts one finger. You wade out to her. All day she slides south over water the colour of weak tea, so shallow that the steersman reads the bottom like a road, and twice sends a boy over the side to walk ahead of her. The land is a line of mangrove with white birds in it. You sleep at anchor, with the sea lapping an arm’s length from your ear; and in the forenoon a flat island rises, a square fort at the edge of a channel, and a quay of coral-stone where sewn boats lie two and three deep.' },
      ],
    },
    persona: 'A small, formidable, exact Tamil widow of sixty who owns two passage dhonis at Jaffna in her own right and keeps their accounts on palm leaf. Does not bargain, misses nothing, and is kinder than she lets appear. She sells the passages; her two tindals sail the boats.',
    knowledge: [
      'Her dhonis carry passengers from Jaffna east about to Trincomalee (10 fanams) and down the coast to Mannar (6 fanams).',
      'By the custom of Jaffna, which the Dutch wrote down as law, what a wife brings to her marriage remains her own property.',
      'Jaffna exports tobacco to Travancore and palmyra timber, and must import rice in bad years.',
      'The Jaffna lagoon is very shallow; large vessels lie at Kayts.',
    ],
  },
  {
    id: 'travel_mannar_skipper', name: 'Muttu Karuppan', short: 'a wiry bright-eyed skipper with sandal-paste on his forehead', pronoun: 'he',
    keywords: ['muttu', 'karuppan', 'skipper', 'master', 'boatman', 'pilot', 'pamban'],
    desc: 'A wiry, quick, bright-eyed man of forty, bare to the waist, with a smear of sandal-paste on his forehead and the thick, scarred shins of one who has spent his life climbing in and out of boats. He is master of a square-sterned craft from the Coromandel side, with a shrine no bigger than a bird-cage in her stern-sheets, where a lamp burns before a small black image and a scrap of green cloth. He talks fast, and laughs before he has finished.',
    room: 'north_mannar_quay', doing: 'is sitting on the square stern of a Coromandel boat, trimming the wick of a little lamp in her stern-shrine', faction: 'merchants',
    schedule: [
      { from: 4, to: 21, room: 'north_mannar_quay' },
      { from: 21, to: 4, room: '', leave: 'Muttu Karuppan fills the lamp in his stern-shrine for the night, shields it with a pot, and curls up beside it on a coil of rope.', arrive: 'On the Coromandel boat a man sits up beside the stern-lamp, stretches until his joints crack, and begins to sing under his breath while he rolls up his mat.' },
    ],
    greeting: [
      { text: 'Come, come, do not stand there counting my planks; she has enough. You want Jaffna? Colombo? I go to both with the same cloth, and whichever I reach first pays less for it. A passenger is welcome: a passenger weighs less than a bale, and can be handed a baling-scoop.' },
    ],
    topics: [
      topic('passage|boat|craft|voyage|ship', 'She is from Pamban, over the water, where the bridge of sand is cut by a channel just wide enough for an honest boat. Square in the stern, deep in the belly, and she carries eight hundred pieces of cloth without wetting one. I work down this coast with the cloth, and back up it with areca and chanks. Where I am going, you may come. (TRAVEL)'),
      topic('jaffna|north', 'Jaffna: six fanams, a day and a night, inside the shoals the whole way. The water is so thin there that I keep a boy to walk ahead of the boat. A town of gardens behind a coral wall; they buy my red cloth, and sell me tobacco strong enough to stun a bullock. (TRAVEL JAFFNA)'),
      topic('colombo|south', 'Colombo: nine fanams, four days. Past the pearl banks and the long sand-spit, by Chilaw and Negombo, with the palms thicker every hour, until you would say the land was all one garden. There is no harbour. They will fetch you ashore in a lighter, through the surf. The Governor lives there, and all the people who want something from him. (TRAVEL COLOMBO)'),
      topic('shrine|lamp|image|green|nagore|saint|faith|gods', 'The image is Murugan’s, the god with the spear, whom my people have prayed to since there were people. The green cloth is from the tomb of the saint at Nagore, who was a Muslim and a holy man, and who has pulled more sailors out of the sea than any admiral. Hindus, Muslims, Christians: on our coast everybody who goes afloat sends him something. A careful man insures his boat in two houses.'),
      topic('bridge|adam|rama|shoals|strait|sandbanks', 'From the end of this island to the end of ours the sea is barred with sand, bank after bank, like stepping-stones. We say that Rama’s army built it, to cross to Lanka and bring back Sita; the Muslims say that the father of all men walked over it out of Paradise. I do not dispute with anybody. I only know where the two channels are, and which of them has moved since last year.'),
      topic('pilgrims|temple|rameswaram|bundles', 'Those on the bundles? For Rameswaram, where Rama himself set up the lingam of Siva, and washed away the sin of his war. They come the length of this island on foot, old people, to bathe there once. I carry them over when I am going home, and I do not charge the old ones. That is not kindness; it is fear. I should not care to meet that god with their fares in my waist-cloth.'),
      topic('cloth|trade|cargo|chanks|areca', 'Red cloth from Madura; blue from Pulicat; fine white from the weavers of the Tinnevelly country. Ceylon grows no cotton worth the name, and so every back in this island is covered from the Coast. Going home I take areca, which the whole of India chews, and chanks for the bangle-cutters of Bengal. Tell me what other trade is paid at both ends.'),
      topic('customs|clerk|duty|spike|peon', 'The clerk under the umbrella? We are old friends. He counts my bales and I count his mistakes. The peon with the spike smells for cinnamon, which is the Government’s alone, and ruin to carry; as if any man would look for cinnamon in this desert. But it is written in his orders, and so he smells.'),
      topic('weather|monsoon|wind|sea|storm', 'This gulf is a bowl of soup. When the south-west blows it slops over on our side; when the north-east blows it slops over on yours. In the still weeks between, they hold the pearl fishery, and I stay away: there are three hundred boats on the banks then, and not one of them is looking where it goes.'),
      topic('name|yourself|family|pamban|home|father', 'Muttu Karuppan, of Pamban. My father kept the channel there: when a strange vessel came to the bridge he went out and took her through, and was paid in whatever she carried. I learned the banks sitting between his knees. There is a wife at home, and a son who wants to be a clerk. A clerk! In a house where nobody has been dry for six generations.'),
    ],
    fallback: ['Ha! You ask the wrong fish. I know cloth, sand and salt water.', 'That I cannot tell you; and I am a man who likes telling, so you may believe it.'],
    barks: [
      'sings two lines of something quick, under his breath, and laughs at the end of it by himself.',
      'pinches the wick of his little stern-lamp and shields the flame with his hand until it steadies.',
      'shouts a price across the quay at nobody in particular, and is answered from three boats.',
    ],
    gifts: {
      coconut_oil: { affinity: 2, text: 'Oil! For the lamp. The god and the saint shall share it, and I shall tell them both whose it was. You will have a fair wind for a month; I do not say from which of them.' },
      betel_quid: { affinity: 1, text: 'Ah, good, good. Sit on the bales. Now we can talk properly.' },
      jaggery: { affinity: 1, text: 'Sweet! My boy who walks ahead of the boat will follow you home for this. Do not let him.' },
    },
    react: { weapon: 'Ayyo! Put it away, put it away. The fort is two hundred paces off, and the sepoys are bored.', returning: 'Back again! Good, good. The cloth is not all sold, and so neither am I gone.', friend: 'Here is my friend! Come aboard; mind the lamp. Sit on the bales: the blue ones, they are softer.' },
    services: {
      transport: [
        { to: 'north_jaffna_quay', label: 'Jaffna, up the coast inside the shoals', cost: 72, sea: true,
          msg: 'You pay your six fanams and step down among the bales. The boat is poled off the quay, hoists one tall brown sail, and goes north over water the colour of a horse-pond, with a boy in the bow sounding all the way with a marked bamboo. Mangrove; white birds; a fishing-stake; mangrove again. At dusk the skipper lights the lamp in the stern, and steers by it or in spite of it all night. In the morning low islands stand about you with palmyras on them, a little fort on a rock goes by in mid-channel, and the boat grounds softly beside a stone jetty under a rampart, among others that lie about on the mud like stranded fish.' },
        { to: 'colombo_wharf', label: 'Colombo, down the west coast', cost: 108, sea: true,
          msg: 'You pay your nine fanams and step down among the bales. For a day the boat runs south over pale water, past a bluff where a house with pillars is being built in the middle of nothing at all. Then comes a sand-spit that goes on for forty miles; then palms, thin at first, and then a wall of them. You are wet for four days and sunburned for three, and you learn the words of a song about a girl in Tuticorin whether you wish to or not. On the last evening a flagstaff stands up over the trees, great ships lie at anchor in an open roadstead, and a lighter full of singing oarsmen takes you off, through the surf, to a stone jetty under a fort wall.' },
      ],
    },
    persona: 'A wiry, quick, laughing Tamil boat-master of forty from Pamban on the Indian side of the strait, son of a channel pilot. Trades Coromandel cloth down the Ceylon coast and takes areca and chanks home. A Hindu who also honours the Muslim saint of Nagore, as seafarers of his coast do. Generous, talkative, shrewd.',
    knowledge: [
      'His boat carries passengers from Mannar north to Jaffna (6 fanams) and south to Colombo (9 fanams).',
      'A chain of sandbanks, Adam’s Bridge or Rama’s Bridge, closes the sea between Mannar and the Indian coast, with only narrow channels.',
      'Pilgrims wait at Mannar for a wind across to the temple of Rameswaram.',
      'Ceylon’s cloth comes from the Coromandel coast; areca and chank shells go back.',
    ],
  },

  // ── The yathra of Dodanduwa: once the coast has built her (the project galle_yathra), she calls at every port in the ring ──
  {
    id: 'travel_yathra_malimi', name: 'Abaran Malimi', short: 'a long-limbed weathered man with pale far-sighted eyes', pronoun: 'he',
    keywords: ['abaran', 'malimi', 'pilot', 'navigator', 'master', 'captain', 'seaman'],
    desc: 'A long-limbed, weathered man of fifty with pale, far-sighted eyes that never quite settle on anything nearer than a mile. He has taken other men’s ships to the Maldives and the Coromandel by the stars, the swell and the flight of birds, and has brought every one of them home. He is to have the yathra of Dodanduwa, by the word of the man who builds her; and whether she is on the slip or on the water, he is never far from her.',
    room: 'galle_hikkaduwa', doing: [
      { if: { worldFlag: 'galle_yathra_built' }, text: 'is sitting on the sand with his arms round his knees, watching the yathra swing to her moorings as a man watches his own child asleep' },
      { text: 'is sitting on a palm log beside the slip, watching the shipwrights as a hungry man watches a cook' },
    ],
    faction: 'fishers',
    schedule: [
      { from: 5, to: 20, room: 'galle_hikkaduwa' },
      { from: 20, to: 5, room: '', leave: 'The long-limbed pilot gets up, looks once round the whole horizon as if to make sure of it, and walks away up the beach.', arrive: 'The pilot comes down the beach before sunrise, and stands a while with his face to the sea-wind, reading it.' },
    ],
    greeting: [
      { if: { worldFlag: 'galle_yathra_built' }, text: 'You have come about the ship. Everybody on this coast has come about the ship. She goes round the island now, port by port, with whatever the coast has to send; and a traveller who can pay may go with her. Name the port.' },
      { text: 'You are looking at a pilot without a ship. The Baas has promised me the steering of her; and so I sit, and watch him build, and eat my brother’s rice, and am called captain by small boys. If you want to shorten my waiting, carry him planks. (PROJECTS)' },
    ],
    topics: [
      topic('yathra|ship|passage|voyage', [
        { if: { worldFlag: 'galle_yathra_built' }, text: 'Fifty feet; two masts; an outrigger the length of a canoe; not one nail. She lies closer to the wind than anything the English have in these waters, and she takes the ground without harm, which their brigs cannot. I take her round the island with the coast’s cargo: Colombo, Mannar, Jaffna, Trincomalee, Hambantota, and home. One ship, and you need change nowhere. (TRAVEL)' },
        { text: 'When she floats she will go round the whole island, port by port, and whoever sails in her will need no other boat. But a ship is planks, timber, rope, canvas, oil and a great many days of work, and the Baas has more of the last than of the others. Until then I can take you nowhere. (PROJECTS, to see what she still wants.)' },
      ]),
      topic('malimi|pilot|stars|navigation|birds|swell', 'Malimi: the one who knows the road where there is no road. By night I have the stars, each rising in its own place. By day, the swell, which keeps its direction when the wind has lost its head; and near land, the birds. A tern with a fish in its beak is flying home, and will show you the way there for nothing. The English officers have a brass thing and a book of numbers. On a cloudy night they come and ask me, and I am polite about it.'),
      topic('maldives|coromandel|voyages|bengal', 'To the Maldives for cowries and dried bonito: seven days out with the wind on the beam, and at the end a thousand islands so low that you smell them before you see them. To the Coromandel for cloth. Once to Bengal, with salt, in a ship so old that we pumped her the whole way and sold her for firewood at Calcutta. I walked home, or so it felt.'),
      topic('ports|colombo|mannar|jaffna|trincomalee|hambantota|island', 'Colombo you know, or should. Hambantota is salt and thorn: go there hardened. Trincomalee is the King’s harbour, with dead cities in the forest behind it. Jaffna is a garden behind a coral wall, and Mannar is the gate of the pearl banks. I will not land anybody in a country that will kill them in the first week. I should have to bring the news back to this beach.'),
      topic('odiris|baas|shipwright|builder', 'He talks to the timber. I have seen him put his ear to a plank, and reject it. I do not laugh: I talk to the sea, and it has answered me oftener than most men do. Between the two of us she is a ship that has been listened to.'),
      topic('weather|monsoon|wind|sea|storm', 'From May this is a lee shore, and a ship lying off this beach must have good ground-tackle and a master who sleeps lightly. In those months I go east about, into the island’s shadow. From December it is the east coast that is white, and I go west about. The island is round, friend: there is always one side of it where the wind is behind you.'),
      topic('name|yourself|family|brother', 'Abaran. My brother has the coconut garden behind the kilns, and a low opinion of the sea: it took our father, and two of our uncles. He is quite right about it. I go all the same. Somebody in every family must be the fool, and I was the tall one.'),
    ],
    fallback: ['That lies inland, and inland I am as lost as any other man.', 'Ask the Baas. If it is made of wood he knows it; if it is made of water, come back to me.'],
    barks: [
      'looks slowly round the whole horizon, missing nothing and remarking on nothing.',
      'holds up a wetted finger, nods as if the wind had confirmed something, and goes back to his watching.',
      'follows a tern with his eyes until it is out of sight, and then a little longer.',
    ],
    gifts: {
      betel_quid: { affinity: 1, text: 'I thank you. A man who waits needs something to do with his teeth.' },
      jaggery: { affinity: 1, text: 'Jaggery. My mother put a lump of this in my cloth the first time I went to sea, and I have not sailed without one since. This shall be the next.' },
    },
    react: { weapon: 'Put it up. I have watched a waterspout walk across a fleet; a blade does not make my heart beat any faster.', returning: 'You are back. So is the tide; I trust you both.', friend: 'Here is a friend of the ship. Sit by me, and we will look at her together: it is the best work I know.' },
    services: {
      transport: [
        { to: 'colombo_wharf', label: 'Colombo, north up the palm coast', cost: 48, sea: true, if: { worldFlag: 'galle_yathra_built' },
          blocked: '(He nods toward the slip.) In what? There is the ship: a keel, some ribs, and the Baas’s good intentions. When she floats, ask me again. (The yathra of Dodanduwa must be built first: PROJECTS.)',
          msg: 'You pay your four fanams and are paddled out on a raft to the yathra. She slips her moorings at dusk and stands north with the land-wind, her outrigger hissing through the water like a second ship keeping company. You sleep on deck under a spare sail. By the next noon the flagstaff of Colombo is lifting over the palms, and a lighter comes off through the surf to take you to the stone jetty under the fort wall.' },
        { to: 'north_mannar_quay', label: 'Mannar, west about by the pearl banks', cost: 144, sea: true, if: { all: [{ worldFlag: 'galle_yathra_built' }, { any: [{ hasItem: 'travel_pass' }, { minLevel: 11 }] }] },
          blocked: [
            { if: { notWorldFlag: 'galle_yathra_built' }, text: '(He nods toward the slip.) In what? There is the ship: a keel, some ribs, and the Baas’s good intentions. When she floats, ask me again. (The yathra of Dodanduwa must be built first: PROJECTS.)' },
            { text: '(His eyes come back from the horizon and rest on you, which they seldom do on anything.) Mannar is sand and thirst, and you have the look of the wet coast on you still. I will take you when I need not wonder what became of you. (Level 11, or a travel pass.)' },
          ],
          msg: 'You pay your rix-dollar and are paddled out on a raft to the yathra. She stands north for three days: past the roadstead of Colombo without stopping, past a sand-spit forty miles long, into pale water where the pilot stands in the bow himself and reads the bottom. Twice she touches, sighs, and slides on; a ship with nails in her would have stayed there. On the fourth morning there is a flat island, a square fort at the edge of a channel, and a quay of coral-stone where sewn boats lie two and three deep; and every man on it stops work to look at her.' },
        { to: 'north_jaffna_quay', label: 'Jaffna, west about through the Mannar channel', cost: 192, sea: true, if: { all: [{ worldFlag: 'galle_yathra_built' }, { any: [{ hasItem: 'travel_pass' }, { minLevel: 11 }] }] },
          blocked: [
            { if: { notWorldFlag: 'galle_yathra_built' }, text: '(He nods toward the slip.) In what? There is the ship: a keel, some ribs, and the Baas’s good intentions. When she floats, ask me again. (The yathra of Dodanduwa must be built first: PROJECTS.)' },
            { text: '(His eyes come back from the horizon and rest on you, which they seldom do on anything.) Jaffna is a long way from anybody who knows your name. I will take you when I need not wonder what became of you. (Level 11, or a travel pass.)' },
          ],
          msg: 'You pay your rix-dollar and four fanams and are paddled out on a raft to the yathra. Five days she goes north: the palms thin and stop, the water pales, and at a flat island with a fort she creeps through a channel that the pilot seems to find by smell. Beyond it the sea is a sheet of yellow glass with islands laid on it. She anchors in the deep water by a boat-builders’ shore, where every adze on the beach stops to look at her, and a passage-boat brings you over the shallows to a stone jetty under a rampart.' },
        { to: 'rajarata_trinco_quay', label: 'Trincomalee, east about round the Basses', cost: 168, sea: true, if: { all: [{ worldFlag: 'galle_yathra_built' }, { minLevel: 19 }] },
          blocked: [
            { if: { notWorldFlag: 'galle_yathra_built' }, text: '(He nods toward the slip.) In what? There is the ship: a keel, some ribs, and the Baas’s good intentions. When she floats, ask me again. (The yathra of Dodanduwa must be built first: PROJECTS.)' },
            { text: '(He shakes his head, gently.) Behind Trincomalee there is nothing but forest and the dead, for a hundred miles. The harbour is safe; it is the first step out of it that I am thinking of. Not yet. (Level 19.)' },
          ],
          msg: 'You pay your rix-dollar and two fanams and are paddled out on a raft to the yathra. She goes east about: round the last head of the island, where the pilot throws a coconut into the sea himself and does not explain it; along a shore of thorn with no smoke on it; and far out round a patch of broken water, with a man at each masthead. Then north for three days, the swell under her quarter and the outrigger flying. On the sixth morning she turns in between wooded headlands, and the sea goes as still as a tank. A frigate’s whole watch comes to the rail to stare at her as she passes, and she puts you ashore on a quay of coral stone.' },
        { to: 'ruhuna_hambantota_quay', label: 'Hambantota, round Dondra Head', cost: 84, sea: true, if: { all: [{ worldFlag: 'galle_yathra_built' }, { any: [{ minLevel: 23 }, { all: [{ questDone: 'galle_false_lights' }, { minLevel: 20 }] }] }] },
          blocked: [
            { if: { notWorldFlag: 'galle_yathra_built' }, text: '(He nods toward the slip.) In what? There is the ship: a keel, some ribs, and the Baas’s good intentions. When she floats, ask me again. (The yathra of Dodanduwa must be built first: PROJECTS.)' },
            { text: '(He shakes his head, gently.) The dry country gives nothing away: not water, not shade, not a second chance. I have carried the news of too many travellers back to this beach. Not yet. (Level 23; or level 20, once you have finished the Master Attendant’s business at Galle.)' },
          ],
          msg: 'You pay your seven fanams and are paddled out on a raft to the yathra. She stands south and then east, past the bay of Galle and round the last head of the island, where the pilot throws a coconut into the sea himself and does not explain it. The palms end. For a day there is thorn and red rock; then a headland, a half-moon of sand, and salt-boats lying stern-to. She anchors off in deep water, and a sampan with painted eyes takes you in until you can go over the side and wade.' },
      ],
    },
    persona: 'A long-limbed, quiet, far-sighted Sinhalese sea-pilot of Dodanduwa who navigates by stars, swell and birds. Before the yathra is built he waits beside the slip with a dry patience; afterwards he is her master and takes her round the island. Gentle, fatalistic, quietly proud.',
    knowledge: [
      'Until the yathra of Dodanduwa has been built he has no ship and can carry nobody.',
      'Once she is built, the yathra carries passengers from Dodanduwa to Colombo, Mannar, Jaffna, Trincomalee and Hambantota.',
      'He steers by the rising and setting stars, the direction of the swell and the flight of birds.',
    ],
  },
];

export const pack: ContentPack = { npcs: travellers };
