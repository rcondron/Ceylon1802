import type { ContentPack, CreatureDef, ItemDef, NodeDef, RecipeDef, RegionDef, RoomDef } from '../../engine/types';
import { creature } from '../core/creatures';
import { box, food, item, mat, tool, weapon, wear } from '../kit';
import { kandyPeople, kandyQuests } from './kandy_people';

/**
 * Kandy and the King’s country, 1802: Senkadagala Maha Nuwara, the Great City, shut behind its
 * thorn-gates and its passes, which the Portuguese burned three times and the Dutch once, and
 * which none of them kept. The Mahaweli goes round it on three sides. Inside are the Temple of
 * the Tooth, the four devales, the King’s artificers at their forges and benches, the fencing
 * masters of the Ilangam, and a court that watches every stranger. Outside are the brass-founders
 * of Gadaladeniya, the carved hall of Embekke, the mat-weavers of Dumbara, the grass hills of
 * Hantana and the cloud forest of Hunnasgiriya. It is a country for craftsmen and fighters, and
 * for anyone who can keep his voice down.
 */

const region: RegionDef = {
  id: 'kandy',
  name: 'Kandy and the King’s Country',
  desc: 'The hill kingdom that three European nations have failed to take: the pass of Balana, the great river looped round the capital, the Temple of the Tooth and the streets of the King’s artificers, and beyond them the mat-weavers’ valley of Dumbara and the grass hills of Hantana.',
  level: [15, 25],
  climate: 'hill',
  faction: 'kandy',
  infirmary: 'kandy_hetti_vidiya',
  ambient: [
    'A drum speaks from a hilltop, a short phrase, and another hill repeats it.',
    'Mist comes down off the ridges and takes the far side of the valley away.',
    'The air is cool here, and smells of woodsmoke and wet earth.',
    'A hawk-eagle turns very high up, calling, in a sky the colour of a pearl.',
    'Somewhere a temple horn sounds, long and cracked, and stops.',
    'Rain crosses the hills in a grey column, a mile off, going somewhere else.',
  ],
};

const creatures: CreatureDef[] = [
  creature('kandy_barking_deer', 'barking deer', 8, 'skittish', 'A small red deer, no higher than a goat, with a ridged face and a pair of short curved tusks under its lip. It lives alone in the edges of the hill forest, and when it is alarmed it barks like a hoarse dog, over and over, so that every leopard on the mountain knows where it is.',
    { tags: ['beast', 'game', 'deer'], keywords: ['deer', 'muntjac', 'barking', 'olu-muwa'], loot: [{ item: 'venison', qty: [1, 2] }, { item: 'deer_antler', chance: 0.25 }], skin: [{ item: 'deer_hide' }] }),
  creature('kandy_hill_boar', 'grey hill boar', 19, 'territorial', 'An old boar of the high forest, grizzled almost white along the spine and as high at the shoulder as a man’s hip. One tush is broken short. It has been rooting cardamom out of this slope for longer than the pickers have been coming to it, and regards the matter as settled.',
    {
      tags: ['beast', 'game'], damageType: 'pierce', tough: 1.2, keywords: ['boar', 'pig', 'ura', 'hog'],
      attacks: [
        { name: 'gore', dmg: [14, 25], type: 'pierce', status: ['bleeding', 25, 0.3], msg: '{creature} hooks upward at {target} with its one good tush' },
        { name: 'charge', dmg: [13, 22], type: 'crush', weight: 0.6, status: ['stunned', 2, 0.15], msg: '{creature} comes down the slope at {target} like a rolled boulder' },
      ],
      loot: [{ item: 'boar_meat', qty: [2, 4] }, { item: 'boar_tusk', qty: [1, 2], chance: 0.8 }], skin: [{ item: 'boar_hide', qty: 2 }],
    }),
  creature('kandy_sora', 'hill robber', 17, 'pack', 'A lean man in a loincloth and a blackened face, with a short sword and a round shield of hide. The King’s law is hard on robbers, and so the robbers of the King’s country are of two kinds only: the very quick, and the recently arrived.',
    {
      tags: ['human'], damageType: 'slash', coins: [20, 70], flee: 0.12, keywords: ['robber', 'sora', 'thief', 'man', 'bandit'],
      nocorpse: true, death: 'The robber throws his shield at your face, goes backward off the path into the trees, and is gone downhill in a crashing of branches.',
      attacks: [
        { name: 'short sword', dmg: [12, 22], type: 'slash', status: ['bleeding', 20, 0.2], msg: '{creature} cuts at {target} from behind his shield' },
        { name: 'shield rim', dmg: [10, 18], type: 'crush', weight: 0.5, status: ['stunned', 2, 0.15], msg: '{creature} drives the rim of his shield at {target}' },
      ],
      loot: [{ item: 'betel_quid', qty: [1, 3], chance: 0.6 }, { item: 'jaggery', chance: 0.3 }, { item: 'kastane', chance: 0.03 }, { item: 'hide_shield', chance: 0.05 }, { item: 'herbal_tonic', chance: 0.2 }],
    }),
  creature('kandy_matchlock_man', 'renegade gun-man', 21, 'aggressive', 'A soldier of the King’s gun-men who has taken his long gun and his powder and gone to the hills with them. He wears what is left of a red jacket, keeps a length of slow-match alight in a bamboo at his belt, and has the settled look of a man who knows exactly what the penalty is and has decided to deserve it.',
    {
      tags: ['human'], damageType: 'crush', coins: [30, 90], keywords: ['gun-man', 'gunman', 'renegade', 'soldier', 'man', 'deserter'],
      nocorpse: true, death: 'The gun-man sits down suddenly with his back against a tree, lets the long gun slide out of his hands, and waves you away with two fingers. When you look again he has crawled off.',
      attacks: [
        { name: 'long gun', dmg: [20, 36], type: 'shot', weight: 0.4, msg: '{creature} lays his long gun across a branch and fires at {target}' },
        { name: 'gun-butt', dmg: [14, 24], type: 'crush', status: ['stunned', 2, 0.2], msg: '{creature} reverses his gun and swings the butt at {target}' },
        { name: 'knife', dmg: [13, 22], type: 'pierce', weight: 0.6, status: ['bleeding', 20, 0.25], msg: '{creature} comes in under {target}’s guard with a broad knife' },
      ],
      loot: [{ item: 'gun_lock', chance: 0.6 }, { item: 'gunpowder', qty: [1, 2], chance: 0.6 }, { item: 'lead_balls', chance: 0.5 }, { item: 'paper_cartridge', qty: [2, 5], chance: 0.5 }, { item: 'bondikula', chance: 0.04 }],
    }),
  creature('kandy_broken_master', 'Maruwalliye Rala', 24, 'boss', 'A spare, grey, upright man of fifty with oiled hair knotted behind and a body like a bundle of cords. He was a master of the Maruwalliya school, and fought before the King; then he killed a pupil of the other school in a bout that had been forbidden, and walked out of the city the same night. Coiled at his waist like a belt is an ethunu kaduwa: a sword of four ribbon blades, each as long as a man and as limber as a whip. He stands quite still. Only his eyes move, and they have already been everywhere on you that matters.',
    {
      article: '', keywords: ['rala', 'maruwalliye', 'master', 'fighter', 'man', 'broken'], tags: ['human'], damageType: 'slash', armor: 5, tough: 2.6, worth: 4, coins: [200, 420],
      attacks: [
        { name: 'whip-sword', dmg: [18, 31], type: 'slash', status: ['bleeding', 30, 0.45], msg: '{creature} uncoils the whip-sword in one turn of the wrist, and four blades sing round {target} at once' },
        { name: 'nerve strike', dmg: [14, 24], type: 'crush', weight: 0.5, status: ['weakened', 20, 0.4], msg: '{creature} touches {target} under the arm with two stiff fingers, no harder than a knock at a door' },
        { name: 'throw', dmg: [16, 28], type: 'crush', weight: 0.5, status: ['stunned', 3, 0.35], msg: '{creature} takes {target} by the wrist, turns, and the ground arrives' },
      ],
      loot: [{ item: 'kandy_ethunu_kaduwa' }, { item: 'physicians_draught', qty: 2 }, { item: 'angam_bracers', chance: 0.5 }, { item: 'silver_ducatoon', qty: [3, 7] }],
      nocorpse: true,
      death: 'Maruwalliye Rala goes down on one knee, lays the coiled sword on the rock between you, and puts his palms together over it. “That was the seventh lock,” he says. “I taught it to nobody. Tell the old man at the Ilangam that somebody found it out alone.” He gets up, without the sword, and walks into the cloud; and nobody in the King’s country sees him again.',
    }),
];

const items: ItemDef[] = [
  food('kandy_kavum', 'oil-cake', 0.2, 5, 14, 'A konda kavum: a little cake of rice-flour and kitul treacle fried in coconut oil, with a top-knot twisted up in the middle of it by a turn of the cook’s stick. No New Year, wedding or homecoming in the hill country is lawful without a tray of them.', { stack: 20, keywords: ['kavum', 'cake', 'oil-cake', 'sweet'] }),
  item('kandy_temple_flowers', 'tray of temple flowers', 'misc', 0.3, 4, 'A tray of plaited leaf heaped with white jasmine, blue water-lily and the petals of the sal tree, sprinkled with water to keep them. They are for laying before a shrine, and it is ill manners to smell them first: the scent belongs to the offering.', { stack: 10, tags: ['offering'], keywords: ['flowers', 'tray', 'jasmine', 'offering', 'lilies'], plural: 'trays of temple flowers' }),
  mat('kandy_hana_leaf', 'bundle of hana leaves', 1.0, 3, 'Sword-shaped leaves of the hana plant, as long as an arm and banded with grey. Scraped with a wooden blade, each gives up a hank of white fibre as fine as hair and as strong as wire.', ['fibre'], { stack: 20, keywords: ['hana', 'leaves', 'leaf', 'bundle', 'niyanda'], plural: 'bundles of hana leaves' }),
  mat('kandy_hana_cord', 'hank of hana cord', 0.2, 14, 'White hana fibre, scraped, washed, and twisted on the thigh into a hard, even cord. The mat-weavers of Dumbara dye it red, black and yellow, and the King’s archers will have nothing else for a bowstring.', ['fibre', 'cordage'], { stack: 20, keywords: ['hana', 'cord', 'hank', 'fibre', 'string'], plural: 'hanks of hana cord' }),
  wear('kandy_tuppotti', 'tuppotti', 'waist', 0, 1.2, 220, 'Eight yards of fine white muslin, wound and pleated round the waist over the lower cloth until the wearer is half as broad again as nature made him. In the King’s country a man’s consequence is measured, quite literally, at the hip.', { bonus: { presence: 1 }, keywords: ['tuppotti', 'cloth', 'muslin', 'waist-cloth'] }),
  item('kandy_brass_lamp', 'brass hanging lamp', 'light', 2.4, 260, 'A lamp of cast brass on a chain, with a bowl for the oil, seven lips for seven wicks, and a cock with a fanned tail standing on the lid. It is the work of the founders of Gadaladeniya, and throws a wide, steady, yellow light.', { level: 14, light: { minutes: 120, fuel: 'lamp_oil' }, keywords: ['lamp', 'brass', 'pahana', 'hanging lamp'] }),
  box('kandy_dumbara_bag', 'Dumbara bag', 14, 0.5, 120, 'A shoulder bag of hana fibre woven on the mat-loom, in bands of red, black and natural white, with a row of small stiff birds along the flap. It will carry a surprising weight, and it sheds rain like a duck.', { slot: 'shoulder', keywords: ['bag', 'dumbara', 'satchel'] }),
  item('kandy_giraya', 'brass areca-cutter', 'treasure', 0.4, 150, 'A giraya: a hinged cutter for slicing areca-nut, cast in brass and chased all over. This one is made in the shape of a woman with her hands joined above her head, so that the nut is cut, with some ceremony, between her arms.', { tags: ['brassware'], keywords: ['giraya', 'cutter', 'areca-cutter', 'brass', 'nut-cutter'] }),
  item('kandy_veda_pota', 'ola-leaf physic book', 'book', 0.7, 320, 'Two hundred strips of talipot leaf, strung on a cord between boards of lacquered wood and written from edge to edge with a stylus. It is a copy of a physician’s book of prescriptions, made by a novice of Malwatte as a writing exercise, with the errors scraped out by his teacher.', { tags: ['book'], skillBonus: { medicine: 4 }, keywords: ['book', 'ola', 'physic', 'pota', 'leaves'], read: 'It is in verse, so that it may be got by heart. One page, more thumbed than the rest: “For the bite of the hooded one: the root that the mongoose seeks, ground on a clean stone, by one who has not spoken since he rose.” In the margin, in another hand: “Or a snake-stone. The mongoose is not always at home.”' }),
  weapon('kandy_lee_staff', 'lacquered fighting staff', 'polearms', [9, 19], 'crush', 2.8, 2.6, 1500, 'A six-foot staff of kitul heartwood, lacquered in rings of red and black and bound at each end with brass. It is the weapon a pupil of the Ilangam learns first and a master goes back to last, and it is never out of balance in any grip.', { level: 17, w: { twoHanded: true, parry: 3 }, keywords: ['staff', 'pole', 'lee', 'stick'] }),
  weapon('kandy_kings_gun', 'silver-mounted bondikula', 'firearms', [28, 54], 'shot', 3.4, 8.5, 4200, 'A long gun of the King’s own workshop: a barrel of twisted iron browned to the colour of a plum, a stock of kitul lacquered red and overlaid with pierced silver, and a lock chiselled all over with creeper-work, which nevertheless strikes like a snake. The Dutch, who had reason to know, said the Kandyans made better firelocks than they did.', { level: 22, w: { twoHanded: true, ranged: { ammo: 'cartridge', firearm: true, loadTime: 8, misfire: 0.04 }, accuracy: 7 }, tags: ['firearm', 'longgun'], keywords: ['bondikula', 'gun', 'long gun', 'firelock'] }),
  weapon('kandy_royal_kastane', 'kastane of the King’s armoury', 'blades', [11, 23], 'slash', 2.7, 2.1, 3000, 'A short curved sword from the King’s own store. The hilt is a lion’s head of gold with a crest that runs back along the knuckle-guard, the quillons end in small startled demons, and the scabbard is of chased silver over horn. The blade under all this is plain, grey, and extremely sharp. It is given, not sold, and the gift is written down.', { level: 22, unique: true, article: 'the', bonus: { presence: 2 }, keywords: ['kastane', 'sword', 'blade', 'lion'] }),
  weapon('kandy_ethunu_kaduwa', 'ethunu kaduwa', 'blades', [12, 24], 'slash', 2.4, 1.8, 3600, 'The whip-sword of the old angam masters: four ribbons of spring steel, each five feet long and two fingers wide, riveted into a single grip. It is worn coiled round the waist like a belt. Uncoiled by a hand that knows it, it fills a circle ten feet across with edges; in any other hand it is chiefly a danger to the owner. This one is very old, and the grip is worn to somebody else’s fingers.', { level: 24, unique: true, article: 'the', w: { accuracy: 6 }, skillBonus: { dodge: 2 }, keywords: ['whip-sword', 'ethunu', 'kaduwa', 'sword', 'whip', 'blades'] }),
  wear('kandy_master_bracers', 'pair of Sudaliya master’s bracers', 'wrist', 3, 0.9, 2400, 'Forearm guards of buffalo hide boiled in wax and faced with strips of grey steel, each strip engraved with one of the eighteen holds of the Sudaliya school. They have been handed from master to master, and are given outside the school perhaps once in a generation.', { level: 24, unique: true, article: 'a', skillBonus: { unarmed: 9, dodge: 3 }, keywords: ['bracers', 'guards', 'sudaliya', 'master'], plural: 'pairs of Sudaliya master’s bracers' }),
  tool('kandy_carvers_chisel', 'carver’s golden chisel', ['chisel'], 0.3, 900, 'A wood-carver’s chisel with a blade of grey steel worn narrow by a century of whetstones, and a handle of ebony capped with a ferrule of soft yellow gold. On the ferrule is scratched a single line of old letters: “The fifth face is the one you do not carve.”', { unique: true, article: 'the', skillBonus: { carpentry: 4 }, keywords: ['chisel', 'golden', 'carver', 'tool'] }),
  wear('kandy_hermit_beads', 'hermit’s crystal beads', 'neck', 0, 0.2, 1200, 'A hundred and eight beads of rock-crystal on a cord that has been renewed many times, each bead worn slightly flat on one side by a thumb. They are cold when you take them up, and stay cold.', { level: 16, unique: true, article: 'the', bonus: { willpower: 2 }, skillBonus: { lore: 3 }, keywords: ['beads', 'rosary', 'crystal', 'hermit'] }),
  wear('kandy_powder_horn', 'lion powder-horn', 'belt', 0, 0.6, 1400, 'A powder-flask made from the tip of an elephant’s tusk, carved all round with a procession of lions, each holding the tail of the one in front, and stoppered with a silver lion’s head whose tongue is the measure. It was made for the captain of a watch, and it keeps powder dry in any weather.', { level: 18, unique: true, article: 'the', skillBonus: { firearms: 3, gunsmithing: 2 }, keywords: ['horn', 'powder-horn', 'flask', 'lion', 'ivory'] }),
  wear('kandy_pirit_casket', 'pirit casket', 'neck', 0, 0.1, 1500, 'A tiny casket of gilt copper in the shape of a relic-shrine, no bigger than the top joint of a thumb, hung on a cord of white thread that was held by forty monks through a night of chanting. Inside is a strip of copper foil rolled up tight, with a verse of protection scratched upon it.', { level: 18, unique: true, article: 'the', bonus: { willpower: 1, luck: 1 }, keywords: ['casket', 'pirit', 'relic', 'amulet', 'thread'] }),
  wear('kandy_madige_ring', 'Madige seal-ring', 'finger', 0, 0.05, 1300, 'A heavy ring of silver set with a flat red carnelian, cut with three lines of Arabic and a pack-bullock no bigger than a grain of rice. It is the seal of the King’s carriers, the Madige, whose bullocks take the country’s areca down to the sea and bring its salt back. Any trader between Puttalam and Batticaloa knows what it means when it is pressed in wax.', { level: 18, unique: true, article: 'the', skillBonus: { bartering: 4, appraisal: 2 }, keywords: ['ring', 'seal', 'seal-ring', 'madige', 'carnelian'] }),
];

const rooms: RoomDef[] = [
  // ─────────────────────────────── The pass ───────────────────────────────
  {
    id: 'kandy_gravets', region: 'kandy', title: 'Within the Thorn-Gate: the King’s Side', terrain: 'road', flags: ['safe'], xy: [-6, 0],
    ambient: ['One of the watch is scratching a name on a strip of leaf, with his tongue between his teeth.', 'A carrier comes down the root-stair at a trot with two bags of areca on a pole, and squats to be counted.', 'The drum under the tree-hut says three words to the hills, and the hills say them on.'],
    desc: 'On the King’s side of the thorn the same road goes on, and nothing else is the same. There are no milestones. The path is two feet wide and worn knee-deep into the red earth by bare feet, because it is the King’s law that no road into his country shall be broad enough for a gun; and it goes up at once, by a staircase of roots, into forest. A watch-house of mud and thatch stands beside it, with a rack of long guns under the eaves and a writing-board hung by the door, and here every stranger’s name is scratched on a strip of leaf before he goes one step further. The hurdle and the stream lie west. The path climbs east toward the pass.',
    descNight: 'A fire burns before the watch-house, and the men round it stop talking when you come into its light. The hurdle lies west; eastward the path is a black hole in the trees.',
    exits: {
      east: { to: 'kandy_balana', if: { flag: 'kandy_pass' }, blocked: 'Two men of the watch lower their staves across the path, without any ill-will at all. “Your name is not on a leaf. Speak to the Arachchi.” (ASK the gate arachchi ABOUT a PASS.)', stamina: 6, msg: 'You go up the staircase of roots into the forest, and the gate drops out of sight below you.' },
    },
    details: {
      path: 'Two feet wide, and sunk like a ditch. In the rains it is a stream. An army that came up it would come one man at a time, and the King’s gun-men know every tree it passes.',
      guns: 'Long, slender firelocks with red lacquered stocks, each on its two pegs, each with a rag in the muzzle. They are cleaner than anything on the other side of the hedge.',
      board: 'A plank hung on a cord, with a bundle of leaf strips and an iron stylus tied to it. Every name that goes up the pass is on a strip like these, and the strips go up the pass faster than the names do.',
      'watch-house': 'Mud walls, a thatch, and a verandah where the watch sit. It has no door: the King’s watch do not shut themselves in.',
    },
    discover: ['The King’s side of the thorn-gate', 40],
  },
  {
    id: 'kandy_balana', region: 'kandy', title: 'Balana: the Look-Out', terrain: 'mountain', xy: [-5, 0],
    ambient: ['The watchman on the breastwork has not moved since you came, and has not once looked at you; he is looking at the low country.', 'Far below, a thread of smoke goes up out of the forest and leans over.', 'A troop of monkeys crosses the path in single file, each one stopping to look at you from the same stone.'],
    desc: 'The path climbs for two hours through forest so steep that the roots of one tree are level with the crown of the next, and comes out at last upon a shoulder of naked rock with half the low country spread under it: forest to the edge of sight, the glint of the Kelani, and on a clear day a white line that is the sea. This is Balana, the Look-Out. Portuguese armies came up this path three times in a hundred years, and two of them did not go down again. On the crest stands the King’s watch: a breastwork of piled stone, a hut, and a great drum under its own thatch. An old redoubt of squared stone, built by nobody now knows which side, crumbles among the trees just north of it. The path goes down west to the gate, and on eastward over the crest.',
    descNight: 'The low country is a black sea under the stars, with two or three sparks of fire in it that are villages. A man of the watch sits by the drum-shed with a gun across his knees. The path goes down west and on east.',
    exits: {
      west: { to: 'kandy_gravets', stamina: 4, msg: 'You go down the root-stair with your hands on the bank, and the forest closes over the sky.' },
      east: { to: 'kandy_kadugannawa', stamina: 4 },
    },
    details: {
      view: 'Forest, and forest, and forest, falling away in blue folds to a line of light. Somewhere in it is the thorn-gate, Sitawaka, the river, Colombo. From here the King’s watch can see an army two days before it arrives, and count it.',
      breastwork: 'Stones piled chest-high across the neck of the pass, with gaps for guns. It would not stop a cannon-ball. No cannon has ever been got up here to try.',
      redoubt: 'Four walls of squared stone, roofless, with a fig tree growing through one corner. In the wall that faces the drum-shed there is a low door of iron-wood without a handle or a keyhole.',
      path: 'It is the only way up, and it is overlooked the whole way.',
    },
    features: [
      { id: 'signal_drum', name: 'great signal drum', keywords: ['drum', 'signal', 'bera', 'skin', 'door', 'magazine', 'stroke', 'strokes'],
        desc: [
          { if: { flag: 'kandy_drum_solved' }, text: 'A drum as long as a man, hollowed from one jak trunk, slung under its own thatch. In the wall of the old redoubt behind it the iron-wood door stands a hand’s breadth open, and the watch have hung a garland on it.' },
          { text: 'A drum as long as a man, hollowed from a single jak trunk and slung under its own thatch. Its two heads are of different hides and give different voices, and the watch play it with the hand and the stick: THA, a slap that cracks; JI, a ring from the rim; THO, a deep note from the middle of the skin that carries six miles; NAM, a dull closed stroke that ends a phrase. The watchman does not object to a stranger trying it, provided nothing is said by accident. In the wall of the old redoubt behind the drum-shed is a low door of iron-wood without a handle. The watch say it opens to whoever can beat the old word for “all is well”, and that not one of them was ever taught it; the drummers of the Temple in the city were. (You could BEAT a stroke: THA, JI, THO or NAM.)' },
        ],
        sequence: {
          verb: 'beat', steps: ['tho', 'tho', 'ji', 'nam'], decoys: ['tha'], flag: 'kandy_drum_solved',
          progress: 'The stroke goes out over the low country. After a moment, very faintly, something behind the iron-wood door answers it with a tick, like a latch considering.',
          fail: 'The stroke goes out over the low country, and the watchman turns his head and looks at you for the first time. Behind the iron-wood door, whatever was listening has stopped. That was not the old word.',
          solved: [
            { msg: 'The elephant walks, and walks again; the bird calls; the door shuts. As the last dull stroke dies, a bar falls somewhere inside the redoubt wall, and the iron-wood door swings a hand’s breadth inward on its own weight. Behind it is a stone cupboard, dry as a bone: the powder-store of some captain of the watch who died without telling his successor the word. Three horns of powder are still good. Beside them, wrapped in an oiled deerskin, is the captain’s own flask.',
              giveItem: 'kandy_powder_horn', xp: 380, discover: ['kandy_balana_magazine', 'The old word of the Balana watch', 80], rumor: '{name} has beaten the lost “all is well” on the great drum at Balana, and the old magazine has opened.' },
            { giveItem: ['gunpowder', 3] },
            { giveItem: ['lead_balls', 2] },
          ],
        } },
    ],
    nodes: ['stone_quarry', 'maana_grass', 'bee_rock'],
    spawns: [{ creature: 'toque_macaque', max: 2, respawn: 300 }, { creature: 'giant_squirrel', max: 1, respawn: 300 }, { creature: 'kandy_sora', max: 1, respawn: 700, chance: 0.35, if: { time: ['night'] } }],
    discover: ['The pass of Balana', 60],
  },
  {
    id: 'kandy_kadugannawa', region: 'kandy', title: 'Kadugannawa: the Head of the Pass', terrain: 'village', flags: ['safe'], stations: ['fire'], xy: [-4, 0],
    ambient: ['A bullock shakes its head, and the wooden bell at its neck knocks twice.', 'Two drivers are arguing, in Tamil, about a salt-bag that has got wet.', 'A boy goes along the line of beasts with a bamboo of water, and each one drinks in turn without being told.'],
    desc: 'Over the crest the forest opens, and you are in another country: cooler air, a sky that seems nearer, and hills cut from foot to crown into narrow rice-terraces, each a step of green water held by a wall of mud. Kadugannawa is the first hamlet of it, a dozen roofs among areca palms and jak at the head of the pass, and it lives by the road. Here the tavalams halt: strings of pack-bullocks with wooden bells, driven by Moormen of the King’s carriers, who bring the low country’s salt and cloth and dried fish up the pass and take the hills’ areca down. The beasts are unloaded in a trodden yard beside a customs-shed, where every bag is counted for the King. The pass lies west; the road to the river and the city goes east; a path leaves south among the terraces.',
    descNight: 'The bullocks are lying down in the yard, chewing, and their drivers sleep among the salt-bags, each with one hand through a rope. A single lamp burns in the customs-shed. The pass lies west, the river road east, and a path goes south.',
    exits: { west: { to: 'kandy_balana', stamina: 3 }, east: 'kandy_peradeniya', south: 'kandy_gadaladeniya' },
    details: {
      terraces: 'Some are no wider than a sleeping-mat, and the wall that holds each is higher than the field is broad. The water is let down from one to the next through a notch stopped with a sod. It has been done so for a thousand years, and not a cupful is wasted.',
      bullocks: 'Small, hard, hump-backed beasts, each with a pair of bags slung across a pad of straw. They carry a hundredweight apiece up a path a goat would think about.',
      bells: 'Hollowed blocks of wood with two wooden clappers. Each tavalam has its own note, and the villages know who is coming a mile off.',
      shed: 'A thatch on posts, a pair of scales hung from the ridge, and a clerk’s mat. A bag that has not been through it has not, in law, come up the pass.',
      yard: 'Beaten hard as a threshing-floor, and dotted with the stones that have served a hundred years of drivers for a hearth.',
    },
    features: [
      { id: 'rest_hall', name: 'travellers’ rest-hall', keywords: ['ambalama', 'rest-hall', 'hall', 'pavilion', 'rest'], if: { worldFlag: 'kandy_ambalama_built' },
        desc: 'A new ambalama stands by the road: a floor of dressed stone raised knee-high, four pillars at each corner, and a roof of tiles with a carved finial, open on every side to the wind. Anybody may rest in it, of any nation or condition, and by old custom nobody in it may be asked his business. (You could REST IN THE HALL.)',
        actions: [
          { verbs: ['rest', 'sit', 'lie'], cooldown: 900,
            do: [{ msg: 'You put down your load, stretch out on the cool stone with your head on your arm, and watch the swallows going in and out under the tiles. When you get up, the pass has gone out of your legs.', roomMsg: '{name} lies down for a while in the new rest-hall.', heal: 40, stamina: 80 }] },
        ] },
    ],
    nodes: ['areca_palms', 'jak_tree', 'pepper_vines'],
    spawns: [{ creature: 'jungle_fowl', max: 2, respawn: 300 }],
    discover: ['Kadugannawa, at the head of the pass', 40],
  },
  {
    id: 'kandy_gadaladeniya', region: 'kandy', title: 'Gadaladeniya: the Brass-Founders’ Rock', terrain: 'village', flags: ['safe'], stations: ['forge', 'fire'], xy: [-4, -1],
    ambient: ['Somewhere a mould is broken open, and there is a small silence while a man looks at what is inside.', 'A dozen little hammers are going at once, none in time with another.', 'A woman carries a tray of black wax birds across the lane, shielding them from the sun with her hand.'],
    desc: 'A whale-back of bare grey rock rises out of the paddy, and on the top of it, where the sun strikes all day, stands a temple of cut stone four hundred and fifty years old: square, heavy, carved with dancers and dwarfs, and unlike anything else in the hill country, because the king who raised it sent across the strait for his master-builder. Round the foot of the rock lies the hamlet of the men who cast brass. Every yard has a pit-furnace and a heap of charcoal, and under every eave stand rows of things modelled in black wax, waiting for their coats of clay: lamps, bowls, betel-boxes, a cock, an elephant. The place rings from morning to night with small hammers. A path goes north to the pass road, and another east through the fields to Embekke.',
    descNight: 'The furnaces are banked, and each yard shows one red eye in the dark. On the rock above, a single lamp burns before the stone temple. Paths go north and east.',
    exits: { north: 'kandy_kadugannawa', east: 'kandy_embekke' },
    details: {
      temple: 'It stands on the naked rock without any foundation at all. The roof is a stone dome, the doorway is flanked by stone dancers with drums, and inside, in the half-dark, a seated Buddha looks out over the heads of four hundred and fifty years of founders.',
      rock: 'Grey, smooth, and hot under the foot by noon. Rain-water stands in a hollow near the top where lotus has been planted.',
      inscription: 'Long lines of old letters are cut straight into the rock beside the steps: who built the temple, in what year of which king, and which fields were given to feed its monks. The founders’ children slide down the rock beside it on sheets of plantain bark.',
      furnaces: 'A pit in the ground, a clay hood, and a pair of goatskin bellows worked by a boy with his feet. The mould goes in upside down, with the crucible of metal luted to its mouth, and is turned over when the colour of the flame says so.',
      wax: 'Everything is first made in wax, down to the last feather; then coated in clay and baked, so that the wax runs out and leaves its shape behind for the brass to fill. Each mould is broken to get the casting out. Nothing here is ever made twice.',
    },
    nodes: [{ node: 'clay_bank', desc: 'Behind the yards lies the pit of smooth grey clay from which the casters coat their wax.' }, 'hollow_bee_tree'],
    spawns: [{ creature: 'peafowl', max: 1, respawn: 400 }],
    discover: ['The brass-founders’ hamlet at Gadaladeniya', 40],
  },
  {
    id: 'kandy_embekke', region: 'kandy', title: 'Embekke: the Hall of the Carved Pillars', terrain: 'village', flags: ['safe', 'sacred'], stations: ['workbench'], xy: [-3, -1],
    ambient: ['A carver runs his palm down a pillar as he passes it, as a man touches a child’s head.', 'Sparrows quarrel in the rafters, and a little dust comes down through a bar of sun.', 'From behind the hall comes the small, dry, regular sound of a chisel being walked along a line.'],
    desc: 'Among the rice-fields stands a village devale of the god of Kataragama, and before it a hall that people cross the kingdom to see. It is a long open pavilion under a high roof, built for the god’s drummers and dancers, and the roof is carried on thirty-two pillars of iron-wood. Each pillar is square at the foot, eight-sided above, and square again at the height of a man’s chest; and on each of the four faces of that square is a carving, cut deep and polished by four hundred years of hands. There are a hundred and twenty-eight of them, and no two are alike. The woodcarvers who keep the hall live in the lane behind it, and their benches stand under its eaves. Paths go west to Gadaladeniya and north to the ferry.',
    descNight: 'The hall is a forest of black pillars under a black roof, with one lamp burning at the far end before the god’s door. The carvings are only shapes under the fingers. Paths go west and north.',
    exits: { west: 'kandy_gadaladeniya', north: 'kandy_peradeniya' },
    details: {
      wrestlers: 'Two men locked together, each with a grip on the other’s waistcloth, so evenly matched that after four hundred years neither has gained an inch.',
      swans: 'Two swans with their long necks twined round each other in a knot that has no beginning. The carvers call it the hansa puttuwa, and brides are brought to look at it.',
      eagle: 'A bird with two heads, looking both ways at once, its wings spread to fill the square. It was the badge of the kings who built the hall.',
      dancer: 'A woman dancing, one knee lifted and one arm thrown back, with her skirt flying. If you look at her for long enough you can hear the drum.',
      horseman: 'A soldier on a prancing horse, with a sword and a small round shield, and an expression of great self-satisfaction.',
      mother: 'A woman suckling a child, and smiling down at it. Somebody has rubbed her face so often that it shines.',
      bull: 'A bull and an elephant, facing each other, sharing one head between them: cover one body with your hand and it is plainly the other.',
      lotus: 'A lotus seen from above, every petal undercut so that it stands off the wood.',
      roof: 'At the gable end twenty-six rafters come together like the ribs of a fan, and are held by one great wooden pin. Take out the pin, the carvers say, and the roof would open like a flower. Nobody has tried.',
    },
    features: [
      { id: 'carved_pillars', name: 'carved pillars', keywords: ['pillars', 'pillar', 'carvings', 'carving', 'panels', 'panel', 'faces'],
        desc: [
          { if: { flag: 'kandy_pillars_solved' }, text: 'Thirty-two pillars, a hundred and twenty-eight carvings. On the pillar nearest the god’s door, the panel of the dancer stands a finger’s breadth proud of the wood, and behind it is a neat empty socket the length of a hand.' },
          { text: 'Thirty-two pillars, a hundred and twenty-eight carvings: wrestlers, a horseman, entwined swans, a two-headed eagle, a mother and child, a dancer, a lotus, the bull that is also an elephant, and a hundred more. If you press them, most are as solid as the tree they were cut from. A few, on the pillars nearest the god’s door, give very slightly under the hand, as a well-fitted drawer does: the WRESTLERS, the SWANS, the EAGLE, the DANCER, the HORSEMAN, the MOTHER, the BULL and the LOTUS. The carvers of the lane know that some panels were re-set by an ancestor of theirs; ask them what he left behind. (You could TOUCH a carving.)' },
        ],
        sequence: {
          verb: 'touch', steps: ['wrestlers', 'swans', 'eagle', 'dancer'], decoys: ['horseman', 'mother', 'bull', 'lotus'], flag: 'kandy_pillars_solved',
          progress: 'The panel sinks the thickness of a fingernail and stays. Inside the pillar something wooden slides and stops.',
          fail: 'The panel sinks, and at once every one you have pressed comes back out together with a soft knock. Overhead a sparrow flies up. That was not the order of the verse.',
          solved: [
            { msg: 'What a man has in his arms; what he has in his heart; what he has over his head; what he has in his feet. As the dancer sinks, her whole panel turns on a wooden pin and stands out from the pillar like the lid of a box. In the socket behind it, wrapped in a rag stiff with old oil, lies a chisel with a ferrule of gold: the tool of the man who re-set the panels, put back where he took the wood from.',
              giveItem: 'kandy_carvers_chisel', xp: 360, discover: ['kandy_embekke_panels', 'What the old carver left in the pillar', 80], rumor: '{name} has found the old master’s chisel inside a pillar of the carved hall at Embekke.' },
          ],
        } },
    ],
    nodes: ['fruit_trees', 'betel_vines'],
    discover: ['The carved hall of Embekke', 60],
  },
  {
    id: 'kandy_peradeniya', region: 'kandy', title: 'The Ferry at Gannoruwa', terrain: 'river', flags: ['water'], fish: 'river', xy: [-3, 0],
    ambient: ['The ferry cable lifts dripping out of the river, tightens, and sags again.', 'A fish turns over in the brown water with a flash like a dropped coin.', 'On the far bank a man shouts for the ferry, and the ferrymen finish their betel first.'],
    desc: 'The road comes down to the Mahaweli, the Great Sandy River, which goes round the King’s city on three sides like an arm round a child. Here it is a hundred and fifty yards of strong brown water between high banks of bamboo, and it is crossed on a platform laid over two dug-out canoes, which the ferrymen haul hand over hand along a cable of twisted rattan. On the near bank, upstream, are the walls of the King’s garden of Peradeniya, with jak and coconut and flowering trees showing over them. The level ground beside the landing is the field of Gannoruwa. A Portuguese army was brought to battle on it in the year 1638, with its back to this water; and the ferrymen say that their fathers’ nets used to bring up helmets. The road goes back west to the pass. A path follows the bank south to Embekke. The city is on the other side. The water here is good fishing, and a patient hand with a line would not wait long.',
    descNight: 'The river is a wide moving darkness that you hear rather than see. The ferry is tied up under the bank, and a fire burns where the ferrymen sleep. The road goes west, a path south; the city is across the water.',
    exits: {
      west: 'kandy_kadugannawa', south: 'kandy_embekke',
      east: { to: 'kandy_hetti_vidiya', msg: 'You step on to the platform. The ferrymen lean on the cable, the canoes sidle out into the current, and the far bank comes slowly across the water to meet you.' },
    },
    details: {
      cable: 'Rattan, three canes twisted together to the thickness of a wrist, made fast to a jak tree on each bank. It is renewed every year after the floods, and the old one is cut up for the ferrymen’s children to swing on.',
      garden: 'A wall of mud and stone with flowering branches hanging over it. Inside, the kings have a small house for the hot months and every tree they have ever taken a fancy to. A stranger sees the outside of the wall.',
      field: 'Flat ground under grass, grazed by the ferrymen’s buffaloes. Nothing marks it. Of the army that stood here, the story goes that thirty-three men lived.',
      river: 'It rises under the Peak, and reaches the sea at Trincomalee, two hundred miles away, having gone round three sides of the kingdom to get there. In the rains it comes down the colour of brick, carrying whole trees.',
    },
    nodes: ['bamboo_clump', 'clay_bank', 'fruit_trees'],
    spawns: [{ creature: 'water_monitor', max: 1, respawn: 300 }, { creature: 'mugger_crocodile', max: 1, respawn: 900, chance: 0.3, if: { time: ['night', 'dusk'] } }],
    discover: ['The Mahaweli at Gannoruwa', 45],
  },

  // ─────────────────────────────── The Great City ───────────────────────────────
  {
    id: 'kandy_hetti_vidiya', region: 'kandy', title: 'Hetti Vidiya: the Strangers’ Street', terrain: 'town', flags: ['safe', 'inn', 'bank'], stations: ['fire'], xy: [-1, 0],
    ambient: ['A Chetty’s clerk reads figures aloud from a strip of leaf, and another repeats them, and neither looks up.', 'A pedlar unrolls his pack on a verandah, and three women appear from nowhere to tell him his prices are shameful.', 'Somebody in the rest-hall is frying something in coconut oil, and the whole street knows it.'],
    desc: 'The ferry lands you at the foot of a street, and it is the one street of the Great City where a stranger may sleep. The King’s own people do not keep shops; trade is for foreigners, and here the foreigners are kept: Chetties from the Coromandel coast with bolts of cloth and brass-bound account-boxes, Moormen with pedlars’ packs, and the families of the King’s Malay soldiers. The houses are of mud, with roofs of thatch, every one; for in this city only the King and the gods may live under tiles or behind whitewash. Halfway along stands the strangers’ rest-hall, a pillared shed with a cooking-place, where a traveller may spread a mat for a copper. Nobody rides here, nobody is carried, and nobody raises his voice. The ferry is at the west end. The street runs east into the city, and a lane goes south to the Bogambara green.',
    descNight: 'The street is dark, and shut: the Chetties bar their doors at dusk. Only the rest-hall shows a light, and the low red glow of its cooking-place. The ferry is west, the city east, and a lane runs south.',
    exits: {
      west: { to: 'kandy_peradeniya', msg: 'The ferrymen cast off, and the brown water takes the platform and swings it out on its cable toward the western bank.' },
      east: 'kandy_dalada_vidiya', south: 'kandy_bogambara',
    },
    details: {
      thatch: 'Rice-straw, laid a foot thick and trimmed at the eaves like a fringe. A tile on a commoner’s roof would be an act of rebellion. The Chetties, who could roof the street in silver, sit under straw and say nothing.',
      'rest-hall': 'A floor of beaten earth, a roof on twelve wooden posts, and a hearth at one end. The mats are your own affair. A woman keeps it, and keeps order in it, with a ladle.',
      boxes: 'Teak, bound in brass, with a sloping lid to write on and a lock the size of a fist. Whatever passes between the King’s country and the coast is, sooner or later, a line in one of these.',
      street: 'Swept every morning, by order, before the sun is on it. There is not a dog in it, nor a beggar.',
    },
    discover: ['The strangers’ street of the Great City', 50],
  },
  {
    id: 'kandy_dalada_vidiya', region: 'kandy', title: 'The Great Street', terrain: 'town', flags: ['safe', 'market'], xy: [0, 0],
    ambient: ['A chief goes by under a talipot fan, with a man before him crying his titles, and the whole street stands up.', 'A woman measures rice out of a leaf bag with a coconut shell, levelling each one with the side of her hand.', 'Two old men on a verandah are playing a game with seeds on a board, and have been since morning.'],
    desc: 'A broad street of swept red earth runs east for a quarter of a mile, straight at the white wall of the palace, and it is the widest and the quietest street you have seen in the island. The low houses of the chiefs stand back from it on banks, behind fences of split bamboo, each with a deep verandah where retainers sit doing nothing with great attention. There are no shops, as a Colombo man would understand the word; but in the open sheds along the north side the country people sit behind what they have brought in: rice in leaf bags, jaggery, vegetables, pots, and everything else a household wants. The palace lies east, the strangers’ street west. A way goes north to the devales and south to the King’s workshops.',
    descNight: 'The Great Street is empty from end to end, and pale under the stars. A lamp burns in a niche of the palace wall at the far end of it, and a watchman’s staff taps somewhere. Ways lead east, west, north and south.',
    exits: { west: 'kandy_hetti_vidiya', east: 'kandy_palace', north: 'kandy_devale_square', south: 'kandy_pattal_vidiya' },
    details: {
      houses: 'One storey, mud, and thatch; but the verandah posts are carved, the mud is polished with oil till it shines like leather, and a row of spears stands in a rack by each door. A chief’s house is known by how many men sit outside it.',
      sheds: 'Roofs of plaited coconut leaf on bamboo posts. The sellers are villagers who have walked in before dawn; they take rice, salt or copper for what they have, and are a good deal more interested in salt than in copper.',
      fan: 'A single leaf of the talipot palm, six feet across, folded like a fan and carried over a great man’s head by a servant. How it is held, and how many may go under it, is a matter of law.',
      palace: 'A long white wall with triangular niches for lamps, and roofs beyond it, one above another. The street runs straight at it, and stops.',
    },
    discover: ['The Great Street of Senkadagala', 45],
  },
  {
    id: 'kandy_devale_square', region: 'kandy', title: 'The Square of the Devales', terrain: 'town', flags: ['safe', 'sacred'], xy: [0, 1],
    ambient: ['A leaf comes down from the bo-tree, turning, and a woman picks it up and puts it in her hair.', 'A bell is rung once in the shrine of Natha, and a pigeon goes up off the roof.', 'A man walks three times round the bo-tree with a pot of water on his head, pouring a little at each of its props.'],
    desc: 'Between the city and the Temple lies an open square of sand, shaded by a bo-tree so old that its limbs are propped on pillars of stone. Round it stand the houses of the gods who guard the kingdom. The shrine of Natha, on the north side, is the oldest building in the city: a squat tower of stone that was here before any king. Vishnu’s stands on a terrace above it, and Pattini’s to the west under a tree of her own. It is from this sand that the great procession sets out in the month of Esala, and the stalls for its elephants stand ready along the wall all the year round. Women sit under the bo-tree selling flowers to those who are going in to the Temple, which lies east. The Great Street is south; a road goes north to the river.',
    descNight: 'The bo-tree is a great darkness full of small lights: lamps set in the forks of its props. The stone tower of Natha stands black against the stars. The Temple lies east, the Great Street south, the river road north.',
    exits: { south: 'kandy_dalada_vidiya', east: 'kandy_maligawa', north: 'kandy_katugastota' },
    details: {
      tree: 'It is said to have been grown from a cutting of the tree at Anuradhapura, which was grown from the tree under which the Buddha sat. Its leaves have long tails, and are never still, even when there is no wind.',
      natha: 'A dome of stone on a square base, with a porch added by somebody later. When a king of this country is to take his name and his sword, it is done here, before this god, and not in the palace.',
      vishnu: 'A long shrine on a high terrace, reached by a stair between stone balustrades. The god within is the guardian of the island, and is given the first place in the procession after the Tooth.',
      pattini: 'A small house under a spreading tree. Mothers bring children here in the season of the smallpox, with a pot of milk.',
      stalls: 'Stone posts with iron rings, and a trough before each. In Esala there is an elephant at every one, being dressed.',
    },
    discover: ['The square of the four devales', 50],
  },
  {
    id: 'kandy_maligawa', region: 'kandy', title: 'The Temple of the Tooth: the Drummers’ Court', terrain: 'town', flags: ['safe', 'sacred', 'nocamp'], xy: [1, 1],
    ambient: ['The drums begin all at once, like rain on a roof, and the whole court turns toward the stair.', 'A line of people in white goes up to the offering-table, each with both hands full of flowers.', 'An old woman lays her forehead on the lowest step of the stair, and stays there some time.'],
    desc: 'You cross a moat by a bridge of stone, pass under a gateway painted with lotus and lions, and come into a paved court; and in the middle of the court, raised on a basement of carved stone, stands a shrine of two storeys with a roof of gilded tiles. In its upper chamber, behind doors of ivory and silver, under seven caskets set one within another, is kept the Tooth of the Buddha: the thing that makes a king in this island, and for the sake of which this city exists. A stranger does not go up. He stands in the court below with everybody else, where the temple’s drummers beat the hours of offering three times in the day, and he may lay his flowers on the long table before the stair. The square of the devales lies west and the palace south; behind the Temple a path climbs north into the King’s forest.',
    descNight: 'The court is lit by rows of small lamps along the basement of the shrine, and the gilded roof gives back their light dully, like a brass pot in a dark kitchen. Two watchers sit by the stair. The square lies west, the palace south; a path climbs north.',
    exits: { west: 'kandy_devale_square', south: 'kandy_palace', north: { to: 'kandy_udawattekele', stamina: 3, msg: 'A forester at the foot of the path looks you over, sees no axe, and lets you by. The path goes up at once under enormous trees.' } },
    details: {
      shrine: 'Two storeys of carved wood and stone under a roof that shines. The lower is a hall of painted pillars; the upper chamber, where the relic is, has a doorway framed in silver, and nobody but its monks and the King has ever seen the inside of the innermost casket.',
      moat: 'Still water, with lotus in it and fat carp that nobody may catch. A wall with a wavy top, like a ripple of cloud, runs along its inner side.',
      gateway: 'A deep porch with a painted ceiling, and at its foot a half-moon of carved stone to step over. Everybody takes off whatever is on his head before he passes it, and so will you.',
      stair: 'A narrow flight between two carved elephants’ tusks, each as tall as a man, set upright in sockets of brass. It goes up into shadow.',
      drums: 'Five kinds, played together by men of families who have done nothing else for ten generations: the big double-headed temple drum, the pair of kettle-drums beaten with looped sticks, the hour-glass drum, the conch and the oboe. It is not music for listening to. It is an offering, like the flowers.',
    },
    features: [
      { id: 'offering_table', name: 'offering table', keywords: ['table', 'offering', 'offerings', 'flowers'],
        desc: 'A long table of stone before the foot of the stair, heaped from end to end with flowers: jasmine, water-lily, the yellow tufts of the na-tree. The heap is cleared three times a day and is deep again within the hour. (With a tray of temple flowers in your hand, you could OFFER it here.)',
        actions: [
          { verbs: ['offer', 'lay', 'place'], item: 'kandy_temple_flowers', consume: true, cooldown: 3600,
            do: [
              { msg: 'You take off your shoes with the rest, go up to the table in your turn, and lay the flowers on the heap with both hands. The scent comes up round you. For a moment, in all that crowd, nobody is asking anything of you at all.', roomMsg: '{name} lays a tray of flowers on the offering table.', status: ['blessed', 1800] },
              { if: { objectiveOpen: ['kandy_offering', 'offer'] }, questProgress: ['kandy_offering', 'offer'] },
            ] },
        ] },
    ],
    discover: ['The Temple of the Tooth', 90],
  },
  {
    id: 'kandy_palace', region: 'kandy', title: 'The Maha Wasala: before the King’s Gate', terrain: 'town', flags: ['safe'], xy: [1, 0],
    ambient: ['A petitioner who has waited three days is beckoned forward, and forgets everything he meant to say.', 'A secretary writes four lines on a leaf, rolls it, and hands it to a runner, who is gone before the stylus is laid down.', 'The guard at the gate is changed, in complete silence, by men who do not look at one another.'],
    desc: 'The Great Street ends at a wall. It is long, white, pierced with triangular niches for lamps, and behind it the roofs of the palace climb one above another. The gate in it is the Maha Wasala, the Great Gate, and nobody passes it who has not been sent for. Before the gate is a court of beaten earth, and on the north side of that stands the Hall of Audience: a great roof on four rows of carved wooden pillars, open on every side, where the King gives judgment and receives embassies; and where, when he is not there, his secretaries sit on mats among their writing-boxes, and the petitioners of a kingdom wait to be noticed. Guards with long guns stand at the gate, quite still. Nobody here speaks above a murmur. The Great Street runs back west; the Temple is north; a lane goes down south to the fields.',
    descNight: 'Every niche in the long wall holds a lamp, so that the palace seems to stand behind a curtain of small flames. The Hall of Audience is empty and very large. The guards have not moved. The street lies west, the Temple north, the fields south.',
    exits: { west: 'kandy_dalada_vidiya', north: 'kandy_maligawa', south: 'kandy_tigolwela' },
    details: {
      gate: 'Two leaves of jak-wood studded with brass, under a gatehouse with a tiled roof. It is opened for the King, for the Tooth, and for those the King has named. The English general who came with a coach and six horses, two years ago, was kept waiting before it until after dark.',
      wall: 'Mud and stone, whitewashed, about the height of two men. It is not a fortification. This city has never been defended at its walls: it is defended at the passes, and when the passes fail it is emptied and burned by its own people, and built again when the enemy has starved.',
      hall: 'The pillars are of single trunks, carved from top to bottom, and the roof is tied without a nail. When the King sits here he is behind seven curtains, which are drawn back one at a time.',
      guards: 'Malays, most of them, in red jackets, with krises in their belts as well as the long guns. The King’s own countrymen are not thought the safest guard for a king.',
      petitioners: 'Men from every province, squatting along the edge of the court with a present of betel or fruit set before them on a leaf. Some have been here a week. It is not thought a long time.',
    },
    discover: ['The Great Gate of the King’s palace', 60],
  },
  {
    id: 'kandy_pattal_vidiya', region: 'kandy', title: 'The Street of the Four Workshops', terrain: 'town', flags: ['safe'], stations: ['forge', 'workbench', 'gunbench', 'fire'], xy: [0, -1],
    ambient: ['A blade goes into the quenching-trough with a shriek, and steam rolls out under the eaves.', 'A boy works a bow-drill back and forth along a gun-barrel, counting under his breath.', 'A lacquer-turner draws a stick of red across a spinning staff, and a ring of colour appears on it as if by itself.'],
    desc: 'South of the Great Street the city changes its voice. Here are the pattal, the King’s workshops, and the lanes of the people who serve them: the goldsmiths who make the regalia, the swordsmiths, the gun-makers, the painters and the turners of lacquer. Every craftsman of skill in the kingdom is entered on the King’s roll and owes him so many months of the year; and what they make in those months is the best work done in the island. The lane is a row of open-fronted sheds. In one a man is drawing gold wire through a plate; in the next a blade is being quenched; in a third somebody is boring a gun-barrel with a bow-drill as long as himself. Benches and a forge stand at the lane’s end for those who have leave to use them. Lanes run west to the Bogambara green and east to the fields; the Great Street is north; a track climbs south into the hills of Hantana.',
    descNight: 'The sheds are shuttered with mats, and the lane smells of quenched iron and hot lacquer. One forge is still alight, where somebody is behind with the King’s work. Lanes run west, east and north; a track climbs south.',
    exits: { north: 'kandy_dalada_vidiya', west: 'kandy_bogambara', east: 'kandy_tigolwela', south: { to: 'kandy_hantana', stamina: 4 } },
    details: {
      wire: 'A gold rod is pulled by main force through a hole in a steel plate, and then through a smaller, and a smaller, until it is finer than a hair and long enough to go round the lane.',
      lacquer: 'Sticks of lac, red, yellow, black and green. The staff is spun on a lathe by a bow, and the heat of its own turning melts the colour on to it. Then a pattern is cut through one colour to show the next, with a thumb-nail grown long for the purpose.',
      barrel: 'A strip of iron is wound round a rod like a ribbon round a stick, welded, and bored true by hand. It takes a month. The King’s gun-men will put a ball through a lime at sixty paces with the result.',
      roll: 'Each craft has its headman, and each headman his leaf-book of names. A smith who is called and does not come loses his fields.',
    },
    discover: ['The King’s workshops', 50],
  },
  {
    id: 'kandy_bogambara', region: 'kandy', title: 'The Bogambara Green: the Ilangam', terrain: 'town', flags: ['arena'], xy: [-1, -1],
    ambient: ['Two pupils circle each other on the clay floor, very slowly, each with one hand out as if to feel the air.', 'A staff cracks on a staff, twice, and somebody laughs and somebody else says a short word.', 'An old man walks along the row of posts and strikes each one, once, with the edge of his hand, without breaking his step.'],
    desc: 'A level green lies under the western bank of the city, with a tank beyond it and a row of old na-trees down one side. It is the King’s exercise ground. At one end stands the Ilangam Maduwa, the fencing-hall: a long shed with a floor of pounded clay, oiled and smooth as a table, where the masters of angam teach the art of fighting with the hand, the staff and the sword. There are two schools of it, the Sudaliya and the Maruwalliya, and they do not love each other. Bouts between them are fought on this green before the King, and a man may be called out here by anybody. A row of posts wound with coir stands along the edge of the green for the pupils to strike. Lanes lead north to the strangers’ street and east to the workshops.',
    descNight: 'The green is empty and wet with dew. A lamp burns in the fencing-hall before a small shrine, and the wound posts stand along the edge of the grass like a rank of men. Lanes lead north and east.',
    exits: { north: 'kandy_hetti_vidiya', east: 'kandy_pattal_vidiya' },
    details: {
      hall: 'A thatch on carved posts over a floor of clay. At the east end is a lamp before a shrine; a pupil touches the floor, then his forehead, before he steps on to it, and again when he leaves.',
      floor: 'Clay beaten with oil and cow-dung and polished with the feet of three hundred years of pupils. A fall on it is hard, and is meant to be.',
      tank: 'A sheet of still water under the hill, with the city’s buffaloes standing in it to their nostrils.',
      'na-trees': 'Iron-wood: dark, straight, slow-growing, with young leaves the colour of blood. The staves of the Ilangam are cut from nothing else.',
    },
    features: [
      { id: 'trial_post', name: 'striking posts', keywords: ['post', 'posts', 'coir', 'striking'],
        desc: 'A row of iron-wood posts set deep in the ground, each wound from top to bottom with coir rope, and each worn through to the wood at the height of a man’s head, his ribs and his knee. On the days of the King’s Trial an umpire stands by them with a tally-string, and every clean blow is a knot. (You could STRIKE a post.)',
        actions: [
          { verbs: ['strike', 'hit', 'punch', 'kick'], if: { event: 'kandy_angam_trial' }, cooldown: 20,
            else: 'You strike the post. It does not seem to mind. (Blows are counted only on the days of the King’s Angam Trial; but the masters say that no blow at a post was ever wasted.)',
            check: { skill: 'unarmed', difficulty: 22, fail: 'You strike, and the post gives you the blow back up your arm to the shoulder. The umpire looks at the sky and ties no knot.' },
            do: [{ msg: 'You strike from the hip, as the pupils do, and the whole post rings in the ground. The umpire ties a knot in his string without a word.', roomMsg: '{name} lands a clean blow on the striking-post, and the umpire ties a knot.', score: ['kandy_angam_trial', 1], skillXp: ['unarmed', 8] }] },
        ] },
    ],
    discover: ['The Ilangam on the Bogambara green', 50],
  },
  {
    id: 'kandy_tigolwela', region: 'kandy', title: 'The Fields of Tigolwela', terrain: 'field', flags: ['farmland', 'water'], plots: 6, xy: [1, -1],
    ambient: ['An egret takes one step in the paddy-water, and stands again.', 'A man on the bund sights along a row of pegs with one eye shut, and writes something on a leaf.', 'Frogs begin in one corner of the hollow and are taken up all across it.'],
    desc: 'Below the palace wall the ground falls to a wide hollow of rice-fields, fed by a stream that comes down out of the forest behind the Temple. This is Tigolwela. The fields are the King’s, and they come up to the very foot of his wall, so that from his windows he looks out across standing paddy to the monastery of Malwatte on the far slope. It is said in the city that he looks at this hollow oftener than at his ministers, and has had men out with measuring-cords along the lower bund. Egrets stand in the water. A lane climbs north to the palace court; a bund leads west to the workshops and east, across the hollow, to Malwatte.',
    descNight: 'The hollow is full of frogs and of stars lying in square sheets of water. On the slope above, the lamps of the palace wall burn in a long row. A lane climbs north; the bund goes west and east.',
    exits: { north: 'kandy_palace', west: 'kandy_pattal_vidiya', east: 'kandy_malwatte' },
    details: {
      bund: 'A bank of grassed mud wide enough for two to walk abreast, with a notch at every plot for the water.',
      stream: 'Clear, cold, and quick. It comes out of the King’s forest, where no tree may be cut, and for that reason it has never failed in the driest year.',
      pegs: 'Pegs have been driven along the lower bund at even paces, each with a rag tied to it. A king who meant to dam this hollow and make a lake of it would begin just so. The farmers pull one up now and then, out of interest, and it is always back by morning.',
      egrets: 'White, motionless, and patient beyond belief. Each has its own plot.',
      plots: 'Some are under water, some in young green, some in ear. They are the King’s, but the labour on them is the villages’, turn and turn about. (PLANT, TEND and HARVEST here.)',
    },
    nodes: ['yam_bank', 'lotus_pond'],
    spawns: [{ creature: 'jungle_fowl', max: 2, respawn: 300 }, { creature: 'water_monitor', max: 1, respawn: 400 }],
    discover: ['The King’s fields at Tigolwela', 40],
  },
  {
    id: 'kandy_malwatte', region: 'kandy', title: 'Malwatte: the Monastery of the Flower Garden', terrain: 'village', flags: ['safe', 'sacred'], xy: [2, -1],
    ambient: ['A boy’s voice is going over the same four lines, and stumbling at the same place every time.', 'A monk sweeps the sand path before his door in long curves, walking backward.', 'A flowering tree lets go of a blossom, and it comes down turning like a little wheel.'],
    desc: 'Across the hollow from the palace, on a slope planted with flowering trees, is the chief monastery of the kingdom. It is a village of small white houses, each the dwelling of an elder and his pupils, set at angles along paths of raked sand; and in the middle of it stands a chapter-house on pillars of stone, where the monks of the whole country are ordained. Fifty years ago there was not a monk left in the island fit to ordain another, and a king sent ships to Siam to fetch the succession back. The men who brought it lie buried on this slope. There is a library of leaf books, a garden of physic herbs, and at all hours the sound of a boy somewhere getting a text by heart. A bund crosses the fields west toward the palace; a path goes down north to the river at Lewella.',
    descNight: 'The white houses glimmer among the trees. From the chapter-house comes the sound of chanting, many voices on one low note, which has been going on since dusk and will go on until dawn. The bund lies west; a path goes down north.',
    exits: { west: 'kandy_tigolwela', north: 'kandy_lewella' },
    details: {
      'chapter-house': 'A hall on carved stone pillars with a roof of flat tiles, surrounded by boundary stones. What is done inside it, between those stones, is valid for the whole island.',
      garden: 'Beds edged with river stones, each with its plant and a slip of leaf saying what it is good for. A novice is weeding it, very slowly, because he is reading the slips.',
      graves: 'A row of small white relic-mounds under the trees, each no higher than a man. The elders from Siam died here, far from their own river, having done what they came to do.',
      houses: 'Mud and lime, a verandah, a room for the elder, a room for the books. The monks alone, with the King and the gods, may use whitewash.',
    },
    features: [
      { id: 'chained_book', name: 'chained leaf book', keywords: ['book', 'chained', 'library', 'chronicle', 'leaves', 'shelf'],
        desc: 'Under the eaves of the library, where anybody may come at it, a leaf book in lacquered boards hangs by a chain from a pillar. It is the story of the city, written out fair for pilgrims who can read. (You could READ it.)',
        read: 'The first leaves tell how the city came to be: “In the time when this place was forest, a hermit named Senkanda lived in a cave upon the hill. A king’s fowler, passing that way, saw a marvel: a jackal coursing a hare; and the hare turned, and the jackal fled before it. He told the king, who said: That is a victorious ground, where the hunted becomes the hunter. And the king built his city there, and named it for the hermit; and though it has been burned, it has not been held by any enemy to this day.”' },
    ],
    nodes: ['medicinal_grove', 'herb_patch'],
    discover: ['The monastery of Malwatte', 60],
  },
  {
    id: 'kandy_lewella', region: 'kandy', title: 'The Lewella Ferry', terrain: 'river', flags: ['water'], fish: 'river', xy: [2, 0],
    ambient: ['A kingfisher goes down the bank like a thrown turquoise.', 'The canoe’s outrigger knocks gently against the landing-stake.', 'Something heavy slides off the far bank into the water, and the rings spread a long way.'],
    desc: 'On the east side of the city the river runs deep and quiet under a hanging wood, and there is a second ferry: a single long canoe with an outrigger of bamboo, poled by whoever in the ferryman’s family happens to be at home. It is the way to Dumbara, the wide valley beyond the river, and to the King’s road to the east. Bars of clean gravel show at the bend below the landing when the water is low. Something turns beneath the surface now and then: good water for a line. A path climbs south to the monastery of Malwatte; the canoe crosses east.',
    descNight: 'The river slides by without a sound, black under the trees. The canoe is drawn up on the bank, with its pole laid in it. A path climbs south; the far bank is east.',
    exits: {
      south: 'kandy_malwatte',
      east: { to: 'kandy_dumbara', msg: 'A boy of twelve poles you across, standing in the stern, and holds out his hand for nothing at all: the ferry is the King’s.' },
    },
    details: {
      canoe: 'One trunk, hollowed with fire and adze, thirty feet long and so narrow that you sit with your knees together. The outrigger keeps it upright; nothing else would.',
      wood: 'The bank above the landing is the skirt of the King’s forest, and nobody cuts in it. Creepers hang from it to the water.',
      gravel: 'Rounded stones of every colour, sorted by the river according to its own notions. The Mahaweli brings down a little of whatever the mountains are made of.',
    },
    nodes: ['bamboo_clump', 'deadfall', 'gravel_bar'],
    spawns: [{ creature: 'water_monitor', max: 1, respawn: 300 }, { creature: 'mugger_crocodile', max: 1, respawn: 900, chance: 0.3, if: { time: ['night', 'dusk'] } }],
    discover: ['The ferry at Lewella', 35],
  },
  {
    id: 'kandy_katugastota', region: 'kandy', title: 'Katugastota: the Elephants’ Bathing-Place', terrain: 'river', flags: ['water', 'safe'], fish: 'river', xy: [0, 2],
    ambient: ['A calf goes under altogether, and comes up blowing, with its trunk held up like a pump-handle.', 'A keeper says one word, quite quietly, and four tons of elephant lie down in the river.', 'A tusker fills his trunk, considers, and empties it over his own keeper, who goes on scrubbing.'],
    desc: 'North of the city the river spreads wide and shallow over sand, and here, morning and evening, the King’s elephants are brought down to the water. There may be thirty in the river at once: cows lying on their sides like grey rocks while their keepers scrub them with halves of coconut husk, calves being ducked, and two or three great tuskers standing apart, each with his own man, his own stretch of bank and his own opinion. The stables are a long line of thatched roofs on posts above the flood-mark, with a heap of cut kitul and jak branches before each stall. A road goes south to the devales. The water moves with fish, and anyone with a line and patience would find them. The ferry here crosses north, to the road for Matale.',
    descNight: 'The elephants are in their stalls, and the dark is full of the sounds they make: a sigh like a bellows, a chain dragged, the endless tearing and chewing of leaves. A keeper’s fire burns before every third roof. The road goes south; the ferry crosses north.',
    exits: {
      south: 'kandy_devale_square',
      north: { to: 'kandy_matale_road', msg: 'The ferry is a raft on three canoes. It grounds on the far sand, and you wade the last few yards among the tracks of elephants.' },
    },
    details: {
      stables: 'Each stall has two posts of whole tree-trunks, polished by rubbing, and a floor of stone. A leaf slip hangs over each with the animal’s name, its village of capture and its keeper’s name.',
      tuskers: 'There are perhaps a dozen in the kingdom fit to carry the casket in the procession, and they are known by name in every village. They are not ridden to war and they do no work. They are looked at.',
      fodder: 'Kitul palm, split, for the pith; jak branches; plantain stems; and for a treat, a ball of jaggery the size of a child’s head. An elephant eats for eighteen hours of the day and thinks about it for the other six.',
      river: 'Knee-deep over clean sand for a hundred yards, and then suddenly deep and green under the far bank.',
    },
    features: [
      { id: 'great_stall', name: 'largest stall', keywords: ['stall', 'largest', 'chain', 'empty', 'bandula'],
        desc: [
          { if: { flag: 'kandy_to_king' }, text: 'The largest stall is filled again. Bandula stands in it with a new chain on his leg and a garland of jasmine round his neck, rocking a little, and stripping a kitul frond with great deliberation. He looks at you sidelong, for rather a long time, and then goes back to his frond.' },
          { text: 'The largest stall in the line stands empty. Its fodder has been cut and heaped all the same. A length of chain lies in the dust, with one link pulled open like a hook of wire, and the leaf slip over the stall reads: BANDULA. TUSKER. OF THE VILLAGE OF KENGALLA. HE CARRIES THE CASKET.' },
        ] },
    ],
    nodes: ['kitul_palms', 'deadfall'],
    discover: ['The King’s elephants at Katugastota', 55],
  },
  {
    id: 'kandy_matale_road', region: 'kandy', title: 'The Matale Road', terrain: 'road', xy: [0, 3],
    ambient: ['A string of carriers comes up from the north under bags of salt, each man with a leaf over his load against the damp.', 'The hurdle at the gap creaks in the wind.', 'A jackal trots across the road ahead of you, looks back once, and is not there.'],
    desc: 'Beyond the river the road climbs through gardens of jak and pepper to a gap in the hills, and from the gap it begins to go down: northward, by Matale and the rock of Dambulla, into the dry forest of the old kings, where the ruined cities are. It is the road the salt comes by from the eastern coast, and the road by which, in every war, the King’s enemies have at last gone away. There is a watch-hut at the gap, and a thorn hurdle that is shut at dusk. After dark, the country people say, the stretch below the gap belongs to men who have no leaf from anybody. The ferry and the city lie south.',
    descNight: 'The hurdle is down across the gap and the watch are inside their hut with the door-mat let fall. Below the gap the road goes into the dark between two banks, and something on one of the banks has just stopped moving. The ferry lies south.',
    exits: { south: { to: 'kandy_katugastota', msg: 'You wade out through the shallows to the ferry-raft, and it carries you back across to the bathing-place.' } },
    details: {
      gap: 'A notch in the ridge no wider than a cart, with the hills going up steep on both hands. Four men could hold it, and four men do.',
      hurdle: 'Thorn, on a pole, like the one at the western gate. The King’s country is closed at night like a house.',
      road: 'It goes down in long loops through forest, and is lost to sight within a mile. Three days on it will bring a man to the great tanks and the fallen cities, if he has leave to go.',
    },
    nodes: ['pepper_vines', 'timber_trees', 'deadfall'],
    spawns: [{ creature: 'jackal', max: 1, respawn: 400 }, { creature: 'kandy_sora', max: 2, respawn: 400, if: { time: ['night', 'dusk'] } }, { creature: 'kandy_matchlock_man', max: 1, respawn: 700, chance: 0.5, if: { time: ['night'] } }],
    discover: ['The gap on the Matale road', 45],
  },

  // ─────────────────────────────── The hills round the city ───────────────────────────────
  {
    id: 'kandy_udawattekele', region: 'kandy', title: 'Udawattekele: the Forest above the Palace', terrain: 'jungle', xy: [1, 2],
    ambient: ['A liana as thick as your body creaks where it crosses another, like a ship at anchor.', 'A monkey drops a half-eaten fruit, with some accuracy.', 'Far below, through a gap in the leaves, the gilded roof of the Temple catches the sun for a moment.'],
    desc: 'Behind the Temple and the palace the hill goes up in forest, and the forest is the King’s. Nobody may cut in it, hunt in it, or so much as gather sticks; and so it stands as it has always stood, within a stone’s throw of the city’s roofs. The trees are of a girth not seen elsewhere, and from tree to tree hang lianas as thick as a man’s body, twisted like the cables of a ship. The women of the palace bathe at a pond somewhere in the middle of it, and for that reason the foresters turn back anybody who strays from the one path a stranger is allowed: the path of the pilgrims who climb to the hermit’s cave. Monkeys watch you from every height. The path goes down south to the Temple, and on eastward, climbing, to the cave.',
    descNight: 'Under the trees there is no light at all, and the forest is loud: frogs, crickets, a nightjar, and something large moving unhurriedly a little way off the path. The path goes down south and up to the east.',
    exits: { south: { to: 'kandy_maligawa', msg: 'You come down out of the trees behind the Temple, and the forester at the foot of the path counts you out as he counted you in.' }, east: { to: 'kandy_senkanda_cave', stamina: 4 } },
    details: {
      lianas: 'Some have strangled the trees they climbed and now stand alone, hollow, holding up nothing. A boy could walk up one into the canopy. The monkeys do.',
      trees: 'Twelve men could not link hands round the largest. They were old when the first king came here, and no king since has dared to be the one who felled them.',
      path: 'Worn by pilgrims’ feet and swept by nobody. Here and there a root across it has been polished like a banister.',
      pond: 'You do not see it. You see a forester, sitting on a rock where a side-path leaves, with a staff across his knees; and you keep to the path you are on.',
    },
    nodes: ['orchid_branch', 'herb_patch', 'berry_bushes'],
    spawns: [{ creature: 'toque_macaque', max: 3, respawn: 300 }, { creature: 'giant_squirrel', max: 1, respawn: 300 }, { creature: 'python', max: 1, respawn: 900, chance: 0.3 }, { creature: 'cobra', max: 1, respawn: 600, chance: 0.3 }, { creature: 'slender_loris', max: 1, respawn: 900, chance: 0.5, if: { time: 'night' } }],
    discover: ['The King’s forest of Udawattekele', 50],
  },
  {
    id: 'kandy_senkanda_cave', region: 'kandy', title: 'Senkanda’s Cave', terrain: 'cave', flags: ['indoors', 'sacred', 'nocamp'], xy: [2, 2],
    ambient: ['A pilgrim’s lamp gutters on the ledge, recovers, and burns up straight again.', 'A bat shifts in a crack of the roof and is still.', 'Water ticks somewhere behind the rock, about once in a breath.'],
    desc: 'High in the King’s forest a slab of rock leans out from the hill, and under it is a dry cave with a floor of trodden earth and a roof black with the smoke of a great many small lamps. Here, before there was a city, a hermit named Senkanda lived; and the city is called Senkadagala after him, Senkanda’s rock. Pilgrims leave a flower and a light. On the back wall, where the daylight just reaches, two animals have been cut in outline with a few strokes, one running after the other; and under them a square stone is let into the rock, with a single line of writing over it. The path goes back down west.',
    exits: { west: { to: 'kandy_udawattekele', msg: 'You duck out under the lip of the rock into green light, and the path takes you down.' } },
    details: {
      lamps: 'Clay saucers, each with a twist of rag for a wick, set along a ledge at the height of a man’s breast. Most have burned out. Three or four are alight, left by somebody who came up this morning.',
      roof: 'Smoked as black as the inside of a pot, and cut along its outer edge with a groove, so that rain running down the rock drips clear of the cave. Somebody lived here who meant to stay.',
      floor: 'Earth, trodden as hard as stone, and swept. At the inner end is a low platform of rock just long enough for a man to lie on, and no softer than the rest.',
    },
    features: [
      { id: 'hermit_carving', name: 'carving of two animals', keywords: ['carving', 'animals', 'hare', 'jackal', 'stone', 'writing', 'line', 'wall', 'square'],
        desc: [
          { if: { flag: 'kandy_cave_solved' }, text: 'A jackal and a hare, cut in a few strokes. Below them the square stone has been drawn out of the wall and set on the floor, and the hole it leaves is empty, clean and dry.' },
          { text: 'Two animals in a few cut lines, drawn as a man draws who has watched animals all his life: a JACKAL, long-legged, with its brush held straight out behind; and a HARE with its ears laid flat. One is plainly chasing the other; but the rock has flaked away between them, and which was in front can no longer be seen. Over the square stone beneath them is cut: “Say which of them ran, and take what the hermit left.” (You could ANSWER it.)' },
        ],
        read: 'The line over the stone reads: “Say which of them ran, and take what the hermit left.” The monks of Malwatte keep the story of this place in a book that hangs by a chain in their library.',
        answer: {
          accept: ['jackal', 'the jackal', 'a jackal', 'the jackal ran', 'jackal ran', 'nariya', 'the fox', 'fox'],
          wrong: 'You say it aloud. The cave gives the word back to you a little late, and the square stone stays where it is.',
          flag: 'kandy_cave_solved',
          solved: [
            { msg: 'The jackal ran. Anybody would say the hare, and anybody would be wrong: it was the hare that turned, on this ground, and that is why there is a city here. You say it, and set your fingers to the square stone, and it comes out of the wall as easily as a book from a shelf. In the hollow behind it, coiled on a pad of dry moss, is a string of crystal beads, each one worn a little flat by a thumb.',
              giveItem: 'kandy_hermit_beads', xp: 340, discover: ['kandy_senkanda_stone', 'What the hermit left under the rock', 80], rumor: '{name} has answered the riddle cut in the wall of Senkanda’s cave, above the King’s city.' },
          ],
        } },
    ],
    spawns: [{ creature: 'fruit_bat', max: 2, respawn: 300 }],
    discover: ['The cave of the hermit Senkanda', 70],
  },
  {
    id: 'kandy_hantana', region: 'kandy', title: 'The Grass Hills of Hantana', terrain: 'mountain', xy: [0, -2],
    ambient: ['The wind goes over the hill, and the whole slope of grass leans away from it and comes back.', 'A deer barks in the gully below, hoarse and regular, like a dog shut out.', 'A thread of blue smoke stands up from a smelter’s furnace two ridges off.'],
    desc: 'South of the city the ground goes up steeply into a range of bare hills, clothed from foot to summit in maana grass that stands shoulder-high and moves in the wind like water. Lines of forest run up the gullies between them. From the first ridge you can see the whole of the Great City laid out below like a thing on a tray: the gold roof of the Temple, the long white wall, the fields, and the river going round. It is hunting country. Sambar lie up in the gullies, the little barking deer come out on to the grass at dusk, and where there are deer there is what eats them. The hill people fire the grass every dry season, and dig a little iron out of the red banks, which they smelt in clay furnaces with a bellows of two deer-skins. A track goes down north to the workshops. A goat-path leads east along the slope to the mouth of a cave.',
    descNight: 'The hills are black shapes against a sky full of stars, and the grass hisses all round you. Far below, the lamps of the palace wall make one thin line of gold. Something coughs in the gully. A track goes down north; a goat-path leads east.',
    exits: { north: { to: 'kandy_pattal_vidiya', stamina: 2 }, east: { to: 'kandy_nitre_cave', msg: 'You follow the goat-path round the shoulder of the hill to a black mouth in the rock, and a smell comes out of it to meet you.' } },
    details: {
      city: 'From here it is very small, and very neat, and you can see how the river holds it. You can also see how few roofs there are. It is a village with a palace and a temple in it; and three empires have broken their teeth on it.',
      grass: 'Each blade has an edge like a saw, and will open the skin of a bare arm. Cut and dried, it thatches half the kingdom.',
      gullies: 'Dark strips of forest in every fold of the hills, each with a thread of water in it. Whatever lives on Hantana sleeps in these by day.',
      furnace: 'A clay chimney the height of a man, built against a bank. Ore and charcoal go in at the top, two boys tread the skins in turn for a day and a night, and at the end a lump of iron the size of a loaf is raked out at the bottom. From such loaves the King’s swordsmiths make their steel.',
    },
    fixtures: [
      { id: 'cache', item: 'stone_cist', name: 'hollow under a boulder', desc: 'A boulder on the ridge has been undermined on its lee side, and the hollow is lined with dry grass. It has been used as a larder by somebody who preferred not to be met with what is in it.', hidden: 16, open: true,
        contents: [{ item: 'gunpowder', qty: [1, 2] }, { item: 'paper_cartridge', qty: [2, 6], chance: 0.7 }, { item: 'dried_venison', qty: [1, 3] }, { item: 'jaggery', chance: 0.6 }, { item: 'gun_lock', chance: 0.25 }, { item: 'silver_ducatoon', chance: 0.3 }],
        restock: 18000 },
    ],
    nodes: ['maana_grass', 'iron_outcrop', 'kitul_palms', 'bee_rock'],
    spawns: [{ creature: 'kandy_barking_deer', max: 2, respawn: 300 }, { creature: 'sambar', max: 1, respawn: 500 }, { creature: 'kandy_hill_boar', max: 1, respawn: 700 }, { creature: 'leopard', max: 1, respawn: 900, chance: 0.35 }, { creature: 'kandy_matchlock_man', max: 1, respawn: 800, chance: 0.4, if: { time: ['night'] } }],
    discover: ['The grass hills of Hantana', 50],
  },
  {
    id: 'kandy_nitre_cave', region: 'kandy', title: 'The Powder-Makers’ Cave', terrain: 'cave', flags: ['dark', 'indoors', 'nocamp'], xy: [1, -2],
    ambient: ['The roof rustles from end to end, like a tree in wind, and is quiet.', 'Something small falls from above and lands softly in the earth beside you.', 'A drop of water rings in one of the clay pots.'],
    desc: 'The cave goes back into the hill farther than a torch will show, and the floor of it is not rock but a soft brown earth, ankle-deep and deeper, which is the dung of the bats that hang in thousands from the roof. The reek takes you by the throat. Here and there the earth has been dug out in neat square pits, and inside the entrance stand rows of big clay pots with holes in their bases, set upon others: this is where the King’s powder-makers leach the nitre out of the cave-earth in the dry months, and boil it white. The roof is alive. It rustles continually, and it drips. The mouth of the cave is to the west.',
    exits: { west: { to: 'kandy_hantana', msg: 'You come out into wind and daylight, and stand a minute breathing.' } },
    details: {
      pots: 'The upper pot is filled with cave-earth and water is poured through it; what drips into the lower is boiled down until it throws crystals. The powder-makers work for the King three months in the year, and smell of it for the other nine.',
      pits: 'Cut square, a spade deep, in rows. The earth at the bottom is whiter than at the top.',
      roof: 'Bats, shoulder to shoulder, as far back as your light reaches. They take no notice of you whatever.',
    },
    nodes: ['nitre_earth'],
    spawns: [{ creature: 'fruit_bat', max: 3, respawn: 300 }, { creature: 'giant_centipede', max: 1, respawn: 400 }, { creature: 'python', max: 1, respawn: 900, chance: 0.3 }],
    discover: ['The saltpetre cave of Hantana', 45],
  },

  // ─────────────────────────────── Dumbara and the east ───────────────────────────────
  {
    id: 'kandy_dumbara', region: 'kandy', title: 'Henawela in Dumbara: the Mat-Weavers', terrain: 'village', flags: ['safe'], stations: ['loom', 'fire'], xy: [3, 0],
    ambient: ['A weaver beats up the weft with a wooden sword, three strokes, and passes the shuttle again.', 'A girl draws a hana leaf under a wooden blade against a board, and the green pulp falls away from a hank of white.', 'Skeins of red fibre hang drying along a fence, dripping a little red into the dust.'],
    desc: 'Dumbara is a broad warm valley under a wall of blue mountains, and Henawela is a village in it where each house stands apart from its neighbours behind hedges of a stiff, grey, sword-leaved plant. The plant is hana, and the people here do one thing with it that is done nowhere else. They scrape the leaves to fibre, dye it red and black, and weave it on low looms into mats: hard, fine, close as cloth, and patterned with rows of birds, deer, elephants and serpents that have not changed since the first loom was set up. The mats go to the palace and to the temples, and a chief will sit on nothing else. The ferry is west. The King’s road goes on east toward Hanguranketa and the low country of Bintenne, and a hunters’ path climbs north into the mountains.',
    descNight: 'The looms are covered, and the valley is warm and full of fireflies. Under the mountain wall to the north a single fire burns very high up, where nobody lives. The ferry is west; the road goes east; a path climbs north.',
    exits: {
      west: { to: 'kandy_lewella', msg: 'The canoe comes over for you at a shout, and takes you back across to the city side.' },
      east: 'kandy_hanguranketa_road', north: { to: 'kandy_hunnasgiriya', stamina: 6, msg: 'You climb for an hour by a path like a ladder, and the warm air of the valley is left below you like a garment.' },
    },
    details: {
      mats: 'Stiff as a board and smooth as a slate. The pattern is the same on both sides, and the red has not faded on mats that were laid in the Temple under the old kings.',
      looms: 'A frame pegged out a hand’s breadth above the ground, with the weaver sitting on the finished mat as it grows. The heddle is a stick; the shuttle is a longer stick. Everything else is in her fingers.',
      hedges: 'Hana: a plant like a sheaf of grey-banded swords, each leaf a yard long and ending in a spike. It makes a fence that nothing goes through, and a living besides.',
      mountains: 'A long ridge with five summits in a row, like the knuckles of a clenched fist, usually with cloud lying between the fingers.',
    },
    nodes: ['kandy_hana_clump', 'lac_trees', 'wild_cotton'],
    discover: ['The mat-weavers’ village in Dumbara', 45],
  },
  {
    id: 'kandy_hanguranketa_road', region: 'kandy', title: 'The King’s Road to the East', terrain: 'road', xy: [4, 0],
    ambient: ['A traveller stops at the cairn, chooses a stone with some care, and adds it.', 'Two carriers go by at a jog with a chief’s box slung between them, calling the step.', 'The wind comes up the pass from the east, warm, smelling of dust and of some flower you do not know.'],
    desc: 'The road leaves the rice-fields and goes up over a shoulder of the hills: a footpath, like every road in this kingdom, but trodden wide by generations of carriers. This is the way to Hanguranketa, where the kings keep a second palace to fly to when the capital is burned; and beyond Hanguranketa it goes down, by a staircase of two thousand stone steps cut in the mountainside, into the hot forest country of Bintenne, where the Veddas live. A watch-hut stands at the top of the rise, and beside it a cairn to which every traveller adds a stone. Dumbara lies back to the west.',
    descNight: 'The watch-hut shows a crack of firelight. Beyond the rise the road goes down into a darkness with no lights in it anywhere, as far as you can see. Dumbara lies west.',
    exits: { west: 'kandy_dumbara' },
    details: {
      'watch-hut': 'A thatch, a drum, two men. They ask every traveller where he is going and they remember the answer.',
      steps: 'You cannot see them from here; but everybody who has come up them is glad to tell you about it. Two thousand, each a foot high, in the sun.',
      road: 'Eastward it drops out of the hills in a single afternoon, and the air at the bottom is like the air of another island.',
    },
    features: [
      { id: 'cairn', name: 'travellers’ cairn', keywords: ['cairn', 'stones', 'heap', 'pile'],
        desc: 'A heap of stones as high as a man, at the top of the rise. Nobody knows who began it. Everybody who passes adds one, for a safe road, and it would be a bold traveller who did not. (You could ADD a stone.)',
        actions: [
          { verbs: ['add', 'place', 'put', 'lay'], once: true, done: 'Your stone is on it already. One is the custom; two would be showing off.',
            do: [{ msg: 'You look about for a stone that suits you, find one, and set it on the heap where it will not roll. One of the watch nods. It is a small thing, and you feel unaccountably better for it.', roomMsg: '{name} adds a stone to the travellers’ cairn.', xp: 30, status: ['blessed', 900] }] },
        ] },
    ],
    nodes: ['maana_grass', 'stone_quarry', 'timber_trees'],
    spawns: [{ creature: 'kandy_barking_deer', max: 1, respawn: 400 }, { creature: 'jackal', max: 1, respawn: 400 }, { creature: 'kandy_sora', max: 1, respawn: 600, chance: 0.4, if: { time: ['night'] } }],
    discover: ['The King’s road to the east', 45],
  },
  {
    id: 'kandy_hunnasgiriya', region: 'kandy', title: 'The Cloud Forest of Hunnasgiriya', terrain: 'forest', xy: [3, 1],
    ambient: ['Cloud comes between the trees at a walking pace, and the nearest trunk goes grey, and then goes.', 'Water drips from the moss on every twig, although it is not raining.', 'Somewhere below you a bird sings four clear notes, like a boy whistling, and waits, and sings them again.'],
    desc: 'The path climbs out of the valley’s warmth into another climate. The trees here are low and twisted, bearded with grey moss to the tips of their twigs, and cloud moves between them at walking pace. Underfoot the ground is a sponge. Wild cardamom grows in every hollow, and the people of the valley come up for it in the season, in parties, never alone; for the forest has other gatherers, bear and leopard, and an old grey boar that has put more than one picker up a tree. There are men up here too, who have their reasons for living where the cloud is. The path goes down south to Dumbara. A game-trail leads north into a hollow, and a ledge runs east along the face of the mountain.',
    descNight: 'Cloud and darkness together: you can see your own hand, and not much beyond it. The moss drips. Something is rooting in the hollow to your left with a steady, unhurried, tearing sound. The path goes down south; a trail leads north, and a ledge east.',
    exits: {
      south: { to: 'kandy_dumbara', stamina: 3 },
      north: { to: 'kandy_glade', stamina: 3, msg: 'You follow the game-trail down through the moss, stepping where something very heavy has stepped before you.' },
      east: { to: 'kandy_lair', stamina: 5, msg: 'You go out along the ledge with your shoulder to the rock, and the cloud below you opens once, and shows you how far down it is, and closes.' },
    },
    details: {
      moss: 'Grey-green, a hand deep, on everything. Squeeze a handful and it runs like a sponge. The trees are half the height they would be in the valley, and four times the age.',
      cardamom: 'Tall leafy canes, with the pods lying on the ground at their feet on creeping stems. Monkeys and boar take most of it. What is left goes down to the coast and across the sea.',
      ledge: 'A shelf in the cliff, two feet wide in most places. Somebody uses it often enough to have worn the lichen off.',
    },
    nodes: ['cardamom_thicket', 'orchid_branch', 'medicinal_grove', 'kitul_grove'],
    spawns: [{ creature: 'kandy_hill_boar', max: 1, respawn: 600 }, { creature: 'giant_squirrel', max: 1, respawn: 300 }, { creature: 'sloth_bear', max: 1, respawn: 900, chance: 0.35 }, { creature: 'kandy_sora', max: 1, respawn: 500 }, { creature: 'kandy_matchlock_man', max: 1, respawn: 700, chance: 0.5 }],
    discover: ['The cloud forest of Hunnasgiriya', 55],
  },
  {
    id: 'kandy_glade', region: 'kandy', title: 'The Hollow of the Kitul Palms', terrain: 'forest', flags: ['nocamp'], xy: [3, 2],
    ambient: ['A palm frond comes down somewhere close, with a long tearing crash, and then there is the sound of it being eaten.', 'The spring runs out from under its rock with a noise like somebody pouring from a pot.', 'A yellow butterfly settles on a heap of dung as big as a rice-pot, and opens and shuts its wings.'],
    desc: 'The game-trail drops into a hollow in the mountain’s side, sheltered from the wind, where a spring comes out under a rock and a grove of kitul palms stands round it. Several of the palms have been pushed over, and their crowns eaten out. The soft ground is printed everywhere with round tracks the size of a winnowing-fan, and a tree at the edge of the hollow has been rubbed smooth and muddy to twice the height of a man. It is very quiet. The trail goes back south.',
    descNight: 'The hollow is black, and something in it is breathing: long, slow breaths, with a rumble at the bottom of each one that you feel in your feet. The trail goes back south.',
    exits: { south: { to: 'kandy_hunnasgiriya', stamina: 3 } },
    details: {
      tracks: 'Round, as broad as a man’s two spread hands, with the print of the nails in front. One hind foot has dragged something beside it that has cut a thin line in the mud: a chain.',
      palms: 'Kitul: the fishtail palm. The pith of the trunk is the thing an elephant likes best in the world, and he will push over a tree forty feet high to get a mouthful of it.',
      tree: 'Rubbed bare, and plastered with red mud, to a height of twelve feet from the ground. Whatever scratched its shoulder here was not small.',
      spring: 'Cold, clear, and trampled all round. Something drinks here every night, and a great deal of it.',
    },
    features: [
      { id: 'bandula', name: 'great tusker', keywords: ['tusker', 'elephant', 'bandula', 'aliya', 'beast'], if: { all: [{ questActive: 'kandy_tusker' }, { notFlag: 'kandy_decided' }] },
        desc: [
          { if: { flag: 'kandy_tusker_calm' }, text: 'Bandula stands in the spring up to his ankles, pulling down kitul fronds and beating the dust out of each one against his knee before he eats it. The swelling has gone down round his eyes. The broken chain is still on his hind leg. From time to time he reaches out the tip of his trunk and feels your shoulder and the top of your head, quite gently, as if to make sure of the count. He will stay here, where the kitul is, until somebody he trusts comes for him: the question is who that is to be.' },
          { text: 'He is standing among the fallen palms with his head up and his ears spread, and he is enormous: ten feet at the shoulder, with tusks that cross at the tips. A length of broken chain hangs from one hind leg, and the King’s lion is branded on his flank. The rims of his eyes are swollen and one ear is torn along its edge; he has been running for days with a noise in his head. He has seen you. He has not yet decided. An elephant in this state is not to be walked up to; but every keeper in the kingdom knows what a frightened tusker cannot refuse. (With a ball of JAGGERY in your hand, you could FEED him.)' },
        ],
        actions: [
          { verbs: ['feed', 'tempt', 'coax'], item: 'jaggery', consume: true, if: { objectiveOpen: ['kandy_tusker', 'calm'] }, else: 'He has had what he wanted of you already. He blows gently down the front of your clothes and goes on eating.',
            do: [{ msg: 'You hold the jaggery out on your flat hand and stand quite still, which is the hardest thing you have ever done. For a long minute nothing happens. Then the great head comes down, the trunk comes out to its full length, and the tip of it, wet, pink and as delicate as a finger and thumb, takes the lump off your palm. He puts it in his mouth. He shuts his eyes. A long breath goes out of him like the wind out of a bellows, his ears come slowly forward, and he begins, absent-mindedly, to pull down a palm frond. You find that you are sitting on the ground.',
              roomMsg: '{name} stands a long while with one hand held out toward the trees, and then sits down rather suddenly.', setFlag: 'kandy_tusker_calm', questProgress: ['kandy_tusker', 'calm'], xp: 180 }] },
        ] },
    ],
    nodes: ['kitul_palms', 'kitul_grove'],
    spawns: [{ creature: 'giant_squirrel', max: 1, respawn: 300 }],
    discover: ['The hollow of the kitul palms', 50],
  },
  {
    id: 'kandy_lair', region: 'kandy', title: 'The Hermitage Rock', terrain: 'mountain', flags: ['nocamp'], xy: [4, 1],
    ambient: ['The cloud below the rock opens, shows a valley a mile down with a river in it, and closes.', 'The wind makes a low note in the drip-ledge of the cave, like breath across the mouth of a pot.', 'A swift goes by the edge of the platform so close that you hear its wings.'],
    desc: 'The ledge ends on a platform of rock that stands out from the mountain like a pulpit, with cloud below it on three sides. A drip-ledge has been cut along the brow of the cliff behind, and under it is a shallow cave with a floor of swept earth: some forgotten monk’s cell. Whoever lives in it now keeps it as a monk would. There is a water-pot, a mat rolled and tied, and nothing else, except a post of iron-wood set upright in the middle of the platform. It is wound with coir rope from top to bottom, and the rope is worn through to the wood at the height of a man’s head, his ribs and his knee. The ledge goes back west.',
    descNight: 'The platform hangs in darkness with the wind going over it. In the mouth of the cave one small lamp is burning, and by its light you can see the post, and beside the post somebody standing as still as the post. The ledge goes back west.',
    exits: { west: { to: 'kandy_hunnasgiriya', stamina: 5, msg: 'You go back along the ledge, not looking down.' } },
    details: {
      post: 'Iron-wood, sunk in a hole cut in the living rock. The coir has been renewed many times, and worn through again in exactly the same three places. Whoever strikes it does so several thousand times a day.',
      cave: 'Six feet deep and swept clean. On the wall at the back, scratched small, are two rows of marks: one long, of several hundred strokes; and one of a single stroke, cut deep.',
      mat: 'A Dumbara mat, old and very fine, rolled and tied with a cord. It is the only thing here that was ever bought.',
    },
    spawns: [{ creature: 'kandy_broken_master', max: 1, respawn: 3600 }],
    discover: ['The rock where the broken master lives', 70],
  },
];

const nodes: NodeDef[] = [
  {
    id: 'kandy_hana_clump', name: 'hana hedges', keywords: ['hana', 'hedge', 'hedges', 'leaves', 'plant', 'plants', 'niyanda'],
    desc: 'Hedges of hana stand along every path: sheaves of stiff grey-banded leaves, each as long as an arm and tipped with a spike.',
    verb: 'cut', skill: 'foraging', difficulty: 8, tool: 'knife', stamina: 4, time: 4, charges: [5, 8], respawn: 600, xp: 8,
    yields: [{ item: 'kandy_hana_leaf', qty: [1, 3] }],
    success: 'You choose the outer leaves, as the weavers do, cut them close to the root, and tie them in a bundle with one of their own number.',
    fail: 'You reach in for a leaf and the spike of the next one finds the back of your hand. You come out with nothing but an opinion of the plant.',
    hazard: { chance: 0.05, do: [{ msg: 'A leaf-spike goes into your wrist like a bodkin.', damage: 3 }] },
  },
];

const recipes: RecipeDef[] = [
  {
    id: 'kandy_r_hana_cord', name: 'hana cord', skill: 'tailoring', rank: 0, category: 'Thread and cloth',
    inputs: [['kandy_hana_leaf', 3]], output: 'kandy_hana_cord', time: 4, xp: 10,
    desc: 'Hana leaves scraped to fibre against a board, washed, and rolled on the thigh into a hard white cord.',
  },
  {
    id: 'kandy_r_dumbara_bag', name: 'Dumbara bag', skill: 'tailoring', rank: 12, category: 'Thread and cloth', station: 'loom',
    inputs: [['kandy_hana_cord', 4], ['lac', 1]], output: 'kandy_dumbara_bag', time: 6, xp: 22,
    desc: 'A shoulder bag woven of dyed hana cord on the mat-loom, with a row of birds along the flap.',
  },
  {
    id: 'kandy_r_kavum', name: 'oil-cakes', skill: 'cooking', rank: 8, category: 'Sweetmeats', station: 'fire', tools: ['pot'],
    inputs: [['rice', 2], ['jaggery', 1], ['coconut_oil', 1]], output: 'kandy_kavum', qty: 6, time: 5, xp: 14,
    desc: 'Rice-flour and treacle batter dropped into hot oil and twisted up into a top-knot with a stick as it fries.',
  },
  {
    id: 'kandy_r_brass_lamp', name: 'brass hanging lamp', skill: 'smithing', rank: 20, category: 'Tools and ironware', station: 'forge', tools: ['hammer'], learned: true,
    inputs: [['brass_ingot', 2], ['beeswax', 1], ['clay', 2]], output: 'kandy_brass_lamp', time: 7, xp: 30,
    desc: 'A seven-wicked lamp modelled in wax, coated in clay, and cast in brass, as the founders of Gadaladeniya make them.',
  },
  {
    id: 'kandy_r_lee_staff', name: 'lacquered fighting staff', skill: 'carpentry', rank: 22, category: 'Whittling', station: 'workbench', tools: ['knife'],
    inputs: [['kitul_heartwood', 2], ['lac', 2], ['brass_ingot', 1]], output: 'kandy_lee_staff', time: 6, xp: 30,
    desc: 'A six-foot staff of kitul heartwood, turned, ringed with lacquer and bound with brass at the ends.',
  },
];

export const pack: ContentPack = {
  regions: [region],
  rooms,
  items,
  creatures,
  nodes,
  recipes,
  npcs: kandyPeople,
  quests: kandyQuests,
  projects: [
    {
      id: 'kandy_ambalama', name: 'The Rest-Hall at the Head of the Pass', room: 'kandy_kadugannawa',
      desc: 'The old ambalama at Kadugannawa fell in during the last rains, and since then every carrier and pilgrim who comes up the pass sleeps among the bullocks. To build a rest-hall for strangers is among the works of merit the monks commend most; the village has given the ground, and anybody on the road may set a hand to it.',
      needs: [{ item: 'cut_stone', qty: 24 }, { item: 'plank', qty: 30 }, { item: 'rough_timber', qty: 18 }, { item: 'lime_mortar', qty: 10 }, { item: 'coir_rope', qty: 10 }, { item: 'iron_nails', qty: 12 }],
      labor: 300, flag: 'kandy_ambalama_built',
      site: 'Beside the road a square of ground has been levelled and pegged out, and a heap of stone and timber is growing in the middle of it. (PROJECTS)',
      done: 'A new rest-hall stands beside the road, with a tiled roof on carved pillars and a floor of cool stone. Somebody is asleep in it.',
      complete: 'The rest-hall at the head of the Kadugannawa pass is finished! A monk from Malwatte chanted over it at dawn, the first carriers have slept a night in it, and the village has scratched the builders’ names on a leaf and put it under the ridge-tile, where only the swallows can read it.',
      rewards: { xp: 620, coins: 110, rep: [['kandy', 5], ['sangha', 4]], title: 'Benefactor of the Pass' },
    },
  ],
  events: [
    {
      id: 'kandy_perahera', name: 'The Esala Perahera', kind: 'festival', region: 'kandy',
      desc: 'In the month of Esala the Tooth is brought out of its Temple in its casket and carried round the Great City by night on the back of a tusker, with the four gods of the devales behind it, and before it whip-crackers, torch-bearers, a hundred drummers and dancers, and every elephant the King owns. For ten nights the whole kingdom is in the street.',
      schedule: { everyDays: 9, offset: 5, hour: 18, hours: 8 },
      start: 'A gun has been fired at the Temple of the Tooth, and the whips are cracking in the Great Street of Kandy: the Perahera is coming out! Torches, drums and elephants are filing out of the square of the devales, and every roof in the city has people on it.',
      end: 'The last elephant has gone in under the Temple gate, and the torches are being beaten out against the ground. The Perahera is over for tonight, and the Great City smells of burnt copra and trodden flowers.',
      mods: { xp: 1.1, price: 0.92 },
      gossip: ['Forty elephants this year, they say, and the casket-tusker walks on white cloth the whole way.', 'My cousin dances before the Natha god tonight. He has not eaten since yesterday, and he will not feel his feet until tomorrow.', 'When the Perahera goes round, the rains come. It has never failed; that is what it is for.'],
    },
    {
      id: 'kandy_angam_trial', name: 'The King’s Angam Trial', kind: 'competition', region: 'kandy',
      desc: 'Now and then the King commands a trial on the Bogambara green: the pupils of both schools of angam, and any stranger who cares to stand up, strike the posts before an umpire with a tally-string. The most clean blows by evening takes the purse and the notice of the masters.',
      schedule: { everyDays: 7, offset: 3, hour: 8, hours: 9 },
      start: 'A drum is beating on the Bogambara green at Kandy, and the umpires have strung their tallies: the King’s Angam Trial has begun. Every clean blow at the striking-posts counts until evening.',
      end: 'The drum has stopped on the Bogambara green, and the umpires are counting knots. The King’s Angam Trial is over.',
      score: { type: 'points', mode: 'sum', label: 'clean blows', region: 'kandy', min: 8 },
      prizes: [
        { rank: 1, coins: 380, items: [['angam_bracers', 1]], title: 'Champion of the Ilangam', xp: 560 },
        { rank: 2, coins: 200, items: [['knuckle_wraps', 1]], xp: 320 },
        { rank: 3, coins: 110, xp: 200 },
      ],
      participation: { xp: 50 },
      gossip: ['The Sudaliya pupils have been at the posts since before light. You can hear it from the ferry.', 'A stranger took the purse two Trials ago, and both schools were so angry that they agreed about something for the first time in forty years.'],
    },
    {
      id: 'kandy_tavalam', name: 'The Tavalam Is Up', kind: 'market', region: 'kandy',
      desc: 'When a great tavalam comes up the pass, three hundred bullocks together, the carriers must load every beast for the road down, and for a day the hill country’s spices are bought at prices that make old women get out their hidden pepper.',
      schedule: { everyDays: 5, offset: 1, hour: 7, hours: 10 },
      start: 'Wooden bells are knocking all the way up the Balana pass: a great tavalam is in at Kadugannawa, and the carriers are buying whatever the hill country will sell them before they load for the coast.',
      end: 'The bullocks are loaded and the tavalam is filing down the pass. The buying is over.',
      score: { type: 'sell', target: 'tag:spice', mode: 'sum', label: 'measures of spice sold', region: 'kandy', min: 12 },
      prizes: [
        { rank: 1, coins: 340, items: [['silk_cloth', 1]], title: 'Friend of the Tavalam', xp: 460 },
        { rank: 2, coins: 180, xp: 280 },
        { rank: 3, coins: 90, xp: 160 },
      ],
      participation: { xp: 40 },
      mods: { sell: 1.15 },
      gossip: ['Three hundred bullocks, and every one must go down the pass with something on its back. Sell today.', 'The carriers are paying in salt as well as copper. I know which I had rather have.'],
    },
  ],
};
