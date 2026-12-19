import type { ContentPack, CreatureDef, ItemDef, NodeDef, RecipeDef, RegionDef, RoomDef } from '../../engine/types';
import { creature } from '../core/creatures';
import { drink, food, item, mat, medicine, tool, weapon, wear } from '../kit';
import { ruhunaPeople, ruhunaQuests } from './ruhuna_people';

/**
 * Ruhuna in 1802: the dry south-east, from the last palm east of Dondra to the god’s town on the River of Gems.
 * The coast is the Company’s that was and the Crown’s that is: the toy fort of Tangalle, the salt lewayas of
 * Hambantota with their Malay soldiers, the fishing rock of Kirinda. Inland the old kingdom lies under thorn:
 * the breached tank and broken dagobas of Magama, the elephant plains, the hermit rocks. And the pilgrim road
 * runs north through all of it into the King’s country, to Kataragama, where three faiths bring their vows.
 */

const region: RegionDef = {
  id: 'ruhuna', name: 'Ruhuna, the Dry South', level: [25, 35], climate: 'dry', faction: 'crown', infirmary: 'ruhuna_hambantota',
  desc: 'East of the last cape the rain stops as if a line had been drawn. A coast of thorn, tank and salt-pan under a very large sky: the hat-sized fort of Tangalle, the white lewayas of Hambantota, the reef where a ship of silver lies, the lost capital of the southern kings in its jungle, the elephant plains, and the pilgrim road to the god of Kataragama.',
  ambient: [
    'A hot wind gets up from nowhere, blows hard for a minute, and drops.',
    'The dry air draws the sweat off your skin before it can run.',
    'A long skein of birds goes over, very high, making for water.',
    'You notice again how large the sky is in this country, and how little there is under it.',
    'Somewhere a long way off, something calls twice, and is not answered.',
    'A smell of dust and hot stone comes on the wind.',
  ],
};

// ─────────────────────────────── Creatures ───────────────────────────────

const creatures: CreatureDef[] = [
  creature('ruhuna_bull_buffalo', 'lone bull buffalo', 26, 'territorial', 'A wild bull turned out of the herd by a younger one: a ton of slate-grey temper standing belly-deep in a wallow, with horns like a pair of scythes and a rope of dried mud hanging from each. A herd will look at you and move off. He has nothing left to do but stay.',
    {
      damageType: 'pierce', tags: ['beast', 'game'], tough: 1.35, armor: 4, keywords: ['bull', 'buffalo', 'mi-haraka', 'wild buffalo'],
      attacks: [
        { name: 'hook', dmg: [18, 31], type: 'pierce', status: ['bleeding', 25, 0.3], msg: '{creature} swings his head sideways and hooks at {target} with a horn like a scythe' },
        { name: 'trample', dmg: [19, 33], type: 'crush', weight: 0.6, status: ['stunned', 3, 0.25], msg: '{creature} comes out of the wallow in a sheet of mud and goes over {target}' },
      ],
      loot: [{ item: 'buffalo_horn', qty: [1, 2] }, { item: 'sinew', qty: [1, 3], chance: 0.7 }], skin: [{ item: 'buffalo_hide' }, { item: 'sinew', qty: [2, 3], chance: 0.8 }],
    }),
  creature('ruhuna_salt_runner', 'salt-runner', 26, 'pack', 'A broad, barefoot man with a carrying-pole across his shoulders and a sack at each end of it, his cloth and his hair grey with salt. The Government sells salt at a price and takes whatever is raked; he sells it at half the price and takes it from whoever raked it. He has beaten two watchmen and a raker’s boy this season, and regards the dunes after dark as his own.',
    {
      tags: ['human'], damageType: 'crush', coins: [40, 120], flee: 0.12, armor: 3, keywords: ['runner', 'salt-runner', 'smuggler', 'man', 'thief'],
      nocorpse: true, death: 'The salt-runner drops his pole, sacks and all, and goes over the crest of the dune in three strides. The sand closes behind him.',
      attacks: [
        { name: 'pole', dmg: [17, 30], type: 'crush', msg: '{creature} slips the sacks and swings his carrying-pole two-handed at {target}' },
        { name: 'knife', dmg: [18, 31], type: 'slash', weight: 0.6, status: ['bleeding', 25, 0.3], msg: '{creature} comes in low at {target} with a fish-knife' },
        { name: 'sack', dmg: [15, 27], type: 'crush', weight: 0.4, status: ['stunned', 3, 0.15], msg: '{creature} swings a half-hundredweight of salt in a sack at the head of {target}' },
      ],
      loot: [{ item: 'sea_salt', qty: [3, 8], chance: 0.8 }, { item: 'gunny_sack', chance: 0.4 }, { item: 'arrack', chance: 0.3 }, { item: 'dried_fish', qty: [1, 3], chance: 0.4 }, { item: 'coir_rope', chance: 0.2 }, { item: 'silver_ducatoon', chance: 0.1 }],
    }),
  creature('ruhuna_thorn_bear', 'thorn-country bear', 27, 'aggressive', 'A black bear of the dry jungle, shaggy as a hearth-rug, with a dirty white horseshoe on its chest, a long loose grey snout, and claws like a set of reaping-hooks for tearing open termite hills. It sees badly and hears worse, and so is always being surprised; and it has only one answer to being surprised.',
    {
      damageType: 'claw', tags: ['beast'], tough: 1.25, keywords: ['bear', 'walaha', 'sloth bear'],
      attacks: [
        { name: 'maul', dmg: [20, 34], type: 'claw', status: ['bleeding', 25, 0.35], msg: '{creature} rears, roaring like a man being murdered, and rakes at the face of {target}' },
        { name: 'bite', dmg: [18, 31], type: 'bite', weight: 0.7, msg: '{creature} gets its long snout into {target} and worries at whatever it has hold of' },
      ],
      loot: [{ item: 'bear_claw', qty: [2, 4] }, { item: 'bear_fat', qty: [1, 2], chance: 0.8 }], skin: [{ item: 'bear_pelt', chance: 0.9 }],
    }),
  creature('ruhuna_lagoon_crocodile', 'lagoon crocodile', 28, 'aggressive', 'The salt-water crocodile of the lagoons and river mouths: sixteen feet of it, the colour of the mud it lies in, with a head as long as a man’s arm and a yellow eye that has watched the same ford since before the Hollanders came. The tank crocodile will take a dog. This one takes the man with the dog.',
    {
      damageType: 'bite', tags: ['beast', 'crocodile'], tough: 1.4, armor: 8, keywords: ['crocodile', 'kimbula', 'gata kimbula', 'croc'],
      attacks: [
        { name: 'bite', dmg: [20, 35], type: 'bite', status: ['bleeding', 30, 0.35], msg: '{creature} comes out of the shallows faster than anything that size should move, and its jaws meet in {target}' },
        { name: 'tail', dmg: [18, 31], type: 'crush', weight: 0.6, status: ['stunned', 3, 0.2], msg: '{creature} lashes round and takes the legs from under {target} with its tail' },
      ],
      loot: [{ item: 'crocodile_tooth', qty: [2, 5] }], skin: [{ item: 'crocodile_skin', chance: 0.9 }],
    }),
  creature('ruhuna_rock_leopard', 'rock leopard', 29, 'territorial', 'A leopard of the great rocks: long, low and deep in the chest, tawny as the grass in the dry months, with rosettes so close-set along the back that they run together. There is nothing in this country above it but the bear and the elephant, and it has plainly never thought about either. It lies on top of its rock and looks down at the plain as a landlord looks at tenants.',
    {
      damageType: 'claw', tags: ['beast', 'cat'], tough: 1.25, keywords: ['leopard', 'cat', 'kotiya', 'diviya'],
      attacks: [
        { name: 'rake', dmg: [21, 36], type: 'claw', status: ['bleeding', 25, 0.4], msg: '{creature} pours down off the rock and rakes {target} with both forepaws' },
        { name: 'bite', dmg: [22, 38], type: 'bite', weight: 0.6, msg: '{creature} closes with {target} and bites for the throat' },
      ],
      loot: [{ item: 'leopard_claw', qty: [2, 4] }], skin: [{ item: 'leopard_pelt', chance: 0.9 }],
    }),
  creature('ruhuna_false_pilgrim', 'false pilgrim', 30, 'pack', 'A man in the white cloth of a pilgrim, with ash on his forehead and a staff shod with iron. He walks with the bands by day, singing as loudly as any, and finds out who carries the vow-money; and at the dry stage, in the dark, he and his friends find that person again. The people of the road hate nothing so much, for he has made every pilgrim afraid of every other.',
    {
      tags: ['human'], damageType: 'crush', coins: [60, 170], flee: 0.1, armor: 4, keywords: ['pilgrim', 'false pilgrim', 'thief', 'robber', 'man'],
      nocorpse: true, death: 'The false pilgrim reels back, tears off his white cloth, and is gone through the thorn in a dark waist-rag like any other thief. The cloth lies in the dust.',
      attacks: [
        { name: 'staff', dmg: [19, 34], type: 'crush', msg: '{creature} whirls his iron-shod staff and brings it down on {target}' },
        { name: 'knife', dmg: [20, 35], type: 'slash', weight: 0.6, status: ['bleeding', 25, 0.3], msg: '{creature} draws a knife from under his white cloth and cuts at {target}' },
        { name: 'handful of dust', dmg: [16, 29], type: 'crush', weight: 0.35, status: ['stunned', 3, 0.2], msg: '{creature} flings a handful of road-dust in the eyes of {target} and follows it with his fist' },
      ],
      loot: [{ item: 'pilgrim_whites', chance: 0.5 }, { item: 'ruhuna_camphor', qty: [1, 3], chance: 0.5 }, { item: 'rice_ball', qty: [1, 3], chance: 0.4 }, { item: 'silver_ducatoon', chance: 0.25 }, { item: 'silver_ring', chance: 0.04 }, { item: 'bandage', chance: 0.3 }],
    }),
  creature('ruhuna_old_gentleman', 'the Old Gentleman', 33, 'boss', 'The people of the rocks do not say “bear” of this one; they say the Old Gentleman, and lower their voices. He is half as big again as any bear ought to be, rusty black, with one eye gone white and a seam of bare grey scar from the ear to the jaw where somebody’s musket-ball once nearly settled the matter. He has killed nine people at the water-holes of the pilgrim road in three dry seasons. He does not eat them. He simply cannot bear to be met.',
    {
      article: '', damageType: 'claw', tags: ['beast'], tough: 2.25, worth: 4, armor: 9, keywords: ['gentleman', 'old gentleman', 'bear', 'walaha', 'one-eye', 'mahaththaya'],
      attacks: [
        { name: 'maul', dmg: [24, 41], type: 'claw', status: ['bleeding', 30, 0.4], msg: 'The Old Gentleman rears to twice your height and brings both sets of claws down on {target}' },
        { name: 'bite', dmg: [26, 44], type: 'bite', weight: 0.5, msg: 'The Old Gentleman takes {target} in his jaws and shakes, as a dog shakes a rat' },
        { name: 'hug', dmg: [22, 38], type: 'crush', weight: 0.5, status: ['stunned', 4, 0.3], msg: 'The Old Gentleman closes his arms round {target} and leans, and something creaks' },
      ],
      loot: [{ item: 'bear_claw', qty: [6, 9] }, { item: 'bear_fat', qty: [3, 5] }, { item: 'ruhuna_one_eyed_tooth' }], skin: [{ item: 'bear_pelt', qty: 2 }],
    }),
];

// ─────────────────────────────── Items ───────────────────────────────

const items: ItemDef[] = [
  food('ruhuna_curd', 'pot of buffalo curd', 1.0, 9, 28, 'A shallow red pot of mi-kiri: buffalo milk boiled, cooled to the warmth of a hand, set with a spoonful of yesterday’s and left overnight under a leaf. It cuts like soft cheese and tastes cold even at noon. The south eats it with palm treacle and thinks the rest of the island unfortunate.', { stack: 6, keywords: ['curd', 'pot', 'mi-kiri', 'meekiri', 'buffalo curd'], plural: 'pots of buffalo curd' }),
  food('ruhuna_talapa', 'ball of kurakkan talapa', 0.4, 4, 22, 'Finger-millet flour stirred into boiling water until the spoon stands, and turned out as a dark, heavy, steaming ball: the bread of the chena lands. It is pinched off, dipped in whatever curry there is, and swallowed without chewing, because chewing gets a stranger nowhere.', { stack: 10, keywords: ['talapa', 'kurakkan', 'ball', 'millet'], plural: 'balls of kurakkan talapa' }),
  food('ruhuna_sate', 'skewer of sate', 0.2, 8, 22, 'Morsels of goat threaded on a sliver of coconut rib, steeped in tamarind, coriander and palm sugar, and grilled over coconut-shell coals until the edges catch. The Malays of the garrison brought the way of it from Java with their krises and their grandmothers.', { stack: 10, keywords: ['sate', 'satay', 'skewer', 'goat'], plural: 'skewers of sate' }),
  food('ruhuna_watalappam', 'slice of watalappam', 0.3, 10, 24, 'A dark, trembling custard of coconut milk, eggs and black kitul jaggery, steamed with cardamom and a scrape of nutmeg until it is full of small holes like a sponge. It is a Malay sweet, served at weddings and at the end of the fast, and argued over at both.', { stack: 10, keywords: ['watalappam', 'slice', 'pudding', 'custard', 'sweet'], plural: 'slices of watalappam' }),
  drink('ruhuna_belimal', 'cup of beli-flower tea', 0.3, 3, 16, 'The dried flowers of the beli tree, boiled to a clear amber water that smells faintly of honey, and drunk hot with a lump of jaggery held in the cheek. In the dry country it is what is offered before anybody asks your business.', { stack: 6, keywords: ['beli', 'belimal', 'tea', 'cup', 'flower tea'], plural: 'cups of beli-flower tea' }),
  mat('ruhuna_buffalo_milk', 'gourd of buffalo milk', 0.8, 3, 'A gourd of milk from a tame buffalo cow: thick, bluish-white, and so rich that the cream stands on it like a lid. It will not keep past evening in this heat unless it is boiled and set.', ['milk'], { stack: 12, keywords: ['milk', 'gourd', 'buffalo milk'], plural: 'gourds of buffalo milk' }),
  mat('ruhuna_curd_pot', 'curd pot', 0.6, 2, 'A shallow, wide-mouthed pot of unglazed red clay, thrown thin and fired soft, so that it sweats and keeps what is in it cool. It is used once: the curd is sold in it, and the pot is not expected back.', ['pottery'], { stack: 24, keywords: ['pot', 'curd pot', 'pots', 'clay pot'], plural: 'curd pots' }),
  mat('ruhuna_thorn_branch', 'faggot of thorn', 2.0, 1, 'An armful of grey thorn-bush cut at the stem and roped together, every twig of it set with white spikes as long as a finger. A leopard will not push through it; nor will anybody who has once tried.', ['thorn'], { stack: 12, keywords: ['thorn', 'faggot', 'thorns', 'branch', 'bush'], plural: 'faggots of thorn' }),
  mat('ruhuna_red_ochre', 'lump of red ochre', 0.5, 3, 'A lump of soft blood-red earth from the plateau of Ussangoda, which leaves its colour on everything that touches it. Potters wash their jars with it; drummers paint their drums; and the kavadi-makers will have no other red.', ['pigment'], { stack: 30, keywords: ['ochre', 'red ochre', 'earth', 'lump', 'red earth'], plural: 'lumps of red ochre' }),
  mat('ruhuna_flamingo_feather', 'flamingo feather', 0.01, 12, 'A long quill from the wing of a flamingo, white for most of its length and then, as if it had been dipped, the red of a hibiscus. The great flocks drop them on the lagoon mud at the moult.', ['feather'], { stack: 30, keywords: ['feather', 'flamingo', 'quill', 'plume'] }),
  item('ruhuna_camphor', 'tablet of camphor', 'misc', 0.05, 4, 'A white, waxy tablet with a smell that goes straight to the back of the head. It burns away to nothing, leaving no ash: which is why it is lit before the god, as a sign of how a person ought to give.', { stack: 20, tags: ['offering'], keywords: ['camphor', 'tablet', 'kapuru'], plural: 'tablets of camphor' }),
  item('ruhuna_kavadi', 'peacock kavadi', 'misc', 3.0, 90, 'A yoke of bent bamboo made into an arch, bound with red cloth and bristling with the eyed feathers of the peacock, the bird the god rides. It is carried on the shoulder, dancing, by one who has made a vow or is paying one; and by the time the hill is climbed it weighs what the vow weighs.', { stack: 3, tags: ['offering', 'curio'], keywords: ['kavadi', 'arch', 'yoke', 'peacock'], plural: 'peacock kavadis' }),
  item('ruhuna_silver_rupee', 'clump of sea-blackened rupees', 'treasure', 0.3, 64, 'A fistful of silver coins grown together by a hundred years of sea into a single black lump, crusted with coral. Where a corner has been rubbed, the metal is as bright as the day it was struck, and the writing on it runs the wrong way and is very beautiful: rupees of the great Emperor of Hindustan, from the mint of Surat.', { stack: 20, tags: ['treasure', 'silver', 'coin'], keywords: ['rupees', 'clump', 'silver', 'coins', 'lump'], plural: 'clumps of sea-blackened rupees' }),
  item('ruhuna_tappal_bag', 'sealed tappal bag', 'misc', 1.5, 0, 'A bag of stout brown canvas with a brass plate riveted to it and the mouth sewn up under three seals of red wax: the Government letters for the Agent of Revenue at Hambantota. The runners carry such a bag forty miles in a day and a night, with a spear, a torch and a string of bells to keep off whatever does not respect the seal.', { bound: true, keywords: ['bag', 'tappal', 'mail', 'packet', 'letters'] }),
  item('ruhuna_fort_letter', 'letter for the commandant of Tangalle', 'misc', 0.05, 0, 'A folded sheet under a wafer, addressed in a clerk’s round hand to the Officer Commanding at Tangalle, and marked “On His Majesty’s Service”. It is thin enough to be only a return of stores.', { bound: true, keywords: ['letter', 'sheet', 'commandant'] }),
  item('ruhuna_builders_leaf', 'copy of the builders’ leaf', 'book', 0.1, 0, 'A new strip of palm-leaf, cut and oiled by the librarian of Mulkirigala, on which he has let you copy four lines from a book so old that it is kept in its own cloth and never unwrapped in the rains.', {
    bound: true, tags: ['book'], keywords: ['leaf', 'copy', 'ola', 'builders', 'strip'],
    read: 'The four lines are in the old tongue; the librarian has written their sense beneath in plain words: “At Yatala, where the prince was born, the wall is carried on the heads of elephants. — Count from the gate of the rising sun, and go as the sun goes. — Press first the THIRD, who lifts his trunk to drink; then the SEVENTH, who lost a tusk in the king’s war; and last the FIRST, who carries nothing, because he keeps the door. — What the builders put away, they put away for a dry year.”',
  }),
  item('ruhuna_reliquary', 'crystal reliquary of Yatala', 'treasure', 0.4, 0, 'A casket of rock-crystal no longer than a finger, turned in the shape of a little dagoba, with a lid that screws: the work of a lapidary dead two thousand years. Inside, where a relic should be, there is a single grain of rice, gone the colour of amber. It has been in the dark, under an elephant, since a king put it there against a dry year.', { bound: true, unique: true, article: 'the', keywords: ['reliquary', 'casket', 'crystal', 'dagoba', 'yatala'] }),
  item('ruhuna_star_iron', 'lump of star-iron', 'misc', 3.0, 0, 'A lump the size of two fists and the weight of four, black, pitted like a sponge on one side and on the other melted smooth as a sea-worn pebble. A file takes a white streak off it with difficulty. It did not come out of this earth; the earth only kept it.', { bound: true, unique: true, article: 'the', keywords: ['iron', 'star-iron', 'lump', 'star', 'stone'] }),
  item('ruhuna_silver_mass', 'sack of silver the sea has made stone', 'treasure', 26.0, 0, 'A thousand rupees of the Emperor Aurangzeb, still in the shape of the sack that held them, though the sack rotted a century ago: the coins have grown into one grey block, a load for both arms, with the weave of the cloth printed on its skin and a branch of white coral growing out of one corner. The reef has had it for ninety-nine years. Whoever has it next will have to say why.', { bound: true, unique: true, article: 'the', keywords: ['silver', 'sack', 'mass', 'block', 'rupees'] }),
  item('ruhuna_one_eyed_tooth', 'tooth of the Old Gentleman', 'misc', 0.2, 0, 'A yellow canine as long as a finger, cracked down one side, from the jaw of the great bear of the pilgrim road. The tracker at Palatupana will want to see it; he has promised nine families that he would.', { bound: true, keywords: ['tooth', 'canine', 'bear tooth'] }),
  item('ruhuna_thorn_boma', 'thorn boma', 'structure', 14.0, 120, 'A ring-fence of cut thorn, roped in six hurdles that can be dragged into a circle and pegged, with a gap that one hurdle closes: what the hunters and the tavalam men sleep inside on the open plain, with the fire and the bullocks in the middle. It keeps out everything but the rain and the mosquito.', { shelter: { capacity: 3, storage: 30, hours: 12, rest: 1.55 }, keywords: ['boma', 'thorn', 'fence', 'ring', 'zareba'], level: 12 }),
  medicine('ruhuna_bear_grease', 'horn of trackers’ liniment', 0.3, 60, { verb: 'apply', heal: 38, cures: ['bleeding'], status: ['mending', 600], msg: 'You work the liniment into the place with your thumb. It smells of bear and of the bitter leaf that was boiled in it; and then the ache goes out like a tide.' },
    'A stopped tip of buffalo horn full of yellow grease, rendered from the fat of the jungle bear with neem leaf: the hunter’s salve of the dry country, for torn flesh, wrenched joints, and bones that tell the weather.', { stack: 6, level: 24, keywords: ['liniment', 'horn', 'salve', 'trackers liniment'], plural: 'horns of trackers’ liniment' }),
  medicine('ruhuna_khidr_water', 'gourd of the Green One’s water', 0.5, 90, { verb: 'drink', heal: 60, stamina: 40, cures: ['poison', 'weakened'], status: ['refreshed', 1200], msg: 'You drink. It is only water: cold, and tasting of stone. But you had forgotten that water could taste of anything, and for a moment you are as glad to be alive as a child.' },
    'A small sealed gourd, filled at the spring beside the shrine of the Green One at Kataragama, where the prophet who found the water of life is said to have rested. The keeper gives it only to those who have given water to others.', { stack: 6, level: 26, keywords: ['water', 'gourd', 'green one', 'khidr'], plural: 'gourds of the Green One’s water' }),
  tool('ruhuna_salt_rake', 'salt rake', ['rake'], 1.6, 20, 'A broad wooden rake on a long handle, its teeth cut from the hard black heart of the palmyra, whitened and half eaten by brine. With it the crust is drawn off the lewaya in long windrows without taking up the mud beneath.', { keywords: ['rake', 'salt rake'] }),
  wear('ruhuna_thorn_leggings', 'thorn-proof leggings', 'legs', 6, 3.0, 2500, 'Leggings of sambar hide dressed stiff with the hair off, laced up the back of the leg from ankle to thigh. The trackers of the thorn country wear them, and are the only people in it whose shins are their own.', { level: 27, keywords: ['leggings', 'thorn-proof', 'hide leggings'], plural: 'pairs of thorn-proof leggings', article: 'a pair of' }),
  weapon('ruhuna_wave_kris', 'wave-bladed kris', 'blades', [11, 23], 'pierce', 2.7, 1.3, 3300, 'A Malay kris of nine waves: a blade like a flame that has been stopped, grey steel watered with paler lines that run its whole length, a hilt of dark wood carved into something that is nearly a bird, and a sheath shaped like a boat. It is worn at the back, on the right, where a man’s hand falls when he bows.', { level: 27, w: { accuracy: 4 }, keywords: ['kris', 'keris', 'dagger', 'wave'], plural: 'wave-bladed krises' }),
  weapon('ruhuna_star_kris', 'kris of the fallen star', 'blades', [13, 26], 'pierce', 2.5, 1.2, 4400, 'A straight kris of thirteen fingers, forged by the smith of Hambantota from iron that fell out of the sky on Ussangoda. He folded it with common steel a hundred and twenty-eight times; and when he etched the blade with lime-juice the star came out of it in silver threads on black, a pattern like rain on a window, which he says no smith chooses and no smith can repeat.', { level: 30, req: { level: 27 }, unique: true, article: 'the', w: { accuracy: 6 }, bonus: { luck: 2, agility: 1 }, keywords: ['kris', 'keris', 'star', 'star kris', 'dagger'] }),
  weapon('ruhuna_mughal_katar', 'jade-hilted katar', 'blades', [12, 23], 'pierce', 2.3, 0.9, 3600, 'A punch-dagger of Hindustan: a broad triangular blade, thickened at the point to go through mail, with two bars for the fist and side-pieces of pale green jade inlaid with gold wire in a pattern of poppies. The sea has not marked the jade at all. Whoever wore this aboard a ship of Surat did not expect to work his passage.', { level: 28, unique: true, article: 'the', bonus: { agility: 1, presence: 1 }, keywords: ['katar', 'dagger', 'jade', 'punch-dagger'] }),
  weapon('ruhuna_manton_gun', 'Manton double gun', 'firearms', [29, 54], 'shot', 3.2, 3.4, 6200, 'A double-barrelled fowling piece by the best maker in London: two browned barrels as true as a ruled line, locks that speak like a watch being shut, a stock of dark walnut cut to come up to the eye of itself, and on the rib between the barrels, in gold, the maker’s name and “Davies Street”. There are perhaps three such guns east of the Cape. It makes a man shoot better than he can.', { level: 30, unique: true, article: 'the', w: { twoHanded: true, ranged: { ammo: 'cartridge', firearm: true, loadTime: 5, misfire: 0.02 }, accuracy: 12 }, tags: ['firearm', 'longgun'], bonus: { perception: 1 }, keywords: ['gun', 'manton', 'double gun', 'fowling piece', 'double'] }),
  item('ruhuna_magama_shield', 'old shield of Magama', 'armor', 5.0, 4000, 'A round target of seven thicknesses of buffalo hide, black with age and oil, with four bosses of pale bronze and between them a sun, also of bronze, worn nearly flat by polishing. The village of the broken tank has kept it in the thatch of the headman’s house for longer than the village has had a name, and brought it down for no enemy smaller than a king.', { armor: { defense: 9, shield: true }, quality: true, tags: ['shield'], level: 30, unique: true, article: 'the', bonus: { endurance: 1, willpower: 1 }, keywords: ['shield', 'target', 'magama'] }),
  wear('ruhuna_vow_vel', 'silver vel of the vow', 'neck', 0, 0.1, 3000, 'A lance-head of beaten silver, no longer than a little finger, on a cord of red thread: the vel, the weapon of the god of Kataragama, such as is hung by the hundred on the screen before his door by people who have been heard. This one was beaten out of a fist of sea-blackened coin that a diver of Kirinda laid on the step as the earnest of a vow; and it waited eleven years, in the storehouse, for the vow to be paid.', { level: 28, unique: true, article: 'the', bonus: { willpower: 2, luck: 2 }, skillBonus: { diplomacy: 2 }, keywords: ['vel', 'lance', 'silver vel', 'pendant'] }),
  wear('ruhuna_gentlemans_cloak', 'cloak of the Old Gentleman', 'outer', 10, 6.5, 4300, 'The pelt of the great one-eyed bear of the pilgrim road, cured by the tracker’s wife with wood-ash and the fat of the beast itself, and made into a cloak with the forelegs to tie across the chest. It is rusty black, hangs to the calf, and turns a claw as a thatch turns rain. Dogs do not like it; nor, at first, does the wearer.', { level: 32, unique: true, article: 'the', armor: { defense: 10, resist: { claw: 0.15, bite: 0.15 } }, tags: ['warm'], bonus: { strength: 1, endurance: 1 }, keywords: ['cloak', 'pelt', 'bearskin', 'gentleman'] }),
  wear('ruhuna_turtle_charm', 'coconut-shell turtle', 'neck', 0, 0.05, 900, 'A turtle no bigger than a thumb-joint, carved from black coconut shell and polished on the palm of a hand through a great many nights of watching a beach. The legs are folded for swimming. It is said to find its way home from anywhere, like the thing it is the image of.', { level: 22, unique: true, article: 'the', bonus: { luck: 1 }, skillBonus: { navigation: 3, foraging: 2 }, keywords: ['turtle', 'charm', 'coconut', 'carving'] }),
  wear('ruhuna_magama_rosary', 'crystal rosary of Magama', 'wrist', 0, 0.1, 2800, 'A hundred and eight beads of rock-crystal on a new cord, each no larger than a peppercorn and each cut with six faces: the telling-beads of some monk of the old kingdom, found in the dust of a relic-chamber and worn smooth again by the thumb of the last monk of Tissa. Counting them is restful, and makes a person slower to speak.', { level: 28, unique: true, article: 'the', bonus: { intellect: 1, willpower: 1 }, skillBonus: { lore: 4 }, keywords: ['rosary', 'beads', 'crystal', 'magama'] }),
  tool('ruhuna_steelyard', 'Collector’s brass steelyard', ['scale'], 0.9, 1800, 'A weighing-beam of lacquered brass with a sliding poise, a hook, and the mark of the Tower assay on its arm, in a fitted case of shagreen. It was sent out from London to keep the Government’s salt honest, and has since been turned on a great many other things.', { level: 24, unique: true, article: 'the', skillBonus: { appraisal: 4, bartering: 2 }, keywords: ['steelyard', 'scale', 'beam', 'balance'] }),
];

// ─────────────────────────────── Rooms ───────────────────────────────

const rooms: RoomDef[] = [
  // ─────────────────────────────── Tangalle and the western road ───────────────────────────────
  {
    id: 'ruhuna_tangalle_road', region: 'ruhuna', title: 'The Tangalle Road', terrain: 'road', xy: [0, 0],
    ambient: ['A string of small brass bells goes by at a jog-trot: a runner with a spear and a sealed bag, who does not look at you.', 'A peacock walks across the road with his train folded, as if he had been asked to keep it out of the dust.', 'The surf is somewhere to the south, behind the scrub: a long breath, a pause, a long breath.'],
    desc: 'The red road from the west runs on between the sea, which can be heard but not seen, and a wall of grey thorn higher than a mounted man. This is the edge of the dry country, and everything in it says so: the leaves are small and hard, the earth rings underfoot, and the only shade for a mile is a great tamarind with a thatched hut beneath it and a bell on a post. The hut is the tappal station, where the Government’s letter-runners change. West the road goes back toward Dondra and the last of the palms; east, in an hour, it comes down to the bay of Tangalle.',
    descNight: 'A torch burns in a cleft stick before the tappal hut, and the bell-post throws a long shadow down the road. Beyond the light the thorn is one black wall, and the surf sounds nearer than it did by day. Dondra is west; Tangalle east.',
    exits: { east: { to: 'ruhuna_tangalle', stamina: 5 } },
    details: {
      hut: 'Four posts, a roof of plaited coconut leaf, a water-pot, a rack of spears and a board on which the hours of the runners are chalked. A letter put into a bag at Colombo is at Hambantota on the sixth day, and has been carried by forty men.',
      bell: 'A ship’s bell, green with weather, with “VOC” cast on the shoulder. It is rung when a runner is sighted, so that the next man may be on his feet with his cloth girded before the bag arrives.',
      tamarind: 'Older than the road. The bark is scored as high as a man can reach with the initials of Dutch soldiers, the oldest of them grown so wide with the tree that they can only be read from a distance.',
      thorn: 'Grey, leafless for half the year, and armed at every joint. Game-paths go into it like the mouths of drains.',
    },
    nodes: ['tamarind_tree', 'wood_apple_trees', 'deadfall'],
    spawns: [{ creature: 'sambar', max: 1, respawn: 600 }, { creature: 'peafowl', max: 2, respawn: 300 }, { creature: 'jackal', max: 2, respawn: 300, if: { time: ['dusk', 'night'] } }, { creature: 'spotted_deer', max: 2, respawn: 360 }],
    discover: ['The Tangalle road', 60],
  },
  {
    id: 'ruhuna_tangalle', region: 'ruhuna', title: 'Tangalle', terrain: 'town', flags: ['safe', 'market', 'inn'], stations: ['fire', 'workbench', 'well'], xy: [1, 0],
    ambient: ['A sentry on the fort wall changes his musket from one shoulder to the other, which is the whole of the day’s manoeuvres.', 'Somebody in the rest-house kitchen is pounding something in a mortar, slowly, in time with the surf.', 'A dhoney at anchor in the bay swings to the wind until her mat sail shows edge-on, and vanishes.'],
    desc: 'A bay like a bite out of the coast, blue past believing, with a reef across the mouth of it and a beach of coarse gold sand; and on the low headland above, the fort of Tangalle, which is four walls, two guns and a flagstaff, and could be put inside the ditch at Galle and lost. Under the fort stand the things a fort gathers: a long Dutch rest-house with a pillared verandah and a roof of half-round tiles, a bazaar of a dozen booths, a vendue-room with a board over the door, and a well of sweet water for which, in this country, people will forgive a town a great deal. The road comes in from the west and goes on east into the scrub. A path goes north among coconut gardens toward a blue rock; the strand runs away south and east round the bay.',
    descNight: 'The fort is a low black square with one lantern on the gate. Lamps burn along the verandah of the rest-house, and there is a smell of frying fish and wood-smoke; out in the bay a single riding-light goes up and down. The road runs west and east; a path leads north, and the strand south.',
    exits: {
      west: { to: 'ruhuna_tangalle_road', stamina: 5 },
      east: { to: 'ruhuna_ranna_road', stamina: 6 },
      south: { to: 'ruhuna_rekawa', stamina: 4, msg: 'You go down through the fishers’ huts onto the sand, and walk until the bay is behind the point and there is nothing ahead but the long empty strand.' },
      north: { to: 'ruhuna_mulkirigala_path', stamina: 6 },
    },
    details: {
      fort: 'Built by the Hollanders to keep an eye on the anchorage, and garrisoned now by a subaltern and thirty Malays. The guns are six-pounders. One of them has a martin’s nest in the muzzle, which the lieutenant has given orders is not to be disturbed until the young are flown.',
      'rest-house': 'Thick walls, a verandah forty paces long, floors of red brick worn into hollows, and over the door a stone with the year 1774 on it. Every traveller on the south road for a generation has slept here; several have scratched their opinion of the mosquitoes on the plaster.',
      'vendue-room': 'A white-washed room open to the street, with a rostrum, a hammer and a table of lots: the goods of the dead and the indebted, sold by outcry on the first Monday of the month. The board over the door reads “B. de Zilva, Vendue-Master. Advances made upon Articles of Value.”',
      well: 'A broad stone well with a sweep, the stone grooved a hand deep by rope. Sweet water, in a country where most of it tastes of the sea or of iron.',
      bay: 'Deep enough inside the reef for a brig, and sheltered from every wind but one. The fishers’ canoes go out through the gap at the first grey light, in a line, like ducks.',
    },
    features: [
      { id: 'stone', name: 'stone over the fort gate', keywords: ['stone', 'gate', 'gate-stone', 'monogram', 'inscription'],
        desc: 'A slab of grey coral-stone let into the wall over the gate, carved with a monogram and a line of letters, and whitewashed so many times that the edges have gone soft. (You could READ it.)',
        read: 'The monogram is the O and the C laced through a great V: the mark of the Dutch Company, which you have seen on gates from here to Colombo. Under it: “ANNO 17—”, the last figures gone under the lime; and under that, scratched with a bayonet point by some later hand: “Thirty men, two guns, and God knows why.”' },
    ],
    nodes: ['coconut_palms', 'king_coconut_palms'],
    discover: ['Tangalle', 70],
  },
  {
    id: 'ruhuna_rekawa', region: 'ruhuna', title: 'The Turtle Strand', terrain: 'beach', flags: ['safe', 'water'], fish: 'reef', stations: ['fire'], xy: [1, -1],
    ambient: ['A wave runs a long way up the sand, thinks better of it, and slides back, leaving a line of foam and one bewildered crab.', 'The outriggers drawn up above the tide-mark tick and creak as their lashings dry.', 'A sea-eagle comes down the strand at the height of a man’s head, looking at everything.'],
    desc: 'Three miles of sand without a footprint on it that the last tide did not leave. Behind it a bank of sea-creeper and screw-pine hides a lagoon; before it the surf comes in off the open ocean in long green hills. At the near end, under the last palms of the bay, the fishers of Tangalle draw up their outriggers and auction their catch on the sand, and a woman with a steelyard presides over the business from a mat. Farther on there is nothing at all, except a hut of driftwood above the tide-line where an old man lives who is said to sleep all day. The huts of Tangalle are back to the north.',
    descNight: [
      { if: { time: 'night' }, text: 'The strand is a grey road between the black of the scrub and the white of the surf, and the stars come down to the sea on every side. Far along it, something dark and round and very slow is hauling itself up out of the water, stopping, and hauling again. A small fire burns before the driftwood hut. Tangalle is north.' },
      { text: 'The light is going off the sea. The canoes are in, the auction-mat is rolled, and a small fire has been lit before the driftwood hut far down the strand. Tangalle is north.' },
    ],
    exits: { north: { to: 'ruhuna_tangalle', stamina: 4 } },
    details: {
      lagoon: 'Brackish, shallow, and walled with mangrove. The prawns in it are the reason the rest-house has a name on the south road.',
      hut: 'Driftwood, a ship’s hatch-cover for a door, and a roof weighted with coral against the wind. A row of sticks is planted in the sand above it, each with a rag tied to it. There are forty or fifty.',
      sticks: 'Each marks a place where something is buried that is not treasure. The old man moves a rag from stick to stick as the days pass, and at the sixtieth he sits up all night.',
      outriggers: 'Dug-out hulls a hand wide, sewn to their floats with coir and not a nail in them. A man stands in one as you would stand on a plank.',
    },
    features: [
      { id: 'turtle', name: 'great turtle', keywords: ['turtle', 'kasbaeva', 'shape', 'dark shape'], if: { time: 'night' },
        desc: 'A sea-turtle as broad as a cart-wheel, hauling herself up the sand a yard at a time with her flippers, and stopping between each heave to sigh like a tired washerwoman. She is making for the soft sand above the tide-line, as her mother did, and hers. (You could WATCH her, from a distance. She must not be touched, or lit.)',
        actions: [
          { verbs: ['watch', 'observe'], cooldown: 600,
            do: [
              { msg: 'You sit down on the dry sand, well back, and keep still. She takes an hour to choose her place, and tries three. Then she digs: first a pit for her body with all four flippers, and then, with her hind ones alone, working by touch, a chamber as neat as a potter’s jar and as deep as your arm. You count the eggs for a while and lose count past a hundred: they are round, white, and soft as wet leather. She fills the hole, pats it, flings sand about for ten yards round so that nobody shall know which place was the place, and turns for the sea with the tears running out of her eyes; which the old man says is only salt. Her track down the beach is as plain as a cart’s.' },
              { if: { objectiveOpen: ['ruhuna_turtles', 'watch'] }, questProgress: ['ruhuna_turtles', 'watch'], msg: '(You have watched a turtle lay. Now CLEAR her tracks, before anyone else reads them.)' },
            ] },
        ] },
      { id: 'sand', name: 'dry sand above the tide-line', keywords: ['sand', 'nests', 'hollows', 'sticks', 'dry sand'], if: { not: { time: 'night' } },
        desc: 'Soft pale sand above the reach of the tide, pocked with old hollows, and planted here and there with a stick and a rag whose meaning is known to one old man. By day there is nothing on it but crabs. (The turtles come up at NIGHT; that is the time to WATCH.)',
        actions: [
          { verbs: ['watch', 'observe'],
            do: [{ msg: 'You watch the sand for a while. A crab watches you. The old man under his rag is, you are fairly sure, watching both of you. Nothing is going to come up out of that surf until it is full night.' }] },
        ] },
      { id: 'tracks', name: 'turtle tracks', keywords: ['tracks', 'track', 'trail', 'furrow', 'marks'], if: { any: [{ objectiveOpen: ['ruhuna_turtles', 'tracks'] }, { objectiveDone: ['ruhuna_turtles', 'tracks'] }] },
        desc: [
          { if: { objectiveDone: ['ruhuna_turtles', 'tracks'] }, text: 'There are no tracks. There is a stretch of sand that looks as if the wind had been at it, and a stick with a new rag.' },
          { text: 'Two rows of deep scallops with a smooth furrow between them, as if a small boat had been dragged from the sea to the scrub by somebody with very short oars. They lead straight to the nest. A child could follow them; and before morning something will, on two legs or four. (You could CLEAR the tracks.)' },
        ],
        actions: [
          { verbs: ['clear', 'uncover'], if: { objectiveOpen: ['ruhuna_turtles', 'tracks'] }, else: 'There is nothing here that needs clearing now.',
            do: [
              { msg: 'You break a branch of screw-pine and walk backward down the beach from the nest to the water, sweeping. It takes a long time to do properly. When you have done, there is no track; there is only sand, and then, where the old man shows you, a stick with a rag on it, which could mean anything. The jackals will have to find her by nose, and he has ideas about that as well.', roomMsg: '{name} walks backward down the beach with a branch, sweeping out the track of a turtle.' },
              { questProgress: ['ruhuna_turtles', 'tracks'] },
            ] },
        ] },
    ],
    nodes: ['tideline', 'driftwood', 'coconut_palms'],
    spawns: [{ creature: 'sea_turtle', max: 1, respawn: 900, if: { time: 'night' } }, { creature: 'land_crab', max: 3, respawn: 200 }],
    discover: ['The turtle strand', 70],
  },
  {
    id: 'ruhuna_mulkirigala_path', region: 'ruhuna', title: 'The Path to the Blue Rock', terrain: 'road', xy: [1, 1],
    ambient: ['A troop of monkeys crosses the path overhead, branch to branch, the babies riding underneath like purses.', 'Water runs in a field-channel beside the path: the last running water you will see for a good many days east of here.', 'A woman goes by with a tray of white flowers on her head, walking as if the path were a line ruled for her.'],
    desc: 'North of the bay the country forgets, for a few miles, that it is dry. The path climbs among coconut gardens and small terraced fields kept green by a stream, with jak and breadfruit shading the huts; and ahead, over the palms, stands the thing the path was made for: a single rock like the hull of an upturned ship, blue with distance, seven hundred feet from keel to ground. White walls show on it at three heights, one above another, and at the very top a white point. Tangalle is back to the south. The stair begins where the path ends, to the north.',
    descNight: 'Fireflies are working along the field-channel. The rock ahead is a great piece cut out of the stars, with two or three small lights on it at different heights, as if a ship were lying there with her lamps lit. Tangalle is south; the stair is north.',
    exits: {
      south: { to: 'ruhuna_tangalle', stamina: 6 },
      north: { to: 'ruhuna_mulkirigala', stamina: 14, msg: 'You climb. The stair is cut in the living rock: five hundred and thirty-three steps, some a span high and some a cubit, past a first terrace, a second, a tank of green water, a third. Old women pass you going up. You begin to think well of them.' },
    },
    details: {
      rock: 'The low-country people call it Mulkirigala. The Hollanders called it Adam’s Berg, having been told that there was a holy mountain in the island and having found this one nearer the coast than the other.',
      fields: 'Terraces no wider than a mat, stepped down the stream. The rice is a hand high, and so green that it looks wet.',
    },
    nodes: ['coconut_palms', 'fruit_trees', 'jak_tree', 'herb_patch', 'betel_vines'],
    spawns: [{ creature: 'toque_macaque', max: 3, respawn: 240 }, { creature: 'giant_squirrel', max: 1, respawn: 300 }, { creature: 'jungle_fowl', max: 2, respawn: 240 }, { creature: 'cobra', max: 1, respawn: 600, chance: 0.4 }],
  },
  {
    id: 'ruhuna_mulkirigala', region: 'ruhuna', title: 'Mulkirigala, the Rock Temple', terrain: 'mountain', flags: ['safe', 'sacred', 'nocamp'], xy: [1, 2],
    ambient: ['A novice is reading aloud in one of the caves, in a sing-song, the same line over and over until it is his.', 'Swifts go in and out under the drip-ledge as if the rock were breathing them.', 'A bell is struck once, somewhere above, and the sound takes a long time to finish falling.'],
    desc: 'The third terrace of the rock: a shelf a hundred paces long, swept, with a wall along its lip and the whole south country lying beyond the wall like a green chart, edged with surf. The cliff behind overhangs, and under the overhang the old kings walled in a row of caves and filled them with images: a Buddha lying forty feet long in the dusk, with lamps at his feet; gods in yellow and red; and every inch of the rock ceiling painted with stories. At the end of the shelf is a low tiled house with a heavy door, which is the library, and before it sits the monk who keeps the key. A last stair goes on up to the white dagoba on the summit. The great stair goes down, south, to the path.',
    descNight: 'The lamps at the feet of the sleeping Buddha throw a little gold out through the cave door onto the swept terrace. Beyond the wall there is nothing: a great dark, with the surf drawn faintly along its edge and one cluster of sparks where Tangalle must be. The stair goes down to the south.',
    exits: { south: { to: 'ruhuna_mulkirigala_path', stamina: 8, msg: 'You go down the five hundred and thirty-three steps, which is harder on the knees than going up, and come out at the bottom among the coconut gardens.' } },
    details: {
      caves: 'Seven, on five terraces. The oldest was given to the monks, a line of letters under the drip-ledge says, by a chief dead before the Romans came to Britain. The newest was painted in the reign of the last king but two, and the red is still wet-looking.',
      buddha: 'He lies on his right side with his head on his hand, forty feet from the crown to the soles, and the soles are painted with lotuses. In the lamp-light the face seems about to say something that would settle a great many questions.',
      paintings: 'The lives of the Buddha before his last: the hare who gave himself to be eaten, the king who gave his eyes, the monkey who made his body a bridge. They run along the rock in strips, like a great unrolled book, and the country people read them as they walk.',
      dagoba: 'On the very summit, white as salt, with a rail round it. From there, on a clear morning, the monks say they can see the smoke of the salt-pans at Hambantota and the other holy mountain in the north; though not, they admit, the tombs of Adam and Eve, which the Hollanders came up here looking for with a ladder.',
      tombs: 'The Dutch gentlemen were sure of it: Adam’s Berg, therefore Adam. They were shown two stone beds in the upper cave, where two hermits had slept, and went away satisfied. The monks have kept a straight face about it for a hundred and fifty years.',
    },
    features: [
      { id: 'ledge', name: 'letters under the drip-ledge', keywords: ['letters', 'ledge', 'drip-ledge', 'inscription', 'line'],
        desc: 'Along the brow of the first cave, where a groove has been cut to turn the rain, runs a single line of square letters, each as long as a finger, cut deep and filled with lichen. (You could READ it.)',
        read: 'You cannot; nor can many. The librarian has told a hundred pilgrims what it says, and tells you: “The cave of the chief Majjhima, son of the chief of the village Nagara, is given to the monks of the four quarters, present and to come.” That is all. No king is named, nor any year. The man who cut it thought that everybody would always know.' },
      { id: 'press', name: 'book-press of the library', keywords: ['press', 'book-press', 'books', 'library', 'cloth', 'bundles', 'olas'],
        desc: [
          { if: { hasItem: 'ruhuna_builders_leaf' }, text: 'A tall cupboard of jak-wood, lacquered red and yellow, in which the books lie in rows: each a stack of palm-leaves between two boards, tied with a cord and wrapped in a cloth. You have had the one you wanted out, and copied from it, and put it back as you found it.' },
          { text: 'A tall cupboard of jak-wood, lacquered red and yellow, in which the books lie in rows: each a stack of palm-leaves between two painted boards, tied with a cord that has a coin for a toggle, and wrapped in a cloth. There may be four hundred. Not one has a name on the outside. The monks know them by the cloth, the cord and the smell. (With the librarian’s leave, you could UNWRAP a book and look for what you want; it will take some learning to know it when you see it.)' },
        ],
        actions: [
          { verbs: ['unwrap', 'unroll', 'copy'], if: { objectiveOpen: ['ruhuna_yatala', 'leaf'] }, else: 'The librarian’s eye is on you before your hand is half-way to the press. These are not for turning over idly. (He gives leave only to someone with an errand among the books. If you have none, ask him about his work.)',
            check: { skill: 'lore', difficulty: 10, fail: 'You unwrap one, and another, and a third. The letters are small, round and beautiful, and after a while they begin to swim. A book of medicine; a book of the rules for the cutting of robes; one that seems to be all numbers. You tie them up again, more or less as they were, and the librarian re-ties them properly without a word. (You might try again; or learn a little more Lore first.)' },
            do: [
              { msg: 'You go along the rows as the librarian told you: not by the cloths, which have been changed, but by the boards. The eleventh in the third row has boards painted with elephants walking nose to tail. You unwrap it on the mat. It is a builders’ book: measures of dagobas, the proportions of a moonstone, the mixing of lime; and near the end, on a leaf gone the colour of honey, four lines set apart from the rest with a flower drawn before and after. You copy them, letter by letter, on the strip he gives you, and he writes the sense beneath in plain words.', roomMsg: '{name} sits down before the book-press with an old palm-leaf book open on the mat, copying.' },
              { giveItem: 'ruhuna_builders_leaf' }, { questProgress: ['ruhuna_yatala', 'leaf'] }, { skillXp: ['lore', 120] },
            ] },
        ] },
    ],
    fixtures: [
      { id: 'niche', item: 'stone_cist', name: 'niche behind the drip-ledge', desc: 'A square hole cut in the rock above the brow of the highest cave, hidden by a hanging root: the kind of place where a hermit kept his bowl, or a soldier his pay.', hidden: 17, open: true,
        contents: [{ item: 'voc_duit', qty: [4, 10] }, { item: 'silver_ducatoon', chance: 0.35 }, { item: 'clay_lamp', chance: 0.6 }, { item: 'roman_coin', chance: 0.15 }], restock: 14400 },
    ],
    discover: ['Mulkirigala, the rock temple', 110],
  },
  {
    id: 'ruhuna_ranna_road', region: 'ruhuna', title: 'The Chena Lands', terrain: 'road', xy: [2, 0],
    ambient: ['A boy on a platform in a tree bangs two sticks together and shouts at a field full of nothing; and a dozen green parrots get up out of the nothing and go off complaining.', 'Smoke from a burning clearing lies across the road in a flat blue band.', 'Something has walked down the middle of the road in the night and left prints the size of a winnowing-tray.'],
    desc: 'East of Tangalle the road runs through chena: patches of the thorn-jungle felled and burned, sown once with finger-millet and gourds among the black stumps, and given back to the scrub next year. Each clearing has its watch-hut on stilts, twice the height of a man, where somebody sits up all night with a fire and a rattle to argue with the elephants. Between the clearings the thorn stands as it has always stood. A sandy track turns off south toward a glare of red that shows through the bushes like a brick-field. The road goes west to Tangalle and on east to the river.',
    descNight: 'Fires burn on the watch-platforms, one to each clearing, like a line of small beacons going away into the dark; and from one to the next a shout is passed along, and a rattle answers it. Out among the stumps something very large is standing quite still. The road goes west and east; a track goes south.',
    exits: {
      west: { to: 'ruhuna_tangalle', stamina: 6 },
      east: { to: 'ruhuna_ambalantota', stamina: 7 },
      south: { to: 'ruhuna_ussangoda', stamina: 5, msg: 'The track winds south through scrub that gets lower and thinner, until it is no higher than your knee, and then stops altogether; and you walk out onto ground the colour of raw meat.' },
    },
    details: {
      'watch-hut': 'A floor of sticks on four tall posts, a roof of straw, a clay pot of embers, and a ladder that is pulled up at night. The watcher’s whole armoury is a wooden clapper on a string, and his voice.',
      stumps: 'Burned black and left standing a yard high; the millet is dibbled into the ash between them with a pointed stick. The ground gives one crop, grudgingly, and is then let alone for ten years.',
      prints: 'Round, a cubit across, pressed a finger deep into sand that scarcely takes your own weight. They come out of the thorn, go to the edge of the millet, stand there a while, and go back.',
    },
    nodes: ['ruhuna_thorn_scrub', 'wood_apple_trees', 'deadfall', 'berry_bushes'],
    spawns: [
      { creature: 'ruhuna_bull_buffalo', max: 1, respawn: 500 }, { creature: 'ruhuna_thorn_bear', max: 1, respawn: 540, chance: 0.7 },
      { creature: 'spotted_deer', max: 2, respawn: 300 }, { creature: 'peafowl', max: 1, respawn: 300 }, { creature: 'elephant', max: 1, respawn: 900, chance: 0.5, if: { time: ['dusk', 'night'] } },
    ],
  },
  {
    id: 'ruhuna_ussangoda', region: 'ruhuna', title: 'The Red Ground of Ussangoda', terrain: 'plain', flags: ['nocamp'], xy: [2, -1],
    ambient: ['The wind comes straight off the sea across the red ground, and nothing on it moves, because there is nothing on it.', 'Far below, a wave bursts against the foot of the cliff, and a moment later you feel it in your feet.', 'A lizard the same red as the earth runs a yard, stops, and is not there.'],
    desc: 'A table of bare red earth half a mile across, lying on top of the sea-cliff as if it had been dropped there: flat, hard, the colour of raw beef, with not a tree on it and scarcely a blade of grass, though the scrub stands thick all round its edge and stops as at a wall. The people say that a king of the demons kept his flying car here; or that a star fell and burned the ground so that nothing will grow in it again. Near the middle a ring of low stones has been set upright in the earth by somebody, a very long time ago. On the seaward side the ground breaks off in a cliff of red and ochre, with a goat-path down it to a cove. The track leads back north to the road.',
    descNight: 'The red ground is black under the stars, and flat as a floor, and the ring of stones stands on it like men waiting. From the cove below the cliff comes a knock of wood on wood, and once a low voice, quickly hushed. The track goes back north.',
    exits: { north: { to: 'ruhuna_ranna_road', stamina: 5 } },
    details: {
      cliff: 'Layered red, orange and yellow, like a cut cake, and crumbling. The goat-path down it has been used lately by people carrying something heavy at each end of a pole.',
      cove: 'A notch of sand between two arms of red rock, invisible from the sea until a boat is nearly in it. There is a ring-bolt let into the rock, and it is not rusty.',
      ground: 'Iron in it, say those who know: the earth is half rust. It rings under the heel like a pot, and where the rain has cut it there are small black pebbles as heavy as shot.',
    },
    features: [
      { id: 'ring', name: 'ring of stones', keywords: ['ring', 'stones', 'stone', 'circle', 'shadow', 'shadows'],
        desc: [
          { if: { flag: 'ruhuna_star_dug' }, text: 'Nine rough stones, none higher than your knee, set upright in a ring twenty paces across; and inside the ring, a little east of the middle, the pit you dug, already half filled with red dust.' },
          { if: { time: 'dawn' }, text: 'Nine rough stones, none higher than your knee, set upright in a ring twenty paces across. The sun is just clear of the sea, and every stone throws a shadow three times its own length across the red ground. One stone is taller than the rest and stands a little out of the ring; and its shadow runs in like a finger to a place where the earth is a shade darker, and stops there. (You could WATCH the shadows, and mark the place.)' },
          { text: 'Nine rough stones, none higher than your knee, set upright in a ring twenty paces across. One is taller than the rest and stands a little out of the ring, on the side toward the sunrise, as if it had been put there to point; but with the sun where it is, it points at nothing. (At DAWN the shadows would be long.)' },
        ],
        actions: [
          { verbs: ['watch', 'observe'], if: { time: 'dawn' }, else: 'You look at the stones for a while. They are stones. Whatever they were set up to show, they show it when the sun is on the edge of the sea, and at no other hour.', once: true, done: 'You have marked the place already: a little east of the middle of the ring.',
            do: [
              { msg: 'You stand behind the tall stone and look along its shadow, as somebody once stood, and wait while the sun draws clear of the water. The shadow shortens as you watch; but at the first moment, when the whole disc is up, its tip lies on a patch of ground an arm’s length across that is darker than the rest, and faintly sunk, like an old grave. You walk in and set a pebble on it before the shadow leaves. (Now, with a mammoty, you could EXCAVATE the place.)' },
              { setFlag: 'ruhuna_shadow_seen' },
            ] },
          { verbs: ['excavate', 'uncover'], if: { all: [{ flag: 'ruhuna_shadow_seen' }, { tool: 'shovel' }] }, else: 'Dig where? The ring is twenty paces across, and the ground is like brick. You want to know the place first, and then you want something better than your hands. (WATCH the stones at dawn; and bring a mammoty.)', once: true, done: 'There is nothing more in the pit but red dust.',
            do: [
              { msg: 'The first foot is like cutting a road. Then the red earth goes soft and black, as if it had been cooked, and full of glassy crumbs that crunch under the blade; and at the depth of your arm the mammoty rings on something and jars you to the shoulder. You clear it with your hands. It is a lump no bigger than a coconut, pitted on one side like a sponge and smooth as a sea-pebble on the other; and when you try to lift it out with one hand, you cannot. You use two. It has lain here since before there were stones to point at it; and somebody, once, saw it come.', roomMsg: '{name} digs a pit inside the ring of stones, and lifts something small and very heavy out of it with both hands.' },
              { giveItem: 'ruhuna_star_iron' }, { setFlag: 'ruhuna_star_dug' }, { discover: ['ruhuna_star', 'The star that fell on Ussangoda', 160] },
            ] },
        ] },
    ],
    nodes: ['ruhuna_ochre_bank'],
    spawns: [{ creature: 'ruhuna_salt_runner', max: 2, respawn: 420 }, { creature: 'russells_viper', max: 1, respawn: 600, chance: 0.4 }],
    discover: ['The red ground of Ussangoda', 110],
  },
  {
    id: 'ruhuna_ambalantota', region: 'ruhuna', title: 'The Walawe Ferry', terrain: 'village', flags: ['safe'], stations: ['fire'], fish: 'river', xy: [3, 0],
    ambient: ['The ferry-raft comes over on its rope with two bullocks, a cart and a man asleep on the cart.', 'A row of red pots stands cooling under a shed, each with a leaf laid over its mouth and a stone on the leaf.', 'Out on the sand-bar a crocodile opens its mouth to the sun and leaves it open, like a door somebody has forgotten.'],
    desc: 'The Walawe comes down out of the King’s mountains brown, broad and in no hurry, and where the coast road meets it there is no bridge and never has been; there is a raft of planks on two canoes, a rope of twisted cane from bank to bank, and a ferryman who has an understanding with the river. The village on the western bank is a row of shops for people waiting to cross. Its other trade can be seen under every thatch: shallow red pots in hundreds, each holding a white disc of buffalo curd, for which carters have been known to miss the raft on purpose. A cattle-path follows the river north toward the great pastures. The road goes west through the chena; the ferry crosses east.',
    descNight: 'The raft is tied up on this bank with a lantern on a pole, and the river goes by beyond it wide and slick and black, talking to itself. On the sand-bar there are two red sparks, low down and close together, which do not move. The road goes west; a path north; the ferry will cross east if the ferryman is woken civilly.',
    exits: {
      west: { to: 'ruhuna_ranna_road', stamina: 7 },
      north: { to: 'ruhuna_ridiyagama', stamina: 6 },
      east: { to: 'ruhuna_lewaya_road', stamina: 4, msg: 'The ferryman looks at the river, spits in it for luck, and hauls. The raft goes over hand over hand on the cane rope, the brown water piling against the upstream canoe; and a log on the sand-bar which had seemed a log slides into the river as you pass. He will take nothing from a traveller on foot; the carts, he says, pay for all. The road climbs out of the trees into sand.' },
    },
    details: {
      raft: 'Planks across two dug-outs, with a rail a bullock can lean on. It will carry a loaded cart, or twenty people, or one elephant, if the elephant has been across before.',
      river: 'Rises in the cold country under the great peak, and takes a week coming down. In the rains it is a mile wide here and carries whole trees; today a man could wade it, if he did not mind what else was wading.',
      pots: 'Red, shallow, unglazed, a span across. The curd is sold in the pot it was set in, and the pot goes with it: the potters of Tissa make them by the cart-load and are never done.',
      'sand-bar': 'A spit of white sand in mid-stream. What lies on it is as long as the ferry-canoe, and a good deal older than the ferryman.',
    },
    nodes: ['coconut_palms', 'fruit_trees', 'tamarind_tree'],
    discover: ['The Walawe ferry', 70],
  },
  {
    id: 'ruhuna_ridiyagama', region: 'ruhuna', title: 'The Buffalo Pastures', terrain: 'plain', flags: ['water'], fish: 'tank', xy: [3, 1],
    ambient: ['A hundred buffalo lie in the shallows with only their nostrils and the curve of their horns above water, like a fleet of sunk boats.', 'An egret rides across the pasture on a buffalo’s back, looking as if it had paid.', 'A herd-boy somewhere out of sight is singing to his beasts, three notes, over and over.'],
    desc: 'Up the river from the ferry the thorn opens into a plain of coarse grass round a shallow sheet of water, half tank and half marsh, and on that plain graze the herds that make the curd of the south: buffalo by the thousand, tame cows with their calves near the thorn-fenced pens, and farther out, by the reeds, beasts that have never had a rope on them and do not mean to. The herdsmen say that the tame herds and the wild mingle every night and sort themselves out every morning, and that nobody has ever been able to explain how. The milking-pens stand close by the path. Out by the wallows, single bulls stand apart. The path leads back south to the ferry.',
    descNight: 'The plain is silver-grey, and the water a darker silver. The tame herd is a single warm, breathing, shifting mass inside the thorn fence, and the herdsmen’s fire burns at the gate. Out by the reeds, other shapes are moving that nobody has penned. The path goes south.',
    exits: { south: { to: 'ruhuna_ambalantota', stamina: 6 } },
    details: {
      pens: 'Rings of cut thorn as high as a man’s chest, with a gap closed by a hurdle. The cows are driven in at evening and milked at dawn into gourds; the calves are tied outside, so that the mothers will come home.',
      wallows: 'Pits of grey mud at the edge of the water, each the exact size and shape of the bull who made it. Each is occupied.',
      herdsmen: 'Lean men burned nearly black, in a rag and a head-cloth, who can each tell four hundred buffalo apart by the face and are astonished that you cannot.',
    },
    nodes: ['ruhuna_milking_pen', 'maana_grass', 'lotus_pond', 'ruhuna_thorn_scrub'],
    spawns: [
      { creature: 'ruhuna_bull_buffalo', max: 2, respawn: 480 }, { creature: 'ruhuna_lagoon_crocodile', max: 1, respawn: 600 },
      { creature: 'water_monitor', max: 1, respawn: 360 }, { creature: 'spotted_deer', max: 2, respawn: 300 },
    ],
    discover: ['The buffalo pastures of the Walawe', 80],
  },
  // ─────────────────────────────── Hambantota and the salt ───────────────────────────────
  {
    id: 'ruhuna_lewaya_road', region: 'ruhuna', title: 'The Dunes of Karagan', terrain: 'road', xy: [4, 0],
    ambient: ['Sand hisses along the crest of a dune and runs down its lee side like water.', 'The ruts of the salt-carts are crusted white, and crunch under your feet.', 'A pair of jackals sit on a dune-top and watch you go by, with their chins on their paws.'],
    desc: 'East of the river the road gives up being a road. It is a line of cart-ruts through dunes of blown sand, red inland and white toward the sea, held together by creeper and a few crouching palmyras all leaning the same way. On the left hand, between the dunes, a sheet of grey water shows now and then with a white rim: the first of the lewayas, the salt lagoons. It is seven miles of this to the town, with no water and no shade; and the people who know the country do not walk it after dark, when carrying-poles come over the dunes from the pans and do not keep to the ruts. The ferry is back to the west. Hambantota lies east.',
    descNight: 'The dunes are grey whalebacks under the stars, and the ruts between them black. Away to the left the lewaya shines like a dull dish. Somebody is moving along the crest of the next dune but one, bent under a pole, and somebody else behind him; they do not carry a light. The ferry is west; the town east.',
    exits: {
      west: { to: 'ruhuna_ambalantota', stamina: 4, msg: 'You come down out of the sand to the river, and shout. After a while the raft detaches itself from the far bank and comes over on its rope to fetch you.' },
      east: { to: 'ruhuna_hambantota', stamina: 7 },
    },
    details: {
      ruts: 'Two grooves a cart’s width apart, crusted with what has leaked from ten thousand sacks. Bullocks walk this road with their tongues out and their eyes shut.',
      lewaya: 'A lagoon the sea fills in the rains and the sun empties in the drought, leaving its salt behind in a crust that can be raked like snow. This is the Karagan pan, the lesser one. The great one lies beyond the town.',
      palmyras: 'Black-stemmed fan palms, each standing in a little hill of its own dead leaves. They are the only thing here that the wind has not been able to move.',
    },
    nodes: ['palmyra_palms', 'ruhuna_thorn_scrub', 'driftwood'],
    spawns: [{ creature: 'ruhuna_salt_runner', max: 2, respawn: 420 }, { creature: 'jackal', max: 2, respawn: 300 }, { creature: 'russells_viper', max: 1, respawn: 600, chance: 0.4 }],
  },
  {
    id: 'ruhuna_hambantota', region: 'ruhuna', title: 'Hambantota', terrain: 'town', flags: ['safe', 'market', 'inn', 'bank'], stations: ['forge', 'workbench', 'fire', 'well'], xy: [5, 0],
    ambient: ['A file of pack-bullocks goes up the street under sacks of salt, each with a wooden bell at its neck going clop, clop, clop.', 'From the Malay lines comes the sound of a small hammer on steel, very quick and even, and then a hiss.', 'Sand blows down the street knee-high, and the shopkeepers lower their mats without getting up.'],
    desc: 'A town built on wind. It stands on a long bare headland of rock and sand between a bay and the white glare of the great salt-pan, and everything in it is the colour of what blows through it. On the point is a stockade with a flagstaff, where a tower is talked of; below that the cutcherry of the Agent of Revenue, with a verandah and a slate; and behind the cutcherry the reason for the rest: three thatched sheds each a hundred paces long, sealed and guarded, in which the Government’s salt lies in heaps like snow under mats. The Malay lines run down the bay side in neat rows, with a small white mosque and a smithy among them; the bazaar of the Moormen fills the hollow between, round a public well. The road comes in from the west across the dunes and goes on east along the lagoons. The salt-pan lies north; the quay is down the hill to the south.',
    descNight: 'The wind has dropped with the sun, as it does, and for the first time all day the town can be heard: a drum in the Malay lines, the evening call from the little mosque, bullock-bells, a sentry’s challenge at the salt-sheds. Lamps burn in the bazaar. The pan to the north is one pale sheet under the stars. Roads go west and east; the quay is south.',
    exits: {
      west: { to: 'ruhuna_lewaya_road', stamina: 7 },
      east: { to: 'ruhuna_bundala', stamina: 7 },
      north: { to: 'ruhuna_maha_lewaya', stamina: 4 },
      south: { to: 'ruhuna_hambantota_quay', stamina: 3 },
    },
    details: {
      stockade: 'A square of palmyra logs set on end, with a platform for two guns that look at the anchorage. The engineers have drawn a round tower to stand here, of the kind that held off a fleet in Corsica; it has got as far as a ring of pegs.',
      cutcherry: 'The office of the Agent of Revenue: a tiled verandah, a table, a row of clerks on mats, a strong-box chained to a post, and from sunrise a crowd of people who want a paper or want to be let off one.',
      lines: 'Rows of whitewashed huts with swept yards, built for the Malay companies and kept as only old soldiers keep a place. Hambantota is theirs more than anybody’s: the name itself, they will tell you, is only “the harbour of the sampans”.',
      mosque: 'Small, square and dazzling white, with a tiled roof in two tiers after the fashion of Java, and a drum in place of a minaret to call the hours.',
      bazaar: 'A dozen deep booths under one long roof: rice, cloth, brass, dried fish, tobacco, rope. Every merchant in it lives by the tavalams, the bullock caravans that carry salt up to the King’s country and bring down what the hills have to sell.',
    },
    features: [
      { id: 'ledger', name: 'salt ledger', keywords: ['ledger', 'book', 'account', 'accounts', 'salt ledger'],
        desc: 'A long narrow book in a canvas cover, chained to a desk at the door of the first salt-shed, in which the storekeeper’s writer enters what comes in and what goes out. It is open to the page of the season’s reckoning. (You could READ it.)',
        read: 'The page is ruled in three columns, in a neat clerkly hand: “SEASON OF 1802. — RECEIVED of the rakers of the Great Lewaya, by measure at the shed door: four thousand two hundred parrahs. — ISSUED, to the contractor’s tavalams and to the Government dhoneys, by measure: three thousand one hundred and fifty parrahs. — WASTAGE, allowed by Regulation for wet and wind, at one parrah in forty-two of receipts: one hundred parrahs. — REMAINING in store, by the book:” and there the column stops. The figure has not been entered. Somebody has rested a pen on the place, long enough to leave a blot.' },
      { id: 'heaps', name: 'heaps in the salt-sheds', keywords: ['heaps', 'heap', 'salt', 'sheds', 'shed', 'mats', 'seals'],
        desc: 'Through the slatted wall of the sheds you can see the salt lying in separate heaps, each squared off with a board, covered with a mat and sealed with a lump of clay bearing the Government’s stamp. A heap, the sentry tells you without being asked, is fifty parrahs exactly; it is measured in and it is measured out. (You could COUNT the heaps.)',
        actions: [
          { verbs: ['count'],
            do: [{ msg: 'You walk the length of the three sheds, looking through the slats, and count under your breath; and then, because the sentry is watching you with interest, you walk back and count again. Six heaps in the first shed. Six in the second. Four in the third, and a good deal of swept floor. Sixteen heaps, of fifty parrahs each.' }] },
        ] },
      { id: 'slate', name: 'slate on the cutcherry verandah', keywords: ['slate', 'board', 'sum', 'reckoning', 'verandah'],
        desc: [
          { if: { flag: 'ruhuna_measure_solved' }, text: 'A school slate in a wooden frame, hung on the verandah post. Your figure is still on it, with a ring round it in another hand, and under the ring a single word: “Quite.”' },
          { text: 'A school slate in a wooden frame, hung on the verandah post, with a pencil on a string. The Agent of Revenue sets his clerks a sum on it each morning. Today’s is written large, and has plainly been there for some days: “By how many parrahs is my store SHORT of my book?” Nobody has cared to chalk a figure under it. (If you have read the LEDGER and counted the HEAPS, you could ANSWER with a number.)' },
        ],
        answer: {
          accept: ['150', '150 parrahs', 'one hundred and fifty', 'a hundred and fifty', 'one hundred fifty', 'hundred and fifty', 'one hundred and fifty parrahs', 'a hundred and fifty parrahs'],
          wrong: 'You chalk a figure on the slate. A clerk on the nearest mat looks up, looks at it, moves his lips for a moment, and goes back to his copying with the face of a man who has been spared something. It is not right. (What the book says should remain is what came in, less what went out, less the wastage. What does remain is the heaps.)',
          flag: 'ruhuna_measure_solved',
          solved: [
            { msg: 'Four thousand two hundred in; three thousand one hundred and fifty out; a hundred allowed for wind and wet. Nine hundred and fifty parrahs ought to be lying under those mats. Sixteen heaps of fifty is eight hundred. You chalk “150” on the slate. The scratching of pens along the verandah stops, mat by mat, like crickets when somebody walks through grass; and from the cane chair at the end of the verandah a dry English voice says: “Ah. Somebody has been to school. Send that person in to me.”', roomMsg: '{name} chalks a figure on the slate at the cutcherry, and every clerk on the verandah stops writing.' },
            { discover: ['ruhuna_short_measure', 'The short measure of the salt store', 150] },
          ],
        } },
    ],
    nodes: ['palmyra_palms'],
    discover: ['Hambantota', 90],
  },
  {
    id: 'ruhuna_hambantota_quay', region: 'ruhuna', title: 'The Salt Quay', terrain: 'beach', flags: ['safe', 'water'], fish: 'harbour', xy: [5, -1],
    ambient: ['A line of men goes down the sand to the boats, each with a sack on his head and one hand up to steady it, and comes back empty at a trot.', 'A dhoney hoists her mat sail with a squeal of blocks, and the whole boat leans as if she had been pushed.', 'Small silver fish are drying on a mat, and a boy with a palm-leaf is employed full-time against the crows.'],
    desc: 'Under the lee of the headland the bay makes a half-moon of hard sand, and here the salt goes to sea. There is no jetty; the dhoneys lie in four feet of water with their sterns to the beach and take their cargo from the heads of wading men, sack by sack, while a writer with a tally-board sits under an umbrella on the sand. Among the country craft lie two or three of another build, high at both ends and painted with an eye: the sampans that gave the place its name. Skippers bound up the coast or round to the west squat in the shade of their own hulls and wait for a wind and a fare. The town is up the hill to the north.',
    descNight: 'The dhoneys ride with their sterns to the beach and a lantern at each masthead, and the water between them is full of broken yellow light. Somebody on one of the sampans is playing a two-stringed fiddle, very softly. The town is north, up the hill.',
    exits: { north: { to: 'ruhuna_hambantota', stamina: 3 } },
    details: {
      dhoneys: 'Coasting craft of forty tons, sewn rather than nailed, with a deck of loose planks and one great mat sail. They carry the Government’s salt to Galle and Colombo before the south-west wind sets in, and come back with rice.',
      sampans: 'Built by the grandfathers of the Malays here from the memory of the boats of Java: flat-floored, high in the stem and stern, with an eye painted each side of the bow so that the boat may see where she is going.',
      writer: 'A thin clerk with a board, a brush and a pot of red ochre. Every tenth sack gets a stripe as it goes by. He has not looked up in an hour.',
    },
    nodes: ['tideline', 'driftwood'],
    spawns: [{ creature: 'land_crab', max: 3, respawn: 200 }],
    discover: ['The salt quay of Hambantota', 60],
  },
  {
    id: 'ruhuna_maha_lewaya', region: 'ruhuna', title: 'The Great Lewaya', terrain: 'plain', flags: ['safe', 'nocamp'], stations: ['fire'], xy: [5, 1],
    ambient: ['A line of rakers moves across the pan, bent, in step, drawing the white toward them like people gathering in a sheet.', 'The glare comes up off the salt from below, so that people’s faces are lit under the chin like actors’.', 'A flock of flamingos gets up from the far side of the pan all at once: a pink cloud, and a moment later the sound, like a crowd murmuring.'],
    desc: 'It looks like a frozen lake, and the eye will not believe that it is hot. A lagoon two miles long has been dried by the sun to a floor of grey mud, and on the mud lies the salt: a crust as thick as a hand, blinding white, cracked into plates, with pools of rose-coloured brine standing in the low places. Round the edge are the rakers’ sheds, mere roofs on posts, and under them the cone-shaped heaps of the day’s raking, each with a palm-leaf laid on top against the dew. The people who work here go wrapped to the eyes in rags against the glare, and their feet are bound in strips of hide. The town is on its headland to the south; a cart-track goes east round the head of the pan toward the tanks.',
    descNight: 'Under the stars the pan is a field of pale light with no edges, and the heaps along its rim stand like a camp of small white tents. The rakers are at their fires under the sheds. Nothing moves on the salt; in this place the work is done by the sun. The town is south; a track goes east.',
    exits: {
      south: { to: 'ruhuna_hambantota', stamina: 4 },
      east: { to: 'ruhuna_wirawila', stamina: 7 },
    },
    details: {
      crust: 'Salt in flat square grains the size of a finger-nail, grown one on another like the scales of a fish. The first raking is the whitest, and goes to the Government’s table; the last is grey, and goes to the fish-curers.',
      brine: 'What is left when the salt has dropped out of it: a bitter rose-red water, slippery between the fingers. The rakers bathe their cracked feet in it, swearing steadily, because it heals them.',
      sheds: 'Each family has its shed, its length of shore and its mark, cut on a peg. The heaps are measured at the Government’s shed in the town, and what is paid for a parrah there would not buy the rice to fill it.',
      feet: 'Salt eats skin as rust eats iron. A raker of twenty years has soles like the hide he binds them in.',
    },
    nodes: ['salt_pan', 'ruhuna_lewaya_crust'],
    discover: ['The Great Lewaya', 90],
  },
  {
    id: 'ruhuna_bundala', region: 'ruhuna', title: 'The Lagoons of Bundala', terrain: 'lake', flags: ['water'], fish: 'lagoon', xy: [6, 0],
    ambient: ['The flamingos move across the shallows all together, heads down, like a pink tide.', 'A painted stork stands on one leg at the water’s edge, apparently asleep, and takes a fish without appearing to wake.', 'Something slides off a mud-bank into the lagoon and leaves a long arrow of ripples pointing at you.'],
    desc: 'The road east of the town runs along a chain of shallow lagoons, parted from the sea by one ridge of dune and from each other by spits of mud; and the lagoons are full of birds past any counting. Flamingos stand in thousands, a mile of them, the colour of the inside of a shell. Pelicans sail among them like barges; stilts, storks, spoonbills and ibis work the edges; and over all of it terns hang and drop. The mud between the road and the water is printed with every kind of foot, and with one kind of belly. The road forks at a dead tree: west to the town, north to the tanks, and north-east along the shore to a rock with a white point on it.',
    descNight: 'The lagoons are black glass, and the birds on them a long pale smear that mutters in its sleep. Along the near shore, low down, pairs of red sparks open and close. The road forks here: west, north, and north-east along the shore.',
    exits: {
      west: { to: 'ruhuna_hambantota', stamina: 7 },
      north: { to: 'ruhuna_wirawila', stamina: 6 },
      northeast: { to: 'ruhuna_kirinda', stamina: 8 },
    },
    details: {
      flamingos: 'They come in the north-east monsoon from nobody knows where, feed with their heads upside-down in the brine, and are gone one morning in the hot weather as if somebody had rolled up a carpet. Nothing here troubles them; there is not a mouthful on one.',
      mud: 'Grey, sour, and as soft as butter under a crust that looks firm. The slides where the crocodiles go in and out are polished like the runners of a sledge.',
      tree: 'A dead palu standing in the fork of the road, bone-white, with a fish-eagle’s nest in the crown the size of a cart-wheel.',
    },
    nodes: ['ruhuna_feather_drift', 'tideline', 'ruhuna_thorn_scrub'],
    spawns: [
      { creature: 'ruhuna_lagoon_crocodile', max: 2, respawn: 540 }, { creature: 'water_monitor', max: 1, respawn: 360 },
      { creature: 'jackal', max: 1, respawn: 300, if: { time: ['dusk', 'night'] } }, { creature: 'wild_boar', max: 1, respawn: 400 },
    ],
    discover: ['The bird lagoons of Bundala', 90],
  },
  {
    id: 'ruhuna_wirawila', region: 'ruhuna', title: 'The Ambalama at Wirawila', terrain: 'village', flags: ['safe', 'water'], stations: ['fire', 'well'], fish: 'tank', xy: [6, 1],
    ambient: ['A band of pilgrims comes in off the road, sets down its bundles in a row, and begins to sing before it has finished sitting down.', 'From a flat basket by the wall comes a dry, deliberate rustle, and then a hiss like a kettle.', 'A bullock-cart goes by with its driver asleep and its bullocks deciding matters between them.'],
    desc: 'Where the track from the salt-pans meets the track from the lagoons, beside a tank grown over with lotus, some dead king or pious merchant built a rest-hall for travellers: a floor of stone raised knee-high, twelve wooden pillars carved with flowers, and a roof of tiles so heavy and so low that the wind cannot get under it. It asks no fee, and has no keeper; whoever comes may sleep in it, cook at its hearth and draw from its well. In the pilgrim season it is never empty, for here the roads of the coast join into the one road north. People of the wandering kind camp under the trees beside it, with baskets and a monkey on a string. The pan lies west; the lagoons south; the road goes north toward a great brown hump above the trees.',
    descNight: 'Thirty people are asleep on the stone floor of the ambalama in a row, each rolled in a white cloth like a body laid out, with their bundles for pillows; and one old man sits awake at the end pillar, telling beads. A fire burns low under the trees where the wanderers camp. The tracks go west and south; the road north.',
    exits: {
      west: { to: 'ruhuna_maha_lewaya', stamina: 7 },
      south: { to: 'ruhuna_bundala', stamina: 6 },
      north: { to: 'ruhuna_tissa', stamina: 6 },
    },
    details: {
      ambalama: 'Built so that nobody can stand upright in it, on purpose: under this roof the chief and the beggar must both sit, and so may speak to each other. The pillars are worn to a polish at the height of a leaning back.',
      pilgrims: 'From everywhere: fishers from the west coast, cultivators from the hills, Tamil people from the far north who have walked the whole eastern shore for two months, Moormen, a few soldiers. They wear white or red, carry little, and have all left an argument behind at home.',
      tank: 'Half lotus and half sky. A cormorant sits on a stump in the middle with its wings hung out to dry, like washing.',
    },
    features: [
      { id: 'board', name: 'painted board on the end pillar', keywords: ['board', 'stages', 'pillar', 'writing', 'notice'],
        desc: 'A plank nailed to the end pillar, whitened, and painted with a column of words in three kinds of letters, Sinhalese, Tamil and Arabic, each line with a row of dots after it. A good many thumbs have gone down the column. (You could READ it.)',
        read: 'It is the road, set down by somebody who had walked it: “From this hall NORTH to the old city of TISSA, where the potters are and the great broken dagoba: half a stage. Water. — From Tissa NORTH by the pilgrim road: one stage, DRY. Carry water. Do not walk it alone, nor by night. — The SEVEN WELLS, at the rocks: six are dry in a bad year and the seventh is choked. — From the wells NORTH to the river of gems and the god’s town, KATARAGAMA: one stage. Water. — Bathe before you go in. Break your coconut at the gate. Climb the hill if you have vowed it. — And from Tissa EAST: the tank; and SOUTH of the tank the fishers’ rock at KIRINDA, and the hunters’ camp, and nothing.”' },
    ],
    nodes: ['lotus_pond', 'neem_tree', 'deadfall'],
    discover: ['The ambalama at Wirawila', 70],
  },
  // ─────────────────────────────── Magama: the old kingdom ───────────────────────────────
  {
    id: 'ruhuna_tissa', region: 'ruhuna', title: 'Tissa, the Old City', terrain: 'village', flags: ['safe', 'farmland'], plots: 6, stations: ['kiln', 'fire', 'well'], xy: [6, 2],
    ambient: ['A potter’s wheel hums in a shed, stops while something is judged, and hums again.', 'High on the side of the great mound a single figure in yellow tips a basket of earth over the edge, and goes back for another.', 'Parrots go over in a tight green flight, screaming about something that happened elsewhere.'],
    desc: 'This was Magama, the capital of the south, where the kings of Ruhuna held out when the north was lost, and from which a prince once marched to take the whole island back. What remains of it is a village of twenty houses, a few fields under a tank that no longer fills, a row of potters’ sheds with a kiln, and the thing that fills the sky behind them: a hill of red brick a hundred and fifty feet high, shaggy with trees, with half its side slid away. It is the great dagoba, built before the Christians’ reckoning began. One old monk lives at its foot, in a hut of leaves, and is clearing it by hand. The road comes up from the south. A path goes west through the scrub toward a ring of water; a causeway leads east along the old bund; and northward the pilgrim road goes out between two stone posts into the thorn.',
    descNight: 'The great mound stands over the village like a second, nearer night, with the stars beginning where it ends. A lamp burns at its foot, in the monk’s hut, and another in the potter’s shed, where the kiln is being fed. The road goes south; paths lead west and east; the pilgrim road goes north between its posts.',
    exits: {
      south: { to: 'ruhuna_wirawila', stamina: 6 },
      west: { to: 'ruhuna_yatala', stamina: 4 },
      east: { to: 'ruhuna_tissa_tank', stamina: 4 },
      north: { to: 'ruhuna_pilgrim_road', stamina: 8, msg: 'You go out between the two stone posts. The fields end at once. The road is a ribbon of white sand going north through thorn-jungle as far as you can see, printed with a great many bare feet, all pointing the same way.' },
    },
    details: {
      dagoba: 'A solid dome of brick, built to hold a relic, and once plastered white and crowned with a spire of gilt. The plaster fell centuries ago; trees have their roots in the dome; and one side has come down in a slope of rubble on which goats graze. The old monk has cleared one quarter of the square terrace at its foot. He reckons the rest at eleven years.',
      posts: 'Two squared stones as high as a man, either side of the road, with a socket in each for a bar. This was the north gate of a city. The city has gone, and the gate is still the place where the road begins.',
      fields: 'A few acres of rice below the bund, watered from the puddle that is left of the tank; and above them plots of gourds and millet. The headman allots the plots, and a stranger may have the use of one for the asking and a share of the crop. (PLANT, TEND, HARVEST.)',
      sheds: 'Open sheds with a wheel sunk in the floor of each, racks of raw pots drying in the shade, and at the end the kiln: a beehive of brick, never quite cold.',
    },
    features: [
      { id: 'terrace', name: 'cleared terrace of the dagoba', keywords: ['terrace', 'cleared terrace', 'flower-altar', 'altar', 'pavement'],
        desc: 'A quarter of the great square platform, weeded, swept and re-laid stone by stone, with a flower-altar of four slabs set up again at its edge. The other three quarters are thorn. A few white blossoms lie on the altar, and a lamp. (You could KNEEL here.)',
        actions: [
          { verbs: ['kneel', 'bow'], cooldown: 1800,
            do: [{ msg: 'You kneel on the warm stone. Above you the ruin goes up and up, red, with the roots of trees hanging out of it like ropes; and you think, as the old monk plainly intends that people should, of one man with a basket. A parrot shrieks. Somewhere behind you the potter’s wheel begins again. When you get up, you find that you are not in so great a hurry as you were.', status: ['blessed', 900] }] },
        ] },
    ],
    nodes: ['neem_tree', 'coconut_palms', 'fruit_trees', 'betel_vines'],
    discover: ['Tissa, the old capital of Ruhuna', 110],
  },
  {
    id: 'ruhuna_yatala', region: 'ruhuna', title: 'The Elephant Wall of Yatala', terrain: 'ruin', xy: [5, 2],
    ambient: ['A peacock stands on the head of a stone elephant and shakes out his train with a noise like rain on a roof.', 'The water in the moat is green and perfectly still, and holds the whole dagoba upside down.', 'Something pale and long shifts on a slab in the shade, and settles again.'],
    desc: 'West of the village the scrub opens round a small dagoba, older even than the great one, standing on a platform in the middle of a moat. It is said that a queen, fleeing, gave birth to a prince on this spot, and that he built it when he was king. The moat still holds water, though this year it has sunk a yard and left a rim of cracked mud at the foot of the wall. The platform wall rises out of it; and the whole wall, all the way round, is carried on the heads of elephants: a ring of them carved in stone, shoulder to shoulder, facing outward, each a little different from the next, as if they had been drawn from life. A causeway of slabs crosses the moat on the east side, where a gate was. The path leads back east to the village.',
    descNight: 'The little dagoba is a grey bell against the stars, and its ring of elephants stands in the black water of the moat as if they had waded in to drink and been turned to stone. Something with eyes that give back the starlight is lying along the top of the wall. The path goes back east.',
    exits: { east: { to: 'ruhuna_tissa', stamina: 4 } },
    details: {
      moat: 'Square, stone-lined, fed by a channel from the old tank, and never yet dry; but in this second bad year it has sunk a yard, and the platform wall, which has stood in water since it was built, shows a band of raw mud at its foot and a new crack above. The elephants stand in it to the ankle. In a country without water, to put a holy thing in the middle of a pond was the greatest honour a king could pay it.',
      dagoba: 'A dome of brick no higher than a house, cracked across, with a fig tree growing from the crack. The relic it held was taken out by a later king for a greater shrine, or by a thief for a lesser purpose; nobody now knows which.',
      pillar: 'An eight-sided post of stone standing by the causeway, polished to the height of a man’s shoulder by something that rubbed against it for a great many years. The villagers say that the king’s own elephant was tied here.',
    },
    features: [
      { id: 'elephants', name: 'elephants of the wall', keywords: ['elephants', 'elephant', 'wall', 'heads', 'ring', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth'],
        desc: [
          { if: { flag: 'ruhuna_yatala_open' }, text: 'The elephants of the wall stand in their ring, shoulder to shoulder. The FIRST from the gate, the one with nothing on his back, has drawn his head in a hand’s breadth like a tortoise, and behind his ear there is an empty hollow the size of a rice-measure.' },
          { text: 'Stone elephants, their foreparts standing out of the wall, their heads carrying the coping. Going round from the eastern gate as the sun goes, you can tell them apart: the FIRST carries no load on his back, where all the rest carry a moulded slab; the SECOND has his ears spread; the THIRD lifts his trunk to his mouth; the FOURTH is a tusker; the FIFTH is a calf, half the size of the others; the SIXTH has closed his eyes; the SEVENTH has one tusk broken short; the EIGHTH turns his head a little, as if somebody had spoken. Beyond the eighth the wall has fallen. Each head, you find, will give a very little under the hand. (You could PRESS one of them. An old book might say which.)' },
        ],
        sequence: {
          verb: 'press', steps: ['third', 'seventh', 'first'], decoys: ['second', 'fourth', 'fifth', 'sixth', 'eighth'], flag: 'ruhuna_yatala_open',
          progress: 'You set both hands on the stone forehead and lean. It goes in the thickness of a finger, as smoothly as a drawer, and stays; and somewhere inside the wall a small weight shifts and comes to rest.',
          fail: 'You lean on the stone forehead. It gives, and then, with a click like a tongue, comes out again; and so does every other that you had pressed. Wrong, or in the wrong order. The elephants look exactly as they have looked for two thousand years.',
          solved: [
            { msg: 'The elephant who carries nothing takes your weight, and goes in: not the thickness of a finger this time, but a full hand’s breadth, with a long dry scrape. Something has let go inside the wall. A slab behind his ear, which you had taken for part of him, tilts outward on a pin; and in the hollow behind it, bedded in sand as fine as flour, lies a thing that catches the light. It is a casket of rock-crystal in the shape of a little dagoba, no longer than your finger. Under it are two gold coins with a standing figure on them, and under those a slip of copper with a line of letters: the builders’ word, perhaps, to whoever should need this in a dry year.', roomMsg: 'One of the stone elephants of the wall draws in its head with a long scrape, and {name} takes something small and shining from a hollow behind its ear.' },
            { giveItem: 'ruhuna_reliquary' }, { giveItem: ['ancient_kahavanu', 2] }, { giveItem: 'copper_sannasa' },
            { discover: ['ruhuna_yatala_opened', 'The elephant that does not carry', 200] },
          ],
        } },
    ],
    nodes: ['lotus_pond', 'deadfall', 'vine_tangle'],
    spawns: [{ creature: 'ruhuna_rock_leopard', max: 1, respawn: 600 }, { creature: 'cobra', max: 1, respawn: 500, chance: 0.5 }, { creature: 'peafowl', max: 2, respawn: 300 }, { creature: 'toque_macaque', max: 2, respawn: 240 }],
    discover: ['The elephant wall of Yatala', 120],
  },
  {
    id: 'ruhuna_tissa_tank', region: 'ruhuna', title: 'The Broken Bund of the Tissa Tank', terrain: 'lake', flags: ['water'], fish: 'tank', xy: [7, 2],
    ambient: ['A pelican comes in over the tank with its feet out before it, and lands like a boat being launched.', 'Out on the mud two buffalo and a crocodile lie within a spear’s length of one another, each pretending the others are logs.', 'The wind brings the dry rattle of dead lotus-heads along the shore.'],
    desc: 'The causeway from the village runs out along the top of a bank of earth as high as the palms, faced with stone on its inner side: the bund of the tank that fed Magama. It was built to hold a lake three miles round. It holds a marsh, with a sheet of shallow water in the middle of it and a great deal of cracked mud; for near its eastern end the bank has been cut clean through by some flood of long ago, in a gap thirty paces wide, and every rains the water that should have stayed runs out there to the sea. Below the bund the old fields lie under thorn, their ridges still showing. At the far end, beyond the gap, the bank ends against a rock that has been quarried. The causeway goes back west. A cart-track goes down off the bund southward, toward the coast.',
    descNight: 'From the top of the bund the tank is a dull shine a long way off, and everything between is black. Frogs are going like a mill. In the gap, where the bank is broken, something large is walking through water without any hurry. The causeway leads west; a track goes south.',
    exits: {
      west: { to: 'ruhuna_tissa', stamina: 4 },
      south: { to: 'ruhuna_kirinda', stamina: 7 },
    },
    details: {
      gap: 'Thirty paces across and as deep as the bank is high. The sides show how the thing was made: a core of puddled clay as hard as rock, earth rammed either side of it in layers a span thick, and the stone facing laid dry, each block sitting in a bed cut for it.',
      fields: 'You can count the ridges under the thorn, square after square, down to the horizon. The monk says that this tank and its channels fed twenty thousand people; the headman says that it could feed two thousand tomorrow, if the water stayed.',
      quarry: 'The builders took their stone from the rock at the end of the bund, and their wedge-holes are still in it, in rows. There is plenty left.',
    },
    nodes: ['ruhuna_tank_clay', 'stone_quarry', 'lotus_pond', 'timber_trees', 'deadfall'],
    spawns: [
      { creature: 'ruhuna_lagoon_crocodile', max: 2, respawn: 540 }, { creature: 'mugger_crocodile', max: 1, respawn: 500 },
      { creature: 'water_monitor', max: 1, respawn: 360 }, { creature: 'wild_buffalo', max: 2, respawn: 400 }, { creature: 'elephant', max: 1, respawn: 900, chance: 0.5, if: { time: ['dusk', 'night'] } },
    ],
    discover: ['The broken bund of the Tissa tank', 100],
  },
  // ─────────────────────────────── Kirinda and the reef ───────────────────────────────
  {
    id: 'ruhuna_kirinda', region: 'ruhuna', title: 'The Rock of Kirinda', terrain: 'village', flags: ['safe', 'water'], fish: 'reef', stations: ['fire'], xy: [7, 1],
    ambient: ['The swell comes in on the rocks below the dagoba, goes white to the height of a palm, and falls back with a sound like a cartload of gravel.', 'A boy sits on the great boulder with a hand-line, perfectly still, like something the birds might perch on.', 'Far out, along the edge of the world, there is a line of white that is not a cloud and does not move away.'],
    desc: 'The coast here is a litter of boulders the size of houses, thrown down as if by somebody in a temper, and on top of the greatest of them, with the surf bursting on three sides of it, stands a small white dagoba. It marks the place, the people say, where a princess came ashore who had been given to the sea in a golden boat to quiet a flood, and where a king of Magama found her and made her his queen; and she was the mother of the prince who took back the island. Under the lee of the rock there is a strip of sand, a dozen canoes and a row of fishers’ huts roofed with coconut leaf. To seaward, eight miles off, a line of white comes and goes on the horizon: the reef the Portuguese called the Baixos, the Basses. The track comes down from the tank to the north and from the lagoons to the south-west, and goes on east along the shore.',
    descNight: 'The surf round the rock shows as a slow white breathing in the dark, and the little dagoba stands over it like a lamp that has not been lit. Out to sea, where the reef is, a pale line appears, and goes, and appears. The canoes are drawn up, and a fire burns before the headman’s hut. Tracks go north, south-west and east.',
    exits: {
      north: { to: 'ruhuna_tissa_tank', stamina: 7 },
      southwest: { to: 'ruhuna_bundala', stamina: 8 },
      east: { to: 'ruhuna_palatupana', stamina: 6 },
      southeast: { to: 'ruhuna_basses', stamina: 10,
        if: { any: [{ flag: 'ruhuna_boat' }, { questActive: 'ruhuna_silver' }, { questDone: 'ruhuna_silver' }] },
        blocked: 'It is eight miles of open sea to that line of white, with a current across it that sets toward Africa. You look at the canoes on the sand; and their owners, mending nets beside them, look at you, and go on mending. Nobody goes to the Basses in another man’s boat without his leave. (Ask the headman about a BOAT.)',
        msg: 'Four men run a big outrigger down the sand and you go in over the gunwale as she floats. They paddle her out through the gap in the rocks and set the sail, a brown square of cotton between two bamboos; and for two hours there is nothing but the lift and the slide of the swell, and the land going low and blue astern. Then you hear the reef. It is a long time after you hear it that you see it.' },
    },
    details: {
      dagoba: 'No higher than a hut, whitened every year with lime, with a brass finial that the salt has turned green. There is a slab beside it with a long writing which says, the monks hold, that here a king forsook false beliefs. The fishers have no opinion about that; they steer by it.',
      boulders: 'Grey granite, split by sun and salt into blocks with flat faces, and piled one on another with caves between. The children of the village know every passage and can cross the whole point without touching sand.',
      reef: 'Two reefs: the Great Basses there to the south-east, and the Little Basses beyond, off the mouth of the eastern jungle. Between them and this shore the water is thirty fathoms deep; on them it is nothing at all. Every ship that has run down this coast in the dark for three hundred years has prayed to pass outside them, and not all were heard.',
      canoes: 'Outriggers of the big sea-going kind, thirty feet long, sewn with coir. Each has an eye painted on the prow and a twist of red rag at the masthead for the god in the north.',
    },
    features: [
      { id: 'marks', name: 'marks cut on the seaward boulder', keywords: ['marks', 'pictures', 'carving', 'cuts', 'boulder', 'scratches', 'father'],
        desc: 'On the flat seaward face of a boulder under the dagoba, at the height of a seated man, somebody has cut a row of small pictures with the point of a knife, going over and over the lines until they were a finger deep. They are not old as things are old here. Lichen has only begun on them. (You could READ them, after a fashion.)',
        read: 'Four pictures, cut by a man who could not write and did not mean to forget. The first is a little DAGOBA, standing exactly over a cleft like a split rock. The second is an ELEPHANT, and beside it a line that might be a point of land, with a space left between. The third is a wave, a curl with a dot beneath it and nothing else: a BREAKER, where no rock shows. After the three pictures there are nine short strokes in a row, and after the strokes a round thing with a string to it, which is plainly a diving-stone, going down.' },
    ],
    nodes: ['tideline', 'driftwood', 'coconut_palms'],
    discover: ['The rock of Kirinda', 100],
  },
  {
    id: 'ruhuna_basses', region: 'ruhuna', title: 'On the Great Basses', terrain: 'sea', flags: ['water', 'deep', 'nocamp'], fish: 'open_sea', xy: [8, 0],
    ambient: ['A swell heaves up out of nowhere, stands, and falls on the reef with a shock you feel through the hull.', 'A fin comes up alongside, travels with the canoe a little way as if to see what it is made of, and sinks.', 'For a moment, in the back of a wave, you look straight down through green water at something lying on the bottom that has corners.'],
    desc: 'A reef in the open sea, eight miles from anywhere: a ridge of sandstone a mile long, awash, on which the whole Indian Ocean trips and falls. Only two or three heads of rock ever show, black and streaming, and the swell goes over them in a continual thunder; between and behind them the water is a milk of foam, and beyond the foam, on the landward side, there is a lane of quiet where a canoe can lie, rising and falling like a breath. The crew hold her there with their paddles and do not look happy. The land is a blue thread to the north. On it, with a seaman’s eye, a few marks can be picked out: a white speck that is the dagoba of Kirinda; a humped rock like a beast, far to the east; a lone palm; the faint blue shape of the god’s hill inland. The way home is north-west.',
    descNight: 'The reef is a roar in the dark, and a paleness that is never in the same place twice. There is no mark to steer by but the stars, and the crew want to be gone; they keep the canoe’s head to the swell and say nothing. The way home is north-west.',
    exits: {
      northwest: { to: 'ruhuna_kirinda', stamina: 8, msg: 'The crew get the sail on her with a will, and she runs for the land with the swell under her quarter. The reef’s noise sinks to a mutter astern. In two hours the white speck has become a dagoba on a rock, and the canoe rides the back of a wave in through the gap and grounds on the sand of Kirinda.' },
    },
    details: {
      reef: 'Sandstone, flat-bedded, cut by the sea into gullies and caves. Seals of weed lie on it; the gullies are floored with a white sand that, in one or two places, is not sand.',
      crew: 'Four men of Kirinda and the headman’s son at the steering-paddle. They have each a twist of red thread at the wrist, and each of them touched the canoe’s prow before he stepped into her.',
      sharks: 'Where a reef stands in deep water, the fish gather; and where the fish gather, so does what eats them. The crew point with their chins, and count three.',
    },
    features: [
      { id: 'bearings', name: 'marks on the land', keywords: ['bearings', 'marks', 'land', 'dagoba', 'elephant', 'breaker', 'palm', 'hill', 'speck', 'transit'],
        desc: [
          { if: { flag: 'ruhuna_wreck_found' }, text: 'You know the place now, and could find it again: the white dagoba standing over the split boulder; the Elephant Rock just open of the point; and the breaker that lifts where no rock shows. The canoe lies over it. A fathom-line dropped here goes down nine arm-spans and stops on something that is not sand.' },
          { text: 'From the lane of quiet water the far shore shows a few marks that a steersman could use: the white DAGOBA of Kirinda; the humped ELEPHANT rock, far east; a lone PALM on the dunes; the blue HILL of the god, inland. And nearer, on the reef itself, there is a place where the swell lifts and breaks though no rock shows: a BREAKER with nothing under it that can be seen. A man who knew the right marks, and the order to take them in, could bring the canoe over one particular spot and no other. (You could SIGHT a mark.)' },
        ],
        sequence: {
          verb: 'sight', steps: ['dagoba', 'elephant', 'breaker'], decoys: ['palm', 'hill'], flag: 'ruhuna_wreck_found',
          progress: 'You say the word, and the steersman lays her head as you point. The crew paddle; the mark creeps along the land, and comes on. He looks at you, and waits for the next.',
          fail: 'The crew paddle where you point, for a quarter of an hour, with the swell slopping in over the outrigger; and at the end of it the steersman drops the lead, hauls it up from thirty fathoms with clean sand in the tallow, and says nothing at all, very clearly. Wrong mark, or the right ones in the wrong order. You are back in the lane of quiet water.',
          solved: [
            { msg: 'The dagoba stands over the split boulder, like a pot on a hearth. Hold that; run down it. The Elephant Rock slides out from behind the point until there is a finger of sky between. Hold that too. And now, ahead, forty yards off, the sea lifts into a hump and breaks white, on nothing. “Here,” says the steersman, very quietly, and the paddles back water. He drops the lead. Nine fathoms. It comes up with the tallow black, and stuck in the black is a grain of something that shines when he rubs it with his thumb. Nobody in the canoe says a word. One of the crew unties the red thread from his wrist and lets it go on the water. (The wreck lies under you. With a diving-stone you could DIVE for what is loose; to go into the hull itself you must PLUNGE.)', roomMsg: 'The canoe is paddled slowly over a place in the lee of the reef, and stops there, and the steersman drops a lead-line.' },
            { discover: ['ruhuna_wreck', 'The silver wreck of the Basses', 220] },
          ],
        } },
      { id: 'wreck', name: 'wreck under the reef', keywords: ['wreck', 'ship', 'hull', 'gully', 'guns', 'cannon', 'silver'], if: { flag: 'ruhuna_wreck_found' },
        desc: [
          { if: { objectiveDone: ['ruhuna_silver', 'dive'] }, text: 'Nine fathoms down, in a gully of the reef, the bones of a ship: a few black timbers pinned under iron guns, a great anchor with one fluke gone, and between the guns the place from which you took the sack. There is more silver there, grown into the rock, for whoever has the breath for it. (DIVE)' },
          { text: 'When the foam clears you can see straight down, as into a well. Nine fathoms under the keel a gully runs into the reef, and in the gully lie long shapes too straight to be rock: guns, a score of them, tumbled like logs, and across them an anchor as long as the canoe. Nothing of the ship is left but what was too heavy to float away and too hard to be eaten. Between two of the guns something pale and square is wedged. (With a diving-stone in your hands you could PLUNGE to it. Low water would be kinder.)' },
        ],
        actions: [
          { verbs: ['plunge', 'descend'], item: 'diving_stone',
            if: { all: [{ objectiveOpen: ['ruhuna_silver', 'dive'] }, { tide: 'low' }] },
            else: 'You look down into the gully. Either the swell is running too high over the place, sucking in and out between the guns like breath through teeth, or there is nothing down there that is yours to fetch. The headman’s son shakes his head; he knows which. (The sack between the guns wants the headman’s errand and LOW water. Once it is up there is only the loose coin, which can be had at any tide: DIVE.)',
            check: { skill: 'diving', difficulty: 18, fail: 'You go down the rope with the stone between your feet, and the light goes from gold to green to something like dusk. At seven fathoms your ears are two nails. At eight a surge takes you bodily and lays you against a gun crusted with shell. You let go the stone and claw for the top, and come up under the outrigger with your chest on fire and blood running from your forearm. (You might try again when you have your breath.)', damage: 14 },
            do: [
              { msg: 'You fill your chest three times, as the divers do, and step off the gunwale with the stone between your feet. Gold, green, dusk. The guns come up to meet you, each as long as two men, furred with weed. You let the stone go and pull yourself along a barrel by the rings. There: wedged between two breeches, a grey block the size of a rice-sack, and exactly the shape of one, with a branch of coral growing out of its corner. Your knife goes in behind it. It moves. It will not lift: not with one breath, and that one nearly spent. You pass the bight of the rope round it twice, by touch, with your sight going red at the edges, jerk three times, and go up the rope like a rat. They haul it over the side between them, with the coral snagging on the gunwale, and it comes aboard among the fish-scales: a thousand rupees of a dead emperor, and not one of them to be told from the next.', roomMsg: '{name} goes over the side with a diving-stone, and is gone a very long time. Then the crew are hauling on a rope, all four together, and something grey and square comes in over the gunwale.' },
              { giveItem: 'ruhuna_silver_mass' }, { questProgress: ['ruhuna_silver', 'dive'] }, { skillXp: ['diving', 200] },
            ] },
        ] },
    ],
    fixtures: [
      { id: 'locker', item: 'iron_coffer', name: 'iron-bound locker in the wreck', desc: 'A small chest strapped with iron, lying on its side under the fluke of the great anchor, its wood gone to something like wet bread and its bands swollen with rust to twice their thickness. The lid has sprung.', hidden: 21, open: true, if: { flag: 'ruhuna_wreck_found' },
        contents: [{ item: 'ruhuna_silver_rupee', qty: [3, 6] }, { item: 'porcelain_shard', qty: [1, 3], chance: 0.7 }, { item: 'ruhuna_mughal_katar', chance: 0.2 }, { item: 'silver_bar', chance: 0.15 }, { item: 'cut_garnet', chance: 0.3 }], restock: 21600 },
    ],
    nodes: [{ node: 'ruhuna_wreck_silver', if: { flag: 'ruhuna_wreck_found' } }, 'sponge_reef'],
    spawns: [{ creature: 'tiger_shark', max: 1, respawn: 900 }, { creature: 'reef_shark', max: 1, respawn: 500 }, { creature: 'sea_turtle', max: 1, respawn: 600, chance: 0.5 }],
    discover: ['The Great Basses reef', 140],
  },
  // ─────────────────────────────── The elephant plains ───────────────────────────────
  {
    id: 'ruhuna_palatupana', region: 'ruhuna', title: 'The Hunters’ Camp at Palatupana', terrain: 'village', flags: ['safe', 'campable'], stations: ['fire', 'workbench', 'tanning_vat'], xy: [8, 1],
    ambient: ['A hide pegged out on the ground hums with flies, and a small boy with a branch is making no difference to them.', 'Somebody is casting bullets: a smell of hot lead, and now and then the hiss of one dropped in water.', 'A string of pack-bullocks stands in the shade with its eyes shut, loaded with salt horns and bundles of dried meat.'],
    desc: 'The last place with a roof. East of the fishers’ rock the shore road comes to a small salt lagoon, and beside the lagoon, inside a ring-fence of cut thorn, is the camp from which everybody goes who goes into the great game country: a long shed of poles and straw, a store built of salt-sacks, racks of drying meat, frames of stretched hide, and a row of officers’ tents with their owners’ boots outside them. Trackers squat by the fire and say little. A discharged serjeant keeps the store and buys whatever comes out of the jungle with a skin on it. Beyond the fence, eastward, the thorn gives way to open plain, and the plain is not empty. The road goes back west to Kirinda.',
    descNight: 'The thorn hurdle has been dragged across the gap, and the fire inside the fence is built up high. The bullocks are in the middle with the people round them. From the plain to the east comes, now and then, a sound like the tearing of a great sheet of calico, and then a long shaking rumble; and nobody looks up. The road goes west; the plain is east.',
    exits: {
      west: { to: 'ruhuna_kirinda', stamina: 6 },
      east: { to: 'ruhuna_yala_plain', stamina: 6, msg: 'You go out by the gap in the thorn fence. Somebody drags the hurdle across behind you. The scrub thins, and stops; and you are standing at the edge of a great open country of grass and rock and water, with more animals in sight than you have seen in your life.' },
    },
    details: {
      fence: 'Cut thorn piled breast-high and a yard thick, in hurdles that can be dragged. It is the only wall in this country that a leopard respects, and an elephant leaves it alone unless he has been drinking fallen fruit.',
      tents: 'Four, of the pattern that goes up on one pole. Gentlemen of the garrison come down here on leave to shoot, and go back with a fever, a skin and a story; the serjeant sells them all three.',
      store: 'Walls of filled sacks, a roof of hides, a door from a wrecked boat. Inside it smells of powder, salt and old blood, and everything in it has a price chalked on a slate.',
      racks: 'Venison cut in strips and hung over a slow smoke. It will keep a year, and at the end of the year can be used to sole a boot.',
    },
    nodes: ['ruhuna_thorn_scrub', 'salt_pan', 'deadfall'],
    discover: ['The hunters’ camp at Palatupana', 90],
  },
  {
    id: 'ruhuna_yala_plain', region: 'ruhuna', title: 'The Plain of the Elephant Rock', terrain: 'plain', flags: ['campable'], xy: [9, 1],
    ambient: ['A herd of spotted deer lifts its heads all together, looks at you, and goes back to feeding as if a vote had been taken.', 'An elephant at the water-hole blows a trunkful of mud over its own back with a sound like a wet sail.', 'Peacocks are calling from three sides at once, each one certain that it is the only peacock.'],
    desc: 'A park laid out by nobody. Short grass, burned gold, runs away in glades between islands of dark scrub; here and there a great rock stands up bare out of it, like the back of something asleep; and in every hollow there is a pan of water with a rim of cracked mud and a crowd round it. Deer in hundreds. Buffalo up to their eyes. Pig, peafowl, storks, a jackal trotting on business. And among them, paying no attention to any of it, the elephants: grey, slow, enormous, pulling grass and beating the earth off it against a knee. Southward the plain ends in dunes and one huge rock, shaped like an elephant kneeling, with the sea beyond. A game-path goes north toward higher rocks with a point of white on them. The camp is back to the west.',
    descNight: 'The plain is all greys under the stars, and full of the sound of large animals eating. Every shape might be a rock or might not. Round the water-hole there is a wall of standing darkness, taller than a house, that shifts its feet and rumbles. The camp is west; a path goes north, into what is drinking.',
    exits: {
      west: { to: 'ruhuna_palatupana', stamina: 6 },
      north: { to: 'ruhuna_sithulpawwa', stamina: 9,
        if: { time: ['dawn', 'day'] },
        blocked: 'The path north goes past the water-hole; and the herd is at the water-hole, forty of them, cows and calves, standing across the path in the dark like a street of houses. One of the cows has seen you already. She has spread her ears, and is holding her trunk very still. Nobody in this country walks through elephants at night. (The herd goes back into the scrub at first light.)',
        msg: 'You follow the game-path north, giving the water-hole a wide berth. The grass ends; the rocks begin; and the path, which was made by animals, becomes a stair, which was made by men.' },
    },
    details: {
      'elephant rock': 'A single mass of granite a hundred feet high, standing on the edge of the sea with the surf at its knees: head, shoulder and back, as plain as if it had been carved. The fishers of Kirinda take one of their sea-marks from it.',
      'water-hole': 'A rock basin that holds rain through the drought. Everything on the plain comes to it once a day, in an order that everything understands: the deer first, quickly; the pig; the buffalo, slowly; and at dusk the elephants, who stay.',
      elephants: 'A herd of cows with their calves, and two or three young bulls on the outside of it. They are not to be shot; the King’s law and the Company’s were the same in that, and the Crown’s is no different. They know it, apparently. (You could WATCH them, from a sensible distance.)',
    },
    features: [
      { id: 'herd', name: 'elephant herd', keywords: ['herd', 'elephants', 'elephant', 'cows', 'calf', 'calves'],
        desc: 'Thirty or forty, strung out across the glade: old cows with torn ears, half-grown calves, and one very small one that walks underneath its mother and keeps getting left behind. They move like a slow weather. (You could WATCH them, from down the wind.)',
        actions: [
          { verbs: ['watch', 'observe'], cooldown: 1800,
            do: [
              { msg: 'You get the wind in your face, and sit down under a bush, and do nothing for an hour. They feed toward you. You learn that an elephant pulls grass with a twist, and knocks the earth off the roots against its foreleg before it eats; that a calf does not know what its trunk is for, and treads on it; that the old cow at the head does all the deciding, and the others watch her ears. When the very small one loses its mother, three aunts go back for it. At last the old cow lifts her trunk, tries the air in your direction, and holds it there. Nothing else happens. But the whole herd, without hurry and without one of them looking at you, turns as a cloud turns, and feeds away.' },
              { discover: ['ruhuna_herd', 'The elephants of the plain', 120] }, { skillXp: ['hunting', 40] },
            ] },
        ] },
    ],
    nodes: ['ruhuna_thorn_scrub', 'ruhuna_moult_ground', 'wood_apple_trees', 'berry_bushes', 'deadfall'],
    spawns: [
      { creature: 'ruhuna_rock_leopard', max: 1, respawn: 600 }, { creature: 'ruhuna_thorn_bear', max: 1, respawn: 900 }, { creature: 'ruhuna_bull_buffalo', max: 1, respawn: 480 },
      { creature: 'elephant', max: 2, respawn: 900 }, { creature: 'tusker', max: 1, respawn: 1800, chance: 0.4 }, { creature: 'spotted_deer', max: 3, respawn: 300 }, { creature: 'sambar', max: 1, respawn: 500 }, { creature: 'peafowl', max: 2, respawn: 300 }, { creature: 'wild_boar', max: 2, respawn: 360 },
    ],
    discover: ['The plain of the Elephant Rock', 110],
  },
  {
    id: 'ruhuna_sithulpawwa', region: 'ruhuna', title: 'Sithulpawwa, the Hill of the Quiet Mind', terrain: 'mountain', flags: ['safe', 'sacred', 'nocamp'], xy: [9, 2],
    ambient: ['A grey langur sits on the dagoba rail with its tail hanging down, looking out over the jungle like a monk who has given up something difficult.', 'Water drips from the brow of a cave into a stone basin, one drop, and then after a long while another.', 'Far below, a single elephant crosses a clearing, and is the size of an ant, and takes the same time an ant would.'],
    desc: 'Two great rocks stand up out of the jungle side by side, and between and around them a monastery once housed, the chronicles say, twelve thousand monks who had done with the world. The world has now done with it. Stairs cut in the stone climb to a white dagoba, cracked and weathered, on the higher rock; under every overhang there is a cave with a drip-ledge cut along its brow and a line of old letters beneath; and in all those hundreds of caves there is today one bed of leaves, one water-pot and one old man, who sweeps the stair each morning for nobody. From the top the jungle goes out level in every direction like a sea, to the real sea on one side and blue hills on the other. The stair goes down south to the plain. Eastward a ledge leads round the shoulder of the rock, toward a jumble of boulders where the monk does not sweep.',
    descNight: 'One lamp burns in the mouth of one cave. All the others are black holes in a grey rock, hundreds of them, each with its cut ledge, like the windows of a great house whose people have gone to bed and not got up. The jungle below is very loud. The stair goes down to the south; a ledge leads east.',
    exits: {
      south: { to: 'ruhuna_yala_plain', stamina: 8,
        if: { time: ['dawn', 'day'] },
        blocked: 'From the top of the stair you can see the water-hole, and what is standing round it in the dark. The old monk, without looking up, says: “Not now, child. They drink until the morning star. Sit; there is room in three hundred caves.” (The herd leaves the path at first light.)' },
      east: { to: 'ruhuna_bear_rocks', stamina: 7,
        if: { any: [{ questActive: 'ruhuna_bear' }, { questDone: 'ruhuna_bear' }, { minLevel: 31 }] },
        blocked: 'The ledge goes on round the shoulder of the rock; and across it, where it narrows, the old monk has laid a dead branch, as one lays a mat across a doorway. Beyond the branch the dust is printed with a track like a broad bare human foot that has claws on it, and the smell on the air is rank and sweet. You have been given no reason to go and look at what made it. (Level 31, or the tracker’s errand at Palatupana.)',
        msg: 'You step over the branch. The ledge runs on round the rock and down into a wilderness of boulders, each the size of a house, with black gaps between them and the smell growing stronger at every step.' },
    },
    details: {
      caves: 'Each is a hollow under a leaning rock, walled once with brick and plastered. Over the brow a groove turns the rain; under the groove a donor’s name. The plaster has fallen and the names remain, which is not what the donors expected.',
      dagoba: 'White once. The spire has gone and the dome is cracked, but somebody has lately laid a row of fresh flowers on the rail, and filled the lamp.',
      stair: 'Steps a hand deep cut in the bare rock, with a line of holes beside them where posts carried a rail. Swept. There is not a leaf on it.',
    },
    features: [
      { id: 'letters', name: 'letters under the cave brow', keywords: ['letters', 'brow', 'inscription', 'ledge', 'name', 'names'],
        desc: 'Under the drip-ledge of the old man’s cave runs a line of letters like those you have seen on other rocks in this country: square, deep, each as long as a finger. (You could READ it.)',
        read: 'The hermit reads it for you, running a finger under the line without touching the stone: “The cave of the lay-sister Tissa, daughter of the householder Naga, given to the Order of the four quarters.” He is silent a little. “A woman. She gave the cave I sleep in. Two thousand years; and I am the first, I think, who has thanked her in eight hundred.”' },
      { id: 'painting', name: 'painted cave', keywords: ['painting', 'paintings', 'painted cave', 'figures', 'plaster'], hidden: 16,
        desc: 'At the back of a low cave on the northern side, where the plaster has kept dry, a patch of painting survives no bigger than a door: red and yellow figures on white, a row of people walking, each with a flower in a raised hand, and the hand of every one of them drawn as if the painter had loved hands. (You could TRACE the figures.)',
        actions: [
          { verbs: ['trace', 'copy'], once: true, done: 'You have looked your fill at the walking figures. They are still walking.',
            do: [
              { msg: 'You follow the line of the walkers with a finger held just off the plaster. Seven of them, and the hem of an eighth where the wall has fallen. They are going somewhere with flowers, gladly and in no haste, and they have been going there since before any dagoba now standing in the island was built. You find that you have been holding your breath. Later, when you tell the old man, he nods. “I did not show you. One should come on them by oneself. I sit with them in the rains.”' },
              { discover: ['ruhuna_painting', 'The walkers of Sithulpawwa', 160] }, { skillXp: ['lore', 150] },
            ] },
        ] },
    ],
    nodes: ['hollow_bee_tree', 'medicinal_grove'],
    spawns: [{ creature: 'toque_macaque', max: 2, respawn: 240 }, { creature: 'peafowl', max: 1, respawn: 300 }],
    discover: ['Sithulpawwa, the hermit rocks', 140],
  },
  {
    id: 'ruhuna_bear_rocks', region: 'ruhuna', title: 'The Boulders Below the Hermitage', terrain: 'mountain', flags: ['nocamp'], xy: [10, 2],
    ambient: ['A pebble rattles down somewhere among the boulders, and then nothing does.', 'The smell comes and goes with the wind: rank, sweet, heavy, like a kennel in which honey has been spilt.', 'Flies rise from a termite hill that has been torn open like a loaf.'],
    desc: 'Under the eastern shoulder of the hermit’s hill the rock has broken up into a field of boulders, each as large as a house, leaning together with black slots between them, and at the foot of the field a rock pool holds the last water for a day’s walk in any direction. The old path from the god’s town to the hermitage comes in past that pool; or it did. Every termite hill among the stones has been ripped to its roots. The bark of the one tree is scored in long white grooves higher than a man can reach. Here and there in the dust lie things that people do not willingly leave behind them: a brass water-pot, crushed flat; a sandal; a pilgrim’s staff, snapped. The ledge goes back west, round the rock, to the hermitage.',
    descNight: 'The boulders are grey blocks with ink between them, and the rock pool a small piece of sky lying on the ground. It is quite silent; and it is the wrong kind of silence, in which something else is also listening. The ledge goes back west.',
    exits: { west: { to: 'ruhuna_sithulpawwa', stamina: 7 } },
    details: {
      pool: 'A basin in the rock three paces across, green, with a scum of leaves. The mud at its edge is trodden into a paste by one kind of foot.',
      tree: 'An old palu, the only one. The grooves in its bark run from the height of your knee to a place well above your reach, four together, each as wide as a finger.',
      slots: 'Gaps between the boulders, dry, floored with dust and old leaves. Several are large enough to hold a bullock. The dust at the mouth of the largest is swept smooth, as by something that goes in and out on its belly.',
      staff: 'A pilgrim’s staff of kitul wood, as thick as a wrist, broken across like a twig. The white cloth tied to it has a brown stain.',
    },
    spawns: [{ creature: 'ruhuna_old_gentleman', max: 1, respawn: 1800 }],
    discover: ['The boulders below the hermitage', 120],
  },
  // ─────────────────────────────── The pilgrim road and the god’s town ───────────────────────────────
  {
    id: 'ruhuna_pilgrim_road', region: 'ruhuna', title: 'The Pilgrim Road', terrain: 'road', xy: [6, 3],
    ambient: ['A band of pilgrims goes by at a steady shuffle, forty voices calling the god’s name and forty answering, and the dust they raise hangs for a long time after them.', 'An old woman is being carried north in a sling between two sons, with her eyes shut and her lips moving.', 'In the thorn beside the road, somebody coughs who is not on the road.'],
    desc: 'White sand, a cart’s width, ruled straight through grey thorn. There is nothing to see on the pilgrim road but the road; and the people on it, who are the reason for it. They come in bands, in white and red, with a leader at the head calling and the rest answering: old men, girls with pots of milk on their heads, a man rolling over and over in the dust the whole way because he promised that he would, another with a peacock arch on his shoulder, dancing. Wherever a tree gives shade somebody has set a pot of water with a coconut-shell dipper, for whoever comes. The thorn on either side is close, and nobody walks into it. Tissa is south, where the stone posts are. Northward the road climbs toward a ridge of bare rock.',
    descNight: 'The road is a pale strip between two walls of black, and it is empty; the bands lie up at Tissa or at the god’s town, and do not walk this stage in the dark. They have reasons. One of the water-pots by the wayside has been kicked over, and a white cloth lies in the dust beside it. Tissa is south; the rocks north.',
    exits: {
      south: { to: 'ruhuna_tissa', stamina: 8 },
      north: { to: 'ruhuna_seven_wells', stamina: 9 },
    },
    details: {
      pots: 'A clay pot of water under a tree, with a dipper, and a leaf over it against the dust. Nobody knows who fills them. To give water on this road is thought worth more than a gift of gold at the shrine; to take the pot, worse than theft.',
      pilgrims: 'All castes and both sexes, from every quarter of the island and beyond it. On this road, and only on this road, they eat together. The leaders say that the god is very strict about that, and about nothing else.',
      thorn: 'Close-set, grey, and for the first few yards from the road hung with rags of white cloth, where people have gone in for decency’s sake. Beyond the rags there are no rags.',
    },
    nodes: ['ruhuna_thorn_scrub', 'wood_apple_trees', 'deadfall', 'hollow_bee_tree'],
    spawns: [
      { creature: 'ruhuna_false_pilgrim', max: 2, respawn: 480 }, { creature: 'ruhuna_thorn_bear', max: 1, respawn: 540, chance: 0.7 },
      { creature: 'peafowl', max: 1, respawn: 300 }, { creature: 'elephant', max: 1, respawn: 900, chance: 0.4, if: { time: ['dusk', 'night'] } },
    ],
    discover: ['The pilgrim road', 90],
  },
  {
    id: 'ruhuna_seven_wells', region: 'ruhuna', title: 'The Seven Wells', terrain: 'plain', xy: [6, 4],
    ambient: ['Heat comes off the bare rock in waves, so that the far side of it seems to be under water.', 'A pilgrim lets a pebble fall into one of the wells and listens, with his head on one side, for a long time.', 'High on the face of the outcrop the wind sets up a deep humming, which is not the wind.'],
    desc: 'Half-way along the dry stage the road climbs onto a great whaleback of bare rock, and in the rock are seven holes. The old kings cut them, each a round shaft a man’s length across, to catch the rain off the stone and keep it through the drought; and for two thousand years pilgrims have reckoned to drink here or not at all. In a good year all seven hold water. This is the second bad year: six are dry to the bottom, and everything on this road now hangs upon the seventh, the deepest, which within memory has never failed. Bands halt here in what shade there is, and count their gourds, and look at one another. Tissa lies south. North the road goes down off the rock toward a line of tall green trees.',
    descNight: 'The rock gives back the day’s heat like the wall of an oven, and the seven wells are seven round pieces of deeper dark. No band camps here now. Something that was lying on the warm stone at the top of the outcrop gets up, unhurried, as you come. The road goes south and north.',
    exits: {
      south: { to: 'ruhuna_pilgrim_road', stamina: 9 },
      north: { to: 'ruhuna_kataragama', stamina: 9, msg: 'The road goes down off the rock, and for the first time in a day’s walk there are trees ahead that are green: great kumbuk trees in a line, which means a river. You hear it before you see it. Then you see the smoke of the god’s town.' },
    },
    details: {
      wells: 'Seven shafts in the living rock, in a row, each with a groove cut to lead the rain into it and a lip to keep out the dust. Rope-marks are worn a finger deep in every lip.',
      rock: 'A single dome of gneiss, a quarter of a mile over. From the top the road can be seen running away north and south, as straight as a parting in hair.',
      shade: 'One leaning rock makes a strip of it, a yard wide at noon. It is the most fought-over yard between the sea and the river.',
    },
    features: [
      { id: 'well', name: 'seventh well', keywords: ['well', 'seventh well', 'seventh', 'shaft', 'choke', 'stones', 'sand'],
        desc: [
          { if: { flag: 'ruhuna_well_cleared' }, text: 'The seventh well: a round shaft in the rock, four fathoms deep, and at the bottom of it a disc of black water with the sky in it. A new rope hangs from a peg at the lip, with a coconut-shell dipper tied to the end. Somebody has laid a green leaf beside it, and a pebble on the leaf, which on this road means thanks. (You could DIP a drink.)' },
          { text: 'The seventh well: a round shaft in the rock, the deepest of the seven. Two fathoms down it is blocked. A slab has come away from the wall and jammed across, and on the slab lie two seasons of drifted sand, dead leaves, a broken pot and the bones of a hare. Below that, by the smell of it, there is water. (With a mammoty to dig and a rope to go down on, you could CLEAR the well.)' },
        ],
        actions: [
          { verbs: ['clear', 'excavate', 'uncover'], if: { all: [{ tool: 'shovel' }, { tool: 'rope' }] }, else: 'You lean over the lip and look down at the choke. It is two fathoms below you, and there is a good cart-load of it. You want a rope to go down on and to haul with, and a mammoty to shift the sand. (Bring a coil of rope and a mammoty.)', once: true, done: 'The well is clear. The water is where it ought to be.',
            do: [
              { msg: 'You make the rope fast round the leaning rock and go down it hand under hand. The sand comes first: forty baskets, hauled up by a pilgrim boy who appears from nowhere and will not be sent away. Then the pot, the leaves, the hare. Then the slab, which is the whole trouble: you dig under one end of it until it tips, and it goes down past your feet with a noise like a gun, and you hang on the rope in a cloud of dust listening. A long moment. Then, from far below, a deep, wide, round sound: the sound a stone makes going into a great deal of water. By the time you are at the top, the boy has run to the road, and people are coming up the rock with gourds, not running, because nobody runs at noon here; but very nearly.', roomMsg: '{name} goes down the seventh well on a rope. A long time later there is a noise like a gun deep in the rock, and then the sound of a great stone falling into water.' },
              { setFlag: 'ruhuna_well_cleared' }, { discover: ['ruhuna_well', 'The seventh well', 200] }, { rep: ['sangha', 1] },
            ] },
          { verbs: ['dip'], if: { flag: 'ruhuna_well_cleared' }, else: 'There is nothing to dip from. The well is choked two fathoms down.', cooldown: 900,
            do: [{ msg: 'You let the dipper down on its rope, and bring it up brimming. The water is so cold that it hurts your teeth, and tastes of stone. You drink it all, and let the dipper down again for the old man waiting behind you.', stamina: 40, heal: 15 }] },
        ] },
    ],
    nodes: ['bee_rock', 'ruhuna_thorn_scrub', 'deadfall'],
    spawns: [
      { creature: 'ruhuna_false_pilgrim', max: 2, respawn: 480 }, { creature: 'ruhuna_rock_leopard', max: 1, respawn: 900, if: { time: ['dusk', 'night'] } },
      { creature: 'russells_viper', max: 1, respawn: 600, chance: 0.4 },
    ],
    discover: ['The Seven Wells', 100],
  },
  {
    id: 'ruhuna_kataragama', region: 'ruhuna', title: 'Kataragama', terrain: 'village', flags: ['safe', 'sacred', 'market', 'inn', 'water'], stations: ['fire', 'well'], fish: 'river', xy: [6, 5],
    ambient: ['A bell is rung before the god’s door, and everybody in the street stops talking in the middle of a word.', 'A man goes by with his cheeks pierced through by a small silver lance, smiling carefully, and nobody stares.', 'From the river comes the sound of five hundred people bathing, which is like the sound of a market held under water.'],
    desc: 'A river out of the hills, running clear and quick over gravel under kumbuk trees as tall as masts; and beside it a broad street of sand between two rows of booths, ending at a wall with a gate. That is the whole of the god’s town. Behind the gate stands his house: a small square building with a tiled roof and no window, plainer than a headman’s barn, with a curtain across its one door on which is painted a god with six faces riding a peacock. Nobody but his priests has seen what is behind the curtain. Yet to this door people walk from one end of the island to the other, Sinhalese and Tamil, the Moorman and the Vedda, and each is sure the god is his. There is a second house beside it for the god’s elder brother, and a little way off a low white mosque by a spring. Here the King’s country begins; a chief in a white hat keeps the god’s lands. The pilgrim road comes in from the south across the ford. A path follows the river west, upstream; another fords it east toward a steep wooded hill; and the street runs on north past a great white dome.',
    descNight: [
      { if: { event: 'ruhuna_esala' }, text: 'The whole town is awake. Torches go down the street in two rivers, and between them walks an elephant in a coat of red cloth with a small covered casket on its back, and before the elephant go drummers, and men spinning with peacock arches on their shoulders, and women with pots of fire on their heads. Beyond the gate, on the sand before the god’s house, a bed of embers twenty paces long glows like a road into the earth. The ford is south; paths go west and east; the street north.' },
      { text: 'Lamps burn the length of the street, one to a booth, and before the god’s gate there is a blaze of camphor that never quite goes out. Somebody is singing in the mosque by the spring; somebody else is beating a drum in the god’s yard; the river talks over both. Pilgrims sleep in rows under the trees. The ford is south; paths go west and east; the street north.' },
    ],
    exits: {
      south: { to: 'ruhuna_seven_wells', stamina: 9 },
      north: { to: 'ruhuna_kirivehera', stamina: 3 },
      west: { to: 'ruhuna_sella', stamina: 6 },
      east: { to: 'ruhuna_vedihitikanda', stamina: 16, check: { skill: 'climbing', difficulty: 12, fail: 'You ford the river and start up the hill. The path is a stair of roots and loose stone, set on end; half-way up your foot turns on a rolling pebble, and you come down a good deal of what you had climbed, on your back, with the pilgrims above you calling encouragement. You limp back to the ford. (You might try again when you have your wind.)', damage: 8 },
        msg: 'You ford the river, knee-deep over round stones, and take the hill. It is a stair of roots and rock two thousand feet high, and you go up it in the company of old women, small children and a man with a kavadi, none of whom stop. Where the trees end, the wind begins.' },
    },
    details: {
      curtain: 'Seven curtains, they say, one behind another, and behind the last no image at all but a casket that is never opened. A god who is not shown cannot be argued about; which may be why four kinds of people can pray at one door.',
      booths: 'Camphor, coconuts, garlands of jasmine, red cloth, milk in pots, peacock feathers, small lances of silver and of tin. Everything sold in this street is meant to be given away at the other end of it.',
      mosque: 'Low, white, with a green flag, beside a spring. The Moormen say that the Green One, the prophet who drank the water of life, rested at this spring and is not far from it now; and they have been coming here, they say, for as long as anybody.',
      chief: 'The Basnayake Nilame, the lay lord of the god’s lands, appointed from the King’s court: for this is the King’s country, whatever flag flies at Hambantota. He sits on the verandah of the god’s storehouse in a white hat like a cake, and people bring him their disputes.',
      pilgrims: 'Some have vowed to come if a child lived. Some are paying for a sin. Some want a lawsuit won. A good many, when you ask them, say only that their mothers came.',
    },
    features: [
      { id: 'river', name: 'River of Gems', keywords: ['river', 'menik ganga', 'water', 'ford', 'ghat', 'bathing-place'],
        desc: 'The Menik Ganga, the River of Gems: knee-deep at the ford, clear as glass, running over a gravel in which small red stones shine. Every pilgrim goes into it before going in to the god, and comes out lighter by something. (You could BATHE.)',
        actions: [
          { verbs: ['bathe', 'wade'], cooldown: 90,
            do: [
              { msg: 'You leave your gear on the bank with the rest and walk in. The water is cold from the hills, and pulls. You go under, three times, as everybody round you is doing: an old Tamil man beside you is weeping and laughing at once, and on your other side two Sinhalese boys are trying to drown each other. When you come out, the dust of the road is gone, and so, for the moment, is whatever you were carrying besides.', status: ['refreshed', 900], stamina: 30 },
              { setFlag: 'ruhuna_bathed' },
              { questProgress: ['ruhuna_vow_walk', 'bathe'] },
            ] },
        ] },
      { id: 'gate-stone', name: 'stone before the god’s gate', keywords: ['stone', 'gate-stone', 'gate', 'slab', 'coconut', 'coconuts'],
        desc: 'A slab of black rock set in the sand before the gate, hollowed like a dish by a thing that has been done on it some millions of times, and wet. Round it lie the white halves of coconuts in a drift. (With a coconut in your hand, you could BREAK it here.)',
        actions: [
          { verbs: ['break', 'smash', 'dash'], item: 'coconut', consume: true, cooldown: 1800,
            if: { flag: 'ruhuna_bathed' }, else: 'A man selling garlands catches your arm, kindly. “The river first, friend. Nobody goes to the god with the road on him.” (BATHE in the river before you come to the gate.)',
            do: [{ msg: 'You hold the coconut above your head in both hands, and say what you came to say; or, having nothing ready, the names of the people you would wish well. Then you bring it down. It bursts on the black stone with a crack like a musket, and the water flies, and the two halves spin away white side up; which the garland-seller, watching, says is how they ought to fall.', roomMsg: '{name} dashes a coconut on the stone before the god’s gate.', status: ['blessed', 1800] }] },
        ] },
      { id: 'lamp', name: 'camphor-stand at the god’s door', keywords: ['lamp', 'camphor', 'stand', 'flame', 'tray', 'door'],
        desc: 'A stand of black iron as high as a man’s waist, before the painted curtain, with a tray on it in which camphor is always burning with a tall white flame and no smoke. A priest with a cloth bound over his mouth, so that his breath shall not touch the god’s food, takes what is brought and carries it in. (With a tablet of camphor in your hand, you could BURN it here.)',
        actions: [
          { verbs: ['burn'], item: 'ruhuna_camphor', consume: true, cooldown: 3600,
            if: { flag: 'ruhuna_bathed' }, else: 'The priest with the bound mouth shakes his head, and points with his chin toward the river. (BATHE first.)',
            do: [{ msg: 'You set your tablet on the tray among the others. It catches from its neighbour, stands up in a clear white flame as long as your hand, and is gone: no ash, no smoke, nothing left on the iron at all. The priest touches your forehead with a thumb dipped in something cool. Behind the curtain a bell is rung, once, for you or for somebody.', status: ['blessed', 3600], xp: 60 }] },
        ] },
      { id: 'embers', name: 'bed of embers', keywords: ['embers', 'fire', 'fire-bed', 'coals', 'fire-walk'], if: { event: 'ruhuna_esala' },
        desc: 'A trench twenty paces long and three wide on the sand before the god’s house, filled a foot deep with the coals of a whole tamarind tree, burned down since yesterday and raked level: red under grey, with a shimmer above it that makes the far end waver. Men stand at the near end, wet from the river, with their cloths girded. One after another they walk it, not fast. (If you have bathed, and are sure, you could TREAD the embers.)',
        actions: [
          { verbs: ['tread'], once: true, done: 'You have walked the fire. It is not done twice in a festival, except by those whose vow was for more than one.',
            if: { flag: 'ruhuna_bathed' }, else: 'The old man who has charge of the fire looks at your feet, and at your face, and shakes his head. “You have not been to the river. And you are not sure. Come back when you are both.” (BATHE first.)',
            do: [
              { msg: 'The old man who has charge of the fire looks at you for a long moment, and then steps aside. You stand at the end of the trench with the river still running off you. The heat on your shins is like a hand pushing. Somebody behind you is calling the god’s name, and a great many people are answering. You step out. It is not like walking on fire; it is like walking on something warm and deep, like ash-covered sand, and you are aware of each foot going down and coming up as you have not been since you learned to walk. Twenty paces. On the far side two men catch you by the arms and walk you into a pit of wet mud, and you stand in it, and look at the soles of your feet; and there is nothing whatever the matter with them. The old man has come round. He says: “So. Now you know something. Do not try to tell anybody what it is.”', roomMsg: '{name} walks the bed of embers before the god’s house, from one end to the other, not fast.' },
              { title: 'Fire-Walker of Kataragama' }, { xp: 500 }, { status: ['blessed', 7200] },
            ] },
        ] },
    ],
    nodes: ['gravel_bar', 'coconut_palms', 'timber_trees'],
    discover: ['Kataragama, the god’s town', 160],
  },
  {
    id: 'ruhuna_kirivehera', region: 'ruhuna', title: 'The Milk-White Dagoba', terrain: 'ruin', flags: ['safe', 'sacred', 'nocamp'], xy: [6, 6],
    ambient: ['A line of pilgrims goes slowly round the dome, keeping it on their right hands, each with a flower.', 'A crow walks along the top of the terrace wall with a stolen wick in its beak.', 'The white of the dome is so bright in the sun that it leaves a green shape on the eye.'],
    desc: 'North of the god’s street the sand ends at a broad terrace, and on the terrace stands a dagoba as white as its name: the Kiri Vehera, the milk-white shrine, built by the king of this place, they say, on the spot where the Buddha sat when he came to the south. It was old when the kings of Magama were young. The dome has been patched, and patched again, and whitened every year by pilgrims who carry the lime up from the coast on their heads; and those who have been to the god go on to walk round it three times, so that neither shall feel slighted. Beyond the terrace the thorn begins again, and a track goes into it northward, rutted by bullocks. The god’s street is back to the south.',
    descNight: 'The dome stands up out of the dark like a moon that has been set down on the ground. A few small lamps burn along the foot of it, and one figure in white is still walking round, very slowly, alone. The street is south; a track goes north.',
    exits: {
      south: { to: 'ruhuna_kataragama', stamina: 3 },
      north: { to: 'ruhuna_buttala_track', stamina: 7 },
    },
    details: {
      dome: 'Brick under plaster, ninety feet high, its skin made of a hundred coats of lime each put on by somebody who had walked a week with it. Where a patch has flaked you can see them, like the rings of a tree.',
      terrace: 'Paved with slabs, hot as a griddle by noon; the pilgrims walk it barefoot all the same, quickly, on the sides of their feet.',
      lamps: 'Clay saucers of coconut oil with a twist of rag, set in niches round the foot of the dome. There are some hundreds of niches, and by midnight every one is lit.',
    },
    features: [
      { id: 'path', name: 'walking-path round the dome', keywords: ['path', 'walking-path', 'round', 'circuit', 'dome'],
        desc: 'A path of slabs worn smooth, going round the foot of the dagoba inside a low rail. Everybody on it is going the same way, with the dome on the right hand. (You could CIRCLE the dagoba.)',
        actions: [
          { verbs: ['circle'], cooldown: 1800,
            do: [{ msg: 'You fall in behind an old man with a staff and go round, keeping the white on your right hand. Once. Twice. On the third round you notice that you have stopped thinking about your feet, your pack, and the next stage; and that you cannot remember when. You lay your hand flat on the warm plaster as you finish, as the old man does, and he nods to you as to somebody he has known a long time.', status: ['blessed', 1800] }] },
        ] },
    ],
    nodes: ['neem_tree'],
    discover: ['The Kiri Vehera', 100],
  },
  {
    id: 'ruhuna_sella', region: 'ruhuna', title: 'Sella Kataragama', terrain: 'village', flags: ['safe', 'water'], stations: ['fire'], fish: 'river', xy: [5, 5],
    ambient: ['The river runs loud here over a shelf of rock, and a kingfisher goes up it like a thrown jewel.', 'Somebody is washing gravel in a basket at the water’s edge, round and round, with a sound like rain.', 'A very old woman sits at the door of a leaf hut, stringing red seeds, and does not look up.'],
    desc: 'Three miles up the river from the god’s town the kumbuk trees close overhead, and the water comes down over shelves of black rock into pools where the bottom is all small bright gravel. This is where it began, the story says: here the god, hunting, met a girl of the Vedda people guarding her father’s millet from the birds, and loved her, and was refused, and came back as an old beggar, and as a tree, and at last got his elder brother to come out of the forest as an elephant and frighten her into his arms. There is a small shrine to the brother at the place, and one to the girl. And a few families of her people still live beside the pools in huts of leaves, as they lived then, and take the first honey of the year to her husband’s door. The river path goes back east to the town.',
    descNight: 'Under the trees it is black, and the river is a noise and a coldness and now and then a white gleam where it breaks on the rock. A small fire burns before the leaf huts, and by it somebody is singing in a language older than the one you know: four notes, falling. The path goes back east.',
    exits: { east: { to: 'ruhuna_kataragama', stamina: 6 } },
    details: {
      shrines: 'Two, no bigger than cupboards: one to the elephant-headed elder brother, daubed red; one to Valli, the Vedda girl, hung with strings of red seeds and little bows. Her people do not think it odd that a god should have married into the family. They think he showed sense.',
      pools: 'Deep, brown-gold, floored with gravel. In the gravel are red stones the size of lentils, and now and then something better. The river is not called what it is called for nothing.',
      huts: 'Bent saplings thatched with leaves, a hearth of three stones before each, a bow leaning by the door. The people are small, spare and grave, and look at a stranger steadily without either welcome or fear.',
    },
    nodes: ['gravel_bar', 'gem_pit', 'hollow_bee_tree', 'medicinal_grove', 'timber_trees'],
    spawns: [{ creature: 'spotted_deer', max: 1, respawn: 360 }, { creature: 'jungle_fowl', max: 2, respawn: 240 }, { creature: 'giant_squirrel', max: 1, respawn: 300 }],
    discover: ['Sella Kataragama', 110],
  },
  {
    id: 'ruhuna_vedihitikanda', region: 'ruhuna', title: 'The Peak of Vedihitikanda', terrain: 'mountain', flags: ['sacred', 'nocamp'], xy: [7, 5],
    ambient: ['The wind takes the red flags on the summit and cracks them like whips.', 'A man with a peacock arch on his shoulders comes over the last step dancing, though he can scarcely stand.', 'Far below, the river is a bright thread dropped across the grey of the jungle.'],
    desc: 'The top of the god’s own hill: a knob of bare rock above the trees, with the wind pouring over it, and the whole of the south country lying round like a map. Here, they say, he lived before he went down to the river; and here his weapon is still planted. A lance of black iron as tall as two men stands upright in a cleft of the summit, its leaf-shaped head worn bright by hands, hung about with red cloth and garlands gone brown in the sun, and surrounded by hundreds of smaller lances of tin and silver stuck in the cracks of the rock like a field of some strange grain. People who have vowed it carry their burdens up to this point and no farther. From here you can see the dry road by which you came, the salt gleaming at the edge of the sea, and northward, blue above blue, the hills of the King’s country. The stair of roots goes down west to the river.',
    descNight: 'The summit is a black rock in a wind, and the great lance a darker stroke upon the stars. A few lamps, set down in the lee of stones, show the red of the cloths. Far below, the town is a little pool of sparks. The stair goes down west.',
    exits: { west: { to: 'ruhuna_kataragama', stamina: 10, msg: 'You go down the stair of roots, which is quicker than coming up and no easier, and ford the river into the town with your knees shaking.' } },
    details: {
      lances: 'From the length of a finger to the length of an arm: tin, brass, silver, one or two of gold. Each was carried up by somebody who had asked for something, and got it.',
      view: 'South, the pilgrim road like a chalk-line, the rock of the wells, the brown hump of the great dagoba at Tissa, and then the sea. East, jungle without a mark in it to the horizon. North, a wall of blue mountains, with cloud lying on them like wool: Uva.',
      cloths: 'Red, the god’s colour, tied to the shaft of the great lance by the hundred and left to the wind. The oldest are grey threads; the newest was tied this morning.',
    },
    features: [
      { id: 'lance', name: 'great lance', keywords: ['lance', 'vel', 'great lance', 'iron lance', 'spear'],
        desc: 'The vel, the lance of the god: black iron, twice the height of a man, with a head like a broad leaf, standing in a cleft where it was set nobody knows when. The shaft is polished at the height of a hand. (With a kavadi on your shoulder, you could DEDICATE it here.)',
        actions: [
          { verbs: ['dedicate', 'present'], item: 'ruhuna_kavadi', consume: true, once: true, done: 'You have carried your arch up this hill and left it. A vow is not paid twice.',
            do: [
              { msg: 'You come over the last step with the arch on your shoulder and the bells on it jingling, and your legs do something that is nearly a dance, because that is how it must be brought. You lay it down at the foot of the great lance, among a hundred others, the peacock eyes all looking up. Then you put your hand on the iron where everybody puts a hand. It is warm from the sun, and hums in the wind like a string. Whatever you promised, or meant to promise, on the way up: it is said, here, to have been heard.', roomMsg: '{name} dances the last steps to the summit with a peacock kavadi, and lays it at the foot of the great lance.' },
              { discover: ['ruhuna_vow_walk', 'The vow-walk up Vedihitikanda', 220] }, { status: ['blessed', 7200] },
            ] },
        ] },
    ],
    spawns: [{ creature: 'toque_macaque', max: 2, respawn: 240 }],
    discover: ['The peak of Vedihitikanda', 150],
  },
  {
    id: 'ruhuna_buttala_track', region: 'ruhuna', title: 'The Buttala Track', terrain: 'road', flags: ['safe'], stations: ['fire'], xy: [6, 7],
    ambient: ['A tavalam comes down out of the north: sixty bullocks nose to tail under panniers, their wooden bells all knocking a different note.', 'The watcher at the thorn-gate counts the beasts of a caravan on his fingers, loses the count, and waves the whole of it through.', 'A cool breath comes down the track from the north, smelling of wet leaves, and is gone.'],
    desc: 'North of the white dagoba the pilgrims stop, and the traders begin. A track rutted knee-deep by pack-bullocks runs up from the god’s town into the forest, and where the forest closes over it there is a gate of thorn hurdles across the way, a watch-hut on posts, and a man of the King’s with a spear and a tally-string. This is the kadawata, the thorn-gate: beyond it the King’s writ runs without any argument, and whoever passes is counted. By this road the salt of the coast goes up to the hills of Uva, and the areca, wax and coffee of the hills come down. It is four days for a loaded bullock to Buttala in the rice country, and from there the passes begin. The dagoba and the town lie south.',
    descNight: 'The thorn hurdle is shut across the track, and a fire burns under the watch-hut. A caravan has halted for the night on the near side of the gate, the bullocks unloaded and lying in a ring with the panniers stacked in the middle. To the north the forest is one black wall with a notch in it where the track goes through. The town is south.',
    exits: { south: { to: 'ruhuna_kirivehera', stamina: 7 } },
    details: {
      gate: 'Three hurdles of thorn on a pole, which one man can swing. It would not stop a goat that meant to go through. It stops everybody, because of what is behind it.',
      'watch-hut': 'A platform on four posts with a straw roof, a drum, and a string on which a knot is tied for every load that goes north and a different knot for every load that comes south. At the new moon the string goes up to the Disava at Badulla, who reads it like a letter.',
      bullocks: 'Small, humped, bad-tempered, each carrying two panniers and a wooden bell. A tavalam walks eight miles in a day and no persuasion on earth will make it walk nine.',
    },
    nodes: ['timber_trees', 'deadfall', 'vine_tangle'],
    discover: ['The Buttala track', 100],
  },
];

// ─────────────────────────────── Nodes ───────────────────────────────

const nodes: NodeDef[] = [
  {
    id: 'ruhuna_thorn_scrub', name: 'the thorn scrub', keywords: ['thorn', 'scrub', 'thorns', 'bushes', 'thorn-bush'],
    desc: 'Grey thorn-bush stands in a wall here, every stem set with white spikes as long as a finger: the stuff of which this country’s fences are made.',
    verb: 'cut', skill: 'woodcutting', difficulty: 6, tool: 'machete', stamina: 6, time: 4, charges: [5, 8], respawn: 600, xp: 8,
    yields: [{ item: 'ruhuna_thorn_branch', qty: [1, 3] }, { item: 'firewood', qty: 1, chance: 0.3 }],
    success: 'You hook a stem toward you with the back of the blade, cut it at the foot, and drag it clear by its butt end, which is the only end of it that can be touched.',
    fail: 'The bush closes on your arm like a hand. You get the blade to the stem, and the stem springs back and takes its thorns with it. Nothing cut, and a sleeve the worse.',
    hazard: { chance: 0.12, do: [{ msg: 'A cut branch whips round as it falls and lays a row of spikes across your forearm. They break off in the flesh, as they are meant to.', damage: 6 }] },
  },
  {
    id: 'ruhuna_ochre_bank', name: 'the ochre bank', keywords: ['ochre', 'bank', 'red earth', 'earth', 'red'],
    desc: 'Where the rain has cut the edge of the red ground, the earth shows in bands: brick-red, blood-red, and a soft greasy crimson that comes away on the finger like paint.',
    verb: 'dig', skill: 'mining', difficulty: 4, tool: 'shovel', stamina: 6, time: 4, charges: [5, 8], respawn: 700, xp: 8,
    yields: [{ item: 'ruhuna_red_ochre', qty: [2, 4] }, { item: 'iron_ore', qty: 1, chance: 0.3 }],
    success: 'You cut under the crimson band and bring it down in soft lumps. Your hands, your blade and the knees of your cloth are now the colour of a butcher’s.',
    fail: 'You bring down a barrow-load of the hard brick-coloured stuff, which is of no use to anybody, and the good band is still a foot farther in.',
  },
  {
    id: 'ruhuna_milking_pen', name: 'the milking pens', keywords: ['pen', 'pens', 'cows', 'cow', 'milk', 'milking'],
    desc: 'Inside a ring of thorn stand the tame buffalo cows, each with her calf tied where she can see it. The herdsmen will let anybody milk who asks civilly and leaves a third for the calf.',
    verb: 'gather', skill: 'farming', difficulty: 8, stamina: 5, time: 5, charges: [4, 6], respawn: 900, xp: 10,
    yields: [{ item: 'ruhuna_buffalo_milk', qty: [1, 2] }],
    success: 'You squat at her flank as the herd-boy shows you, with the gourd between your knees, and after some discussion she lets down. The milk rings on the gourd, and then hisses into its own froth.',
    fail: 'She looks round at you, slowly, chewing; decides that you are not the person who usually does this; and holds everything back. The herd-boy laughs until he has to sit down.',
    hazard: { chance: 0.1, do: [{ msg: 'She shifts her weight, without malice, onto your foot. A buffalo cow weighs what six men weigh.', damage: 7 }] },
  },
  {
    id: 'ruhuna_lewaya_crust', name: 'the deep crust', keywords: ['crust', 'deep crust', 'windrow', 'plates', 'white'],
    desc: 'Farther out on the pan, where the brine stood longest, the salt lies in a crust a hand thick: too hard for fingers, but a raker with the proper tool can draw it off in windrows.',
    verb: 'harvest', skill: 'foraging', rank: 8, difficulty: 14, tool: 'rake', stamina: 7, time: 5, charges: [6, 10], respawn: 900, xp: 14,
    if: { not: { weather: ['rain', 'storm'] } }, blocked: 'Rain is standing on the pan in a grey sheet, and the crust under it is going back into the water it came out of. Nobody rakes until the sun has had it for a day.',
    yields: [{ item: 'sea_salt', qty: [4, 7] }],
    success: 'You set the teeth of the rake behind a plate of crust and draw. It comes toward you in a long white windrow, hissing, and leaves the grey mud clean behind it. You heap it with the back of the rake and fill your basket twice.',
    fail: 'You draw too deep, and bring up a rake-full of grey mud with the salt. The raker next to you clicks her tongue. That lot will go to the fish-curers, if they will have it.',
  },
  {
    id: 'ruhuna_feather_drift', name: 'the feather drift', keywords: ['feathers', 'feather', 'drift', 'quills', 'tide-line'],
    desc: 'Along the edge of the lagoon the wind has combed the moulted feathers of ten thousand birds into a drift, white and grey, with here and there a quill tipped in red.',
    verb: 'gather', skill: 'foraging', difficulty: 8, stamina: 4, time: 4, charges: [4, 6], respawn: 900, xp: 8,
    yields: [{ item: 'ruhuna_flamingo_feather', qty: [1, 3] }, { item: 'fowl_feather', qty: [1, 3], chance: 0.6 }],
    success: 'You go along the drift bent double, turning it over with a stick, and pick out the long quills with the red tips. The mud tries to keep one of your feet.',
    fail: 'All grey: gull, stork and pelican. The flamingos have not been moulting on this shore, or somebody has been along it before you.',
  },
  {
    id: 'ruhuna_tank_clay', name: 'the tank-bed clay', keywords: ['clay', 'bed', 'tank-bed', 'mud'],
    desc: 'Where the tank has shrunk back from its bund the bed lies bare: grey clay, cracked into plates by the sun, and smooth as butter a hand’s depth down. The potters of Tissa send their carts for it.',
    verb: 'dig', skill: 'mining', difficulty: 2, tool: 'shovel', stamina: 6, time: 4, charges: [6, 9], respawn: 600, xp: 6,
    yields: [{ item: 'clay', qty: [2, 4] }],
    success: 'You lift the dry plates aside and cut the wet clay beneath them into lumps. It comes up cool, grey and heavy, and holds the print of your fingers.',
    fail: 'The top is dust, and what is under the top here is half gravel. You try a pace farther out.',
  },
  {
    id: 'ruhuna_moult_ground', name: 'the dancing-ground', keywords: ['dancing-ground', 'ground', 'peacock feathers', 'train', 'plumes', 'moult'],
    desc: 'A patch of bare earth under a palu tree, beaten hard, where the peacocks come at dawn to display; and after the breeding season they drop their trains here, an eyed feather at a time.',
    verb: 'gather', skill: 'foraging', difficulty: 8, stamina: 4, time: 4, charges: [3, 5], respawn: 1200, xp: 9,
    yields: [{ item: 'peacock_feather', qty: [1, 3] }],
    success: 'You walk the edge of the dancing-ground with your eyes on the grass, and find them lying where they fell: each a yard long, bronze and green, with the eye at the tip looking at you.',
    fail: 'A few broken shafts, and one feather that an ant’s nest has got to first. The birds have been dropping them elsewhere this week.',
  },
  {
    id: 'ruhuna_wreck_silver', name: 'the wreck', keywords: ['wreck', 'silver', 'coin', 'coins', 'rupees', 'gully'],
    desc: 'Nine fathoms under the canoe, the floor of the gully between the guns is a pavement of something grey that is not rock: coin, grown together, in sheets and lumps.',
    verb: 'dive', skill: 'diving', rank: 18, difficulty: 28, tool: 'diving_stone', stamina: 14, time: 6, charges: [3, 5], respawn: 1800, xp: 30,
    if: { flag: 'ruhuna_wreck_found' }, blocked: 'You look over the side into thirty fathoms of blue. There is a mile of reef, and you do not know where on it to go down. (The marks on the land will bring a canoe over the place: SIGHT them in their order.)',
    yields: [{ item: 'ruhuna_silver_rupee', qty: [1, 2] }, { item: 'porcelain_shard', qty: 1, chance: 0.3 }, { item: 'seashell', qty: [1, 2], chance: 0.4 }],
    success: 'You ride the stone down into the gully and work along the grey pavement with your knife, by feel, until a piece of it cracks away in your hand. Then your chest says that it is time, and you go up the rope with your prize held against you.',
    fail: 'You get to the bottom, and get your knife under a lump; and it will not come, and will not come, and then you have no air left to argue with it. You surface with a handful of weed.',
    hazard: { chance: 0.12, do: [{ msg: 'The surge takes you as you turn for the surface and drags you the length of a gun, over shell as sharp as broken glass.', damage: 12 }] },
  },
];

// ─────────────────────────────── Recipes ───────────────────────────────

const recipes: RecipeDef[] = [
  {
    id: 'ruhuna_r_talapa', name: 'kurakkan talapa', skill: 'cooking', rank: 2, category: 'Country food', station: 'fire', tools: ['pot'],
    inputs: [['kurakkan', 2]], output: 'ruhuna_talapa', qty: 2, time: 4, xp: 8,
    desc: 'Finger-millet flour shaken into boiling salted water and beaten with a stick until the stick stands up by itself; then turned out and rolled into balls with wet hands.',
  },
  {
    id: 'ruhuna_r_curd_pot', name: 'curd pots', skill: 'construction', rank: 0, category: 'Pottery and brick', station: 'kiln', learned: true,
    inputs: [['clay', 3], ['firewood', 1]], output: 'ruhuna_curd_pot', qty: 4, time: 6, xp: 14,
    desc: 'Four shallow pots thrown thin off the hump, cut from the wheel with a thread, dried a day in the shade, and fired soft and red in a kiln that is never let go quite cold.',
  },
  {
    id: 'ruhuna_r_curd', name: 'buffalo curd', skill: 'cooking', rank: 0, category: 'Country food', station: 'fire', tools: ['pot'], learned: true,
    inputs: [['ruhuna_buffalo_milk', 2], ['ruhuna_curd_pot', 2]], output: 'ruhuna_curd', qty: 2, time: 6, xp: 14,
    desc: 'Buffalo milk boiled until it has risen three times, cooled to the warmth of the inside of a wrist, poured into new pots with a spoonful of old curd in each, and left alone under a leaf. The whole art is in leaving it alone.',
  },
  {
    id: 'ruhuna_r_boma', name: 'thorn boma', skill: 'camping', rank: 4, category: 'Camp gear', learned: true,
    inputs: [['ruhuna_thorn_branch', 6], ['coir_rope', 1]], output: 'ruhuna_thorn_boma', qty: 1, time: 8, xp: 22,
    desc: 'Six faggots of thorn bound butt to butt into hurdles, with the spikes all laid outward, and roped so that they can be dragged into a ring and the last one pulled across the gap from the inside.',
  },
  {
    id: 'ruhuna_r_bear_grease', name: 'trackers’ liniment', skill: 'alchemy', rank: 12, category: 'Salves', station: 'fire', tools: ['pot'], learned: true,
    inputs: [['bear_fat', 2], ['kohomba_leaf', 2]], output: 'ruhuna_bear_grease', qty: 2, time: 6, xp: 24,
    desc: 'Bear fat rendered slowly over a small fire with bruised neem leaf, skimmed, strained through cloth, and poured while it is clear into the tips of buffalo horns to set.',
  },
  {
    id: 'ruhuna_r_kavadi', name: 'peacock kavadi', skill: 'carpentry', rank: 6, category: 'Offerings', tools: ['knife'], learned: true,
    inputs: [['bamboo_pole', 2], ['peacock_feather', 6], ['cotton_cloth', 1], ['ruhuna_red_ochre', 1]], output: 'ruhuna_kavadi', qty: 1, time: 8, xp: 22,
    desc: 'One bamboo split, steamed and bent to an arch; another for the yoke; the whole bound in cloth reddened with ochre, and the eyed feathers set along the arch so that every eye looks outward.',
  },
];

export const pack: ContentPack = {
  regions: [region],
  rooms,
  items,
  creatures,
  nodes,
  recipes,
  npcs: ruhunaPeople,
  quests: ruhunaQuests,
  projects: [
    {
      id: 'ruhuna_tissa_bund', name: 'The Breach in the Tissa Bund', room: 'ruhuna_tissa_tank',
      desc: 'The tank that fed the old capital of the south has stood open to the sea for longer than anybody’s grandfather could say, and the villages under it have dwindled to one. The gap is thirty paces wide. The old monk at the dagoba has the plan of it by heart; the headman has leave from the Agent at Hambantota, who would rather collect a grain-tax than bury people; and the potters know where the puddling-clay is. What they lack is dressed stone for the face, clay by the cart-load, timber for the sluice, lime, and above all hands.',
      needs: [{ item: 'cut_stone', qty: 30 }, { item: 'clay', qty: 50 }, { item: 'rough_timber', qty: 16 }, { item: 'lime_mortar', qty: 10 }],
      labor: 400, flag: 'ruhuna_bund_built',
      site: 'In the gap of the bund a line of stakes has been driven from side to side, and behind it a bank of new clay is rising, a basket at a time, trodden hard by a dozen villagers walking in a circle. A few dressed blocks lie ready at the foot. It is a child’s sand-dam against what the gap will carry in the rains; but it is higher than it was. (PROJECTS)',
      done: 'The gap is closed. A new length of bank, faced with dressed stone and capped with turf, joins the two ends of the old bund as if they had never been parted, with a sluice of timber and stone at its foot; and behind it the tank lies broad and blue to the trees, with more birds on it than can be counted, and the fields below are green as far as the eye goes.',
      complete: 'The breach in the Tissa bund is closed! The last basket of clay was trodden in this morning, the old monk poured the first potful of water through the new sluice with his own hands, and tonight every house in the village has a lamp before it. If the rains come, the tank of the southern kings will fill for the first time in six hundred years.',
      rewards: { xp: 900, coins: 130, rep: [['sangha', 5], ['crown', 3]], title: 'Mender of the Tissa Tank' },
    },
  ],
  events: [
    {
      id: 'ruhuna_esala', name: 'The Esala Festival of Kataragama', kind: 'festival', region: 'ruhuna',
      desc: 'For fifteen nights in the month of Esala the god of Kataragama rides out from his house on an elephant to visit his Vedda bride, and the whole south walks north to see him pass. The pilgrim road is white with bands; the kavadi-dancers spin down the street under their peacock arches; and on the last night but one a bed of embers is laid before the god’s door, and those who have vowed it walk across. A traveller learns quickly in such a crowd, where every third person has come two hundred miles on foot and wants to tell somebody about it.',
      schedule: { everyDays: 9, offset: 6, hour: 15, hours: 14 },
      start: 'Drums are beating on the River of Gems: it is Esala, the god of Kataragama rides out tonight, and a bed of embers is being laid before his door!',
      end: 'The god has gone back behind his curtain, the water has been cut in the River of Gems, and the embers before his door are grey. The Esala festival is over, and the pilgrim road is full of people walking south.',
      mods: { xp: 1.12 },
      gossip: ['They burned a whole tamarind tree for the fire-bed. It takes a day and a night to come down to coals.', 'My uncle walked the fire nine years running, and never a blister. The tenth year he had quarrelled with his brother, and would not go near it. He knew.', 'When the elephant kneels at the Vedda girl’s shrine, watch the old Vedda who stands by the door. He does not bow. He is the bride’s family.'],
    },
    {
      id: 'ruhuna_salt_harvest', name: 'The Great Raking', kind: 'competition', region: 'ruhuna',
      desc: 'When the hot wind has blown for a month without a cloud, the crust on the Great Lewaya comes all at once, a hand thick from shore to shore, and it must be off the pan before the first shower turns it back to brine. For one day the Agent of Revenue pays for salt by the basket to anybody with a back and a rake, and the headwoman of the rakers keeps the tally herself. Whoever brings in most has the white cloth, and is fed by every shed on the pan.',
      schedule: { everyDays: 6, offset: 2, hour: 7, hours: 9 },
      start: 'The crust has come on the Great Lewaya, a hand thick from shore to shore! The Agent at Hambantota is paying for every basket raked before the weather turns, and the headwoman is keeping tally.',
      end: 'The last windrow is off the Great Lewaya and under mats. The headwoman has cut her tally-stick, and the rakers are bathing their feet. The Great Raking is over.',
      score: { type: 'gather', target: 'sea_salt', mode: 'sum', label: 'measures of salt raked', region: 'ruhuna', min: 12 },
      prizes: [
        { rank: 1, coins: 420, items: [['silver_bangle', 1]], title: 'First Rake of the Lewaya', xp: 560 },
        { rank: 2, coins: 210, items: [['ruhuna_curd', 4]], xp: 320 },
        { rank: 3, coins: 110, xp: 200 },
      ],
      participation: { xp: 50 },
      mods: { gather: 1.15 },
      gossip: ['Rake with the wind at your back, and never look up. The ones who look up see how much pan is left, and lose heart.', 'My grandmother took the white cloth four years together. She had hands like a pair of mammoties.', 'One shower, and a month’s salt is soup. The headwoman can smell rain two days off; watch which way she looks.'],
    },
    {
      id: 'ruhuna_drive', name: 'The Crocodile Drive at Bundala', kind: 'hunt', region: 'ruhuna',
      desc: 'In the worst of the drought the lagoons of Bundala shrink to a few pools beside the road, and every crocodile in ten miles of water is crowded into them. Then the tavalams lose bullocks at the crossing, and now and then a driver; and the Agent of Revenue, who has salt to move, puts a price on every head for one day. The hunters come over from Palatupana, the Malays from the lines, and anybody else who thinks a crocodile is worth what the Agent thinks it is.',
      schedule: { everyDays: 7, offset: 4, hour: 13, hours: 8 },
      start: 'The lagoons of Bundala are down to pools, the crocodiles are lying three deep at the road, and the Agent of Revenue has put a price on every head taken before dark!',
      end: 'The hunters have come in off the Bundala mud, and the skins are pegged out at Palatupana in a row. The tavalams can use the crossing again. The Crocodile Drive is over.',
      score: { type: 'kill', target: 'ruhuna_lagoon_crocodile', mode: 'sum', label: 'lagoon crocodiles killed', region: 'ruhuna', min: 2 },
      spawns: [{ room: 'ruhuna_bundala', creature: 'ruhuna_lagoon_crocodile', max: 3, respawn: 240 }],
      prizes: [
        { rank: 1, coins: 460, items: [['crocodile_coat', 1]], title: 'Scourge of the Lagoons', xp: 640 },
        { rank: 2, coins: 230, items: [['ruhuna_bear_grease', 3]], xp: 380 },
        { rank: 3, coins: 120, xp: 230 },
      ],
      participation: { xp: 60 },
      gossip: ['Shoot behind the eye or do not shoot. Anywhere else, you have only told him where you are.', 'A lagoon crocodile will follow a canoe. The tank ones never do. Remember which water you are on.', 'The serjeant at Palatupana gives a fair price for the skin, and a better one if you have not put six holes in it.'],
    },
  ],
};
