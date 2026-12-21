import type { ContentPack, RegionDef, RoomDef } from '../../engine/types';
import { colomboItems, colomboQuests } from './colombo_quests';
import { colomboFolk } from './colombo_folk';
import { colomboPeople } from './colombo_people';
import { colomboVillagers } from './colombo_villagers';

/**
 * Colombo, 1802: the fort, the Pettah, and the gardens, lake and fishing villages around
 * them. This is where every new arrival comes ashore, so it is the gentlest country on the
 * island and the place where every trade can be begun.
 */

const region: RegionDef = {
  id: 'colombo',
  name: 'Colombo',
  desc: 'The seat of His Majesty’s new Crown colony: a Dutch-built fort on a rocky point, a crowded native town beside it, and beyond them cinnamon gardens, coconut groves and a wide lake.',
  level: [1, 5],
  climate: 'wet',
  faction: 'crown',
  infirmary: 'colombo_hospital',
  ambient: [
    'Crows quarrel on the roof-ridges.',
    'A bullock cart grinds past, its driver asleep on the pole.',
    'The sea wind brings a smell of salt, coir and drying fish.',
    'Somewhere a regimental fife is practising the same eight bars over and over.',
    'A palanquin goes by at a trot, its four bearers grunting in rhythm.',
    'A water-carrier passes with two brass pots swinging from a yoke.',
    'From the fort comes the flat thud of a signal gun, and a cloud of crows goes up.',
  ],
};

const rooms: RoomDef[] = [
  // ─────────────────────────────── The harbour ───────────────────────────────
  {
    id: 'colombo_wharf', region: 'colombo', title: 'The Landing Wharf', terrain: 'town', flags: ['safe'], fish: 'harbour', xy: [0, 0],
    desc: 'A stone jetty runs out from the foot of the fort wall into water the colour of jade. There is no proper harbour here, only an open roadstead: the ships lie at anchor half a mile out, and everything (pepper, cinnamon, governors) comes ashore in flat-bottomed lighters rowed by singing boatmen. Coolies trot past under bales. Small fish dimple the surface, and a man with a line could fill a basket. To the south the Water Gate leads into the fort; the customs house stands to the east, a rampart walk climbs to the west, and a lane of old Dutch warehouses runs north along the shore.',
    descNight: 'The jetty is quiet under the stars, the lighters drawn up and the riding lights of the ships swinging far out on the dark water. A lantern burns at the Water Gate to the south. The customs house to the east is shuttered; the rampart walk climbs to the west, and the warehouse lane runs north.',
    exits: { north: 'colombo_godowns', south: 'colombo_water_gate', east: 'colombo_customs', west: 'colombo_rampart' },
    details: {
      ships: 'Two East Indiamen, a country brig from the Coromandel coast and a clutter of Maldivian buggalows ride at anchor in the roads.',
      lighters: 'Broad, heavy boats, tarred black. Each needs eight men at the oars and a ninth to shout at them.',
      wall: 'The fort wall is of dark laterite blocks, patched with newer British mortar. The Dutch arms over the gate have been chiselled flat.',
      coolies: 'They carry on their heads loads you would hesitate to lift off the ground.',
    },
    features: [
      { id: 'notice_board', name: 'notice board', keywords: ['board', 'notices', 'notice', 'proclamation'],
        desc: 'A board nailed up beside the gate, thick with paper: proclamations in English, Dutch, Sinhala and Tamil.',
        read: 'BY HIS EXCELLENCY THE HONOURABLE FREDERICK NORTH, GOVERNOR.\nWhereas these Settlements are from the first day of January 1802 a Colony of the Crown: all persons landing are to report at the Customs House.; The trade in CINNAMON is reserved to Government; persons found in possession of bark not delivered to the Cinnamon Department will be prosecuted.; ELEPHANTS are the property of the Crown.; A reward is offered for the destruction of RATS in the public warehouses; apply to the Storekeeper.\n(Underneath, in pencil: "Lodgings & good arrack at the Blue Anchor, Pettah.")' },
      { id: 'mooring_post', name: 'mooring post', keywords: ['post', 'bollard'],
        desc: 'An old ship’s cannon sunk muzzle-down in the stones to make a bollard. Generations of hawsers have polished it like glass.' },
    ],
    discover: ['The Landing Wharf at Colombo', 10],
  },
  {
    id: 'colombo_customs', region: 'colombo', title: 'The Customs House', terrain: 'building', flags: ['safe', 'indoors'], xy: [1, 0],
    desc: 'A long, cool Dutch hall with a floor of worn red tiles and a roof you could lose a ship’s mast in. Clerks perch on high stools along one wall, scratching in ledgers the size of doors. Bales, casks and sea-chests wait in ranks to be opened, weighed, sniffed and taxed. In a corner stands a crate of unclaimed baggage, chalked with the names of ships that never called for it. The wharf is back out to the west.',
    exits: { west: 'colombo_wharf' },
    details: {
      ledgers: 'Column after column of copperplate: ship, master, whence, cargo, duty. Somebody has drawn a small elephant in one margin.',
      clerks: 'Burgher lads mostly, in threadbare coats, writing English with Dutch spelling.',
      scales: 'A great pair of beam scales hangs from the rafters, its brass pans big enough to weigh a man, which, on pay-days and for wagers, they do.',
    },
    fixtures: [
      { id: 'unclaimed', item: 'crate', name: 'crate of unclaimed baggage', desc: 'Stencilled UNCLAIMED; TO BE SOLD. The lid is loose.', open: false,
        contents: [{ item: 'cotton_shirt', chance: 0.5 }, { item: 'candle', qty: [1, 3], chance: 0.6 }, { item: 'ships_biscuit', qty: [1, 2], chance: 0.6 }, { item: 'empty_bottle', chance: 0.4 }, { item: 'voc_duit', qty: [1, 3], chance: 0.3 }],
        restock: 3600 },
    ],
  },
  {
    id: 'colombo_rampart', region: 'colombo', title: 'The Sea Rampart', terrain: 'town', fish: 'harbour', xy: [-1, 0],
    desc: 'The walk along the top of the sea wall, wide enough for a gun carriage. Black iron cannon squat in their embrasures, staring at an empty horizon; below, the swell breaks white on the rocks the Dutch fort was built upon. Boys fish from the foot of the wall with hand-lines. From here you can see the whole roadstead, the surf line running south down the Galle Face, and inland (very far off, blue as smoke) the cone of Adam’s Peak. Steps lead back down east to the wharf.',
    descNight: 'The rampart is windy and dark, the cannon black shapes against a sea that glimmers faintly. A sentry’s lantern moves along the far bastion. Steps lead down east to the wharf.',
    exits: { east: 'colombo_wharf' },
    details: {
      peak: 'Sri Pada, Adam’s Peak: sixty miles away and holy to four religions. On a clear morning it is the first thing a sailor sees of Ceylon.',
      rocks: 'Wet black rocks furred with weed, where crabs sidle and the swell sucks and booms.',
    },
    features: [
      { id: 'cannon', name: 'old cannon', keywords: ['cannon', 'gun', 'guns', 'muzzle', 'nest'],
        desc: 'A Dutch eighteen-pounder, cast in Amsterdam: the letters VOC are entwined on the barrel under a crust of paint. Someone has left a bird’s nest in the muzzle. (You could READ the breech, or SEARCH the cannon.)',
        read: 'On the breech, in raised letters: ·VOC· A (ME FECIT CIPRIANUS CRANS) AMSTELODAMI Ao 1741.',
        actions: [{ verbs: ['search', 'reach', 'feel'], once: true, done: 'There is nothing else in the muzzle but twigs.',
          do: [{ msg: 'You reach past the bird’s nest into the muzzle and your fingers close on something cold: a little coin, green with age, that some gunner must have hidden for luck.', giveItem: 'voc_duit', xp: 10 }] }] },
      { id: 'flagstaff', name: 'flagstaff', keywords: ['flag', 'staff', 'union'],
        desc: 'The Union flag snaps at the masthead where, six years ago, the Company’s tricolour flew. The halyards rattle in the wind.' },
    ],
    spawns: [{ creature: 'land_crab', max: 2, respawn: 240 }],
    nodes: [{ node: 'tideline', desc: 'At the foot of the wall the tide has left a wrack of weed and shells among the rocks.' }],
    discover: ['The view from the Sea Rampart', 15],
  },
  {
    id: 'colombo_godowns', region: 'colombo', title: 'The Old Dutch Godowns', terrain: 'town', xy: [0, 1],
    desc: 'A narrow lane between two rows of warehouses, their walls a yard thick and their doors studded with iron. The Company stored a century of cinnamon here, and the smell has soaked into the stones. Now half of them stand empty, and the rats have noticed: they run along the gutters in broad daylight. A trapdoor and a ramp lead down into the cellar of the nearest godown; a watchman’s brazier smoulders at the head of it. Beside it a stove-in barrel serves the watchman for table and cupboard both. The wharf lies south; the lane runs on north-east toward the fishing village of Mutwal.',
    descNight: 'The warehouse lane is a slot of darkness that rustles. Small eyes catch what light there is, most of it from the watchman’s brazier, glowing red at the head of the cellar ramp. The wharf lies south and the lane runs on north-east.',
    exits: { south: 'colombo_wharf', northeast: 'colombo_mutwal', down: 'colombo_cellar' },
    details: {
      doors: 'Teak, bleached silver, with wrought-iron hinges in the shape of tulips.',
      gutters: 'Something moves in them more or less continuously.',
    },
    spawns: [{ creature: 'wharf_rat', max: 4, respawn: 75 }],
    fixtures: [
      { id: 'barrel', item: 'barrel', name: 'stove-in barrel', desc: 'A cask with one stave kicked in. It has been used as a rubbish bin for years.', open: true,
        contents: [{ item: 'coir_fibre', qty: [1, 3], chance: 0.7 }, { item: 'empty_bottle', chance: 0.5 }, { item: 'firewood', chance: 0.4 }], restock: 1800 },
      { id: 'brazier', item: 'cooking_hearth', name: 'watchman’s brazier', desc: 'An iron basket of coals on three legs, kept alight day and night by the godown watchman, who is never to be seen. A torch could be lit at it (hold the torch and LIGHT it).' },
    ],
    items: [{ item: 'torch', qty: 2, respawn: 600 }],
  },
  {
    id: 'colombo_cellar', region: 'colombo', title: 'The Cinnamon Godown Cellar', terrain: 'building', flags: ['indoors', 'dark'], xy: [0, 1],
    desc: 'A long vault of brick arches, dry as a tomb and breathing a ghost of spice. Rotten gunny sacks lie in drifts along the walls, and everywhere among them things scuttle and squeak. The floor is flagged with great squares of stone. Against one pillar stands a gnawed tea-chest, its lid hanging by a hinge. A ramp climbs back up to the lane.',
    exits: {
      up: 'colombo_godowns',
      west: { to: 'colombo_tunnel', if: { flag: 'colombo_tunnel_found' }, hidden: true, msg: 'You lower yourself through the hole and drop into a passage that smells of the sea.' },
    },
    details: {
      sacks: 'They fall to dust when touched. The rats have made cities in them.',
      arches: 'Small yellow Dutch bricks, brought out as ballast in the Company’s ships.',
    },
    features: [
      { id: 'flagstone', name: 'loose flagstone', keywords: ['flagstone', 'stone', 'slab', 'floor'], hidden: 14,
        desc: [
          { if: { flag: 'colombo_tunnel_found' }, text: 'The flagstone is heaved aside. Below it a shaft drops a few feet into a passage running west, toward the sea.' },
          { text: 'One of the floor slabs in the far corner does not sit quite true, and the dust around its edges has been disturbed, not long ago. It might be lifted, with something to lever it.' },
        ],
        actions: [{ verbs: ['lift', 'lever', 'pry', 'prise', 'move', 'pull', 'open'], if: { any: [{ tool: 'crowbar' }, { attr: ['strength', 13] }] },
          else: 'You get your fingers under the edge and heave, but it is far too heavy. With a crowbar, perhaps, or a stronger back.',
          once: true, done: 'The slab is already aside. The passage lies open to the west.',
          do: [{ msg: 'You work the slab up and walk it aside. Cool, salt-smelling air breathes out of a square black hole: a passage, running west under the lane toward the shore. Somebody has been bringing things in (or out) without troubling the customs house.',
            setFlag: 'colombo_tunnel_found', discover: ['colombo_tunnel', 'The smugglers’ passage under the godowns', 40] }] }] },
      { id: 'nest', name: 'great rat-nest', keywords: ['nest', 'nests', 'rags', 'heap', 'rat-nest'],
        desc: 'In the angle of two arches the rats have built a nest the size of a haycock: shredded sacking, rags, straw, the lining of somebody’s hat. Things glint in it. (You could SEARCH the nest, if you do not mind what else is in there.)',
        actions: [{ verbs: ['search', 'rummage', 'dig', 'reach', 'feel'], cooldown: 90,
          do: [
            { msg: 'You grit your teeth and plunge both arms into the reeking heap of rags and sacking, feeling about among things you would rather not name.' },
            { if: { all: [{ questActive: 'colombo_parcel' }, { lacksItem: 'lost_parcel' }] },
              msg: 'Deep in the middle your fingers close on waxed cloth and twine: a parcel, chewed at one corner, its seal unbroken, with a merchant’s mark inked on the wrapping.', giveItem: 'lost_parcel' },
            { if: { chance: 0.4 }, msg: 'Something small, cold and round turns up among the straw.', giveItem: 'voc_duit' },
            { if: { chance: 0.3 }, msg: 'Something in the nest objects strongly to being searched, and comes out biting.', spawn: 'wharf_rat', damage: 2 },
          ] }] },
    ],
    fixtures: [
      { id: 'ratnest', item: 'crate', name: 'gnawed tea-chest', desc: 'A chest with one corner chewed clean away. It is stuffed with shredded paper, rags and other treasures of the rat nation.', open: true,
        contents: [{ item: 'rat_tail', qty: [1, 2], chance: 0.5 }, { item: 'candle', chance: 0.4 }, { item: 'voc_duit', qty: [1, 2], chance: 0.4 }],
        restock: 900 },
    ],
    spawns: [
      { creature: 'wharf_rat', max: 3, respawn: 90 },
      { creature: 'bandicoot', max: 1, respawn: 240 },
      { creature: 'king_rat', max: 1, respawn: 900 },
    ],
  },
  {
    id: 'colombo_tunnel', region: 'colombo', title: 'A Passage Under the Lane', terrain: 'cave', flags: ['dark'], xy: [-1, 1],
    desc: 'A low tunnel hacked through the laterite, shored here and there with ship’s timbers. The floor is trodden smooth and scattered with wisps of straw; a rope has been pinned along one wall for a handrail. East, a shaft climbs to the godown cellar. Westward the passage slopes down toward the sound of surf.',
    exits: { east: 'colombo_cellar', west: 'colombo_cove' },
    details: {
      straw: 'Packing straw. A curl of cinnamon bark is caught in it.',
      timbers: 'A deck beam, a length of spar, and what was once a rudder.',
    },
    spawns: [{ creature: 'footpad', max: 1, respawn: 600, chance: 0.6 }, { creature: 'fruit_bat', max: 2, respawn: 300 }],
    items: [{ item: 'cinnamon_bark', qty: 1, respawn: 3600 }],
  },
  {
    id: 'colombo_cove', region: 'colombo', title: 'A Cove Below the Rocks', terrain: 'beach', fish: 'harbour', xy: [-2, 1],
    desc: 'A scrap of sand hidden between two shoulders of black rock, invisible from the rampart above and from the sea unless you know where to look. A slim outrigger canoe is drawn up above the tide line, its sail furled, and the sand is scored with the tracks of others. Fish shoal in the shallows, easy work for a line. The mouth of a tunnel opens in the rock to the east.',
    descNight: 'Starlight on wet sand, and the hiss of the swell. A canoe lies drawn up like a sleeping animal. The tunnel mouth is a deeper blackness to the east.',
    exits: { east: 'colombo_tunnel' },
    details: {
      canoe: 'An oruwa, the island’s outrigger fishing canoe: a hollowed log with plank sides sewn on with coir, and a float on two curved booms. It will outrun any revenue cutter in a breeze.',
      tracks: 'Keel marks, and the prints of bare feet going both ways, heavy-laden one way.',
    },
    features: [
      { id: 'seachest', name: 'tarred sea-chest', keywords: ['chest', 'sea-chest', 'seachest', 'box', 'cleft', 'sailcloth'], hidden: 10,
        desc: [
          { if: { flag: 'colombo_cache_looted' }, text: 'A tarred sea-chest wedged into a cleft above the tide-line, its hasp hanging by one staple.' },
          { text: 'Wedged into a cleft of the rock above the tide-line, under a flap of old sailcloth: a tarred sea-chest with an iron hasp and a ship’s padlock. It might be forced with a bar, or picked by someone with the knack. (OPEN CHEST)' },
        ],
        actions: [{ verbs: ['open', 'force', 'pry', 'prise', 'break', 'lever', 'unlock', 'pick', 'search'], if: { any: [{ flag: 'colombo_cache_looted' }, { tool: 'crowbar' }, { tool: 'lockpick' }, { attr: ['strength', 14] }] },
          else: 'The hasp is iron and the padlock is a good one. You will want a crowbar, a set of picks, or a great deal more muscle.',
          do: [
            { if: { all: [{ flag: 'colombo_cache_looted' }, { any: [{ not: { questActive: 'colombo_leak' } }, { hasItem: 'colombo_ledger_page' }, { flag: 'colombo_page_done' }] }] },
              msg: 'You lift the lid. There is nothing in the chest now but packing straw.' },
            { if: { notFlag: 'colombo_cache_looted' },
              msg: 'The hasp gives with a crack that sends the crabs scuttling. Inside, bedded in straw: two bundles of fine cinnamon quills, corded for shipping, and a wash-leather purse that chinks.',
              giveItem: ['cinnamon_quills', 2], coins: 30, xp: 30 },
            { if: { all: [{ questActive: 'colombo_leak' }, { lacksItem: 'colombo_ledger_page' }, { notFlag: 'colombo_page_done' }] },
              msg: 'Flat against the inside of the lid, where a careless hand would miss it, is a page torn from a ledger, closely written in a clerk’s neat hand. You take it. (READ it.)',
              giveItem: 'colombo_ledger_page', questProgress: ['colombo_leak', 'proof'] },
            { setFlag: 'colombo_cache_looted' },
          ] }] },
    ],
    nodes: ['tideline', 'driftwood'],
    spawns: [{ creature: 'land_crab', max: 2, respawn: 300 }],
  },

  // ─────────────────────────────── The fort ───────────────────────────────
  {
    id: 'colombo_water_gate', region: 'colombo', title: 'The Water Gate', terrain: 'town', flags: ['safe'], xy: [0, -1],
    desc: 'A vaulted passage through the thickness of the fort wall, cool and echoing, with a guardroom let into one side. Redcoat sentries of the 19th Foot stand at the inner arch, sweating into their leather stocks. The wharf lies north in a glare of light; southward the passage opens on the shaded length of King Street.',
    exits: { north: 'colombo_wharf', south: 'colombo_king_street' },
    details: {
      arch: 'Over the inner arch a stone still shows the date 1676 and the ghost of a ship under sail.',
      guardroom: 'A rack of muskets, a table, a pack of greasy cards, and a smell of pipeclay.',
    },
  },
  {
    id: 'colombo_king_street', region: 'colombo', title: 'King Street', terrain: 'town', flags: ['safe'], xy: [0, -2],
    desc: 'The principal street of the fort, straight as a ruled line and roofed with the branches of old suriya trees whose yellow flowers litter the roadway. Low Dutch houses stand along it behind deep verandahs, where gentlemen in shirtsleeves take the air and stare at the passers-by. Midway down the street a stone-kerbed well serves the houses, its coping grooved by a century of ropes. The Governor’s house (still called by everyone the King’s House) closes the view to the west. The military hospital lies east, the Water Gate north, and the parade ground south.',
    exits: { north: 'colombo_water_gate', west: 'colombo_kings_house', east: 'colombo_hospital', south: 'colombo_parade' },
    details: {
      trees: 'Suriya, the tulip tree. The Dutch planted them along every street they built in the East, and they have outlasted the Dutch.',
      houses: 'Single-storeyed, thick-walled and tile-roofed, with fanlights and half-doors: Holland with the lid taken off to let the heat out.',
      verandahs: 'Rattan chairs, brass spittoons, and the sound of a clock ticking somewhere inside.',
    },
    fixtures: [{ id: 'well', item: 'well', name: 'street well', desc: 'A public well under a little tiled roof, its coping grooved by a hundred and fifty years of bucket ropes. The water is sweet. (You could FILL a gourd here.)' }],
  },
  {
    id: 'colombo_kings_house', region: 'colombo', title: 'The Portico of the King’s House', terrain: 'town', flags: ['safe'], xy: [-1, -2],
    desc: 'A broad flight of steps under a colonnade, where a punkah-boy dozes at his rope and a sentry stands rigid beside a striped box. This was the Dutch governors’ residence; now Mr North governs from it, a clever, hospitable, restless man, they say, who reads Greek at breakfast and dreams of adding the Kandyan kingdom to His Majesty’s dominions before supper. The doors behind the colonnade are shut to those without business. King Street lies east.',
    exits: { east: 'colombo_king_street' },
    details: {
      colonnade: 'White pillars, lately repainted. The whitewash does not quite hide the Dutch East India Company’s monogram in the pediment.',
      doors: 'Tall double doors of jak wood with brass furniture. Messengers come and go through a wicket; nobody else does.',
      sentry: 'He looks through you at a point on the horizon which is evidently of great interest to him.',
    },
  },
  {
    id: 'colombo_hospital', region: 'colombo', title: 'The Military Hospital', terrain: 'building', flags: ['safe', 'indoors'], xy: [1, -2],
    desc: 'The old Dutch hospital: a long ward under an immense tiled roof, open on both sides to verandahs and the sea wind. Rows of cane cots stand under mosquito curtains. It smells of vinegar, bark and lamp-oil. At the far end an apothecary’s counter is fenced off with a brass rail, and behind it rise shelves of blue-and-white jars with Latin on them. A dispensary brazier glows there under a simmering pan of bark-water. King Street is to the west.',
    exits: { west: 'colombo_king_street' },
    details: {
      jars: 'CORT. PERUV.; TINCT. OPII; PULV. RHEI. And a large one, unlabelled, of arrack.',
      cots: 'Most are occupied by soldiers down with fever, which kills ten for every one who dies by a bullet in this island.',
    },
    fixtures: [{ id: 'hearth', item: 'cooking_hearth', name: 'dispensary brazier', desc: 'A charcoal brazier where decoctions are simmered.' }],
  },
  {
    id: 'colombo_parade', region: 'colombo', title: 'The Parade Ground', terrain: 'town', xy: [0, -3],
    desc: 'A square of beaten red earth in the angle of the walls, where a company of redcoats is being marched up and down in heat that would stun a bullock. Butts for musketry stand against the rampart at the far side. The armoury is in the casemates to the west; Kayman’s Gate leads east out of the fort to the Pettah; and through the Galle Gate to the south you can see the green sweep of the Galle Face. King Street runs back north.',
    descNight: 'The parade ground lies empty under the stars, the butts pale against the dark rampart. Lanterns mark the gates east and south. The armoury is to the west, King Street north.',
    exits: { north: 'colombo_king_street', west: 'colombo_armoury', east: 'colombo_kayman_gate', south: 'colombo_galle_face' },
    details: {
      redcoats: 'Wool coats, leather stocks, sixty rounds and a ten-pound musket, at noon, eight degrees from the Equator. Nobody has fainted yet today.',
    },
    features: [
      { id: 'butts', name: 'musketry butts', keywords: ['butts', 'target', 'targets'],
        desc: 'Earth banks faced with plank, painted with the rough figure of a man; he has been hit most often in the hat. Recruits are allowed to practise here when the sergeant is in a good mood. (With a firearm in your hands: SHOOT TARGET.)',
        actions: [{ verbs: ['aim', 'shoot', 'fire'], if: { holding: 'tag:firearm' }, else: 'You have no firearm in your hands.', cooldown: 60,
          check: { skill: 'firearms', difficulty: 6, fail: 'You squint, squeeze, and jerk. Splinters fly from the rampart a good yard above the target. A watching drummer-boy sniggers.' },
          do: [
            { msg: 'You settle the piece into your shoulder, breathe out, and squeeze. When the smoke clears there is a new hole in the painted man, not in his hat.', xp: 5 },
            { if: { not: { skill: ['firearms', 10] } }, skillXp: ['firearms', 12] },
            { if: { skill: ['firearms', 10] }, msg: 'A painted man who stands still has nothing more to teach you. You need a living mark now, or a master.' },
          ] }] },
    ],
  },
  {
    id: 'colombo_armoury', region: 'colombo', title: 'The Garrison Armoury', terrain: 'building', flags: ['safe', 'indoors'], xy: [-1, -3],
    desc: 'A bomb-proof casemate under the rampart, lit by one barred window and smelling of sweet oil and brick-dust. Muskets stand in racks along the walls by the hundred, each with its bayonet beside it. Apart from the rest stands a rack of condemned arms, chalked for the founder’s furnace. A workbench under the window is covered in locks, springs and screws laid out as neatly as a surgeon’s instruments. The parade ground is to the east.',
    exits: { east: 'colombo_parade' },
    details: {
      muskets: 'India-pattern Brown Bess, mostly, with a few long Dutch pieces nobody has got round to condemning.',
      window: 'The bars are as thick as your wrist.',
    },
    fixtures: [
      { id: 'bench', item: 'gun_bench' },
      { id: 'rack', item: 'weapon_rack', name: 'rack of condemned arms', desc: 'A rack marked CONDEMNED in chalk.', open: true, contents: [{ item: 'gun_kit', chance: 0.15 }, { item: 'paper_cartridge', qty: [2, 6], chance: 0.5 }], restock: 3600 },
    ],
  },

  // ─────────────────────────────── The Pettah ───────────────────────────────
  {
    id: 'colombo_kayman_gate', region: 'colombo', title: 'Kayman’s Gate', terrain: 'town', flags: ['safe'], xy: [1, -3],
    desc: 'The east gate of the fort, and the hinge between two worlds. Behind you: order, pipeclay and silence. Ahead, over the causeway, the Pettah (the Outer Town) roars like a surf. A squat belfry stands beside the gate. The causeway crosses the moat that joins the lake to the sea; the Dutch named the gate for the crocodiles (kaaimans) that used to gather beneath it for the town’s scraps. The parade ground lies west, the Pettah’s Main Street east, and a path runs south along the lake shore.',
    exits: { west: 'colombo_parade', east: 'colombo_pettah', south: 'colombo_lake' },
    details: {
      moat: 'Green water, lily pads, and now and then a pair of nostrils that may be a log.',
      causeway: 'A stone causeway with a drawbridge in the middle that has not been raised since the surrender.',
    },
    features: [
      { id: 'bell', name: 'gate bell', keywords: ['bell', 'belfry', 'rope'],
        desc: 'A bronze bell hung in an open belfry: it tolls the curfew at eight, when the gate is shut on the Pettah. It was cast for a Portuguese church the Dutch pulled down. A rope hangs temptingly within reach.',
        read: 'Round the lip of the bell: AVE GRATIA PLENA DOMINUS TECUM, 1594.',
        actions: [{ verbs: ['ring', 'pull', 'toll'], cooldown: 600,
          do: [{ msg: 'You haul on the rope. The bell gives a single enormous, sweet note that rolls out over the Pettah and sets every crow in Colombo into the air. A sentry gives you a look that would curdle milk. "That’s a flogging, if you was in the regiment," he says. "Hop it."',
            roomMsg: '{name} rings the gate bell. Every crow in Colombo takes to the air.' }] }] },
    ],
  },
  {
    id: 'colombo_pettah', region: 'colombo', title: 'Main Street, the Pettah', terrain: 'town', flags: ['safe', 'market'], xy: [2, -3],
    desc: 'Every nation that trades in the Indian Ocean seems to be walking down this street at once. Moormen in tall caps haggle from the doors of their shops; Chetties with gold in their ears count on their fingers; Burgher ladies go by under parasols; Sinhalese farmers lead bullocks; Malay soldiers saunter; a Kaffir drummer of the regiment eats a mango. Stalls sell everything from brass pots to parrots. An outfitter’s shop spills its stock onto the pavement, and a woman is frying hoppers over a clay stove at the corner. The Blue Anchor punch-house stands to the north, the bazaar is east, back lanes lead off south, and Kayman’s Gate is west.',
    descNight: 'After curfew the Pettah belongs to its own people. Lamps burn in the shop doorways, there is music from an upper window, and the smell of frying follows you down the street. The Blue Anchor is loud to the north; the bazaar lies east, dark lanes south, and Kayman’s Gate west.',
    exits: { west: 'colombo_kayman_gate', east: 'colombo_bazaar', north: 'colombo_tavern', south: 'colombo_lanes' },
    details: {
      stalls: 'Brassware, betel boxes, coir mats, palm-leaf fans, glass bangles, caged mynahs and one extremely bored monkey.',
      parrots: 'A row of green parakeets on a perch, all swearing in Portuguese.',
      shop: 'ISMAIL LEBBE MARIKAR (GENERAL DEALER) SHIPS SUPPLIED, in three alphabets.',
    },
  },
  {
    id: 'colombo_tavern', region: 'colombo', title: 'The Blue Anchor Punch-House', terrain: 'building', flags: ['safe', 'indoors', 'inn'], xy: [2, -2],
    desc: 'A big, low, smoky room that was a Dutch merchant’s hall before it came down in the world. The floor is sanded, the tables are scarred with initials in five languages, and a blue-painted anchor hangs over a counter where a brass-bound punch bowl the size of a font does steady business. Behind the counter a kitchen hearth keeps a blackened kettle at the boil. Sailors, clerks, soldiers and men of no stated profession drink side by side. Stairs go up to the lodging rooms. In one corner a game of cowries is in progress on a mat. The door to Main Street is south.',
    exits: { south: 'colombo_pettah' },
    details: {
      bowl: 'Arrack, lime, jaggery, nutmeg and water: the five ingredients that give punch its name, panch, five.',
      initials: 'J.V.D.B. 1761. TOM HOBBS HIS MARK. Something in Arabic. A very well carved ship.',
      anchor: 'A real one, a small kedge, painted sky blue. Nobody now alive knows why.',
    },
    fixtures: [
      { id: 'hearth', item: 'cooking_hearth', name: 'kitchen hearth', desc: 'A wide hearth where a pot of something with coconut milk in it is always simmering. Guests may cook at it.' },
      { id: 'table', item: 'table', name: 'corner table', desc: 'A scarred table by the window.' },
    ],
  },
  {
    id: 'colombo_bazaar', region: 'colombo', title: 'The Bazaar', terrain: 'town', flags: ['safe', 'market'], xy: [3, -3],
    desc: 'A covered market: a forest of posts holding up a roof of patched matting, and under it a din like a rookery. Fish lie in silver heaps on wet stone slabs. Vegetables are built into pyramids. Spice sellers sit cross-legged behind open sacks of red, yellow and black that you can smell from the street. Seed and grain are sold from one corner, and scales clank everywhere. Main Street is west, Sea Street runs on east, and an alley leads south to the artisans’ yard.',
    exits: { west: 'colombo_pettah', east: 'colombo_sea_street', south: 'colombo_yard' },
    details: {
      fish: 'Seer, paraw, mullet, a small shark, and baskets of the little dried sprats that go into everything.',
      spices: 'Pepper, cardamom, turmeric, chillies, ginger, cumin. No cinnamon: that is the Government’s.',
      scales: 'Hand scales with stones for weights. Every transaction includes a spirited debate about the stones.',
    },
  },
  {
    id: 'colombo_sea_street', region: 'colombo', title: 'Sea Street', terrain: 'town', flags: ['safe'], xy: [4, -3],
    desc: 'The street of the Chetties and the goldsmiths. It is quieter here, and richer: the shops are deep, dim and barred, and in each a man sits on a white mattress with a tiny pair of scales before him and an iron chest at his back. From a workshop to the south comes the tick-tick-tick of a hammer no bigger than a spoon. A money-changer’s counting-house stands to the east. The bazaar lies west, and the street runs on north to Mutwal.',
    exits: { west: 'colombo_bazaar', east: 'colombo_shroff', south: 'colombo_goldsmith', north: 'colombo_mutwal' },
    details: {
      shops: 'There is nothing on show. If you have to ask to see it, you can probably afford it.',
      chest: 'Iron, riveted, with three locks. The owner sleeps on it.',
    },
  },
  {
    id: 'colombo_shroff', region: 'colombo', title: 'The Shroff’s Counting-House', terrain: 'building', flags: ['safe', 'indoors', 'bank'], xy: [5, -3],
    desc: 'A bare whitewashed room, swept spotless. The only furniture is a low desk, a mattress, a brass lamp hung with jasmine, and (filling the back wall) a row of iron strongboxes, each with its owner’s mark painted on the lid. Here coin of every realm is changed for coin of any other, at a price; money is kept, lent, and sent to Madras by a slip of paper. Sea Street is west.',
    exits: { west: 'colombo_sea_street' },
    details: {
      strongboxes: 'Dozens of them. One will be yours, if you open an account. (DEPOSIT, WITHDRAW, VAULT.)',
      desk: 'An abacus, a touchstone streaked with gold, a pair of scales in a glass case, and an account book written in Tamil in a hand like a row of ants.',
    },
  },
  {
    id: 'colombo_goldsmith', region: 'colombo', title: 'The Goldsmith’s Workshop', terrain: 'building', flags: ['safe', 'indoors'], xy: [4, -4],
    desc: 'A small room open to the street on one side, where the goldsmith works cross-legged on the floor with his tools about him: a charcoal pot and blowpipe, a block of pitch, punches, gravers, and a set of hammers that might have been made for dolls. A gem-cutter’s wheel stands in the corner, its bow hanging beside it. Brass trays hold the day’s work under a cloth. Sea Street is north.',
    exits: { north: 'colombo_sea_street' },
    details: {
      trays: 'Under the cloth: a half-made necklace like a row of gold seeds, and a ring waiting for its stone.',
      tools: 'Every handle is worn to the shape of one man’s hand, and his father’s before him.',
    },
    fixtures: [{ id: 'wheel', item: 'cutting_wheel' }, { id: 'brazier', item: 'smithy_forge', name: 'goldsmith’s charcoal pot', desc: 'A clay pot of glowing charcoal and a brass blowpipe: forge enough for gold and silver.' }],
  },
  {
    id: 'colombo_lanes', region: 'colombo', title: 'The Back Lanes', terrain: 'town', xy: [2, -4],
    desc: 'Behind Main Street the Pettah shows its other face: a maze of alleys just wide enough for two people to pass sideways, hung with washing and roofed with leaning eaves. Children, goats and chickens share the gutter. A one-legged old man sits on a doorstep in a patch of sun, watching everything. Main Street is north; an alley twists east toward the artisans’ yard.',
    descNight: 'The lanes are black and close, lit only where a door stands ajar. Footsteps stop when yours stop. This is not a place to count your money. Main Street is north; an alley twists east.',
    exits: { north: 'colombo_pettah', east: 'colombo_yard' },
    details: {
      washing: 'Sarongs, jackets and a regimental shirt that did not come here honestly.',
      doorstep: 'Worn into a hollow by generations of sitters.',
    },
    spawns: [
      { creature: 'pariah_dog', max: 1, respawn: 300 },
      { creature: 'footpad', max: 2, respawn: 420, if: { time: ['night', 'dusk'] } },
    ],
  },
  {
    id: 'colombo_yard', region: 'colombo', title: 'The Artisans’ Yard', terrain: 'town', flags: ['safe'], xy: [3, -4],
    desc: 'A big dusty yard shaded by a jak tree, walled round with open-fronted workshops. In one a smith’s forge roars and a hammer rings; in the next, a carpenter planes a plank of jak into long yellow curls at his heavy bench; in a third a tailor sits among bolts of cloth beside a pit loom. Finished goods hang from every post: mammoties, cutlasses, cart-wheels, coats. The bazaar is north, the back lanes west, and a road climbs east to the church on Wolvendaal hill.',
    exits: { north: 'colombo_bazaar', west: 'colombo_lanes', east: 'colombo_wolvendaal' },
    details: {
      tree: 'A jak tree a century old. The carpenters look at it the way a cat looks at a canary.',
    },
    fixtures: [
      { id: 'forge', item: 'smithy_forge' },
      { id: 'bench', item: 'workbench', name: 'carpenter’s bench' },
      { id: 'loom', item: 'hand_loom' },
    ],
  },
  {
    id: 'colombo_wolvendaal', region: 'colombo', title: 'Wolvendaal Church', terrain: 'town', flags: ['safe', 'sacred'], xy: [4, -5],
    desc: 'On the hill the Dutch called the Dale of Wolves (having mistaken the jackals) stands their great church, built in the form of a cross with walls five feet thick and gables like a Zeeland farmhouse. Inside it is whitewashed, cool and bare; the floor is paved wall to wall with the carved gravestones of governors, and their painted hatchments hang overhead. In the churchyard the stones are humbler and the grass grows long. The artisans’ yard is back down the hill to the west; a road goes north-east toward Grandpass.',
    exits: { west: 'colombo_yard', northeast: 'colombo_grandpass' },
    details: {
      hatchments: 'Black lozenges painted with coats of arms: a ship, three roses, a wild man with a club. Each for a Dutch governor who came out to make his fortune and stayed for good.',
      gables: 'Curved, stepped and scrolled, with the date 1749 in iron figures.',
      pulpit: 'Carved from calamander and ebony by a craftsman who was evidently not told to hurry.',
    },
    features: [
      { id: 'memorial', name: 'memorial board', keywords: ['board', 'memorial', 'tablet', 'inscription'],
        desc: 'A black board lettered in gold, in Dutch, listing the Company’s governors of Ceylon from first to last.',
        read: 'GOUVERNEURS VAN CEYLON onder de Ed. Oost-Indische Compagnie.\n...the first line reads: "Colombo, door Gods zegen op de Portugeezen veroverd, den 12 Mey Ao 1656"; Colombo, by God’s blessing taken from the Portuguese, 12 May 1656.\n...and the last: "Johan Gerard van Angelbeek, overgegeven aan de Engelschen, 16 Feb. 1796."' },
      { id: 'gravestones', name: 'gravestones', keywords: ['stones', 'graves', 'gravestone', 'tombstones', 'floor', 'tombs'],
        desc: 'The floor of the church is one great pavement of gravestones, deeply carved with arms, skulls, hourglasses and long Dutch names. In the churchyard outside they are plainer. One small slab by the yard wall bears no name at all, only a carved lion holding a sword.',
        read: 'HIER RUST... HIER LEYT BEGRAVEN... "Hier onder rust den Edelen Heer Gerard Hulft, Directeur Generaal, gesneuvelt voor Colombo, 10 April 1656."; Hulft, who commanded the siege and was killed a month before the town fell. They named Hulftsdorp for him.' },
      { id: 'nameless_stone', name: 'nameless stone', keywords: ['nameless', 'lion', 'slab', 'unmarked'],
        desc: [
          { if: { flag: 'colombo_poorbox_found' }, text: 'The little slab with the lion has been lifted and set back. The cavity under it is empty now.' },
          { text: 'A small slab against the churchyard wall, carved with a lion holding a sword (the old arms of the Company’s Ceylon) and no name or date. Scratched faintly below the lion, as if with a nail, are the words: "ZEG HET JAAR", say the year. (You could ANSWER it.)' },
        ],
        answer: { accept: ['1656', 'sixteen fifty-six', 'sixteen fifty six'], wrong: 'Nothing happens. The lion keeps his secret.', flag: 'colombo_poorbox_found',
          solved: [{ msg: 'You speak the year aloud, feeling slightly foolish, and then notice what the scratched words were really telling you: the lion’s sword points at one corner of the slab, where four small figures are cut: 1·6·5·6. You press there. The corner tips, and the slab swings up on a hidden pin. Beneath it is a rotted leather bag: the church’s poor-box, hidden when the English guns were at the gate, and never reclaimed.',
            giveItem: ['silver_ducatoon', 2], xp: 120, discover: ['colombo_poorbox', 'The hidden poor-box of Wolvendaal', 60], rumor: '{name} has found the lost poor-box of Wolvendaal church, hidden since the English came.' },
            { giveItem: ['voc_duit', 8] }, { rep: ['merchants', 2] }] } },
    ],
    discover: ['Wolvendaal Church', 20],
  },

  // ─────────────────────────────── North: Mutwal and Grandpass ───────────────────────────────
  {
    id: 'colombo_mutwal', region: 'colombo', title: 'Mutwal Fishing Village', terrain: 'village', fish: 'harbour', xy: [1, 2],
    desc: 'A village of cadjan huts under coconut palms at the mouth of the Kelani river, where the fishing canoes are drawn up in a row on the sand like the teeth of a comb. Nets hang drying on poles (brown clouds of mesh) and under them women sort the morning’s catch into baskets. A little whitewashed chapel with a wooden cross stands among the palms: these are Catholic people, converted by the Portuguese and stubborn about it ever since. Husk pits stink quietly behind the huts. A village cooking fire burns in a ring of blackened stones, shared by every pot in the row. The warehouse lane runs south-west, Sea Street south, the Grandpass road east, and a path leads north to the rocks of the point.',
    descNight: 'The village sleeps early; the canoes will launch before dawn. A lamp burns before the chapel, and the surf is loud. The lane runs south-west, Sea Street south, the Grandpass road east; a path leads north to the point.',
    exits: { southwest: 'colombo_godowns', south: 'colombo_sea_street', east: 'colombo_grandpass', north: 'colombo_point' },
    details: {
      canoes: 'Outrigger oruwas with sewn plank sides, each with a name and a saint painted at the bow: SANTA MARIA, SAN ANTONIO, STAR OF THE SEA.',
      nets: 'Miles of them, knotted from cotton and steeped in bark so that they are the colour of old blood.',
      chapel: 'Inside: a blue-robed Virgin crowned with fresh jasmine, and a model canoe hung up as a thank-offering by someone who came home.',
    },
    nodes: ['coconut_palms', 'coconut_husks'],
    fixtures: [{ id: 'hearth', item: 'cooking_hearth', name: 'village cooking fire', desc: 'Three stones and a bed of coals under a lean-to, where the fishermen’s wives smoke and fry the catch.' }],
    discover: ['Mutwal Fishing Village', 15],
  },
  {
    id: 'colombo_point', region: 'colombo', title: 'Mutwal Point', terrain: 'beach', fish: 'harbour', xy: [1, 3],
    desc: 'A spit of sand and black rock where the brown Kelani pushes out into the green sea, and the two waters meet in a long wavering line. Terns dive along it. Dead coral lies heaped along the tide-mark, and driftwood brought down from the hills by the river (whole trees sometimes) is stranded on the bar. It is the best place near the town to wet a line. Fishermen’s canoes cross the bar to the north bank, where the old Dutch canal road sets out for Negombo. The village lies south.',
    descNight: 'The river mouth by night: a wide, moving darkness, and a line of pale surf on the bar. Something large rolls and sighs out in the channel. A canoe’s lantern is crossing to the north bank. The village lies south.',
    exits: { south: 'colombo_mutwal' },
    details: {
      river: 'The Kelani, coming down from Adam’s Peak with the red earth of the hills in it. They wash gems out of its upper gravels.',
      terns: 'They hang, fold, and drop like thrown knives.',
    },
    nodes: ['tideline', 'driftwood', 'coral_bank'],
    spawns: [{ creature: 'land_crab', max: 3, respawn: 180 }, { creature: 'water_monitor', max: 1, respawn: 600, chance: 0.6 }],
  },
  {
    id: 'colombo_grandpass', region: 'colombo', title: 'The Grandpass Road', terrain: 'road', xy: [3, 2],
    desc: 'The high road out of Colombo to the north and east, raised on a bank above the paddy fields and shaded by rain trees. It leads to the Grand Pass, the ferry over the Kelani, and beyond the river, by degrees, to the hills and the King of Kandy’s country. Potters live along this stretch: rows of raw pots stand drying in the sun, and a beehive kiln smokes beside the road where the bank has been dug for clay. Mutwal lies west, Wolvendaal south-west, paddy fields south; the road goes on east to the ferry.',
    exits: { west: 'colombo_mutwal', southwest: 'colombo_wolvendaal', south: 'colombo_paddy' },
    details: {
      pots: 'Water pots, cooking chatties and lamps by the hundred, red as the earth they came from.',
      trees: 'Rain trees, whose leaves fold at dusk and let the day’s rain fall through.',
    },
    nodes: ['clay_bank', 'deadfall'],
    fixtures: [{ id: 'kiln', item: 'potters_kiln' }],
    spawns: [{ creature: 'pariah_dog', max: 1, respawn: 300 }, { creature: 'rat_snake', max: 1, respawn: 420 }],
  },
  {
    id: 'colombo_paddy', region: 'colombo', title: 'Paddy Fields at Dematagoda', terrain: 'field', flags: ['farmland'], plots: 8, xy: [3, 1],
    desc: 'A level sea of rice, cut into squares by low mud walls along which white egrets walk like deacons. A watch-hut on stilts stands in the middle, where at night someone sits rattling a clapper to frighten off the pigs. Along the near edge is a strip of higher ground laid out in garden plots, some planted, some lying fallow. A field well with a counterweighted sweep stands among them. A farmer’s house, mud-walled and thatched, stands under an areca palm. The road is north; a path leads east to a bo-tree and a small temple.',
    exits: { north: 'colombo_grandpass', east: 'colombo_shrine' },
    details: {
      egrets: 'They follow the buffalo and eat what the hooves stir up.',
      hut: 'A platform on four poles with a thatch roof and a string leading to a wooden clapper in the far field.',
      walls: 'Bunds of puddled mud, just wide enough to walk along if you watch your feet.',
    },
    nodes: ['areca_palms', 'herb_patch'],
    spawns: [{ creature: 'bandicoot', max: 3, respawn: 120 }, { creature: 'rat_snake', max: 1, respawn: 420 }, { creature: 'jungle_fowl', max: 1, respawn: 300 }],
    fixtures: [{ id: 'well', item: 'well', name: 'field well', desc: 'A shallow well with a sweep, for watering the garden plots.' }],
  },
  {
    id: 'colombo_shrine', region: 'colombo', title: 'The Bo-Tree Shrine', terrain: 'village', flags: ['safe', 'sacred'], xy: [4, 1],
    desc: 'An ancient bo-tree, its trunk wrapped in white cloth and its heart-shaped leaves trembling though there is no wind, stands in a sanded court ringed by a low wall. Beneath it is a small white shrine, and beside that a one-roomed dwelling for the monk who keeps the place. Oil lamps stand in niches along the wall; the sand is patterned every morning with a broom. It is very quiet. Women from the village come and go with flowers. The paddy fields are west.',
    exits: { west: 'colombo_paddy' },
    details: {
      tree: 'A sapling, they say, of the tree at Anuradhapura, which is itself a cutting of the tree under which the Buddha sat. Nobody will cut a branch of it for any money.',
      shrine: 'Inside sits a Buddha of whitewashed brick with a faint, private smile, among brass lamps and heaps of frangipani.',
      lamps: 'Little clay saucers of coconut oil, each with a floating wick.',
    },
    features: [
      { id: 'altar', name: 'flower altar', keywords: ['altar', 'flowers', 'offering', 'offerings'],
        desc: 'A stone slab before the shrine, heaped with flowers: frangipani, jasmine and blue water-lily. You might OFFER something here (a lotus, a lamp’s worth of oil) or simply BOW.',
        actions: [
          { verbs: ['offer', 'give', 'place', 'lay', 'put', 'leave'], item: 'lotus_root', consume: true, cooldown: 1800,
            do: [{ msg: 'You lay your offering on the slab among the flowers and stand a moment with your hands together. Something unknots between your shoulders.', status: ['blessed', 900], rep: ['sangha', 1] }] },
          { verbs: ['offer', 'pour', 'give', 'fill'], item: 'coconut_oil', consume: true, cooldown: 1800,
            do: [{ msg: 'You fill one of the little lamps and light it from its neighbour. The flame steadies. You feel, obscurely, steadier yourself.', status: ['blessed', 1200], rep: ['sangha', 1] }] },
          { verbs: ['bow', 'pray', 'worship', 'kneel', 'meditate'], cooldown: 600,
            do: [{ msg: 'You bow before the shrine, as you have seen the villagers do. The leaves of the bo-tree whisper overhead. For a little while nothing whatever is required of you.', focus: 10 }] },
        ] },
    ],
    discover: ['The Bo-Tree Shrine', 15],
  },

  // ─────────────────────────────── South and east: the Galle Face, the lake, the gardens ───────────────────────────────
  {
    id: 'colombo_galle_face', region: 'colombo', title: 'The Galle Face', terrain: 'beach', xy: [0, -4],
    desc: 'A mile of open turf between the fort’s southern ditch and the sea, kept clear by the Dutch so that their guns should have a field of fire, and used by the English to gallop horses and fly kites. The surf thunders on a steep beach of coarse sand. In the cool of the evening all Colombo that owns a carriage drives up and down here, bowing; at this hour there are only crows, crabs and a few boys. The Galle Gate leads north into the fort, the lake shore lies east, and the coast road sets off south through Colpetty for Galle, seventy miles of coconut palms.',
    descNight: 'The Galle Face by night is all wind and surf and stars. The fort is a black mass to the north with one lantern at the gate. The lake shore lies east; the coast road runs south.',
    exits: { north: 'colombo_parade', east: 'colombo_lake', south: 'colombo_colpetty' },
    details: {
      surf: 'Three lines of breakers. A fishing canoe is coming in through them with horrible skill.',
      turf: 'Short salt grass, cropped by the garrison’s goats.',
    },
    nodes: ['tideline'],
    spawns: [{ creature: 'land_crab', max: 3, respawn: 150 }, { creature: 'pariah_dog', max: 1, respawn: 400 }],
    discover: ['The Galle Face', 10],
  },
  {
    id: 'colombo_colpetty', region: 'colombo', title: 'The Colpetty Road', terrain: 'road', xy: [0, -5],
    desc: 'The coast road, deep in white sand and roofed with coconut palms that lean every way but upright. Each garden is fenced with a hedge of sweet-smelling lantana, and from each comes the creak of a well-sweep. High overhead, ropes are slung from crown to crown: the toddy tappers’ highway, along which they walk from tree to tree all morning without ever coming down. A still-shed thatched with cadjan stands back from the road, breathing a smell of warm arrack. Inside it a low fire burns day and night under the copper still. The Galle Face is north; the road runs on south.',
    exits: { north: 'colombo_galle_face' },
    details: {
      ropes: 'Two ropes of coir, one for the feet and one for the hands, forty feet up. The tappers carry a pot, a knife and a mallet, and sing as they go.',
      shed: 'Inside you can make out the copper belly of a pot still and a row of clay jars.',
      hedge: 'Lantana, orange and pink, full of butterflies.',
    },
    nodes: ['coconut_palms', 'toddy_palms', 'king_coconut_palms'],
    fixtures: [{ id: 'still', item: 'pot_still' }, { id: 'hearth', item: 'cooking_hearth', name: 'still-shed fire', desc: 'The fire under the still. There is room at its edge for a cooking pot.' }],
    spawns: [{ creature: 'giant_squirrel', max: 1, respawn: 300 }, { creature: 'palm_civet', max: 1, respawn: 600, if: { time: 'night' } }],
  },
  {
    id: 'colombo_lake', region: 'colombo', title: 'The Lake Shore', terrain: 'lake', flags: ['water'], fish: 'tank', xy: [1, -4],
    desc: 'The Beira lake spreads out here, a mile of still water covered with lotus and dotted with islands. Along the shore the dhobies stand knee-deep, slapping the garrison’s linen on flat stones with a sound like musketry. Further along, where the wind will carry the smell away from the town, a tanner has his vats under a tamarind tree. A causeway leads east across to Slave Island. Fish shoal in the shallows, easy work for a line. Kayman’s Gate is north, and the Galle Face lies west.',
    descNight: 'The lake is a sheet of black glass pricked with stars, and loud with frogs. A causeway leads east; Kayman’s Gate is north and the Galle Face west.',
    exits: { north: 'colombo_kayman_gate', west: 'colombo_galle_face', east: 'colombo_slave_island' },
    details: {
      dhobies: 'They can tell you the secrets of every household in Colombo from its laundry, and frequently do.',
      islands: 'One of them was the Dutchmen’s powder magazine. Another belongs entirely to cormorants.',
    },
    nodes: ['lotus_pond', 'tamarind_tree'],
    fixtures: [{ id: 'vat', item: 'tanning_vat' }],
    spawns: [{ creature: 'water_monitor', max: 1, respawn: 420 }],
  },
  {
    id: 'colombo_slave_island', region: 'colombo', title: 'Slave Island', terrain: 'village', flags: ['safe'], xy: [2, -5],
    desc: 'A tongue of land almost ringed by the lake. The Dutch locked the Company’s slaves up here at night, with crocodiles for a moat; the name has stuck, though the lines of neat thatched barracks now house the men of His Majesty’s Malay Regiment and their families. Small, quick, formidable men in green jackets clean their arms on the verandahs; their wives cook over charcoal; a mosque no bigger than a boathouse stands by the water. A hard-trodden ground for drill and sword-play opens to the south. The causeway leads west, and a cart track goes east to the cinnamon gardens.',
    exits: { west: 'colombo_lake', east: 'colombo_gardens', south: 'colombo_ground' },
    details: {
      barracks: 'Rows of whitewashed huts, each with a kris hanging by the door and a pot of basil beside the step.',
      mosque: 'Whitewashed, with a little wooden minaret. Shoes stand in a row outside.',
    },
  },
  {
    id: 'colombo_ground', region: 'colombo', title: 'The Malay Lines Sword-Ground', terrain: 'plain', flags: ['arena', 'nocamp'], xy: [2, -6],
    desc: 'A square of earth beaten as hard as a threshing-floor, fenced with bamboo rails polished by the elbows of spectators. Posts wrapped in coir rope stand at one side, hacked half through. Here the regiment practises with the kris and the sword, and here (by long custom) anyone with a quarrel or a wager may fight it out under the eye of the Subedar. The lines are to the north.',
    exits: { north: 'colombo_slave_island' },
    details: {
      rails: 'Initials, tallies of wagers, and one careful drawing of a fighting cock.',
    },
    features: [
      { id: 'pell', name: 'practice post', keywords: ['post', 'pell', 'posts'],
        desc: 'A stout post wrapped in rope, for practising cuts; the binding is hacked to ribbons at exactly throat height. (STRIKE or HIT the post with a weapon in hand.)',
        actions: [{ verbs: ['strike', 'hit', 'cut', 'practise', 'practice', 'attack'], if: { holding: 'tag:weapon' }, else: 'You need a weapon in your hand.', cooldown: 20,
          do: [
            { msg: 'You square up to the post and work through cut, guard and cut again until your arm burns. A watching Malay corrects your elbow with one finger, without comment.', stamina: -8, xp: 4, questProgress: ['colombo_lanes', 'post'] },
            { if: { not: { skill: ['tactics', 10] } }, skillXp: ['tactics', 8] },
          ] }] },
    ],
  },
  {
    id: 'colombo_gardens', region: 'colombo', title: 'The Cinnamon Gardens', terrain: 'field', xy: [3, -5],
    desc: 'The famous gardens of Maradana: twelve miles round, planted by the Dutch governor Falck when it was discovered (to general astonishment) that cinnamon would grow in rows like any cabbage. The bushes are coppiced to head height, each stool sending up a sheaf of straight wands with glossy leaves, the youngest tipped with scarlet. White sand shows between the rows. The air smells faintly of cloves and warm earth. Peelers squat in the shade of a thatched shed, stripping bark with small, quick knives. A cart track leads west to Slave Island; eastward the rows give way to scrub.',
    exits: { west: 'colombo_slave_island', east: 'colombo_wilds' },
    details: {
      shed: 'The peeling shed: bundles of cut wands at one end, and at the other the bark, drying in quills on lines of coir, pale gold.',
      bushes: 'Break a leaf and it smells of cloves; scrape a twig and it is cinnamon itself.',
      sand: 'Pure white quartz sand. Cinnamon wants the poorest soil in the island and gets it.',
    },
    nodes: ['cinnamon_bushes', 'vine_tangle'],
    spawns: [{ creature: 'jungle_fowl', max: 2, respawn: 200 }, { creature: 'mongoose', max: 1, respawn: 420 }, { creature: 'rat_snake', max: 1, respawn: 400 }],
    discover: ['The Cinnamon Gardens of Maradana', 20],
  },
  {
    id: 'colombo_wilds', region: 'colombo', title: 'The Overgrown Gardens', terrain: 'jungle', xy: [4, -6],
    desc: 'Beyond the last tended rows the cinnamon has been left to itself since the Company fell, and it has gone back to being a forest. Bushes have shot up into trees; creepers rope them together; lantana and wild guava choke the old cart tracks. Things rustle. There are pig-rootings in the sand, and once (unmistakably) the print of a cat rather larger than a cat should be. A boundary stone leans among the roots. The tended gardens are back to the west.',
    exits: { west: 'colombo_gardens' },
    details: {
      prints: 'A fishing cat, probably. Probably.',
      rootings: 'The sand has been ploughed up in long furrows. Wild pig, and recently.',
    },
    features: [
      { id: 'boundary_stone', name: 'boundary stone', keywords: ['stone', 'boundary', 'marker'],
        desc: 'A dressed stone post, leaning, cut with the entwined letters V·O·C and beneath them the number 17. The earth at its foot is softer than the ground around.',
        read: 'V·O·C (17) and, lower down and much cruder: a little arrow pointing at the ground.',
        actions: [{ verbs: ['dig'], if: { tool: 'shovel' }, else: 'You scrape at the earth with your hands and soon give it up. You need something to dig with, a mammoty would do it.', once: true,
          done: 'You have already dug here. There is only the hole.',
          do: [{ msg: 'You dig at the foot of the stone. A foot down the blade rings on a glazed jar, its mouth sealed with pitch: some overseer’s private savings, buried against a rainy day that turned out to be the end of the Company.',
            giveItem: ['voc_duit', 12], xp: 80, discover: ['colombo_overseer_jar', 'An overseer’s buried jar', 30] }, { giveItem: 'silver_ducatoon' }, { giveItem: 'clay_jar' }] }] },
    ],
    nodes: ['cinnamon_bushes', 'deadfall', 'herb_patch', 'fruit_trees', 'bamboo_clump'],
    spawns: [
      { creature: 'hare', max: 2, respawn: 200 },
      { creature: 'jungle_fowl', max: 2, respawn: 200 },
      { creature: 'toque_macaque', max: 2, respawn: 300 },
      { creature: 'wild_boar', max: 1, respawn: 600 },
      { creature: 'cobra', max: 1, respawn: 900, chance: 0.5 },
      { creature: 'pangolin', max: 1, respawn: 900, chance: 0.4, if: { time: 'night' } },
    ],
  },
];

export const pack: ContentPack = {
  regions: [region],
  rooms,
  items: colomboItems,
  npcs: [...colomboPeople, ...colomboFolk, ...colomboVillagers],
  projects: [
    {
      id: 'colombo_ambalama', name: 'The Grandpass Rest-House', room: 'colombo_grandpass',
      desc: 'The headmen of Grandpass want an ambalama (a wayside rest-house) raised by the ferry road, where pilgrims and carriers waiting for the raft may sleep under a roof instead of under the rain trees. The village gives the ground; the timber, thatch and labour must be found.',
      needs: [{ item: 'plank', qty: 40 }, { item: 'cadjan', qty: 60 }, { item: 'cut_stone', qty: 24 }, { item: 'lime_mortar', qty: 12 }, { item: 'iron_nails', qty: 30 }],
      labor: 300, flag: 'colombo_ambalama_built',
      site: 'By the roadside, pegs and string mark out the plan of a rest-house; a few squared posts already stand, and a heap of materials waits under matting. (PROJECTS)',
      done: 'A new ambalama stands by the road: a broad thatched roof on carved wooden pillars over a stone platform, open on every side to the breeze, where travellers sit talking and waiting for the ferry.',
      complete: 'The rest-house at Grandpass is finished! The headmen have feasted the builders, and every pilgrim on the Kandy road will bless the hands that raised it.',
      rewards: { xp: 350, coins: 60, rep: [['merchants', 5], ['sangha', 3]], title: 'Builder of the Ambalama' },
    },
    {
      id: 'colombo_beacon', name: 'The Rampart Beacon', room: 'colombo_rampart',
      desc: 'Two country ships have gone onto the reef this year, feeling for the roadstead in the dark. The Master Attendant wants a brick beacon-tower raised on the sea rampart, with a lamp that can be seen three leagues off. The Government will give the site and the thanks; the town must give the rest.',
      needs: [{ item: 'clay_bricks', qty: 80 }, { item: 'lime_mortar', qty: 30 }, { item: 'cut_stone', qty: 20 }, { item: 'iron_fittings', qty: 8 }, { item: 'lamp_oil', qty: 20 }],
      labor: 450, flag: 'colombo_beacon_lit',
      site: 'On the southern bastion a ring of new brickwork is rising, waist-high, in a litter of mortar-boards and scaffolding poles. (PROJECTS)',
      done: 'On the southern bastion stands a new beacon-tower of whitewashed brick, its iron lantern-cage glinting. After dark its lamp throws a slow yellow beam across the roadstead.',
      complete: 'The beacon on the Colombo rampart has been lit for the first time! The ships in the roadstead fired a salute, and the pilots say no vessel need feel for the reef in the dark again.',
      rewards: { xp: 500, coins: 120, rep: [['crown', 6], ['fishers', 4]], title: 'Lightkeeper' },
    },
  ],
  quests: colomboQuests,
};
