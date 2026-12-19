import type { ContentPack, CreatureDef, ItemDef, NodeDef, RecipeDef, RegionDef, RoomDef } from '../../engine/types';
import { creature } from '../core/creatures';
import { food, item, mat, medicine, weapon, wear } from '../kit';
import { uvaPeople, uvaQuests } from './uva_people';

/**
 * Uva in 1802: the high south-east of the King’s country, walled off from the low lands by a scarp four thousand
 * feet high. Grass hills under a wind that never drops; a cold roof of plain and cloud forest above them; the
 * Disava’s town of Badulla in its ring of river, with the King’s granaries and his Malay guard; and below the
 * passes, the rice of Buttala and the forest that has swallowed an older kingdom. Salt comes up by bullock, and
 * wax, coffee and steel go down. It is the last country an adventurer comes to, and the least forgiving.
 */

const region: RegionDef = {
  id: 'uva', name: 'Uva, the Hills of the Wind', level: [30, 45], climate: 'hill', faction: 'kandy', infirmary: 'uva_badulla',
  desc: 'Behind a wall of rock four thousand feet high lies a country the coast has only heard of: bare hills of grass under a wind that never drops, a frozen plain on the roof of the island, furnaces that the monsoon blows, a town in a ring of river where the King keeps his surest granaries, and waterfalls behind which older kings hid what they could not bear to lose. The passes are few and steep, the nights are cold, and something in a mask of eighteen faces takes toll on the road.',
  ambient: [
    'The wind comes over the hill, lays the grass flat in a long grey wave, and lets it rise again.',
    'A cloud crosses the sun, and at once it is cold enough to make you look for your blanket.',
    'Far off, on some slope you cannot see, a line of pack-bullocks is climbing: the wooden bells reach you one note at a time.',
    'A hawk hangs over the valley without moving a feather, slides sideways, and hangs again.',
    'The smell of a grass fire comes down the wind, sweet and a little bitter.',
    'For a moment the mist lifts off a far ridge, and there is a waterfall on it that was not there before.',
  ],
};

// ─────────────────────────────── Creatures ───────────────────────────────

const creatures: CreatureDef[] = [
  creature('uva_hill_boar', 'hill boar', 30, 'aggressive', 'A boar of the wet hill forests: high in the shoulder, narrow as a plank, with a crest of black bristles down its spine and tusks that have been whetted on tree-roots until they are yellow knives. The terrace farmers build fences against it, and it goes through the fences. It has small red eyes and one idea.',
    {
      damageType: 'pierce', tags: ['beast', 'game'], tough: 1.2, armor: 4, keywords: ['boar', 'pig', 'hill boar', 'wal ura'],
      attacks: [
        { name: 'slash of the tusks', dmg: [21, 36], type: 'pierce', status: ['bleeding', 25, 0.35], msg: '{creature} jerks its head up and sideways, and a tusk opens {target} like a seam' },
        { name: 'charge', dmg: [22, 38], type: 'crush', weight: 0.6, status: ['stunned', 3, 0.2], msg: '{creature} comes through the undergrowth like a thrown log and takes {target} at the knees' },
      ],
      loot: [{ item: 'boar_tusk', qty: [1, 2] }, { item: 'boar_meat', qty: [2, 4] }], skin: [{ item: 'boar_hide', chance: 0.9 }],
    }),
  creature('uva_patana_stag', 'patana stag', 31, 'territorial', 'A sambar stag of the high plains, as big as a pony and twice as heavy in the neck, wearing his winter coat: dark, coarse and shaggy as a doormat, with a mane he can raise like a ruff. His antlers have three points each, as thick at the base as a man’s wrist. On the low ground his kind run from a snapped twig. Up here, where nothing has ever hunted him on foot but the leopard, he stands and stamps.',
    {
      damageType: 'pierce', tags: ['beast', 'game', 'deer'], tough: 1.2, keywords: ['stag', 'sambar', 'deer', 'gona', 'elk'],
      attacks: [
        { name: 'antler thrust', dmg: [22, 37], type: 'pierce', status: ['bleeding', 25, 0.3], msg: '{creature} drops his head and drives the brow-tines at {target}' },
        { name: 'kick', dmg: [20, 34], type: 'crush', weight: 0.6, status: ['stunned', 3, 0.2], msg: '{creature} rears and strikes at {target} with both forefeet' },
      ],
      loot: [{ item: 'sambar_antler', qty: [1, 2] }, { item: 'venison', qty: [2, 4] }], skin: [{ item: 'uva_stag_hide', chance: 0.9 }, { item: 'sinew', qty: [1, 3], chance: 0.8 }],
    }),
  creature('uva_rock_python', 'great rock python', 33, 'territorial', 'Eighteen feet of python, as thick through the middle as a water-pot, patterned in brown and dull gold like a dead leaf seen through running water. It lies in a loose pile with its head on top, and the head is the size of a spade. It has no poison and no need of any. A thing that swallows a deer whole does not hurry, and does not let go.',
    {
      damageType: 'crush', tags: ['beast', 'snake'], tough: 1.3, armor: 5, keywords: ['python', 'snake', 'pimbura', 'serpent'],
      attacks: [
        { name: 'bite', dmg: [23, 39], type: 'bite', status: ['bleeding', 20, 0.3], msg: '{creature} strikes with its whole forepart, and a hundred back-curved teeth fasten in {target}' },
        { name: 'coil', dmg: [24, 41], type: 'crush', weight: 0.7, status: ['stunned', 4, 0.3], msg: '{creature} throws a loop over {target}, and then another, and draws them tight' },
      ],
      skin: [{ item: 'python_skin', chance: 0.9 }],
    }),
  creature('uva_ravine_bear', 'ravine bear', 34, 'aggressive', 'A black bear of the hill ravines, bigger and thicker in the coat than the bears of the dry country, with a yellow-white crescent on its chest and forearms like a pair of bolsters. It lives on the honey of the rock-bees and the grubs in rotten timber, and comes down to the bamboo when the shoots are young. It cannot see you until you are too close, and after that it is too late to be sorry.',
    {
      damageType: 'claw', tags: ['beast'], tough: 1.3, keywords: ['bear', 'walaha', 'black bear'],
      attacks: [
        { name: 'maul', dmg: [24, 41], type: 'claw', status: ['bleeding', 25, 0.4], msg: '{creature} stands up, taller than a man, and rakes downward at the face of {target}' },
        { name: 'bite', dmg: [22, 38], type: 'bite', weight: 0.7, msg: '{creature} closes with {target} and bites whatever is nearest' },
      ],
      loot: [{ item: 'bear_claw', qty: [2, 4] }, { item: 'bear_fat', qty: [1, 2], chance: 0.8 }], skin: [{ item: 'bear_pelt', chance: 0.9 }],
    }),
  creature('uva_treasure_digger', 'treasure-digger', 34, 'territorial', 'A lean, sleepless man with earth to the elbows and a charm of rolled copper tied to each arm. He has sold a field to buy a chart, and has dug for nine months by that chart in every ruin between the hills and the sea; he no longer believes that anybody comes near his pit for any reason but the one. There is a mammoty in his hands, and a crowbar within reach, and he has stopped asking questions first.',
    {
      tags: ['human'], damageType: 'slash', coins: [60, 160], flee: 0.15, armor: 4, keywords: ['digger', 'treasure-digger', 'treasure-hunter', 'man', 'robber'],
      nocorpse: true, death: 'The treasure-digger drops what he is holding and runs for the trees, calling on a god to witness that he took nothing.',
      attacks: [
        { name: 'mammoty', dmg: [24, 41], type: 'slash', status: ['bleeding', 25, 0.3], msg: '{creature} swings his mammoty overhand at {target}, as if breaking ground' },
        { name: 'crowbar', dmg: [25, 42], type: 'crush', weight: 0.6, status: ['stunned', 3, 0.2], msg: '{creature} snatches up an iron bar and lays it across {target}' },
        { name: 'fistful of grit', dmg: [14, 24], type: 'crush', weight: 0.3, status: ['weakened', 15, 0.4], msg: '{creature} flings a fistful of grit and lime into the eyes of {target}' },
      ],
      loot: [{ item: 'uva_false_chart', chance: 0.5 }, { item: 'torch', qty: [1, 2], chance: 0.5 }, { item: 'mammoty', chance: 0.3 }, { item: 'crowbar', chance: 0.15 }, { item: 'arrack', chance: 0.3 }, { item: 'lamp_oil', chance: 0.3 }, { item: 'ancient_kahavanu', chance: 0.06 }],
    }),
  creature('uva_ghost_leopard', 'the Ghost of the Nine Peaks', 38, 'boss', 'A leopard the colour of mist. She is old, and a third larger than any cat of the low country, and so pale that the rosettes on her are no darker than the shadows of leaves on ash; one ear is split to the root, and her eyes are the green of water under a fall. For eleven years she has taken cattle, dogs and now and then a herd-boy from the terraces below, and has been seen, in all that time, by four people. She does not crouch. She stands on her rock and looks at you, and you understand that she has been watching you climb for an hour.',
    {
      article: '', damageType: 'claw', tags: ['beast', 'cat'], tough: 2.3, worth: 4, armor: 6, keywords: ['ghost', 'leopard', 'cat', 'white leopard', 'kotiya'],
      attacks: [
        { name: 'rake', dmg: [29, 49], type: 'claw', status: ['bleeding', 30, 0.45], msg: 'The Ghost comes off her rock without a sound and lays {target} open with both forepaws' },
        { name: 'pounce', dmg: [31, 52], type: 'crush', status: ['stunned', 3, 0.3], weight: 0.7, msg: 'The mist closes, and out of it the Ghost lands on {target} with her whole weight' },
        { name: 'bite at the throat', dmg: [30, 50], type: 'bite', weight: 0.5, msg: 'The Ghost gets inside the guard of {target} and bites for the throat' },
      ],
      loot: [{ item: 'uva_ghost_pelt' }, { item: 'leopard_claw', qty: [3, 5] }], nocorpse: true,
      death: 'The Ghost of the Nine Peaks gathers herself for one more spring, and does not make it. She lies down on the dry earth of her cave, quite slowly, with her head on her paws, and the green goes out of her eyes like a lamp carried into another room.',
    }),
];

// ─────────────────────────────── Items ───────────────────────────────

const items: ItemDef[] = [
  food('uva_aggala', 'ball of aggala', 0.15, 5, 20, 'A ball of roasted rice flour kneaded with kitul treacle and a great deal of black pepper, rolled hard between the palms. It keeps a month in a waist-cloth, bites back, and warms a person from the inside: the hill traveller’s bread.', { stack: 12, keywords: ['aggala', 'ball', 'sweet', 'rice ball'], plural: 'balls of aggala' }),
  food('uva_venison_curry', 'bowl of black venison curry', 0.6, 16, 36, 'Venison of the high plains, cut small and cooked almost dry with roasted pepper, goraka and a fistful of wild lemon-grass, until the gravy is black and clings. It is eaten with a mound of red hill rice, and it is the reason the tavalam men climb the pass singing.', { stack: 4, keywords: ['curry', 'venison', 'bowl', 'black curry'], plural: 'bowls of black venison curry' }),
  mat('uva_milk', 'pot of hill milk', 0.8, 3, 'A small clay pot of milk from one of the little black cattle of the terraces, still warm, with a leaf tied over the mouth. In these hills the first of the milking is not drunk; it is owed.', ['milk'], { stack: 12, keywords: ['milk', 'pot', 'hill milk', 'kiri'], plural: 'pots of hill milk' }),
  mat('uva_rath_mal', 'spray of maha rath mal', 0.1, 3, 'A twig from one of the gnarled trees of the high plain, carrying a single great truss of flowers the colour of fresh blood. The hill people call it the great red flower, and say that it blooms for the god of the Peak; they carry it down to the temples when they come from the hunting.', ['offering', 'flower'], { stack: 12, keywords: ['flower', 'flowers', 'rath mal', 'spray', 'rhododendron', 'red flower'], plural: 'sprays of maha rath mal' }),
  mat('uva_bloom_iron', 'bloom of wind-furnace iron', 3.0, 30, 'A ragged lump the size of a coconut, black, spongy, and heavier than it has any right to be: what the wind leaves at the bottom of a furnace when the charcoal is gone. It is iron and steel and cinder all in one, and must be broken, sorted and worked again before it is anything.', ['metal'], { stack: 10, keywords: ['bloom', 'iron', 'lump', 'wind iron'], plural: 'blooms of wind-furnace iron' }),
  mat('uva_wind_steel', 'cake of Uva wind-steel', 1.5, 140, 'A small flat cake of steel with a skin like grey silk, broken once across to show the grain: fine, even and bright as frost. Traders have carried such cakes from these hills to Damascus and beyond, and the swordsmiths there asked no questions about where the wind blew that made them.', ['metal'], { stack: 10, keywords: ['steel', 'cake', 'wind-steel', 'wind steel'], plural: 'cakes of Uva wind-steel' }),
  mat('uva_stag_hide', 'winter hide of a patana stag', 3.0, 55, 'The hide of a stag of the high plains, taken in the cold months: thick as a finger at the neck, with coarse dark hair that sheds rain like thatch and an underfur as soft as a cat’s. A coat of it will turn a night frost, and a good deal else.', ['hide'], { stack: 6, keywords: ['hide', 'stag hide', 'winter hide', 'skin'], plural: 'winter hides of patana stags' }),
  mat('uva_peg', 'bundle of jak-wood pegs', 0.8, 4, 'A dozen pegs of yellow jak heartwood tied with a strip of bark: each as long as a hand, split, never sawn, and shaved eight-sided with a taper a hair’s breadth to the span. Driven dry into a wet-bored hole, such a peg swells and holds for three hundred years. There is no iron in the old bridges of this country.', ['timber'], { stack: 40, keywords: ['pegs', 'peg', 'bundle', 'trenails', 'jak pegs'], plural: 'bundles of jak-wood pegs' }),
  item('uva_tally_cord', 'knotted tally-cord of the Haputale gate', 'misc', 0.2, 0, 'A cord of twisted bark fibre as long as a man, knotted from end to end: single knots, double knots, knots with a red thread worked in, knots with a splinter of bamboo through them. It is a month of the pass written down by a man who cannot write: every load that went up and every load that came down, and one or two things besides.', { bound: true, keywords: ['cord', 'tally', 'tally-cord', 'knots', 'string'] }),
  item('uva_packet', 'botanist’s packet', 'misc', 1.2, 0, 'A flat parcel of grey drying-paper between two boards, strapped with tape and sealed at the knot with a wafer: such a press as a collector of plants carries. The corner of a fern shows at one edge. It is a good deal heavier than ferns. (You could READ what is in it, if you did not mind lifting the tape.)', {
    bound: true, keywords: ['packet', 'parcel', 'press', 'specimens', 'papers'],
    read: 'You ease the tape off one corner without breaking the wafer. Ferns; a pressed orchid, labelled in Latin; more ferns. Then, between two sheets of moss, a sheet of thin paper closely written and drawn. It is a section of the Haputale pass, with heights. “Gradient 1 in 5 for 600 yards above the second stream; practicable for six-pounders with drag-ropes and forty men to a gun. Water at ½ mile, 2 miles, 3¼. Thorn gate at summit: 1 Arachchi, 9 men, 4 firelocks, none serviceable.” Under it is the Gap of Ella, drawn the same way; and under that, the road from Badulla to the Bintenne stair, with a note of the number of the Malay guard and the hour at which it is relieved. There is a fern laid over each. You put the tape back as you found it.',
  }),
  item('uva_bahirawa_mask', 'black mask of the Bahirawa', 'misc', 1.8, 0, 'A mask of light wood as long as a forearm, lacquered black, with round eyes rimmed in white, a red tongue hanging to the chin, and two cobras rearing from the brow. It is the face of the Bahirawa, the guardian of whatever lies buried: the one face that a digger of treasure sees in his sleep. The carver made it in a night, and has asked to have it back.', { bound: true, keywords: ['mask', 'bahirawa', 'black mask'] }),
  item('uva_cubit_cord', 'knotted cubit-cord', 'misc', 0.3, 0, 'A builder’s line of white cotton, waxed, with a knot at every cubit and a red thread at every fifth, wound on a peg of ebony. The cubit is the old master-builders’ own, from the elbow to the tip of the middle finger of a tall man; nine such knots would span the doorway of a temple.', { bound: true, keywords: ['cord', 'cubit-cord', 'line', 'measure', 'cubit'] }),
  item('uva_salt_pannier', 'pannier of coast salt', 'misc', 14.0, 0, 'One side of a bullock’s load: a deep basket of plaited cane lined with leaves, sewn shut over half a hundredweight of grey sea-salt from the pans of the south coast, and marked on the lid with the tavalam-master’s sign in red ochre. In the hills it is worth four times what it cost at the sea, which is why anybody carries it up at all.', { bound: true, keywords: ['pannier', 'salt', 'basket', 'load'] }),
  item('uva_coffee_bale', 'bale of hill coffee', 'misc', 10.0, 0, 'A bale of coffee berries dried in the husk, sewn into matting and corded: the pickings of the village gardens round Badulla, where the bush grows half wild along the fences and nobody troubles to prune it. The Moors carry it down to the coast, and the ships carry it to people who have never heard of Uva.', { bound: true, keywords: ['bale', 'coffee', 'load', 'matting'] }),
  item('uva_captains_book', 'pocket-book of the Demon King', 'book', 0.3, 0, 'A soldier’s pocket-book in a cover of black oilcloth, the pages grey with handling and written in a small, upright Dutch hand that grows shakier towards the end. It has been kept for a very long time by a man with nobody to talk to. (You could READ it.)', {
    bound: true, unique: true, article: 'the', tags: ['book'], keywords: ['book', 'pocket-book', 'pocketbook', 'journal', 'diary'],
    read: 'Most of it is accounts: salt, cloth, powder, shares paid out to “my devils”, in a book-keeper’s columns. The first page says: “Joost Lammers, corporal, of Rotterdam. Left the colours on the retreat from Candia, February 1765. God forgive me; the Company never will.” Then, years on: “The hill people fear nothing with a face and everything with a mask. I have taken the greatest in the province out of a dancer’s hut; it has eighteen faces on its crown.” And on the last leaves, written many times over, crossed out and written again, four lines that he has put into Dutch from some Sinhalese verse, with the Sinhalese beside them in a different ink: “Where the water smokes, the kings laid down their crown. — The river is the door; go in beneath its right hand, when the sun stands over the gap. — She of the seven hoods keeps the threshold; she drinks white, and is spoken to. — Ask one thing. Take one thing.” Beneath, in the shaky hand: “Thirty years I have known where. I have stood at that water forty times. I have never dared the milk-woman’s eye, nor the other.”',
  }),
  item('uva_false_chart', 'treasure chart', 'book', 0.05, 8, 'A strip of palm-leaf, artfully smoked and frayed to look old, scratched with a plan of some ruin, a snake, a pot, and a great many arrows. Every digger of treasure between the hills and the sea has bought one like it from a man who was leaving the district that evening.', {
    tags: ['curio'], keywords: ['chart', 'treasure chart', 'leaf', 'plan', 'map'],
    read: 'The writing says: “From the stone with the thunderbolt, nine paces toward the rising sun; where the naga looks, dig to the depth of a man; there lie seven pots of gold of the Maha Raja, and the Bahirawa sleeps on the seventh.” The same hand has drawn the same snake on every chart you have seen, and has never yet drawn the same ruin twice.',
  }),
  item('uva_gorget', 'silver gorget of the Company', 'treasure', 0.2, 420, 'A crescent of silver, such as an officer wears at his throat on parade, engraved with the interlaced letters of the Dutch East India Company and, under them, the arms of the Chamber of Rotterdam. It was never a corporal’s. Whoever owned it first did not give it up willingly.', { tags: ['treasure', 'silver', 'curio'], keywords: ['gorget', 'crescent', 'silver gorget'] }),
  item('uva_ghost_pelt', 'pelt of the Ghost', 'misc', 4.0, 0, 'The skin of the great pale leopard of the nine peaks, taken off whole: ash-grey, long in the fur, the rosettes on it faint as watermarks, and one ear split. Folded, it is a load. Shaken out, it is longer than a tall man with his arms raised. The huntsman of the high plain will not believe it until he has it in his hands.', { bound: true, keywords: ['pelt', 'skin', 'ghost', 'leopard skin'] }),
  item('uva_kings_casket', 'casket of the dead kings', 'treasure', 3.5, 0, 'A casket of black wood about the size of a loaf, bound at every edge with gold and closed with a clasp in the shape of two geese. It is not locked. Inside, on a cushion that falls to dust as you look, lie a narrow circlet of gold set with nine stones, such as a prince of the old southern kingdom was crowned with; a seal of rock-crystal cut with a lion; and a leaf of beaten gold, rolled, on which the last of that line has written who he was, and that he had no heir. It has been behind a waterfall, under a cobra, for five hundred years. Whoever carries it out will have to say where it goes.', { bound: true, unique: true, article: 'the', keywords: ['casket', 'box', 'crown', 'circlet', 'kings'] }),
  medicine('uva_naga_draught', 'vial of naga-root draught', 0.2, 110, { verb: 'drink', heal: 55, cures: ['poison', 'weakened'], status: ['mending', 300], msg: 'You swallow it. It is as bitter as a curse, and it goes through you like cold water through a dusty pipe; where the poison was, there is presently only a tingling.' },
    'A horn vial of black liquor, stopped with wax: iramusu root and wild honey boiled down with the scraped fang of a cobra, in the old belief that the hurt and the cure are cousins. The physician of Badulla makes it for the honey-hunters and for anybody with business where the great snakes are.', { stack: 6, level: 32, keywords: ['draught', 'vial', 'naga-root', 'antidote'], plural: 'vials of naga-root draught' }),
  wear('uva_cumbly', 'hill cumbly', 'shoulder', 0, 1.8, 70, 'A blanket of coarse dark wool, a fathom long, worn over the head and shoulders like a hood and held at the throat with a thorn: what every bullock-driver and gate-watcher in the hills lives inside from dusk to sunrise. It smells of smoke and of its last owner, and it is the difference between a cold night and a dangerous one.', { tags: ['warm'], keywords: ['cumbly', 'blanket', 'kambili', 'wool'], plural: 'hill cumblies' }),
  wear('uva_bear_leggings', 'bear-hide leggings', 'legs', 8, 3.2, 3900, 'Leggings cut from the pelt of a ravine bear, fur inward, laced with sinew from ankle to hip and soled under the instep with a second thickness. The huntsmen of the high plain wear them in the frost and in the bamboo, and say that there is nothing on the mountain that bites through them except another bear.', { level: 35, tags: ['warm'], keywords: ['leggings', 'bear-hide', 'bearskin leggings'], plural: 'pairs of bear-hide leggings', article: 'a pair of' }),
  wear('uva_ghost_mantle', 'mantle of the Ghost', 'outer', 11, 4.0, 5600, 'The pelt of the pale leopard of the nine peaks, dressed soft by the huntsmen’s women and lined with dark wool, with the mask drawn up for a hood and the split ear left as it was. In mist it is nearly the colour of the air. Whoever wears it finds that cattle shift and stamp when they pass, and that they have begun, without meaning to, to walk more quietly.', { level: 38, unique: true, article: 'the', armor: { defense: 11, resist: { claw: 0.15, bite: 0.15 } }, tags: ['warm'], bonus: { agility: 1, perception: 1 }, skillBonus: { stealth: 4 }, keywords: ['mantle', 'cloak', 'pelt', 'ghost', 'leopard-skin'] }),
  wear('uva_gold_sura', 'golden sura of Muthiyangana', 'neck', 0, 0.1, 5200, 'A cylinder of beaten gold no longer than a finger-joint, capped at both ends and worn on a cord at the throat. Inside it is a strip of copper as thin as a leaf, on which the chief monk of Muthiyangana has cut, with his own hand, the words that are chanted through the night for the protection of a house. It is given, not sold; and he has given three in his life.', { level: 40, unique: true, article: 'the', bonus: { willpower: 2, endurance: 1, luck: 1 }, skillBonus: { lore: 3 }, keywords: ['sura', 'amulet', 'charm', 'cylinder', 'golden sura'] }),
  weapon('uva_patana_spear', 'broad-bladed Uva spear', 'polearms', [15, 31], 'pierce', 3.2, 2.6, 4300, 'A spear of the hill hunters: seven feet of seasoned kitul, black and heavy, with a blade of wind-steel as long as a forearm and as broad as a hand, and a cross-bar lashed below it so that what is spitted cannot come up the shaft. It was made for boar in bamboo, where there is no room to miss.', { level: 33, w: { parry: 2 }, keywords: ['spear', 'uva spear', 'boar spear', 'broad spear'] }),
  weapon('uva_steel_kastane', 'wind-steel kastane', 'blades', [15, 29], 'slash', 2.9, 1.4, 4800, 'A short curved sword in the Kandyan fashion, forged from three cakes of the steel that the monsoon makes on the ridges of Uva. The blade is plain, grey and faintly rippled, like sand under shallow water; the hilt is of horn and brass with a lion’s head no bigger than a walnut. It has none of the gilding of a courtier’s kastane, and it will cut one in two.', { level: 34, w: { accuracy: 3 }, keywords: ['kastane', 'sword', 'wind-steel', 'steel kastane'] }),
  item('uva_war_shield', 'lacquered war-shield of Uva', 'armor', 4.6, 4600, 'A round shield of sambar hide in five thicknesses, pressed over a mould, lacquered red and black in rings, and rimmed and bossed with wind-steel. The King’s levies of Uva carried such shields down the passes in his grandfather’s wars; this one has a notch in the rim that the lacquer was laid over afterwards, so as not to hide it.', { armor: { defense: 10, shield: true }, quality: true, tags: ['shield'], level: 35, keywords: ['shield', 'war-shield', 'target', 'lacquered shield'] }),
];

// ─────────────────────────────── Rooms ───────────────────────────────

const rooms: RoomDef[] = [
  // ─────────────────────────────── The pass and the roof of the island ───────────────────────────────
  {
    id: 'uva_haputale_pass', region: 'uva', title: 'The Head of the Haputale Pass', terrain: 'mountain', flags: ['safe'], stations: ['fire'], xy: [0, 0],
    ambient: ['The wind comes through the notch with a noise like a river, and the thorn hurdle shivers on its pole.', 'A string of bullocks comes over the lip of the pass one at a time, blowing, each with its head on the rump of the one before.', 'Far below, the shadow of a cloud crosses the whole of the low country in the time it takes to draw six breaths.'],
    desc: 'The road from the low country ends its climb in a notch of the ridge no wider than a cart, and there the world is cut in two. Behind and below, four thousand feet of forest fall away to a plain that goes on, flat and blue, until it stops being land: on a clear morning the sea is a bright line at the edge of it, and the salt-pans of the south coast wink like dropped coins. Ahead lies another country altogether: bare rounded hills of grass rolling north and east under a cold wind, with a wood in every fold and smoke standing up from villages you cannot see. A thorn hurdle closes the notch, with a watch-hut on posts beside it and a long string of knots hanging from the eave. A fire of logs burns in the lee of a rock, and an old woman sits by it among folded blankets. The road goes on east into the grass hills. A path climbs north along the spine of the ridge, into cloud. The pass goes down west.',
    descNight: 'The notch is a gap of stars between two black shoulders, and the wind comes through it like water through a sluice. All the low country is dark; far down in it one fire burns, no bigger than a spark, where some tavalam has halted on the climb. The watch-fire under the rock throws the shadow of the thorn hurdle across the road. East is the road; north, the ridge path; west and down, the pass.',
    exits: {
      east: { to: 'uva_patanas', stamina: 7 },
      north: { to: 'uva_idalgashinna', stamina: 10 },
    },
    details: {
      hurdle: 'Three hurdles of thorn on a pole, swung by one man. It marks the place where the King’s country begins without any argument: below it a person is a traveller, and above it a person is counted.',
      'watch-hut': 'A platform on four posts, roofed with grass and walled on the windward side with mats. From the eave hangs the tally: a cord on which every load that crosses the pass is tied as a knot, one kind for salt, one for cloth, one for iron, one for a stranger.',
      view: 'South and west, nothing stands between you and the sea but air. The foothills go down in blue folds; a river shines and is lost; the plain beyond is the colour of a dove’s breast. People who have lived all their lives on that plain stop here, at the top of the climb, and look back at it as if they had never seen it before.',
      fire: 'Logs as thick as a thigh, laid like the spokes of a wheel and pushed inward as they burn. The wood is a twisted hill timber, red at the heart, that burns slowly and smells of resin. Everybody who comes over the pass goes straight to it without being asked.',
    },
    nodes: ['deadfall', 'maana_grass'],
    discover: ['The head of the Haputale pass', 130],
  },
  {
    id: 'uva_idalgashinna', region: 'uva', title: 'The Ridge in the Cloud', terrain: 'forest', xy: [0, 1],
    ambient: ['Water drips from the beards of lichen, though no rain is falling.', 'A troop of shaggy black monkeys with grey whiskers goes through the tree-tops overhead, and one of them looks down at you and booms like a drum.', 'The mist parts along the ridge for the length of a bowshot, shows you where the edge is, and closes again.'],
    desc: 'North of the pass the ridge narrows to a blade, and the path runs along the edge of it through a forest that lives in cloud. The trees are low, twisted and flat-topped, as if a hand had been pressed down on them; every branch is sleeved in moss and hung with grey lichen, and orchids sit in the forks like small pale birds. On the left hand the ground simply ceases, and the mist comes up out of the gulf in slow columns. On the right it slopes away into a dark wood of tree-ferns where water is running. Nothing here is ever dry. The path is plain enough, for the King’s messengers use it and so do the deer; and in the black mud of it, over the prints of the deer, there are the prints of a cat with a foot as broad as your hand. The pass lies south. Northward the trees thin towards open ground and a paler light.',
    descNight: 'Cloud and darkness together: you can see the wet trunk beside you, and the next, and nothing else in the world. The lichen drips. Something coughs twice, a good way down the slope, with a sound like a saw drawn through a plank, and every frog on the ridge stops singing. South is the pass; north, the open ground.',
    exits: {
      south: { to: 'uva_haputale_pass', stamina: 9 },
      north: { to: 'uva_camp', stamina: 10 },
    },
    details: {
      moss: 'A hand deep on every bough, green as a parrot and full of water as a sponge. Small ferns grow out of it, and out of the ferns smaller ferns.',
      gulf: 'You go to the edge on your hands and knees, which is the only way anybody should. There is cloud below you, lit from above like a floor of wool; and where it tears, a long way down through the tear, the dark green of forest going on falling.',
      prints: 'Four toes and a broad pad, no claws showing. They are a day old in some places and an hour old in others, and they go the way you are going.',
    },
    nodes: ['orchid_branch', 'cardamom_thicket', 'medicinal_grove', 'timber_trees', 'deadfall'],
    spawns: [{ creature: 'mountain_leopard', max: 1, respawn: 600 }, { creature: 'uva_ravine_bear', max: 1, respawn: 700, chance: 0.5 }, { creature: 'giant_squirrel', max: 2, respawn: 300 }],
    discover: ['The ridge in the cloud', 120],
  },
  {
    id: 'uva_camp', region: 'uva', title: 'The Huntsmen’s Fire on the Great Plain', terrain: 'plain', flags: ['safe', 'campable'], stations: ['fire', 'tanning_vat'], xy: [0, 2],
    ambient: ['A lean brindled dog gets up, turns round twice, and lies down again with its nose nearer the fire.', 'One of the huntsmen turns the strips of meat on the rack, without hurry, and the smoke changes its smell.', 'Out on the plain a stag belling answers another, a mile apart, like two men shouting across a river.'],
    desc: 'Where the cloud forest ends, the land opens all at once into a plain of tawny grass set about with dark woods: the roof of the island, so high that the air has an edge to it and your breath shows at noon. At the meeting of two streams, in the lee of the last trees, the Disava’s huntsmen keep a fire that has not been out, they say, in forty years. Round it stand a long hut of sods roofed with grass, racks of black meat drying in the smoke, a row of hides pegged hair-down on the turf, and a trough hollowed from a log in which more hides are steeping. Nobody lives up here; the cold sees to that. But the King’s storehouses want venison, and the huntsmen come up by turns to take it. The plain runs on north, mile after mile. The ridge path goes back south into the trees.',
    descNight: 'The fire is the only warm thing between here and the stars, which are very many and very close. The grass round the camp is stiff and grey; by morning it will be white. The huntsmen sleep with their feet to the logs and their dogs on their feet. North lies the plain; south, the black edge of the forest.',
    exits: {
      south: { to: 'uva_idalgashinna', stamina: 10 },
      north: { to: 'uva_maha_eliya', stamina: 7 },
    },
    details: {
      hut: 'Walls of cut turf as thick as a man’s arm is long, a roof of plain-grass weighted with stones, and a door of hide. Inside there is room for eight to lie down and for nobody to stand up. It is the only house within a day’s walk, and it is not properly a house.',
      racks: 'Frames of green sticks over a smudge-fire, hung with venison cut in strips as long as a belt. In three days of smoke and frost it dries as hard as a board and as black as a hoof; and then it will go down the passes on a carrying-pole to the King’s stores and keep a year.',
      trough: 'A log of red timber hollowed with fire and adze, full of a brown liquor of bark and nuts in which stag-hides are soaking. It smells like a tanner’s yard, in a place where there is nothing else to smell but grass.',
    },
    nodes: ['deadfall', 'herb_patch'],
    discover: ['The huntsmen’s fire on the Great Plain', 130],
  },
  {
    id: 'uva_maha_eliya', region: 'uva', title: 'Maha Eliya, the Great Open Plain', terrain: 'plain', flags: ['campable', 'water'], fish: 'hill_stream', xy: [0, 3],
    ambient: ['A whole herd lifts its heads at once to look at you, forty pairs of ears like leaves, and after a while goes back to grazing.', 'The stream runs brown and clear over white gravel, and a small spotted fish holds itself in the current like a compass needle.', 'The wind goes across the plain in visible waves, and nothing on it is taller than the grass except you.'],
    desc: 'Grass, and sky, and a silence with a wind in it. The plain lies open for miles between low wooded hills: a rolling sea of coarse tussocks, tawny where the frost has burned it and bog-green in the hollows, with a clear brown stream winding through it in loops, and here and there a single twisted tree that in its season is covered from top to bottom in flowers the colour of blood. Great deer graze it like cattle, and their paths are trodden a foot deep in the turf. There is no house, no field, no smoke. The hill people call it the Great Open Plain and come here only to hunt; they say that it belongs to the god of the Peak, whose shoulder shows above the hills to the west. The huntsmen’s camp is south. Westward the ground rises a little, towards a line where it seems to end.',
    descNight: 'The plain is grey under the stars, and the frost is coming down on it: you can hear the grass stiffen. The deer have gone into the woods. Now and then something else comes out of them, low and long, and crosses the open ground without hurry, pausing to look at your light. South is the camp. West, the ground rises towards the edge.',
    exits: {
      south: { to: 'uva_camp', stamina: 7 },
      west: { to: 'uva_worlds_end', stamina: 9 },
    },
    details: {
      stream: 'No wider than a jump and no deeper than a knee, cold enough to make your teeth ache, and so clear that you can count the pebbles. It rises on this plain; and a few miles on, the huntsmen say, it goes over the edge of the world and becomes somebody else’s river.',
      paths: 'Trenches a foot deep and a foot wide, worn through the turf to the black peat by hoofs that have used the same line for longer than there have been people to notice. They all lead, sooner or later, to water.',
      frost: 'In the hollows, where the sun comes late, every blade carries a rim of white until the middle of the morning. Men of the coast, shown it for the first time, have been known to put it in their mouths to see what it is.',
    },
    fixtures: [
      { id: 'cairn', item: 'stone_cist', name: 'huntsmen’s cairn', desc: 'A heap of flat stones no higher than a knee, at the foot of one of the red-flowering trees. One slab lifts. Under it the huntsmen leave, for whoever is caught on the plain by weather, what a person caught by weather wants; and custom says that you put something back.', hidden: 17, open: true,
        contents: [{ item: 'dried_venison', qty: [1, 3], chance: 0.8 }, { item: 'uva_aggala', qty: [2, 4], chance: 0.8 }, { item: 'tinderbox', chance: 0.4 }, { item: 'torch', qty: [1, 2], chance: 0.6 }, { item: 'ginger_warmer', chance: 0.5 }, { item: 'iron_arrow', qty: [3, 8], chance: 0.4 }, { item: 'uva_cumbly', chance: 0.2 }],
        restock: 21600 },
    ],
    nodes: ['uva_rath_mal_tree', 'maana_grass', 'herb_patch', 'berry_bushes'],
    spawns: [
      { creature: 'uva_patana_stag', max: 2, respawn: 420 },
      { creature: 'mountain_leopard', max: 1, respawn: 900, if: { time: ['dusk', 'night'] } },
      { creature: 'hare', max: 2, respawn: 240 },
    ],
    discover: ['Maha Eliya, the Great Open Plain', 150],
  },
  {
    id: 'uva_worlds_end', region: 'uva', title: 'The Lip of the World', terrain: 'mountain', flags: ['nocamp'], xy: [-1, 3],
    ambient: ['A swift goes past your ear with a rip like tearing cloth and drops over the edge.', 'Mist comes up the wall in a slow white breath, hangs level with your feet, and sinks again.', 'A pebble shifts under your boot and goes over. You listen. Nothing comes back.'],
    desc: 'The plain does not slope down to its end. It stops. One step is turf, and the next is nothing at all: you are standing on the rim of a wall of grey rock four thousand feet high. Below your feet a hawk is circling, small as a fly; below the hawk there are tree-tops like moss; and below those the foothills go down in folds to the plain of the south, with its rivers, and at the very edge of sight a line of light that is the sea. That is at dawn. By the middle of the morning the mist has come up the wall like milk rising in a pot, and a person stands here on the shore of a white sea with nothing in it. The huntsmen say that the rock-bees hang their combs under the overhang, and that the men who go down for them on ropes of cane go at night, because by day they would be able to see. The plain lies east.',
    descNight: 'An edge; and beyond it a darkness that is a different darkness from the sky, deeper, with a wind coming up out of it that smells of warm leaves. Very far down there are two or three points of light that are villages. The plain lies east.',
    exits: { east: { to: 'uva_maha_eliya', stamina: 9 } },
    details: {
      wall: 'It goes down, and then, where you had supposed it must end, it goes down again. There are ledges on it with whole trees growing, and they look like tufts of parsley.',
      overhang: 'Lying flat, with your head over the edge, you can see them: black half-moons of comb as long as a door, a dozen in a row under the lip of the rock, each with a skin of living bees that ripples like the coat of an animal.',
    },
    features: [
      { id: 'edge', name: 'edge of the drop', keywords: ['edge', 'drop', 'rim', 'view', 'dawn', 'sea'],
        desc: 'The turf ends as if cut with a knife. The huntsmen say that there is one hour to stand here: first light, when the wall is clear to its foot and the low country lies open to the sea. (At dawn, you could WATCH from the edge.)',
        actions: [
          { verbs: ['watch', 'sight'], if: { time: 'dawn' }, else: 'You stand at the rim and look. There is the mist, or the dark; the gulf is keeping itself to itself. The huntsmen have told you when: at dawn, before the cloud comes up the wall.', once: true, done: 'You have seen it once, in the one hour it can be seen. It is in your head now, and will not come out.',
            do: [
              { msg: 'The light comes from behind you, over the plain, and goes out past your shoulders into the gulf. First the wall turns from grey to rose. Then, far down, the forest takes colour, ridge after ridge, and the rivers light one at a time like wicks. Then the whole of the south is there: sixty miles of it, every tank a coin of silver, the smoke of a hundred villages standing straight up in the stillness, and beyond the last of the land a band of pale fire that is the sea, with one sail on it no bigger than a grain of rice. You can see three kingdoms’ worth of country and not one person. You stay until the first wisp of mist comes curling up the rock; and by then your feet are numb, and you have not noticed.', roomMsg: '{name} stands at the very edge of the drop as the dawn comes up, and does not move for a long time.' },
              { discover: ['uva_worlds_end_dawn', 'Dawn from the Lip of the World', 240] }, { status: ['inspired', 3600] },
            ] },
        ] },
    ],
    nodes: ['bee_rock', 'orchid_branch'],
    spawns: [{ creature: 'uva_patana_stag', max: 1, respawn: 500 }],
    discover: ['The Lip of the World', 180],
  },
  // ─────────────────────────────── The grass hills ───────────────────────────────
  {
    id: 'uva_patanas', region: 'uva', title: 'The Grass Hills', terrain: 'plain', xy: [1, 0],
    ambient: ['A line of fire creeps along the flank of a far hill, with a boy walking beside it carrying a green branch.', 'The road dips into a wood, fords a stream on six stones, and climbs out into the wind again.', 'A lark goes up out of the grass, singing, until it is a speck, and then until it is nothing.'],
    desc: 'East of the pass the road runs out over the patanas: hill after bare hill of waist-high grass, rounded like the backs of sleeping cattle, gold where the sun is and grey where a cloud-shadow slides. The wind never leaves off. Every hollow holds a strip of black forest with a stream in it, and the road dips into each, fords, and climbs again. The grass is burned off in the dry months to make young feed, so that there is always one hill somewhere smoking; and where the fire has passed, the ground is strewn with lumps of rusty stone as heavy as shot, which the people of the iron village gather into baskets. Tracks leave the road on both hands. One goes north up a long spur, towards a ridge where thin smoke streams sideways from a row of low clay chimneys. One drops south into a gully choked with trees. The road itself goes on east; the pass is west.',
    descNight: 'The hills are black swells against a sky full of stars, and the grass hisses. On one of them a grass fire is burning in a thin red line, like a crack in the dark. The road is a paler streak that dips and is lost and comes again; and it is not empty. Men who have deserted three armies take toll on it after sunset, of anybody without the wit to have stopped at the pass. East is the road; west, the pass; north, the spur; south, the gully.',
    exits: {
      west: { to: 'uva_haputale_pass', stamina: 7 },
      east: { to: 'uva_dowa', stamina: 8 },
      north: { to: 'uva_yakadagama', stamina: 7 },
      south: { to: 'uva_hollow', stamina: 6, msg: 'The track drops out of the wind into the trees. A strip of red rag is tied to a branch where it enters the gully, and under it somebody has set a row of white pebbles across the path: the mark, in this country, for a place where the headman’s word is not carried.' },
    },
    details: {
      grass: 'Maana: coarse, sharp-edged and taller than a child, growing in tussocks that turn the ankle. Cattle will eat it only when it is young, which is why it is burned.',
      stone: 'Brown and knobbed like a potato, with a skin of rust, and so heavy for its size that you weigh it twice in your hand. Broken, it is the colour of a liver. This is what the furnaces on the ridge eat.',
      spur: 'A long bare shoulder climbing north to a ridge that faces straight into the weather. Along the crest, even from here, you can see a row of small humped shapes with smoke blowing flat from every one.',
    },
    nodes: ['iron_outcrop', 'maana_grass', 'herb_patch', 'deadfall'],
    spawns: [
      { creature: 'uva_hill_boar', max: 1, respawn: 900 },
      { creature: 'renegade', max: 2, respawn: 600, if: { time: ['dusk', 'night'] } },
      { creature: 'hare', max: 2, respawn: 240 },
    ],
    discover: ['The grass hills of Uva', 110],
  },
  {
    id: 'uva_hollow', region: 'uva', title: 'The Gold-Washers’ Gully', terrain: 'river', flags: ['pvp', 'water'], fish: 'hill_stream', xy: [1, -1],
    ambient: ['Somebody swirls a wooden pan, tilts it to the light, and tips the gravel back into the stream without a word.', 'Two men at the gaming-mat stop throwing the shells and watch you until you have passed.', 'A bottle breaks somewhere up the bank, and nobody turns to look.'],
    desc: 'The track drops out of the wind into a steep gully full of trees, where a stream comes down over shelves of rock into a string of brown pools. The gravel of those pools carries gold: not much, a few grains to the basket, but enough that the bed has been turned over from end to end, and the banks are a honeycomb of old pits with ferns growing in them. No village owns this water. The Disava’s men do not come down here, since nothing in it pays a tax; and so it has become the place where everybody goes whom the villages will not keep. There are huts of branches under the bank, a gaming-mat pegged to the ground, and a smell of arrack. People wash gravel with one eye on the pan and the other on their neighbour. (No law runs in this gully: here any traveller may be set upon by any other.) The track climbs back north to the grass.',
    descNight: 'Three or four fires burn under the bank, each with its own small ring of faces, and no ring speaks to another. The stream is loud in the dark. Somebody is laughing, steadily, at nothing. (No law runs in this gully: here any traveller may be set upon by any other.) The track climbs north.',
    exits: { north: { to: 'uva_patanas', stamina: 8 } },
    details: {
      pits: 'Holes sunk in the bank to the depth of a man, each with its heap of washed stones beside it. Most were abandoned the week they were dug. One or two have a hurdle over the mouth and a charm of thorns hung on it, which means that somebody found colour there and has gone to borrow a bigger basket.',
      mat: 'A square of reed matting pegged at the corners, with a board for the game of the six cowries scratched on a flat stone beside it. The stakes are gold dust, measured in a quill.',
      huts: 'Lean-tos of branches and plantain leaf that would not keep a hen dry. Nobody here means to stay; several have been not meaning to for ten years.',
    },
    fixtures: [
      { id: 'cache', item: 'hollow_tree', name: 'hollow kitul stump', desc: 'The stump of a kitul palm, rotted out in the middle and capped with a flat stone that looks as if it had fallen there. Somebody in this gully trusts nobody, and has been using it for a strong-box.', hidden: 18, open: true,
        contents: [{ item: 'gold_nugget', chance: 0.3 }, { item: 'arrack', qty: [1, 2], chance: 0.7 }, { item: 'silver_ducatoon', qty: [1, 2], chance: 0.4 }, { item: 'voc_duit', qty: [6, 18] }, { item: 'fine_cartridge', qty: [2, 5], chance: 0.5 }, { item: 'cowrie_shells', qty: [3, 6], chance: 0.6 }, { item: 'gold_ring', chance: 0.1 }],
        restock: 18000 },
    ],
    nodes: ['gold_stream', 'gravel_bar', 'deadfall'],
    spawns: [{ creature: 'renegade', max: 2, respawn: 600 }],
    discover: ['The gold-washers’ gully', 120],
  },
  {
    id: 'uva_yakadagama', region: 'uva', title: 'The Ridge of the Wind Furnaces', terrain: 'village', flags: ['safe'], stations: ['forge', 'fire', 'well'], xy: [1, 1],
    ambient: ['The wind comes over the crest, and every furnace in the row gives out a low steady note, like a man blowing across the mouth of a jar.', 'Two hammers in the smithy keep time, the heavy one and the light one, and then stop together.', 'A woman tips a basket of rusty stone on to the heap and goes back down the spur for another without straightening her back.'],
    desc: 'The spur climbs to a bare ridge that faces straight into the south-west, and along its crest, where the wind comes over like a river over a weir, stands a row of low furnaces built of clay: each no higher than a man’s chest, long-backed and open-fronted, with a line of clay pipes set in the front wall like the holes of a flute. No bellows serve them. In the months of the great wind they are charged with charcoal and the rusty stone of the grass hills, lit, and left to the weather; and the wind does the blowing, day and night, until a fist of steel sits in the ash. Below the crest, out of the weather, is the village that lives by them: a dozen houses, a charcoal-yard, a heap of ore, and a smithy with a roof black inside and out. The smiths of this ridge have paid their dues to the King in blades for longer than his line has reigned. The spur goes back down south to the grass hills.',
    descNight: 'The furnaces are a row of red mouths along the crest, each breathing out a tongue of blue flame that the wind lays flat. They light the underside of their own smoke. A man walks the line with a long rod, looking into every one in turn, and you can see his face only when he bends. The village below is dark. The spur goes down south.',
    exits: { south: { to: 'uva_patanas', stamina: 7 } },
    details: {
      furnaces: 'Built new each season on the old footings, of clay tempered with rice-husk. The back wall is the hill; the front is a curtain of clay as thin as a pot, pierced by the pipes; and the wind, striking the ridge, is drawn over the top so hard that it sucks air in through every pipe at once. A furnace with a man at the bellows makes iron. These make steel, and nobody on the ridge can tell you why; only how.',
      pipes: 'Tubes of baked clay as long as a forearm, a dozen to a furnace, set sloping downward through the front wall. Their inner ends are glazed green and run like candle-wax. They are broken out with the bloom and made again each time.',
      heap: 'A mound of the rusty stone from the grass hills, sorted by women who break each lump with a hammer and throw away two in three.',
      smithy: 'A long shed open down one side, with three hearths, an anvil that is a block of iron set in a tree-stump, and racks along the back wall where blades hang by the tang: billhooks, axe-heads, mammoty blades, spear-heads, and in a place by themselves a few longer things wrapped in oiled cloth.',
    },
    nodes: ['iron_outcrop'],
    discover: ['The wind furnaces of Uva', 150],
  },
  {
    id: 'uva_dowa', region: 'uva', title: 'The Rock Temple of Dowa', terrain: 'mountain', flags: ['safe', 'sacred', 'nocamp'], xy: [2, 0],
    ambient: ['A drop of lime-wash falls from the scaffold inside the shrine and makes a white star on the floor.', 'The stream talks among its boulders, and under the sound of it a voice is chanting, very low, in the cave.', 'A kingfisher sits on the knee of the unfinished figure, where the stone is still rough, and looks at the water.'],
    desc: 'The road dips into a ravine where a stream runs loud among boulders, and on the far bank a cliff of grey rock leans out over a terrace. Into the face of that cliff a figure has been cut, and left: a Buddha standing as high as six men, the head and shoulders finished and calm, the robe begun in a few long lines, and below the waist nothing but the rough rock with the marks of the chisels still on it, as if the sculptor had put down his mallet to eat and never come back. The people say that he did exactly that, on the day the king who had hidden here went home to his throne. Under the lean of the cliff a cave has been walled and roofed for a shrine; its doorway is bright with new colour, and from inside come the smell of lamp-smoke and the smell of wet plaster. The road climbs out of the ravine west to the grass hills, and east towards a gap in the mountains.',
    descNight: 'The ravine is full of the noise of water. A lamp burns inside the shrine and throws the shape of the doorway out across the terrace; above it the great unfinished figure is only a paler place on the cliff, with a star resting on its shoulder. The road goes west and east.',
    exits: {
      west: { to: 'uva_patanas', stamina: 8 },
      east: { to: 'uva_ella_gap', stamina: 8 },
      in: { to: 'uva_kings_tunnel', if: { flag: 'uva_dowa_open' }, hidden: true, stamina: 6,
        msg: 'You stoop under the five hoods and go in. The passage is the height of a man and the width of his shoulders, and after the first turn there is no light in it but what you have brought.' },
    },
    details: {
      shrine: 'A cave no deeper than a room, closed in front with a wall and a tiled porch. Every hand’s breadth of the rock inside has been plastered and painted: rows of seated Buddhas, the lives of the Bodhisattva in strips like a story told along a fence, gods with bows, a border of geese. Half of it is black with five hundred years of lamp-smoke, and half is new, wet and brilliant; a scaffold of bamboo stands between the two.',
      scaffold: 'Three bamboo poles and a plank, with pots of colour on the plank: red from a burnt earth, yellow from a gum, white from a clay, black from lamp-soot, and a green that the painter makes himself and will not explain.',
      chisel: 'The marks run in slanting rows across the lower half of the figure, each the width of a thumb. The last row stops in the middle of a stroke.',
    },
    features: [
      { id: 'image', name: 'unfinished Buddha', keywords: ['buddha', 'image', 'figure', 'statue', 'unfinished'],
        desc: 'The face is done: the long ears, the lowered eyes, a mouth that has just finished smiling. The right hand is raised and done. Below it the robe is three lines and an intention, and below that there is only the cliff. You find that you go on looking at the part that is not there. (You could BOW to it.)',
        actions: [
          { verbs: ['bow', 'kneel'], cooldown: 1800,
            do: [{ msg: 'You put your hands together and bow to the figure in the cliff. The painter-monk, passing behind you with a pot of colour, says without stopping: “People ask why it was never finished. I tell them that it was. That is what he looks like to most of us: clear above, and below, the work still to do.”', status: ['blessed', 1800] }] },
        ] },
      { id: 'verse', name: 'lines on the lintel', keywords: ['lintel', 'lines', 'verse', 'writing', 'letters', 'inscription'],
        desc: 'Over the low doorway at the back of the shrine, where the painter has been washing off the soot, four lines of writing have come up out of the black: small, square, and very old. (You could READ them.)',
        read: 'The painter-monk reads them for you, slowly, as a man reads a hand older than his own: “The king who lay hidden went out by the naga’s mouth. — The naga has five hoods, and each looks its own way. — Touch the eye of the hood that looks upon the king; then the eye of the hood that looks upon the door; then the eye of the hood that looks upon you. — The rest keep faith by looking elsewhere.” He scratches his shaven head with the handle of his brush. “That is what it says. I have painted those five hoods for thirty years and never thought to ask them where they were looking.”' },
      { id: 'naga', name: 'five-hooded cobra', keywords: ['cobra', 'naga', 'hoods', 'hood', 'snake', 'doorway', 'first', 'second', 'third', 'fourth', 'fifth', 'eye', 'eyes'],
        desc: [
          { if: { flag: 'uva_dowa_open' }, text: 'The great cobra is painted round a doorway that is a doorway again: the slab that filled it has swung inward on a stone pin, and a breath of cold air comes out of the dark behind. The five hoods look where they have always looked. (The passage leads IN.)' },
          { text: 'At the back of the shrine a cobra is painted on the rock, as thick as a man’s body, its coils framing a low doorway that has been walled up with a single slab. Five hoods spread above the lintel. Counting from the left: the FIRST looks down at the floor; the SECOND is turned towards the door of the shrine and the daylight; the THIRD faces straight out, at whoever stands before it; the FOURTH looks aside, to the wall where a king in a tall crown is painted kneeling; the FIFTH has its eyes shut. Each eye is a boss of the living rock, no bigger than a nut, left standing when the wall was cut back. (If you knew the order, you could TOUCH the eyes: TOUCH FOURTH, and so on.)' },
        ],
        sequence: {
          verb: 'touch', steps: ['fourth', 'second', 'third'], decoys: ['first', 'fifth'], flag: 'uva_dowa_open',
          progress: 'You set your thumb on the painted eye and press. The boss of rock sinks the depth of a fingernail, with a small gritty sound, and stays.',
          fail: 'You press the eye. It sinks; and then it comes back out against your thumb, slowly, like something breathing, and so does every other that you had pressed. The hoods look where they have always looked. That was the wrong eye, or the wrong time for it.',
          solved: [
            { msg: 'The third hood looks straight at you, and you put your thumb in its eye. For a moment nothing happens. Then, somewhere behind the wall, a weight that has hung in the dark since before the Portuguese came lets itself down with a long grinding sigh; the slab in the doorway shudders, and swings inward on a pin, the breadth of a hand, and then, when you push, the breadth of a man. The air that comes out is cold and smells of stone. The painter-monk has come down off his scaffold with a brush in each hand. “So,” he says, after some time. “He did go out by the naga’s mouth. I had always supposed it was a manner of speaking.” He fetches two torches from the porch and puts them into your arms. “You will go and see where to. I know that face. Come back and tell an old man what he has been painting round.”', roomMsg: 'Something grinds inside the rock at the back of the shrine, and the slab in the painted doorway swings inward.' },
            { giveItem: ['torch', 2] },
            { discover: ['uva_dowa_opened', 'The naga’s mouth at Dowa', 240] },
          ],
        } },
    ],
    nodes: ['medicinal_grove', 'deadfall'],
    discover: ['The rock temple of Dowa', 140],
  },
  {
    id: 'uva_kings_tunnel', region: 'uva', title: 'The King’s Way Out', terrain: 'cave', flags: ['dark', 'indoors', 'nocamp'], xy: [4, -1],
    ambient: ['A drop falls from the roof into standing water, somewhere ahead, with a sound like a small bell.', 'The bats shift and settle overhead, and a fine dust comes down.', 'Your light leans, and steadies. There is air moving in here, from one end to the other.'],
    desc: 'A passage a little higher than a man and a little wider than his shoulders, cut through the living rock by people who meant it to be used once and in a hurry. The marks of their picks run in slanting rows along both walls. It goes on and on: dipping under what must be the bed of the stream, where the roof drips and the floor is a hand deep in cold water; then climbing by worn steps; then level again for longer than seems possible. At every hundred paces there is a niche for a lamp, with soot in it. Bats hang from the roof in furred clusters. Nothing else has passed this way for a very long time, except in one place, where something heavy and smooth has dragged itself through the silt. Behind you, westward, the passage climbs back to the painted door at Dowa: the way OUT. Ahead it goes UP by worn steps towards a breath of warmer air, which smells of wood-smoke.',
    exits: {
      out: { to: 'uva_dowa', stamina: 6, msg: 'You climb the last steps and come out under the five hoods into the smell of lamp-smoke and wet plaster. After the passage, the little painted shrine seems as large as a hall.' },
      up: { to: 'uva_demon_hall', stamina: 8,
        if: { any: [{ questActive: 'uva_demon' }, { questDone: 'uva_demon' }, { minLevel: 36 }] },
        blocked: 'The passage ends at a slab set on edge. Through the crack beside it comes firelight, the smell of roasting meat, and a great many voices; and over them one voice, deep and slow, that the rock itself seems to repeat. You have been given no reason to walk in upon that company, and several not to. (Level 36, or the Disava’s commission against the Demon King.)',
        msg: 'You put your shoulder to the slab. It is balanced, like the other, and turns without a sound; and you come out on your knees behind a stack of salt-panniers, at the back of a cavern as big as a temple, with a fire of whole logs burning in the middle of it.' },
    },
    details: {
      niche: 'A hollow the size of two cupped hands, cut at the height of a shoulder. The soot on its roof is as thick as felt and as old as the passage.',
      silt: 'Grey mud as fine as flour, laid down by the drip. Across it runs a single track as broad as a plank, without a footprint in it anywhere.',
      marks: 'Short strokes, all slanting the same way, as close together as the furrows of a field. Here and there a pick-point has broken off and is still in the rock.',
    },
    spawns: [{ creature: 'uva_rock_python', max: 1, respawn: 900 }, { creature: 'fruit_bat', max: 3, respawn: 240 }],
    discover: ['The King’s Way Out', 200],
  },
  // ─────────────────────────────── The Gap of Ella and the Demon King ───────────────────────────────
  {
    id: 'uva_ella_gap', region: 'uva', title: 'The Gap of Ella', terrain: 'mountain', flags: ['safe'], stations: ['fire'], xy: [3, 0],
    ambient: ['A tavalam comes up over the lip of the gap, eighty bullocks blowing like bellows, and the drivers fall on the ground beside the rest-shed without unloading.', 'Cloud pours through the gap from the low country like smoke through a door, and is gone in a minute.', 'High on the face of the great rock, something catches the sun for an instant: glass, or steel.'],
    desc: 'The hills open like a door. Between two mountains, one a great crouching rock and the other a peak as sharp as a tooth, the ground falls away southward in one long sweep; and through the gap you look down three thousand feet on the low country, spread out like a mat and blue with distance, as far as a pale line that is the southern sea. The road from the grass hills comes in from the west and here divides. One branch plunges south through the gap, beside a river that goes over the edge with it: the bullock caravans climb it in two days with salt, and the hills of Uva have no other door on this side. The other turns north along the mountain’s flank, towards Badulla. At the parting of the ways stands a rest-shed with a roof on carved wooden pillars and a hearth that anybody may use. East of it a goat-path slants up across the face of the crouching rock, towards a dark mouth half-way to the sky.',
    descNight: 'The gap is a notch of paler dark, with the low country beyond it black and bottomless. The hearth in the rest-shed is banked for the night, and the drivers sleep round it packed like fish. High on the face of the great rock to the east, where the cave is, a fire is burning; and now and then the wind brings down from it, very faint, a sound of drums. Nobody in the shed looks that way. The road goes west, north, and south down the pass.',
    exits: {
      west: { to: 'uva_dowa', stamina: 8 },
      north: { to: 'uva_bogoda', stamina: 9 },
      south: { to: 'uva_ravana_falls', stamina: 8 },
      east: { to: 'uva_ravana_stair', stamina: 12,
        if: { any: [{ questActive: 'uva_demon' }, { questDone: 'uva_demon' }, { minLevel: 36 }] },
        blocked: 'You have taken six steps up the goat-path when a bullock-driver comes out of the rest-shed at a run and takes hold of your arm, which a bullock-driver does not do to a stranger. “Not that way. Not for money. That is Ravana’s mouth, and his people are at home: have you not seen the fires? Nine tavalams they have taken this year. The Disava himself will not send men up, and you would go with a walking-stick?” (Level 36, or the Disava’s commission against the Demon King: ask at the walauwa in Badulla.)',
        msg: 'You take the goat-path. It is a ledge scratched across the face of the rock, climbing by pitches of rough steps, with the whole of the gap opening under your right elbow. Half-way up there is a pole set in a crack, and on the pole a mask with boar’s tusks, looking down the path at you.' },
    },
    details: {
      rock: 'A mountain shaped like a beast lying with its head on its paws, bare grey stone along the back and forest in the folds. Half-way up its near flank is the mouth of a cave, wide as a barn door, black at noon. The old stories say that the demon-king Ravana hid a stolen queen in it. The new stories say that he has come back.',
      peak: 'A small sharp mountain on the other side of the gap, green to its point, with a path up it worn by nothing but goats. From here it looks like a child’s drawing of a hill.',
      'rest-shed': 'An ambalama: a floor of rammed earth a step above the mud, four rows of pillars carved with lotus and knot, and a tiled roof with a little spire. Some headman built it for merit two hundred years ago. Custom keeps it: whoever uses the hearth leaves wood for the next comer.',
      mouth: 'You shade your eyes. A fence of stakes across a ledge; things on poles; a thread of smoke. And for a moment a figure, very small, standing quite still at the edge and looking down at the road, with a head too large for its body.',
    },
    nodes: ['herb_patch', 'deadfall', 'maana_grass'],
    discover: ['The Gap of Ella', 140],
  },
  {
    id: 'uva_ravana_stair', region: 'uva', title: 'The Shelf Below the Demon’s Mouth', terrain: 'mountain', flags: ['nocamp'], xy: [4, 0],
    ambient: ['A mask on a pole turns a little in the wind, as if to follow you.', 'From inside the cave comes a burst of laughter, and a voice over it that is too deep to be a man’s, and is.', 'A crow walks along the fence of stakes, looking into the midden with its head on one side.'],
    desc: 'The path ends on a shelf of rock under the mouth of the cave, and the shelf has been made into a gate. A fence of sharpened stakes closes it from cliff to cliff. On poles along the fence are set things meant to be seen from below: masks with boars’ tusks and staring eyes, bundles of black feathers, a skull or two that may be a monkey’s. At night fires are lit here, and the villages in the valley bar their doors and say that Ravana’s people are awake. By day you can see what the villages are never near enough to see: a midden of mutton-bones and broken arrack bottles under the ledge, the black ring of a cooking-fire, a line with washing on it. The dust of the shelf is trodden everywhere into tracks. The path goes down west to the gap. Beyond the stakes the cave-mouth gapes to the east.',
    descNight: 'Fires burn in iron baskets along the fence, and the masks on their poles have faces that move. Behind them the cave is a red mouth with a drum beating in it. From below, all this would freeze the blood. From here, you can smell the mutton. The path goes down west; the cave is east.',
    exits: {
      west: { to: 'uva_ella_gap', stamina: 10 },
      east: { to: 'uva_demon_hall', stamina: 5, msg: 'You go in between the stakes and under the lintel of the rock. The daylight drops away behind you; in front there is a red glare, the smoke of a great fire, and a hall that a hill has swallowed.' },
    },
    details: {
      masks: 'Carved of soft wood and painted, with eyes that bulge and tongues that hang. Any village exorcist owns a dozen like them, and uses them to frighten a fever out of a sick child. Hung on a pole in the dusk, above a road where men have been killed, they do very well for something else.',
      midden: 'Bones, fish-heads, husks, a great many bottles, and a broken sandal. Whatever is living in the cave eats mutton on Fridays and drinks the same arrack as everybody else.',
      fence: 'Stakes of jungle timber, sharpened and hardened in the fire, lashed with cane. A soldier built it, and built it properly: there is a firing-step behind.',
    },
    features: [
      { id: 'tracks', name: 'tracks on the shelf', keywords: ['tracks', 'track', 'prints', 'footprints', 'dust', 'boot'],
        desc: 'The dust is printed all over with feet. (You could STUDY the tracks.)',
        actions: [
          { verbs: ['study', 'trace'], once: true, done: 'A nailed boot, with the left heel worn down on the outside. You would know it again anywhere.',
            do: [
              { msg: 'You go down on one knee. Most of the prints are bare feet, broad and splay-toed, the feet of hill men who have never worn a sandal: a dozen pairs, coming and going. But through the middle of the gate, deepest of all, runs a different track. It is the print of a boot. A heeled boot, soled with square-headed nails in three rows, the left heel worn down on the outer side, the stride long and even: the walk of a man who was taught, a long time ago and by a serjeant, how to put his feet down. A demon, as any child in these hills will tell you, leaves no track at all. This one has had his boots mended.', roomMsg: '{name} kneels in the dust of the shelf and studies the tracks.' },
              { discover: ['uva_boot_tracks', 'The boot-print of the Demon King', 220] },
            ] },
        ] },
    ],
    spawns: [{ creature: 'false_yakka', max: 2, respawn: 600 }],
    discover: ['The shelf below the Demon’s Mouth', 150],
  },
  {
    id: 'uva_demon_hall', region: 'uva', title: 'The Hall of the Demon King', terrain: 'cave', flags: ['indoors', 'nocamp'], xy: [5, 0],
    ambient: ['A log falls in the fire, and the shadows of the whole hall jump and settle.', 'A hundred bullock-bells on a cord stir in the draught and knock together, dull and wooden.', 'Somewhere in the roof, water is dripping into the dark, slowly, as it has since before there was anybody to hear.'],
    desc: 'The cave is a hall that a hill has swallowed: a vault of grey rock wide enough to drill a company in, its roof lost in smoke, its floor a tumble of fallen blocks levelled here and there with sand. A fire of whole logs burns in the middle and throws shadows the size of houses. Everything that has been taken on the road for thirty years has ended here. Salt-panniers are stacked against one wall like a rampart; there are bales, brass pots, a palanquin with its curtains rotted, bullock-bells by the hundred hung on a cord. And at the back, on a ledge that has been cut into something like a dais, stands a seat made of a ship’s chest with a bearskin thrown over it. The whole place is arranged so that whoever is brought in sees that seat first, across the fire, with whatever sits in it black against the glare. The daylight of the cave-mouth is west. Behind the dais a low opening leads east into the rock.',
    exits: {
      west: { to: 'uva_ravana_stair', stamina: 5 },
      east: { to: 'uva_robbers_hoard', stamina: 2,
        if: { not: { mobHere: 'masked_captain' } },
        blocked: 'The opening is behind the dais; and the dais is not empty. The great mask turns towards you, all eighteen faces of it, and the voice inside says something slow and pleasant in a language that is not of this island. You will not get past him. You will have to go through him.' },
      down: { to: 'uva_kings_tunnel', if: { flag: 'uva_dowa_open' }, hidden: true, stamina: 6,
        msg: 'You slip behind the salt-panniers, turn the balanced slab, and go down into the cold dark of the old king’s passage.' },
    },
    details: {
      seat: 'A sea-chest of teak with rope beckets, such as a soldier of the Company was allowed for his whole life’s goods, set on a block of stone and covered with the skin of a bear. The arms of the throne are two elephant’s leg-bones. From the far side of the fire it must look like the seat of a king of hell. From here you can read the stencil on the end of the chest: a number, and the letters V.O.C.',
      panniers: 'Hundreds, stacked five high, most still sewn shut. He has taken more salt than his whole company could eat in a lifetime, and has gone on taking it, because salt is what comes up the road.',
      palanquin: 'A litter of lacquered wood with brass rings for the poles. Some chief’s wife travelled in it, once. The curtains are in rags, and a hen is sitting in it.',
      fire: 'Three trunks laid nose to nose and fed inward. It has been burning in this place so long that the rock of the roof above it is glazed.',
    },
    spawns: [{ creature: 'masked_captain', max: 1, respawn: 1800 }],
    discover: ['The Hall of the Demon King', 220],
  },
  {
    id: 'uva_robbers_hoard', region: 'uva', title: 'The Corporal’s Lodging', terrain: 'cave', flags: ['indoors', 'nocamp'], xy: [6, 0],
    ambient: ['The horn lantern gutters, and the row of masks on the shelf seems to change its expression.', 'From the hall comes the long slow settling of the fire.', 'A cricket somewhere in the wall starts up, thinks better of it, and stops.'],
    desc: 'A side-chamber, dry and low, where one man has lived alone for a long time and kept the place as a soldier keeps a barrack-room. A cot, with a blanket folded square. A row of pegs: a blue coat with brass buttons gone green, cut in a fashion forty years old; a cocked hat in an oilcloth cover; a cartridge-box whitened with pipeclay. A shelf of masks, a dozen of them, and under it the paint-pots and brushes with which they were kept fresh. A table made of a door, bearing a horn lantern, a Dutch Bible swollen with damp, and a slate on which somebody has kept a tally in strokes of five, year upon year, until there was no room and he began again over the top. Against the far wall stands an iron-bound chest with a cypher burned into its lid. The opening leads back west into the hall.',
    exits: { west: { to: 'uva_demon_hall', stamina: 2 } },
    details: {
      coat: 'Blue, faced with red, the tails hooked back: the coat of a corporal of the Company’s European infantry as it was worn when the Hollanders marched on Kandy, before most men now living were born. The moth has been kept out of it with camphor. It has been brushed within the week.',
      bible: 'A fat black book with brass clasps, printed at Dordrecht. The fly-leaf has a name on it in faded ink, and under the name a list of others in the same hand, each with a cross beside it. There are twenty-three crosses.',
      slate: 'Strokes of five, crossed, in rows. If each row is a year, he had counted more than thirty before the slate was full. In one corner, by itself, there is a little drawing of a windmill.',
      masks: 'A dozen, and room on the shelf for a thirteenth, much larger, that is not here. They are better made than the ones on the fence: the paint is fresh, the tusks are real, and every one has a pad of cloth glued inside the brow where it would chafe.',
    },
    features: [
      { id: 'chest', name: 'iron-bound chest', keywords: ['chest', 'strong-box', 'box', 'cypher', 'lid'],
        desc: 'A soldier’s strong-box of teak strapped with iron, with the interlaced letters of the Dutch Company burned into the lid. The hasp hangs open. A man whom the whole province takes for a demon has no need of locks. (You could RANSACK it.)',
        actions: [
          { verbs: ['ransack', 'force', 'lift'], once: true, done: 'You have been through the chest to the bottom boards. There is nothing left in it but a folded neck-cloth and a smell of camphor.',
            do: [
              { msg: 'You throw back the lid. On top lie three shirts, mended and folded. Under them a pair of pistols in a case, their locks rusted solid; a bag of coin, which you take; and an officer’s gorget of silver, wrapped in a stocking, which a corporal had no business to own. At the very bottom, under a board that lifts, is the thing he valued: a pocket-book in black oilcloth, tied with tape, thumbed grey. You put it inside your shirt. Whatever the Demon King was, he wrote it down.' },
              { giveItem: 'uva_captains_book' }, { giveItem: 'uva_gorget' }, { coins: 640 },
              { discover: ['uva_corporals_chest', 'The chest of the corporal from Rotterdam', 200] },
            ] },
        ] },
    ],
    fixtures: [
      { id: 'shelf', item: 'shelf', name: 'store-shelf by the cot', desc: 'A plank on two pegs, where a careful man keeps what he may want in the night.', open: true,
        contents: [{ item: 'old_arrack', qty: [1, 2], chance: 0.7 }, { item: 'fine_cartridge', qty: [3, 8], chance: 0.7 }, { item: 'candle', qty: [2, 4] }, { item: 'physicians_draught', chance: 0.5 }, { item: 'voc_duit', qty: [10, 30] }, { item: 'portuguese_cruzado', chance: 0.3 }, { item: 'devil_mask', chance: 0.4 }],
        restock: 28800 },
    ],
    discover: ['The corporal’s lodging', 160],
  },
  {
    id: 'uva_ravana_falls', region: 'uva', title: 'The Falls of Ravana', terrain: 'river', flags: ['water'], fish: 'hill_stream', xy: [3, -1],
    ambient: ['The spray drifts across the road, and for a moment every bullock in the string has a rainbow on its back.', 'A driver posted on the rock above the pool whistles twice, and the men below begin to load without finishing their rice.', 'A comb of the rock-bees lets go of the cliff, falls a hundred feet, and bursts on a boulder like a dropped melon.'],
    desc: 'Below the gap the road goes down in elbows, with the river beside it going down faster; and at the third elbow the river leaves the road altogether and steps off a cliff. It falls in three leaps, spreading as it comes like a white cloth shaken out, into a pool as green as bottle-glass, and the noise fills the gorge so that the bullock-drivers must shout into one another’s ears. The caravans halt here to water their beasts, because there is nowhere else. They do it quickly, and never after sunset. The cliff on both sides of the fall is hung with the black combs of rock-bees, each as long as a door. High across the gorge you can make out a dark mouth in the face of the mountain, and a thread of smoke. The road climbs north to the gap and goes down south to the plain.',
    descNight: 'The fall is a grey ghost standing in the dark, and the gorge is full of its voice. There are no caravans. On the road by the pool somebody has lit a torch, and then another: they move about with a jerking, hopping step, and the heads above them are the wrong shape. This is the hour at which Ravana’s people come down to see what the day has left on the road. North is the gap; south, the plain.',
    exits: {
      north: { to: 'uva_ella_gap', stamina: 14, msg: 'You take the road up. It climbs in elbows beside the falling river, each elbow steeper than the last, and by the time the rest-shed shows against the sky your shirt is wet through and the low country is three thousand feet below your heels.' },
      south: { to: 'uva_wellawaya', stamina: 9 },
    },
    details: {
      pool: 'Deep, green and cold, with the fall driving a column of white bubbles down into it to a depth you cannot see. The bullocks will drink only at the tail of it, where the water has forgotten what happened to it.',
      combs: 'The great black bees of the hills build in the open, on the underside of a cliff, a single comb to a swarm; and where one swarm has prospered, fifty follow. Men are let down to them on ladders of cane, at night, with a smoking torch, by a brother-in-law. It is always a brother-in-law: nobody else is thought to have so good a reason to hold the rope.',
      road: 'Cut into the side of the gorge, a cart’s width at the best and less at the worst, paved in the steep places with flat stones set on edge to give a hoof something to bite on. There is a cairn at this elbow, and each driver adds a stone to it on the way up.',
    },
    nodes: ['bee_rock', 'gravel_bar', 'deadfall', 'medicinal_grove'],
    spawns: [
      { creature: 'false_yakka', max: 2, respawn: 600, if: { time: ['dusk', 'night'] } },
      { creature: 'uva_ravine_bear', max: 1, respawn: 900, if: { time: ['dawn', 'day'] } },
      { creature: 'toque_macaque', max: 2, respawn: 240 },
    ],
    discover: ['The Falls of Ravana', 140],
  },
  // ─────────────────────────────── Under the hills ───────────────────────────────
  {
    id: 'uva_wellawaya', region: 'uva', title: 'Wellawaya, the Halt Under the Hills', terrain: 'village', flags: ['safe', 'market', 'inn'], stations: ['fire', 'well', 'workbench'], xy: [3, -2],
    ambient: ['A bullock gets to its feet, shakes its bell, thinks about the pass, and lies down again.', 'The man under the tamarind turns his block of wood, looks at it with his head on one side, and takes off a curl no thicker than a leaf.', 'A boy goes along the lines with a bucket of salt and oil, rubbing the sore place on every yoke-gall.'],
    desc: 'At the foot of the pass the heat comes back like a hand laid on your shoulder. The hills stand up behind in one blue wall, with the fall hanging on it like a white thread; in front the plain begins, dry forest and scattered rice-fields, flat to the edge of sight. Here, where the caravans must rest before the climb or after it, a halting-ground has grown into a village: a wide yard of trodden earth ringed with tamarind trees, where three hundred bullocks can lie down at once and usually do, their panniers stacked in walls between them; a long shed open on one side, hung with hides, horns and yellow cakes of wax; a well with a sweep; and under the largest tamarind a hut whose doorposts are carved with faces, where a man sits chipping at a block of pale wood among the shavings. The pass road climbs north. A cart-track leads east through the fields to Buttala, and a footpath strikes west into the forest.',
    descNight: 'The yard is a field of sleeping humps and stacked panniers, with a watch-fire at each corner and a man at each fire. The hills are a black wall across half the sky; high on it, where the gap must be, one red spark burns that is no star, and the drivers lie with their backs to it. The pass road goes north, the cart-track east, the footpath west.',
    exits: {
      north: { to: 'uva_ravana_falls', stamina: 12 },
      east: { to: 'uva_buttala', stamina: 8 },
      west: { to: 'uva_buduruwagala', stamina: 7 },
    },
    details: {
      yard: 'Earth trodden as hard as a threshing-floor, dark with a century of dung and spilled salt. Every tavalam has its own place under its own tree, held by custom from father to son, and will lie in the rain sooner than take another’s.',
      shed: 'A roof on posts, sixty paces long. Along it hang what the hills send down: sambar hides, bundles of horn, cakes of beeswax stamped with a thumb, bags of coffee and cardamom, coils of rattan. A steelyard hangs from a beam at the near end, and a slate beside it.',
      doorposts: 'Two posts of jak wood, each carved from top to bottom with faces set one above another: fanged, bearded, laughing, weeping, some with cobras for ears. There are nine to a post. The carver says that they keep out everything but customers.',
      well: 'Stone-lined, with a sweep made of a whole areca trunk and a leather bucket. The water is sweet. Below this place there is no more that you can say that of.',
    },
    nodes: ['fruit_trees', 'deadfall'],
    discover: ['Wellawaya', 110],
  },
  {
    id: 'uva_buduruwagala', region: 'uva', title: 'The Rock of the Seven Figures', terrain: 'ruin', flags: ['sacred', 'nocamp'], xy: [2, -2],
    ambient: ['A fish jumps among the lilies, and the rings go out until they touch the foot of the rock.', 'A parakeet lands on the raised hand of the great figure, screams once, and is gone.', 'The forest is very quiet here. Even the cicadas seem to be listening.'],
    desc: 'The footpath ends at a lake of water-lilies, and beyond the lake a rock stands out of the forest like the back of a kneeling elephant. On its sheer face seven figures have been cut, so large and in so flat a relief that at first you see only the rock, and then, all at once, cannot see the rock for the people in it. In the middle stands a Buddha as tall as a palmyra palm, one hand raised. On either side of him is a company of three, each as high as a house: on his right a crowned figure still white with the plaster of a thousand years ago, with a woman and a prince attending him; on his left another crowned one, with a companion who holds upright in his fist a thing like a double-headed mace. There is no monk here, no village, no lamp. Yet the ground before the rock has lately been trodden; and at the foot of the left-hand group the earth is thrown up in heaps. The path goes back east.',
    descNight: 'The rock is a grey wall under the stars, and the seven are seven tall shadows on it, darker where the relief is deep. The white one seems to stand a little forward of the rest. Frogs are calling all round the lake. The path goes back east.',
    exits: { east: { to: 'uva_wellawaya', stamina: 7 } },
    details: {
      buddha: 'Fifty feet from the soles to the crown, cut straight out of the living rock, with a square beam-hole above the head where a canopy once sprang. The robe still shows a trace of orange in its folds. He has looked across this lake, at nobody, since before the hills had a king.',
      white: 'The crowned figure on the right hand of the Buddha: tall, slender, hung with jewels, one hand turned as if in the act of giving. The lime plaster that once covered every figure on the rock clings only to him, so that he stands out of the grey like a man in moonlight. The carver at Wellawaya calls him Natha, the lord who looks down; the people of the coast would not know what to call him at all.',
      thunderbolt: 'The companion at the far left holds in his raised fist a short heavy thing with three prongs at either end. The old books call it the thunderbolt. Every treasure-chart sold in Uva these ten years begins from it; which is hard on him, and on the ground at his feet.',
      figures: 'Seven, in three companies. In the middle stands the great Buddha, alone. On his right hand is a crowned figure, still white, with a woman and a young prince attending him; on his left are three more, and one of those carries the thunderbolt. Nobody now living can name all seven with certainty. The monks of the hills call the white one the lord who looks down in pity, and leave the rest to scholars; the villagers call them the seven, and bring them flowers without asking who they are.',
      seven: 'Seven, in three companies. In the middle stands the great Buddha, alone. On his right hand is a crowned figure, still white, with a woman and a young prince attending him; on his left are three more, and one of those carries the thunderbolt. Nobody now living can name all seven with certainty. The monks of the hills call the white one the lord who looks down in pity, and leave the rest to scholars; the villagers call them the seven, and bring them flowers without asking who they are.',
      heaps: 'Raw red earth, thrown up from three pits at the foot of the rock, with the marks of a crowbar on the stone above them where somebody has tried whether the figure with the thunderbolt is hollow. He is not.',
    },
    features: [
      { id: 'flame', name: 'flame-shaped hollow', keywords: ['hollow', 'flame', 'oil', 'niche', 'sweat', 'sweats'],
        desc: 'At the height of a man’s knee, beside the right foot of the great Buddha, there is a hollow in the rock as long as an arm and shaped like the flame of a lamp. The stone inside it is dark, and wet, and does not dry. (You could TOUCH it.)',
        actions: [
          { verbs: ['touch', 'smell', 'taste'], once: true, done: 'Your fingers still remember it: a rock that sweats oil, in the shape of a flame.',
            do: [
              { msg: 'You lay your fingers in the hollow. They come away slick. It is oil: thin, yellowish, and smelling, as nearly as you can put a name to it, of mustard. There is no crack that it runs from and no lamp that it could have been spilled from; the nearest house is an hour away. It simply stands on the stone like sweat on a forehead, in a hollow the shape of a flame, and has done so, the carver will tell you, since his grandfather’s grandfather was shown it as a boy. You wipe your hand on the grass, and then, for no reason you could give, are sorry that you did.' },
              { discover: ['uva_sweating_rock', 'The rock that sweats', 180] }, { skillXp: ['lore', 150] },
            ] },
        ] },
      { id: 'diggers', name: 'diggers’ camp', keywords: ['diggers', 'camp', 'men', 'pits', 'treasure-diggers', 'fire'],
        desc: [
          { if: { worldFlag: 'uva_diggers_fled' }, text: 'Three pits; a mammoty with a broken handle; a cooking-pot on its side with the rice still in it; and one sandal. The men who dug here left at a run, in the night, and did not come back for the sandal.' },
          { if: { time: 'night' }, text: 'Under the trees at the edge of the lake a fire is burning, and four men sit close round it with their tools beside them: lean, dirty, wakeful men, each with a charm tied on his arm. They are afraid of the dark, of one another, and of what they are digging for; and they have dug for it by day at the foot of the figure with the thunderbolt for nine nights running. Every few minutes one of them turns to look at the rock. (With the right face in your hands, this is the hour to HOWL.)' },
          { text: 'Four men are at work in the pits at the foot of the left-hand figures, taking turns with a crowbar: lean, dirty, wakeful men, each with a charm tied on his arm and a strip of palm-leaf in his waist-cloth. They look at you as dogs look at another dog. By daylight, four to one and with iron in their hands, they are afraid of nothing that walks. (It is after dark that such men are afraid.)' },
        ],
        actions: [
          { verbs: ['howl', 'beckon', 'wave'], item: 'uva_bahirawa_mask',
            if: { all: [{ time: 'night' }, { objectiveOpen: ['uva_sweating_rock', 'howl'] }] },
            else: [
              { if: { worldFlag: 'uva_diggers_fled' }, text: 'You lift the black mask, and lower it again. There is nobody left to howl at: three pits, a cold fire, and one sandal. The Bahirawa has done his night’s work.' },
              { text: 'You hold the black mask up before your face and look out through its eyes. Nothing comes of it. This is a thing for the dead of night, with the diggers at their fire, and for somebody who has been asked to do it. (The carver at Wellawaya is the man to ask; and the hour is night.)' },
            ],
            do: [
              { msg: 'You go round the lake in the dark, and climb, and come out on the brow of the rock, high above the seven figures, where the old builders cut a ledge for their scaffold. The diggers’ fire is a red eye under the trees. You fit the black mask over your face; you light the torch behind the rock, as the carver showed you, so that it shines up from below your chin; and you step to the edge, fifty feet above them, between the stars and the stone, and you howl. It is not a sound you knew you could make. It goes out over the lake and comes back off the forest. Down at the fire, four heads turn; and what they see is the Bahirawa himself, black and fanged and crowned with snakes, standing on the brow of the rock above the seven with fire in his mouth. One of them screams like a hare. Then there is only the noise of four men going through thorn-bush at a dead run, in four directions, and a cooking-pot rolling. You take off the mask. Your throat hurts. The seven figures have not moved at all; but you have the distinct impression that the one in white is amused.', roomMsg: 'Something black and crowned with snakes stands up on the brow of the rock, high above the seven figures, with fire in its mouth, and HOWLS. Four men at a camp-fire leap up and run into the forest.' },
              { setWorldFlag: ['uva_diggers_fled', 1, 10800] },
              { questProgress: ['uva_sweating_rock', 'howl'] },
              { discover: ['uva_bahirawa_night', 'The night the Bahirawa stood on the rock', 240] },
            ] },
        ] },
    ],
    nodes: ['lotus_pond', 'medicinal_grove', 'deadfall', 'vine_tangle'],
    spawns: [{ creature: 'peafowl', max: 2, respawn: 300 }, { creature: 'spotted_deer', max: 2, respawn: 300 }, { creature: 'toque_macaque', max: 2, respawn: 240 }],
    discover: ['The Rock of the Seven Figures', 160],
  },
  {
    id: 'uva_buttala', region: 'uva', title: 'Buttala, the Rice Country', terrain: 'village', flags: ['safe', 'farmland'], plots: 6, stations: ['fire', 'well'], xy: [4, -2],
    ambient: ['A line of women moves across a flooded field, bent double, setting out seedlings with a flick of the wrist.', 'A boy in a watch-hut pulls a string, and a hundred paces off a wooden clapper goes off like a musket.', 'Egrets rise from the paddy all together, wheel once, and come down again in the next field.'],
    desc: 'The cart-track comes out of the forest into a country that has been farmed since before there were kings to tax it: a wide flat of rice-fields under the wall of the hills, banked and channelled, fed by a river that an old stone weir turns out of its bed. The fields lie in every shade from the green of young paddy to the pale gold of stubble; egrets stand in them, and watch-huts on stilts, and along the edge of the forest runs a line of wooden clappers on strings, meant for elephants. The King’s share of all this is carried up the passes to his granaries at Badulla. On a rise beside the weir stands the house of the Gamarala, with a threshing-floor before it and three round bins of clay and wattle, each as big as a hut. The track runs west to the halting-ground. A path goes east along the river into the forest. South, beyond the last field, the bullock-road goes off through the trees towards the coast and the salt.',
    descNight: 'The fields are sheets of dim silver with the bunds drawn across them in black, and in every watch-hut a small fire burns. From time to time a clapper sounds, and a man’s voice calls out a long rising cry that is taken up by the next hut and the next, all down the edge of the forest: the elephants are being told that the village is awake. The track runs west; the forest path east; the bullock-road south.',
    exits: {
      west: { to: 'uva_wellawaya', stamina: 8 },
      east: { to: 'uva_maligawila', stamina: 9 },
    },
    details: {
      weir: 'A dam of great squared stones laid without mortar across the river, each block notched to the next. Nobody in Buttala knows who built it. It is mended after every flood with whatever the flood has left, and it has never once been allowed to stay broken through a sowing.',
      bins: 'Round granaries of wattle daubed with clay and cow-dung, standing on stone feet and roofed like a hat. The largest is the King’s, and is sealed with his stamp. The smallest belongs to the temple. The Gamarala’s own is the one in the middle, and it is not the fullest.',
      clappers: 'Two flat boards hung from a branch, with a string running back to a watch-hut. An elephant that has heard it a hundred times no longer runs from it. He stops, and considers, and that is usually long enough for the men to come with fire.',
      'threshing-floor': 'A circle of beaten clay with a post in the middle, where buffaloes are driven round and round over the cut paddy. Before a threshing, a pattern is drawn on it in ash, and nobody steps on the floor with a covered head.',
    },
    nodes: ['clay_bank', 'fruit_trees', 'herb_patch'],
    spawns: [{ creature: 'peafowl', max: 2, respawn: 300 }],
    discover: ['Buttala, the rice country', 110],
  },
  {
    id: 'uva_maligawila', region: 'uva', title: 'The Fallen Image of Maligawila', terrain: 'ruin', flags: ['nocamp'], xy: [5, -2],
    ambient: ['A butterfly opens and shuts its wings on the stone eyelid of the great head.', 'Somewhere below the mound, iron rings on stone, twice, and a man swears in a whisper.', 'A hornbill goes over with a noise of wings like a saw, and the forest closes behind it.'],
    desc: 'An hour into the forest the path climbs a low mound that is not a hill: there is cut stone under the leaves, a flight of steps, the stumps of pillars in rows. At the top, in a clearing made by its own fall, lies a Buddha. He was carved from a single block of pale stone, and he stood, once, inside a house that was built for him; then the house went, and some later age or some earthquake laid him down. He lies as he fell, broken at the neck and at the knees, the great head a little apart with one cheek in the leaf-mould, the pedestal he stood on still upright beside him with rain standing in the sockets of his feet. Roots have gone over him like ropes. On the shoulder that is uppermost somebody has laid a few flowers, not long ago. Round the foot of the mound the ground is pitted with fresh holes. The path goes back west.',
    descNight: 'The fallen image is a long pale shape among the black trunks, like a man asleep under a sheet. Below the mound a light is moving among the trees, low down, shaded with a hand; it stops, and there is the sound of a spade going into earth. The path goes back west.',
    exits: { west: { to: 'uva_buttala', stamina: 9 } },
    details: {
      steps: 'A flight of twelve, each a single slab, with a moonstone at the foot worn so smooth that its carving is only a difference in the way the light lies. People came up these on their knees.',
      pillars: 'Square shafts of stone, snapped off at the height of a man, in four rows of eight. They carried a roof higher than any that now stands in the island. There must have been a town here, to build this; and there is not now so much as a path that goes anywhere else.',
      flowers: 'White jasmine and a red hibiscus, a day old, laid on the stone shoulder in a little row. Somebody walks an hour through forest that has elephants in it to do that.',
      holes: 'Pits the depth of a man, sunk at each corner of the mound and wherever a slab lies flat, as if someone had been set to find a lost coin by digging up the whole field. One of them has gone in under the pedestal itself.',
    },
    features: [
      { id: 'head', name: 'head of the fallen Buddha', keywords: ['head', 'face', 'cheek', 'brow', 'chin'],
        desc: 'The head lies on its side, broken from the body, as large as a cart. The face is whole: the brow, the long closed eye, the chin. With your arms stretched out you could not span it from the line of the hair to the point of the chin. (With a cubit-cord, you could MEASURE the face.)',
        actions: [
          { verbs: ['measure'], item: 'uva_cubit_cord',
            do: [{ msg: 'You hold the end of the cord at the line of the hair, where the curls begin, and run it down past the closed eye and the long nostril to the point of the chin, pulling it straight across the hollow of the cheek. One knot; two; and the third knot comes exactly at the chin, as if the sculptor had cut the face to the cord, which no doubt he did. The face is three cubits.' }, { setFlag: 'uva_measured_face' }] },
        ] },
      { id: 'pedestal', name: 'lotus pedestal', keywords: ['pedestal', 'lotus', 'seat', 'sockets', 'base', 'stand'],
        desc: 'The pedestal still stands where it was set: a round block of the same pale stone, carved as an open lotus, with two great sockets in its top where the feet of the image were let in and leaded. (With a cubit-cord, you could MEASURE its height.)',
        actions: [
          { verbs: ['measure'], item: 'uva_cubit_cord',
            do: [{ msg: 'You clear the leaves from the foot of the pedestal until you come to the paving it stands on, hold the cord there, and carry it up over the curve of the petals to the flat top where the feet stood. One knot, and a second at the very lip. The lotus is two cubits high.' }, { setFlag: 'uva_measured_lotus' }] },
        ] },
      { id: 'slab', name: 'builders’ slab', keywords: ['slab', 'inscription', 'writing', 'letters', 'rule', 'pillar'],
        desc: 'Against the foot of the pedestal leans a slab covered with close writing in the old letters, half sunk in the earth. Somebody, not a digger, has lately cleared the moss from the lower lines with care. (You could READ it.)',
        read: 'Most of it is beyond you. But near the foot, where the moss has been cleared, the letters are plainer, and you spell out the sense of two lines slowly: “… and the master made the Lord’s body by the true measure of the nine faces, from the sole to the crown of the head; and the lotus beneath his feet is not reckoned in the nine …” The rest is the name of a prince, and a curse on whoever moves the stone.' },
    ],
    nodes: ['medicinal_grove', 'vine_tangle', 'deadfall', 'hollow_bee_tree'],
    spawns: [
      { creature: 'uva_treasure_digger', max: 2, respawn: 600 },
      { creature: 'uva_rock_python', max: 1, respawn: 700, chance: 0.5 },
      { creature: 'elephant', max: 1, respawn: 900, chance: 0.5 },
    ],
    discover: ['The fallen image of Maligawila', 160],
  },
  // ─────────────────────────────── Badulla and the north ───────────────────────────────
  {
    id: 'uva_bogoda', region: 'uva', title: 'The Roofed Bridge of Bogoda', terrain: 'village', flags: ['safe', 'farmland', 'water'], plots: 4, stations: ['workbench', 'fire'], fish: 'river', xy: [3, 1],
    ambient: ['The river goes under the bridge in a green slide and breaks white on the rocks below.', 'A small black cow comes down the terrace path by herself, stops at the bridge, and waits to be milked.', 'The carpenter sights along a plank, lays it down, and sights along another.'],
    desc: 'The Badulla road comes down through terraced fields to a river in a rocky cleft, and crosses it by a bridge that is also a house. It is all of wood: a floor of great planks on beams that spring from the rock, a railing of turned balusters lacquered red and yellow, and over the whole a roof of flat tiles carried on carved pillars, so that a traveller caught by rain may sit above the torrent and stay dry. There is not a nail in it; every joint is pegged. It was old when the present King’s great-grandfather was young. Timber is stacked on the near bank, and a man with a string and a lump of charcoal walks the length of the bridge, looking up into the roof. Beyond the river a small rock temple looks out of the cliff, and the fields climb the valley in steps on every side, with little black cattle grazing the bunds. The road goes north to Badulla and south to the gap. A path leads east, up towards the mountain.',
    descNight: 'The river is loud under the bridge, and the bridge is a long black roof against the paler rock, with one lamp hung from its middle pillar for the sake of travellers. The terraces are steps of shadow. The road goes north and south; the mountain path, east.',
    exits: {
      north: { to: 'uva_badulla', stamina: 8 },
      south: { to: 'uva_ella_gap', stamina: 9 },
      east: { to: 'uva_namunukula', stamina: 10 },
    },
    details: {
      bridge: 'Fifty feet from rock to rock and wide enough for two bullocks abreast. The beams are whole trunks of a timber that sinks in water. The pillars that carry the roof are carved, each one differently: a dancer, a wrestler, a goose with a lotus in its beak, a knot that has no end.',
      balusters: 'Turned on a pole-lathe, as fat as a wrist, and lacquered in bands of red and yellow that have gone the colour of old fruit. Children run a stick along them as they cross. They have been doing it for four hundred years, and the stick has left a groove.',
      temple: 'A cave under an overhang, walled in front, with a sleeping Buddha inside as long as a boat. The monk who serves it is deaf, and sweeps the bridge every morning as far as the middle.',
      terraces: 'Steps of rice, each held by a wall of fitted stone no higher than a knee, following the hill round like the lines on a shell. The water is let down from one to the next through a notch stopped with a sod.',
    },
    nodes: ['uva_milch_cows', 'timber_trees', 'jak_tree', 'kitul_palms', 'clay_bank'],
    discover: ['The roofed bridge of Bogoda', 130],
  },
  {
    id: 'uva_badulla', region: 'uva', title: 'Badulla', terrain: 'town', flags: ['safe', 'market', 'inn', 'bank'], stations: ['fire', 'well', 'workbench', 'still'], xy: [3, 2],
    ambient: ['A caravan comes in from the south with its bells knocking, and every dog in the street gets up to see whose it is.', 'The smell of roasting coffee drifts out of the rest-hall and down the whole length of the bazaar.', 'A drum sounds from the walauwa, four slow beats: some paper has been sealed, and somebody may go home.'],
    desc: 'A town in a bowl. The hills stand all round it, green to their tops, and a river loops about it on three sides so that it sits like a jewel in a ring; the highest of the hills, eastward, carries nine peaks along its crest like the knuckles of two fists. Badulla is the chief place of Uva, and has been since the island had kings: one wide street of mud-walled houses under deep thatch, shaded by great trees, with the white dome of an ancient dagoba at one end and at the other, on rising ground behind a wall and a gate, the long tiled roofs of the Disava’s walauwa and the King’s granaries. Between the two is the tavalam-ground, where the caravans from every pass unload; and beside it the bazaar: Moorish traders cross-legged among sacks, a physician’s verandah hung with drying roots, a lender of money behind a wooden grating, and a long rest-hall with smoke coming through its roof. The air is cool, and smells of wood-smoke and coffee-flowers. The street runs north towards the Bintenne road and south towards the bridge. The walauwa gate is west; the dagoba, east.',
    descNight: [
      { if: { event: 'uva_perahera' }, text: 'Tonight the street is a river of lamps. The drums come first, forty of them, and you feel them in your teeth before you hear them; then the whip-crackers clearing the way, and dancers in silver that flashes like fish in a net; then the Disava’s elephant, pacing under a canopy with the casket of the relics on his back, setting down each foot as if the road were made of eggs. Behind him walks the whole valley, a lamp to every household. The bazaar has not shut, and the rest-hall is feeding anybody who comes to the door. North is the Bintenne road; south, the bridge; west, the walauwa; east, the dagoba.' },
      { text: 'The street is dark under its trees, with a lamp at every third door and the river talking on three sides. From the rest-hall come firelight, the click of gaming-seeds on a board, and somebody singing a carter’s song with forty verses. A watchman goes by with a staff and a horn lantern, calling the hour. North is the Bintenne road; south, the bridge; west, the walauwa; east, the dagoba.' },
    ],
    exits: {
      north: { to: 'uva_badulla_road', stamina: 8 },
      south: { to: 'uva_bogoda', stamina: 8 },
      west: { to: 'uva_walauwa', stamina: 2 },
      east: { to: 'uva_muthiyangana', stamina: 2 },
    },
    details: {
      street: 'Broad enough to turn a string of sixty bullocks, rutted, and swept every morning by order. The houses stand back from it behind low walls, each with a verandah, a coffee bush or two by the fence, and a jak tree that somebody’s grandfather planted.',
      'tavalam-ground': 'An acre of trodden earth with hitching-rails. Here the salt of the south coast, the cloth of the east and the dried fish of both are unloaded, counted by the Disava’s writer, taxed, and sold; and here the hills pay for them in areca, wax, coffee, cardamom and steel. A Moor’s word is taken for a bullock-load. A hill man’s is taken for the harvest.',
      bazaar: 'Twenty booths in two rows, each no bigger than a cupboard and holding more than a ship. The talk is in three languages, and the reckoning in a fourth that consists entirely of fingers.',
      'rest-hall': 'A long building open at the front, with a hearth down the middle and sleeping-platforms along the walls. The King’s law says that a traveller shall be fed here for one night without question. The keeper’s law says what he shall be fed, and nobody has yet complained of it.',
      peaks: 'Nine, in a row along the crest of the mountain to the east, with cloud combed through them. The town reckons its weather by which of the nine it can see.',
    },
    discover: ['Badulla', 120],
  },
  {
    id: 'uva_walauwa', region: 'uva', title: 'The Disava’s Walauwa', terrain: 'building', flags: ['safe'], xy: [2, 2],
    ambient: ['A writer cuts a line into a palm-leaf with his stylus, rubs lamp-black across it, and the words appear.', 'A petitioner in the sand shifts forward the width of a hand, and a guard looks at him until he shifts back.', 'Pigeons walk along the ridge-tiles of the granaries, as fat as the rats would be if the rats could get in.'],
    desc: 'Inside the gate lies a courtyard of raked white sand, and round it the house of the man who rules Uva for the King: long low buildings under roofs of small flat tiles, with deep verandahs on carved pillars and doors so low that everybody who goes through one must bow. On the north side is the audience-verandah, where the Disava sits on a raised seat behind a lacquered rail, his writers on mats below him, and petitioners squatting in the sand at a distance fixed by custom to the foot. On the south side stand the granaries: six great houses of timber raised on stone mushrooms against the rats, every door sealed with a lump of clay that bears the King’s stamp. Men with long guns and wave-bladed daggers stand at the gate and at the granary doors. They are not hill men, and they watch everything. The gate leads back east to the street.',
    descNight: 'The courtyard is a square of grey sand under the stars. One lamp burns on the audience-verandah, where a writer is still at work, and one at the granary doors, where two of the Malay guard stand without leaning on anything. The gate leads east.',
    exits: { east: { to: 'uva_badulla', stamina: 2 } },
    details: {
      granaries: 'Each is as long as a ship, floored with planks a hand thick, and stands clear of the ground on a forest of stone posts, every post capped with a round slab like the head of a mushroom, so that nothing can climb it. The rice of Buttala, the fine grain of the hill terraces and the King’s dried venison lie inside. Kandy has been taken by an enemy more than once. It has never been starved, and this is the reason.',
      seat: 'A low platform with a mat of fine white reed, a bolster, and a rail before it lacquered in rings. It is not high. It does not need to be; nobody in the province has ever been seen to stand upright in front of it.',
      rack: 'A beam along the back of the verandah, with pegs. From each peg hangs a knotted cord, one for every gate and ferry in Uva, renewed at each new moon. A writer can run one through his fingers and tell you what went over a pass on a given day without looking down.',
      guard: 'Malays: small, straight, clean-shaven men in tight jackets, each with a long gun and a kris. They are the King’s paid soldiers, and their captain keeps the north road. They speak to nobody on duty, and to few off it.',
    },
    discover: ['The Disava’s walauwa at Badulla', 110],
  },
  {
    id: 'uva_muthiyangana', region: 'uva', title: 'The Dagoba of Muthiyangana', terrain: 'town', flags: ['safe', 'sacred', 'nocamp'], xy: [4, 2],
    ambient: ['An old woman in white goes slowly round the dagoba with a tray of flowers, her lips moving.', 'A novice sweeps the sand into long curved lines, walking backwards so as to leave no footprint.', 'The strips of cloth on the bo-tree lift all together in a breath of wind, and fall.'],
    desc: 'At the end of the street a gateway of three storeys, crowded with painted figures, opens on a courtyard of white sand under old trees; and in the middle of the sand stands a dagoba, low, round and very white, like a bubble on still water. It is one of the sixteen places in the island where the Buddha is believed to have set his foot, and so it has been built over, enlarged, plundered and repaired by every power that ever held the hills. Pilgrims in white walk round it, always with the right shoulder inward. There are an image-house with a painted porch, a bo-tree on a walled terrace hung with strips of cloth, a preaching-hall open at the sides, and a row of small rooms where the monks live. On a bench by the porch somebody keeps a tray of smoothed sand and a pointed stick, such as builders use for reckoning. The gateway leads west to the street.',
    descNight: [
      { if: { event: 'uva_perahera' }, text: 'Every ledge of the three terraces carries a row of lamps tonight, and the dome stands in the middle of them like the moon in a ring of stars. The courtyard is almost empty: the casket has gone out on the elephant’s back, and the town with it, and the drums come back over the roofs now from one quarter and now from another. An old monk who can no longer walk so far sits on the step of the image-house, keeping the lamps filled. The gateway leads west.' },
      { text: 'Rows of small clay lamps burn along the wall of the terrace and round the foot of the dagoba, which seems to float above them. Somewhere a single voice is chanting, without hurry and without end. The gateway leads west.' },
    ],
    exits: { west: { to: 'uva_badulla', stamina: 2 } },
    details: {
      gateway: 'Three tiers of plaster figures painted in every colour there is: guardian gods, lions, a row of geese, and at the very top a peacock with its tail spread. Nobody passes under it with a covered head.',
      'bo-tree': 'Grown from a cutting of a cutting of the tree under which the Buddha sat. Its terrace is ringed with a wall and a row of lamp-niches, and every twig within reach has a strip of cloth tied to it by somebody who wanted something very much.',
      'image-house': 'A dark room behind a painted porch, with a seated Buddha twice the size of life and, on the side walls, the gods who protect the island, each with his own lamp.',
    },
    features: [
      { id: 'dagoba', name: 'white dagoba', keywords: ['dagoba', 'dome', 'stupa', 'relic'],
        desc: 'A dome no higher than a house, white with new lime, on three low terraces. The chronicles say that a drop of the Buddha’s sweat, turned to a pearl, lies in the heart of it; and the name of the place means the pearl of the body. (You could BOW before it. With a spray of the great red flower in your hand, you could PRESENT it.)',
        actions: [
          { verbs: ['present', 'dedicate'], item: 'uva_rath_mal', consume: true, cooldown: 3600,
            do: [{ msg: 'You lay the red flower on the stone ledge among the white ones, where it burns like a coal in snow. An old pilgrim beside you looks at it, and then at your boots, and says: “From the great plain. You carried that a long way down to give it away.” She says it as one states a sum that has come out right.', status: ['blessed', 3600] }, { rep: ['sangha', 1] }] },
          { verbs: ['bow', 'kneel', 'circle'], cooldown: 1800,
            do: [{ msg: 'You put your hands together and go once round the dagoba with the pilgrims, the white dome on your right hand. It takes as long as a slow song. Nobody hurries you, and by the end of it you are not hurrying yourself.', status: ['blessed', 1800] }] },
        ] },
      { id: 'tray', name: 'sand-tray by the porch', keywords: ['tray', 'sand', 'sand-tray', 'stick', 'reckoning', 'bench'],
        desc: [
          { if: { flag: 'uva_image_reckoned' }, text: 'A shallow wooden tray of fine sand, smoothed with a board. Your figure has been left in it, and a lamp set beside it, so that nobody shall smooth it out by mistake.' },
          { text: 'A shallow wooden tray of fine sand, smoothed with a board, with a pointed stick beside it: a master-builder’s slate. The chief monk has scratched a question along the top of it, in a neat round hand, and left the rest empty: “How many cubits from the paving to the crown of his head, when he stands again upon his lotus?” (When you have measured what there is to measure at Maligawila, you could ANSWER with a number.)' },
        ],
        answer: {
          accept: ['29', '29 cubits', 'twenty-nine', 'twenty nine', 'twenty-nine cubits', 'twenty nine cubits', 'nine and twenty'],
          wrong: 'You scratch a figure in the sand. A very old monk dozing on the bench opens one eye, looks at it, and closes the eye again; and presently a novice comes and smooths the tray without a word. It is not right. (The face, by the cord. Nine faces to the body. And the lotus he stands on is not counted in the nine, but it is under his feet all the same.)',
          flag: 'uva_image_reckoned',
          solved: [
            { msg: 'Three cubits to the face. Nine faces to the body, by the true measure: twenty-seven. And two for the lotus under his feet, which is not reckoned in the nine but will lift him all the same. You scratch “29” in the sand. The old monk on the bench opens one eye, and then the other, and sits up. “Twenty-nine,” he says. “Then the beam of his house must be at thirty-one, and the builders will want trees that do not grow any more.” He does not seem cast down by it. He seems like a man who has at last been told how far it is to a place he means to go.', roomMsg: '{name} scratches a figure in the sand-tray by the image-house, and an old monk sits up to look at it.' },
            { discover: ['uva_image_reckoned', 'The height of the fallen Buddha', 220] },
          ],
        } },
    ],
    discover: ['The dagoba of Muthiyangana', 130],
  },
  {
    id: 'uva_badulla_road', region: 'uva', title: 'The Guard-House on the Bintenne Road', terrain: 'road', flags: ['safe'], stations: ['fire', 'gunbench'], xy: [3, 3],
    ambient: ['A soldier at the bench draws a rod through a gun-barrel, holds it to the light, and draws it through again.', 'The drum on the platform is struck once, and the guard at the gate changes without a word spoken.', 'From the gorge to the west comes a sound like surf on a far beach, though the sea is a hundred miles away.'],
    desc: 'North of the town the road leaves the bowl of the hills by a narrow valley, with the river loud beside it; and where the valley is narrowest a guard-house has been built across the way: a square of palisade with a tiled gate-house over the road, a drum on a platform, and a row of huts inside kept with a neatness that is not of this country. This is the post of the King’s Malays: soldiers from the far islands of the east, whose fathers came to Ceylon in the ranks of the Hollanders and who have taken service with Kandy for pay, a house and a wife. They hold the north road because it leads to the King’s granaries, and because the Disava prefers a guard with no cousins in the province. Men are cleaning long-barrelled guns on a bench by the gate. Beyond the post the road goes on north, down and down by a stream-bed into the heat of Bintenne, three days off. A path turns west into a wooded gorge. The town is south.',
    descNight: 'A torch burns on either side of the gate, and between them the hurdle is down across the road. A sentry stands in the shadow where the light does not reach; you see him only because he chooses to move. The river is loud. North is the road to Bintenne; west, the gorge; south, the town.',
    exits: {
      south: { to: 'uva_badulla', stamina: 8 },
      west: { to: 'uva_dunhinda', stamina: 8 },
    },
    details: {
      'gate-house': 'A room on posts over the road, with a tiled roof and a loop-hole to north and south. A gun as long as a man and a half lies in the northern one on a wooden rest, its butt carved like a fish’s tail.',
      huts: 'A dozen, in two rows, each with a swept yard, a water-jar, and a pot of some sweet herb by the door. The thatch is trimmed square. A hill village is clean; this is something else. This is inspected.',
      drum: 'A kettle of hide on a wooden frame. It marks the watches, and it is beaten in a pattern that no drummer of these hills uses.',
    },
    nodes: ['deadfall', 'bamboo_clump'],
    discover: ['The guard-house on the Bintenne road', 120],
  },
  {
    id: 'uva_dunhinda', region: 'uva', title: 'Dunhinda, the Smoking Water', terrain: 'river', flags: ['safe', 'water'], fish: 'river', stations: ['fire'], xy: [2, 3],
    ambient: ['The spray shifts with the wind, and for a moment there are two rainbows, one inside the other.', 'A dipper flies straight into the foot of the fall, and does not come out, and then is standing on a rock shaking itself.', 'The old woman comes out of the house with a small brass bowl in both hands, and walks to the flat stone, and walks back.'],
    desc: 'The path follows the gorge for a mile, crossing and recrossing the river on fallen trunks, and long before you see anything the air is wet on your face. Then the gorge ends in a wall. Over the top of that wall, two hundred feet up, a whole river comes in one piece and falls sheer into a basin of black rock; and where it strikes, the water goes up again as smoke, a white cloud that fills the hollow, drifts among the trees, and makes a rainbow whenever the sun finds it. The hill people call the place the Smoking Water. On a shelf beside the basin, just beyond the reach of the spray, stands a single house with a cattle-shed and a patch of garden; and before it, facing the fall, a flat stone on which a small brass bowl is set. The path goes back east down the gorge.',
    descNight: 'You hear it and you feel it on your skin, and you see only a tall greyness in the dark, with the stars cut off above it. A lamp burns in the one house. The path goes back east.',
    exits: {
      east: { to: 'uva_badulla_road', stamina: 8 },
      in: { to: 'uva_naga_stair', if: { flag: 'uva_fall_found' }, hidden: true, stamina: 10,
        check: { skill: 'climbing', difficulty: 14, fail: 'You go in under the right hand of the fall, along the ledge. It is a hand wide and green with slime, the water is beating on your shoulder like a flail, and half-way along your foot goes from under you. You come up in the basin, forty feet down the pool, with your mouth full of river. (You might try again; you will want a hand free, and a steady foot.)', damage: 12 },
        msg: 'You go in under the right hand of the fall, your face to the rock, with the river coming down past your shoulder like a wall of green glass. Ten paces. Twelve. Then the ledge widens, the roar is behind you, and you are standing in a hollow of the cliff that no eye has ever seen from outside.' },
    },
    details: {
      basin: 'Black rock, hollowed like a bowl, and a pool that is never still. Nobody bathes here. The hill people say that the fall has an owner.',
      house: 'Mud walls, a thatch grey with spray, a swept yard, one coconut palm that has no business so high in the hills and has never fruited. It is older than the oldest person in Badulla, and the same family has always lived in it; and of that family there has always been one who did not marry out.',
      stone: 'A slab as broad as a table, set level on three smaller stones, facing the fall. The top is stained white in a ring. The brass bowl that stands on it is full of milk in the morning and empty by noon, and there are neither cats nor crows in this gorge.',
      rainbow: 'When the sun stands over the gap in the gorge wall, towards the middle of the day, a bow of colour hangs in the smoke with one foot in the basin and the other, quite distinctly, on the rock at the right hand of the fall.',
    },
    features: [
      { id: 'fall', name: 'fall of the Smoking Water', keywords: ['fall', 'falls', 'waterfall', 'water', 'smoke', 'curtain', 'ledge'],
        desc: [
          { if: { flag: 'uva_fall_found' }, text: 'Now that you know where to look, you can see it even from here: a ledge no wider than a hand, running in behind the right-hand edge of the falling water, where the rainbow rests its foot. (The way leads IN.)' },
          { text: 'Two hundred feet of river standing on end. You cannot look at it for long: the eye keeps trying to follow one piece of water down, and cannot. The right-hand edge of it falls a little clear of the cliff. (If you knew that there was a way, and where, you could WADE in beneath it.)' },
        ],
        actions: [
          { verbs: ['wade', 'part', 'crawl'], once: true, done: 'You know the way now: in under the right hand of the fall, along the ledge. (The way leads IN.)',
            if: { all: [{ any: [{ questActive: 'uva_nidhan' }, { questDone: 'uva_nidhan' }] }, { time: 'day' }] },
            else: [
              { if: { any: [{ questActive: 'uva_nidhan' }, { questDone: 'uva_nidhan' }] }, text: 'You wade out along the edge of the basin as far as you dare. The smoke is so thick that you cannot see your own hands, let alone a place to set your feet, and the water beats you back. The verse was particular about the hour: “when the sun stands over the gap.” (By full day, not at dawn, dusk or night.)' },
              { text: 'You wade out to your knees. The weight of the falling water hits you like a wall, and you go back to the bank faster than you left it. Whatever may lie behind a river, it is not to be found by walking at it. (The woman of the house knows more than she has said; but she says it only to those with a reason to ask.)' },
            ],
            do: [
              { msg: 'You wait until the sun stands in the notch of the gorge wall. The smoke thins on the right-hand side, as it does for that one hour; the rainbow comes down and sets its foot on the rock; and where it rests you see what the verse promised: a ledge, a hand wide, running in behind the edge of the falling water. You wade the lip of the basin with the river thundering an arm’s length from your ear, and lay your palm on the rock, and feel a groove that other palms have worn there. “The river is the door; go in beneath its right hand.” There is a way.', roomMsg: '{name} wades out to the right-hand edge of the fall, and stands with one hand on the rock, looking in behind the water.' },
              { setFlag: 'uva_fall_found' },
              { discover: ['uva_behind_fall', 'The door behind the Smoking Water', 280] },
            ] },
        ] },
    ],
    nodes: ['medicinal_grove', 'deadfall', 'bamboo_clump'],
    discover: ['Dunhinda, the Smoking Water', 150],
  },
  {
    id: 'uva_naga_stair', region: 'uva', title: 'Behind the Fall', terrain: 'cave', flags: ['indoors', 'sacred', 'nocamp'], xy: [1, 3],
    ambient: ['The light that comes through the falling water moves on the walls like the light at the bottom of a pool.', 'Under the roar of the fall there is another sound, from the black doorway: dry, slow and very long, like a rope being drawn over stone.', 'A drop of water runs down the carved hoods of the stone cobra, one after another, and falls from the last.'],
    desc: 'Behind the curtain of the fall the cliff is hollow. A stair goes up into the rock: forty steps, cut broad and shallow as for people carrying a burden, every one of them worn in the middle and slippery as soap. At the top is a chamber where the daylight comes dimly through the falling water and wavers on the walls. Somebody shaped this place with great care. The walls are dressed smooth; a drain is cut in the floor; and in the middle, upright on a plinth, stands a slab of dark stone carved with a cobra of seven hoods coiled about a round-bellied pot, its eyes two chips of crystal. Before the slab a shallow basin is cut in the floor, stained white. Beyond it a doorway, square and black, opens into the hill; the air that comes out of it is dry and cold, and smells like a granary. The stair goes back down, and OUT through the fall. The doorway leads east.',
    exits: {
      out: { to: 'uva_dunhinda', stamina: 8, msg: 'You go down the forty steps and along the ledge, with your face to the rock and the river coming down past your shoulder, and step out into the smoke and the daylight as if you had been born again, wet.' },
      east: { to: 'uva_naga_vault', stamina: 3,
        if: { notFlag: 'uva_naga_at_peace' },
        blocked: 'You stand before the black doorway. You said the words yourself, in this room: “I ask one thing; I take one thing.” It was given to you. Your feet will not carry you through that door; and if they would, something in there that drank from your bowl would be entitled to an opinion.',
        msg: 'You go through the black doorway with your weapon in your hand. The passage is short. The cold, dry smell grows stronger with every step; and then the walls fall back, a blade of grey light comes down from the roof, and something that you had taken for part of the floor begins, without haste, to lift its head.' },
    },
    details: {
      stair: 'Each step is hollowed like a dish by feet. It is not the wear of five hundred years of one old woman with a bowl. Before her there were porters: people who came up with loads and went down without them, for some weeks, a long time ago.',
      doorway: 'Squared, with a lintel, and a socket on either side where a stone door once turned. The door is gone. Nothing so simple as a door is keeping this one.',
      drain: 'A channel a finger wide, cut from the basin to the edge of the floor, so that what is poured and not drunk shall run away. It is perfectly dry and perfectly clean.',
    },
    features: [
      { id: 'stone', name: 'stone of the seven hoods', keywords: ['stone', 'naga', 'cobra', 'slab', 'hoods', 'basin', 'bowl', 'pot'],
        desc: [
          { if: { flag: 'uva_naga_at_peace' }, text: 'The stone cobra spreads its seven hoods over the basin. The basin is dry again, and as clean as if it had been licked. The crystal eyes look past you, at the door through which you came, with what you could almost take for patience.' },
          { text: 'A slab as tall as a man, carved in deep relief: a cobra rearing from its coils, seven hoods spread like an open hand, and in the coils a pot of the old shape that means abundance. The eyes are crystal, and catch the green light. Such stones are set at the sluice of every old tank in the island, to guard the water. This one is guarding something else. The basin at its foot is stained white with what has been poured into it every morning for longer than anybody has counted. (With a pot of milk in your hand, you could POUR it here.)' },
        ],
        actions: [
          { verbs: ['pour', 'present', 'dedicate'], item: 'uva_milk', consume: true, once: true, done: 'The basin has been filled and emptied, and what was asked for has been given. One thing; you said so yourself.',
            if: { all: [{ flag: 'uva_knows_verse' }, { objectiveOpen: ['uva_nidhan', 'casket'] }, { notFlag: 'uva_casket_taken' }] },
            else: 'You pour the milk into the basin. It lies there, white in the green light. From the black doorway comes a sound like a heavy rope drawn slowly over stone; it comes nearer; it stops. Something is waiting to be spoken to, and you have not the words, or not the right to use them. The milk runs away down the drain. (Bandara Menika, in the house by the fall, keeps the verse; and she gives it only to one who has business with what lies beyond the door.)',
            do: [
              { msg: 'You kneel, and pour the milk into the basin, slowly, so that it does not splash; and you say the four lines as Bandara Menika taught them to you, in the old words, to the black doorway. “Lady of the seven hoods, keeper of the threshold. I am sent by the one who feeds you. I ask one thing. I take one thing.” For a long time there is nothing but the roar of the fall. Then the dark in the doorway becomes white. It comes out of the hill like a river coming out of a rock: a cobra as thick as the trunk of a palm and the colour of salt, yard after yard of it, without hurry, its scales dry and whispering. It passes so near that you could put your hand on it. It lowers its head to the basin, a head as long as your forearm, and drinks as a cat drinks. Then it raises itself until its eyes are level with yours, and spreads a hood that shuts out the light; and you look at each other. You do not know how long. At last the hood closes. The great body turns and flows back through the doorway; and it is gone a little while; and then it comes again, pushing before it with its blunt nose, across the threshold and no farther, a small dark box bound at the edges with gold. It lays its chin on the lid for a moment, as a dog does on a thing it is giving up. Then it goes back into the hill, and this time it does not come out.', roomMsg: 'Something vast and white comes out of the black doorway, drinks from the basin, looks at {name} for a long time, and goes back into the hill.' },
              { giveItem: 'uva_kings_casket' }, { setFlag: 'uva_casket_taken' }, { setFlag: 'uva_naga_at_peace' },
              { questProgress: ['uva_nidhan', 'casket'] },
              { discover: ['uva_naga_peace', 'The peace of the White Cobra', 600] }, { title: 'Whom the Naga Let Pass' }, { rep: ['sangha', 3] },
            ] },
        ] },
    ],
    discover: ['The chamber behind the fall', 220],
  },
  {
    id: 'uva_naga_vault', region: 'uva', title: 'The Treasury of the Dead Kings', terrain: 'cave', flags: ['indoors', 'nocamp'], xy: [1, 4],
    ambient: ['Dust turns in the blade of light from the roof, and settles on gold.', 'Something in the heap slides, with a small rich chinking, and is still.', 'The fall is only a trembling in the rock here, felt through the soles of the feet.'],
    desc: 'A round chamber cut in the heart of the hill, domed like the inside of a dagoba, with a shaft in the crown of the roof that lets down one blade of grey light. What the light falls on is gold. It lies in a heap on a stone platform in the middle of the floor: coin spilled from rotted bags, armlets, the bosses of shields, lamps, a tray of rings, all dulled with the dust of five hundred years and none of it tarnished. When the old kingdom of the south-east was broken, its last princes carried here what they could not bear to see melted, sealed the door with a river, and set a guard over it. Round the wall runs a bench of stone, and on the bench, at intervals, stand tall jars sealed with clay. One thing stands apart from the heap, on a small stand of its own. The doorway leads back west.',
    exits: { west: { to: 'uva_naga_stair', stamina: 3 } },
    details: {
      jars: 'Each as high as a child, of red earthenware, the mouth stopped with clay and stamped with a seal: a lion holding a sword. They have never been opened. One is cracked, and through the crack you can see that it is full to the neck of unhusked rice, gone black: seed-corn, laid up against a famine that came five hundred years ago, to other people.',
      shaft: 'A chimney no wider than a forearm, driven up through the rock to the hill-side far above. At noon the light that comes down it is nearly white, and by it you can see that the dome was once plastered and painted with stars.',
      platform: 'A round table of rock left standing when the chamber was cut, a step high. Round its edge runs a groove worn smooth and shining, as wide as a palm trunk, where something has lain coiled for a very long time.',
    },
    features: [
      { id: 'casket', name: 'casket on the stand', keywords: ['casket', 'stand', 'box', 'crown', 'circlet'],
        desc: [
          { if: { flag: 'uva_casket_taken' }, text: 'A small stand of black wood, three-legged, carved with geese. It is empty. There is a square in the dust on top of it, the size of a loaf.' },
          { text: 'On a three-legged stand of black wood, apart from the heap, rests a casket about the size of a loaf, bound at every edge with gold and closed with a clasp shaped like two geese. Everything else in this room was thrown down in haste. This was set in its place with both hands. (If nothing here objected, you could CLAIM it.)' },
        ],
        actions: [
          { verbs: ['claim', 'lift', 'seize'], once: true, done: 'The stand is empty. You have what stood on it.',
            if: { all: [{ not: { mobHere: 'white_naga' } }, { notFlag: 'uva_casket_taken' }, { objectiveOpen: ['uva_nidhan', 'casket'] }] },
            else: [
              { if: { mobHere: 'white_naga' }, text: 'You take one step towards the stand. The White Cobra, without seeming to move at all, is between you and it.' },
              { if: { flag: 'uva_casket_taken' }, text: 'The stand is empty. You have had what stood on it.' },
              { text: 'You put out your hand to the casket, and stop. You have no errand that entitles you to it; and you find that in this room, of all rooms, that matters to you. (This belongs to the business of Bandara Menika, at the house by the fall.)' },
            ],
            do: [
              { msg: 'It is done; the great white body lies across the platform among the gold it kept, and already it looks smaller. You step over a coil as thick as your waist, and take the casket from its stand in both hands. It is lighter than you had supposed. The clasp of the two geese is not locked, and never was; whoever put it here knew that no lock would be needed. You do not open it yet. You stand in the blade of light with the thing in your hands, and it comes to you that there was another way to have had it, and that the old woman by the fall is going to look at your face and know which way you chose.' },
              { giveItem: 'uva_kings_casket' }, { setFlag: 'uva_casket_taken' }, { setFlag: 'uva_naga_slain' },
              { questProgress: ['uva_nidhan', 'casket'] },
              { discover: ['uva_naga_blood', 'The casket taken by the sword', 300] }, { title: 'Slayer of the White Cobra' },
            ] },
        ] },
      { id: 'heap', name: 'heap of old gold', keywords: ['heap', 'gold', 'coins', 'coin', 'treasure', 'armlets', 'rings'],
        desc: 'Gold coin with a standing figure on it, by the bushel; armlets as thick as a thumb; rings; the gold skin of a wooden image that has rotted away inside it. It is the wealth of a kingdom, and it has been lying here since that kingdom ended. Nobody but you, and one old woman, knows that it exists. (If nothing here objected, you could RANSACK the heap. You might ask yourself first whose it is.)',
        actions: [
          { verbs: ['ransack', 'plunder', 'loot'], once: true, done: 'You have filled your pockets here once already. The heap looks no smaller; you do.',
            if: { not: { mobHere: 'white_naga' } },
            else: 'The heap of gold is in the middle of the room, and so is its keeper.',
            do: [
              { msg: 'You go down on your knees at the edge of the platform and fill your hands. The coins are cold, and heavier than money ought to be. You take what a person can carry without being seen to carry it: a double handful of the gold pieces, and an armlet that you push up under your sleeve. Nobody sees. The jars of seed-rice stand round the wall with their lion seals unbroken, and the blade of light does not move. You find that you do not much want to be in this room any longer.' },
              { giveItem: ['ancient_kahavanu', 8] }, { giveItem: 'gold_bangle' }, { setFlag: 'uva_robbed_kings' }, { rep: ['kandy', -3] }, { rep: ['sangha', -2] },
            ] },
        ] },
    ],
    spawns: [{ creature: 'white_naga', max: 1, respawn: 1800 }],
    discover: ['The treasury of the dead kings', 300],
  },
  {
    id: 'uva_namunukula', region: 'uva', title: 'The Shoulder of Namunukula', terrain: 'forest', xy: [4, 1],
    ambient: ['The bamboo creaks and knocks overhead like the rigging of a ship.', 'Something large moves off through the thicket ahead of you, unhurried, breaking things.', 'A stream crosses the path, clear as glass over blue clay, with a rim of rust at its edges.'],
    desc: 'The path climbs out of the terraces into forest, and the forest climbs with it: tall wet timber at first, then smaller trees bearded with moss, then thickets of dwarf bamboo that close over the track like a tunnel. This is the shoulder of the mountain of nine peaks, which stands over Badulla like a wall. Streams come down across the path every few hundred paces, and where they have cut their banks the gravel shows bands of blue and rusty clay; the pits of gem-diggers, some new, some fallen in and full of ferns, pock the slope beside every one. Higher up the bamboo has been broken down in swathes, and the mud is ploughed in long furrows. The path forks at a boulder smeared with turmeric and oil, where travellers leave a leaf or a coin before going on. One way goes down west to the bridge. The other goes up east, steep and wet, towards the cloud.',
    descNight: 'Black bamboo, black sky, and the path a tunnel between them that you follow with your feet. Water runs everywhere. Twice something snorts in the thicket, close at hand, and crashes away; the third time it does not crash away. West is the bridge; east and up, the mountain.',
    exits: {
      west: { to: 'uva_bogoda', stamina: 8 },
      east: { to: 'uva_nine_peaks', stamina: 16,
        if: { any: [{ questActive: 'uva_ghost' }, { questDone: 'uva_ghost' }, { minLevel: 36 }] },
        blocked: 'You look up the path beyond the boulder. It climbs into the cloud, steep as a ladder. On the turmeric-smeared stone, above the leaves and the copper coins, somebody has drawn in charcoal the print of a great cat’s foot, and under it a row of strokes: eleven. There is a strip of a child’s cloth tied to the bush beside it. You have been given no reason to go up there, and that drawing is a reason not to. (Level 36, or the huntsman’s errand: ask at the fire on the Great Plain.)',
        check: { skill: 'climbing', difficulty: 14, fail: 'You go up through the last of the bamboo and on to wet rock. The path is a staircase of roots and running water; two hundred feet above the boulder a hold comes away in your hand, and you slide the whole way back down on your chest, taking a good deal of the mountain with you. (You might try again; you will want a hand free.)', damage: 14 },
        msg: 'You leave a leaf on the boulder, as everybody does, and climb. The bamboo falls behind; then the last of the trees. You go up wet rock on your hands and feet, with the cloud coming down to meet you, until there is nothing above you but wind.' },
    },
    details: {
      boulder: 'A rounded stone the height of a man, daubed yellow with turmeric and shining with oil. Leaves, flowers, copper coins and a few grains of rice lie at its foot. Nobody will tell you whose stone it is. They say only that the mountain has an owner, and that it is as well to be polite.',
      pits: 'Shafts as deep as a house, roofed with a few poles and a sheet of bark, each with its heap of washed gravel. The blue clay under these streams carries stones, and now and then one of the colour of a lotus at sunrise, for which a king’s agent will pay a field. More often it carries nothing, for months.',
      furrows: 'Long troughs in the mud, a hand deep, where something has been rooting for bamboo shoots with its face. The edges are fresh.',
    },
    nodes: ['deep_gem_pit', 'gem_pit', 'bamboo_clump', 'timber_trees', 'cardamom_thicket', 'hollow_bee_tree'],
    spawns: [{ creature: 'uva_hill_boar', max: 2, respawn: 480 }, { creature: 'uva_ravine_bear', max: 1, respawn: 900 }, { creature: 'jungle_fowl', max: 2, respawn: 240 }],
    discover: ['The shoulder of Namunukula', 130],
  },
  {
    id: 'uva_nine_peaks', region: 'uva', title: 'Among the Nine Peaks', terrain: 'mountain', flags: ['nocamp'], xy: [5, 1],
    ambient: ['The cloud closes round you, and for the space of twenty breaths you cannot see your own feet.', 'The wind drops. In the stillness a pebble moves, somewhere above and behind you.', 'The mist tears open, and there is the whole of Uva under your boots; and then it is shut again.'],
    desc: 'Above the bamboo there is rock, and wind, and cloud that comes and goes like breath on a glass. You are on the crest of the mountain: a knife-ridge of grey stone running from summit to summit, nine of them, each a little tower with a cap of stunted trees, and between them saddles of coarse grass where the mist pours through. When it lifts, the whole province is underneath you, the town a scatter of brown in its ring of river. When it closes, you are alone in a small grey room. In the lee of the third peak there is a deep overhang with a floor of dry earth; and scattered down the slope before it are bones. Deer, mostly. A buffalo calf. A dog’s collar of plaited hide, with a brass bell on it. Whatever lives here has been carrying its kills up to this place for years, and has never once been followed. The path goes back down west.',
    descNight: 'Wind, and stars, and the nine peaks black against them like the teeth of a saw. The cloud lies below you tonight, a white floor from which the summits stand up as islands. Under the overhang of the third peak there are two points of green light, low down, that are not stars. The path goes down west.',
    exits: { west: { to: 'uva_namunukula', stamina: 10, msg: 'You go down off the crest, backwards where you must, into the cloud and then into the dripping bamboo, until the turmeric-smeared boulder shows yellow through the stems.' } },
    details: {
      bones: 'Gnawed clean and bleached by the weather: the ribs of sambar, a boar’s skull with the tusks still in it, the small sad cage of a calf. They are not heaped. They lie where each was finished with, over eleven years.',
      collar: 'Plaited hide, with a brass bell the size of a walnut. A herd-boy’s dog wore it. The bell still rings.',
      overhang: 'A hollow under the summit rock, dry in all weathers, floored with fine dust. The dust is printed everywhere with a round pad as broad as your spread hand, and pressed, in one place, into a long shallow bed.',
    },
    spawns: [{ creature: 'uva_ghost_leopard', max: 1, respawn: 1800 }],
    discover: ['The crest of the nine peaks', 200],
  },
];

// ─────────────────────────────── Nodes ───────────────────────────────

const nodes: NodeDef[] = [
  {
    id: 'uva_milch_cows', name: 'the little black cattle', keywords: ['cattle', 'cows', 'cow', 'milk', 'milking'],
    desc: 'The cattle of the hill terraces are small, black and neat as goats, with a hump no bigger than a fist. They graze the bunds between the rice, and come down to the bridge of their own accord at milking-time. Their owners will let a stranger milk who asks, and who leaves the calf its share.',
    verb: 'gather', skill: 'farming', difficulty: 8, stamina: 5, time: 5, charges: [4, 6], respawn: 900, xp: 10,
    yields: [{ item: 'uva_milk', qty: [1, 2] }],
    begin: 'You take a clay pot from the row that stands on the terrace wall, and walk in quietly among the cattle.',
    success: 'You squat at her flank with the pot between your knees. She turns her head, looks you over, and decides to allow it; the milk rings on the clay, thin and blue-white, and then hisses into its own froth.',
    fail: 'She walks three steps forward as you sit down, and three more as you sit down again. A child on the terrace wall, who milks her every day, watches you with great seriousness and does not offer to help.',
    hazard: { chance: 0.08, do: [{ msg: 'She kicks, neatly and without rancour, and sends the pot one way and you the other.', damage: 6 }] },
  },
  {
    id: 'uva_rath_mal_tree', name: 'the red-flowering trees', keywords: ['tree', 'trees', 'flowers', 'flower', 'rath mal', 'red', 'blossom'],
    desc: 'Here and there on the plain stands a tree no taller than two men, gnarled as an old olive, with bark like a crocodile’s back and leaves as stiff as leather. In its season every twig ends in a great round truss of flowers the colour of blood. The frost does not touch them.',
    verb: 'gather', skill: 'foraging', difficulty: 6, stamina: 4, time: 4, charges: [3, 5], respawn: 900, xp: 9,
    yields: [{ item: 'uva_rath_mal', qty: [1, 2] }, { item: 'firewood', qty: 1, chance: 0.25 }],
    begin: 'You walk out across the tussocks to the nearest of the red trees, and look it over for a bough within reach.',
    success: 'You bend down a bough that has never been bent before, and break off a spray where it will not be missed. The flowers are cold and a little sticky, and have no scent at all.',
    fail: 'The best trusses are at the top, where the deer cannot reach them and neither, it turns out, can you. What you can reach is brown at the edges.',
  },
];

// ─────────────────────────────── Recipes ───────────────────────────────

const recipes: RecipeDef[] = [
  {
    id: 'uva_r_aggala', name: 'aggala', skill: 'cooking', rank: 4, category: 'Sweetmeats', station: 'fire', tools: ['pot'],
    inputs: [['rice', 2], ['jaggery', 1], ['pepper', 1]], output: 'uva_aggala', qty: 4, time: 4, xp: 10,
    desc: 'Rice roasted dry in the pot until it smells of nuts, pounded, and kneaded hot with melted jaggery and a reckless quantity of pepper; then rolled between the palms into balls that will keep a month.',
  },
  {
    id: 'uva_r_venison_curry', name: 'black venison curry', skill: 'cooking', rank: 28, category: 'Pot dishes', station: 'fire', tools: ['pot'],
    inputs: [['venison', 1], ['pepper', 1], ['red_onions', 1], ['tamarind', 1]], output: 'uva_venison_curry', qty: 2, time: 6, xp: 30,
    desc: 'Hill venison cooked down with roasted pepper and something sour until the gravy is black and there is almost none of it. The rest-hall at Badulla is known for it as far as the coast.',
  },
  {
    id: 'uva_r_bloom', name: 'bloom of wind-furnace iron', skill: 'smithing', rank: 0, category: 'Smelting', station: 'forge', learned: true,
    inputs: [['iron_ore', 4], ['charcoal', 3]], output: 'uva_bloom_iron', qty: 1, time: 8, xp: 30,
    desc: 'The rusty stone of the grass hills, broken small and charged with charcoal into a furnace that the monsoon blows. The skill is all in the building and the charging; after that, a person sits down and listens to the wind.',
  },
  {
    id: 'uva_r_wind_steel', name: 'cake of Uva wind-steel', skill: 'smithing', rank: 6, category: 'Smelting', station: 'forge', tools: ['hammer'], learned: true,
    inputs: [['uva_bloom_iron', 2], ['charcoal', 2]], output: 'uva_wind_steel', qty: 1, time: 8, xp: 48,
    desc: 'Two blooms broken with the hammer, the bright grains picked from the dull, and the bright welded into one small cake at a heat that only the top of the ridge will give.',
  },
  {
    id: 'uva_r_patana_spear', name: 'broad-bladed Uva spear', skill: 'smithing', rank: 46, category: 'Weapons', station: 'forge', tools: ['hammer', 'tongs'], learned: true,
    inputs: [['uva_wind_steel', 2], ['kitul_heartwood', 1], ['sinew', 2]], output: 'uva_patana_spear', qty: 1, time: 8, xp: 80,
    desc: 'A blade drawn out broad and thin from two cakes of wind-steel, socketed, and bound with wet sinew to a shaft of black kitul, with a cross-bar below.',
  },
  {
    id: 'uva_r_steel_kastane', name: 'wind-steel kastane', skill: 'smithing', rank: 54, category: 'Weapons', station: 'forge', tools: ['hammer', 'tongs'], learned: true,
    inputs: [['uva_wind_steel', 3], ['brass_ingot', 1], ['fine_leather', 1]], output: 'uva_steel_kastane', qty: 1, time: 10, xp: 100,
    desc: 'Three cakes of wind-steel piled, welded and drawn into the short curved blade of the hill country, hilted in horn and brass. The smiths of the ridge teach the making of it only to one who has first made the steel.',
  },
  {
    id: 'uva_r_peg', name: 'jak-wood pegs', skill: 'carpentry', rank: 0, category: 'Joinery', station: 'workbench', tools: ['chisel'], learned: true,
    inputs: [['rough_timber', 1]], output: 'uva_peg', qty: 4, time: 4, xp: 12,
    desc: 'Heartwood split along the grain, never sawn across it, and shaved eight-sided with a taper of a hair’s breadth to the span: the pegs that hold a hill bridge together for three hundred years.',
  },
  {
    id: 'uva_r_bear_leggings', name: 'bear-hide leggings', skill: 'leatherworking', rank: 40, category: 'Hides and furs', tools: ['awl'], learned: true,
    inputs: [['bear_pelt', 1], ['leather', 1], ['sinew', 2]], output: 'uva_bear_leggings', qty: 1, time: 8, xp: 70,
    desc: 'The pelt of a ravine bear cut in two long pieces, fur inward, laced up the back with sinew and soled under the instep with a second thickness of hide.',
  },
  {
    id: 'uva_r_naga_draught', name: 'naga-root draught', skill: 'alchemy', rank: 30, category: 'Decoctions', station: 'fire', tools: ['pot'], learned: true,
    inputs: [['snake_fang', 1], ['iramusu_root', 1], ['honey_comb', 1]], output: 'uva_naga_draught', qty: 2, time: 6, xp: 44,
    desc: 'Iramusu root and wild honey boiled down to a black liquor with the scrapings of a cobra’s fang, by a rule older than the physician who teaches it: that the hurt and the cure are cousins.',
  },
];

export const pack: ContentPack = {
  regions: [region],
  rooms,
  items,
  creatures,
  nodes,
  recipes,
  npcs: uvaPeople,
  quests: uvaQuests,
  projects: [
    {
      id: 'uva_bogoda_bridge', name: 'The Roof of the Bogoda Bridge', room: 'uva_bogoda',
      desc: 'The roofed bridge at Bogoda has carried the Badulla road over its river for four hundred years, without a nail in it. Last monsoon a tree came down the torrent and took a third of the roof and two of the carved pillars; the floor-beams have been open to the rain ever since, and a beam that is rained on for two seasons is a beam that must be replaced. Kalu Naide, the Disava’s master-carpenter, has the measure of every piece in his head. What he has not got is seasoned plank, timber for the pillars, tiles, pegs by the thousand, lac for the balusters, and hands.',
      needs: [{ item: 'plank', qty: 24 }, { item: 'rough_timber', qty: 12 }, { item: 'roof_tiles', qty: 30 }, { item: 'uva_peg', qty: 40 }, { item: 'lac', qty: 6 }],
      labor: 380, flag: 'uva_bridge_roofed',
      site: 'A third of the bridge’s roof is stripped to the rafters, and two of its pillars are props of raw timber. Planks are stacked on the bank under a mat, with a heap of tiles beside them, and a line of charcoal marks along the floor shows where each new piece is to go. The work goes forward a peg at a time. (PROJECTS)',
      done: 'The bridge is whole again. The new tiles are a brighter red than the old, and will be for a generation; the two new pillars are carved, one with a dancer and one with a figure that looks, if you know to look, a little like a traveller with a pack. Rain or sun, there is somebody sitting on the bench above the torrent.',
      complete: 'The roof of the Bogoda bridge is closed! Kalu Naide drove the last peg at sunrise with his father’s mallet, the deaf monk of the rock temple swept the whole length of it instead of half, and the first tavalam to cross under the new tiles was made to stop in the middle while every bullock was garlanded. The Badulla road is dry-shod again, and will be for another four hundred years.',
      rewards: { xp: 950, coins: 130, rep: [['kandy', 5], ['sangha', 2]], title: 'Roofer of the Bogoda Bridge' },
    },
  ],
  events: [
    {
      id: 'uva_perahera', name: 'The Perahera of Muthiyangana', kind: 'festival', region: 'uva',
      desc: 'Once in the season the relics of Muthiyangana are carried round the town of Badulla by torchlight: drummers first, forty of them, then the whip-crackers and the dancers in their silver, then the Disava’s own elephant with the casket under a canopy, and after it every household in the valley with a lamp. The whole of Uva comes down from the hills to see it. The bazaar does not shut, the rest-hall does not empty, and a person who keeps their ears open learns more in one such night than in a month of ordinary ones.',
      schedule: { everyDays: 10, offset: 4, hour: 16, hours: 12 },
      start: 'Drums are sounding from the dagoba of Muthiyangana, and the hill villages are streaming into Badulla with lamps: tonight the relics go round the town in perahera!',
      end: 'The casket has gone back into the dagoba, the Disava’s elephant has been walked down to the river, and the street of Badulla is a litter of torch-ends and trodden flowers. The perahera of Muthiyangana is over.',
      mods: { xp: 1.12 },
      gossip: ['Watch the third drummer in the front rank. He is seventy, and he has not missed a beat since the old King’s time.', 'The Disava’s elephant will not pass the bo-tree without kneeling. Nobody taught him. He simply began one year.', 'My cousin sold more aggala tonight than in the whole of last month. Pilgrims are always hungry, and never for rice.'],
    },
    {
      id: 'uva_wind_week', name: 'The Week of the Great Wind', kind: 'competition', region: 'uva',
      desc: 'When the south-west wind sets in steady over the ridge of the furnaces, so that a cloth held up stands out like a board from dawn to dawn, every furnace on the crest is charged and lit together, and Loku Naide gives out that the wind is working for anybody who will feed it. For as long as it blows, strangers may charge a furnace beside the smiths of the ridge; each bloom drawn is chalked up on the smithy door, and whoever draws most has the master’s hand on it and a share of the season’s steel. (The smelting is his to teach: Loku Naide shows it to anybody who takes up his work, What the Wind Makes.)',
      schedule: { everyDays: 7, offset: 1, hour: 6, hours: 12 },
      start: 'The great wind has set in on the ridge of the furnaces, and every one of them is roaring! Loku Naide is chalking up blooms on the smithy door for anybody who will charge a furnace.',
      end: 'The wind has dropped on the ridge. The furnaces are being broken open one by one, and Loku Naide has rubbed out the tally on the smithy door. The Week of the Great Wind is over.',
      score: { type: 'craft', target: 'uva_bloom_iron', mode: 'sum', label: 'blooms drawn', region: 'uva', min: 3 },
      prizes: [
        { rank: 1, coins: 480, items: [['uva_wind_steel', 4]], title: 'Feeder of the Wind', xp: 680 },
        { rank: 2, coins: 240, items: [['uva_wind_steel', 2]], xp: 400 },
        { rank: 3, coins: 120, items: [['steel_ingot', 2]], xp: 240 },
      ],
      participation: { xp: 60 },
      mods: { gather: 1.1 },
      gossip: ['Break your ore small, as small as a thumbnail. The wind cannot eat what it cannot get round.', 'Do not look into the pipes to see how she is doing. My uncle looked. We call him One-Eyebrow.', 'The furnace at the south end of the row always draws best. Loku Naide gives it to whoever he likes least, so that nobody can say he has favourites.'],
    },
    {
      id: 'uva_yakka_day', name: 'The Day the Yakkas Came Down', kind: 'hunt', region: 'uva',
      desc: 'Now and then, when a rich caravan has been reported on the pass, the Demon King sends his people down to the falls in broad daylight, masks and all, to remind the province who keeps the road. On those days the Disava doubles the reward, the Malay captain stands his men to arms at the gap, and anybody who has doubted that a yakka can bleed is invited to go down to the Falls of Ravana and see.',
      schedule: { everyDays: 8, offset: 6, hour: 9, hours: 8 },
      start: 'Masks at the Falls of Ravana, in full daylight! The Demon King’s people are down on the pass road, a tavalam is penned at the pool, and the Disava has doubled the reward on every one of them.',
      end: 'The pass road is clear to the gap, and the bullocks are drinking at the Falls of Ravana again. The masks have gone back up the rock. The Day the Yakkas Came Down is over.',
      score: { type: 'kill', target: 'false_yakka', mode: 'sum', label: 'masked robbers put to flight', region: 'uva', min: 2 },
      spawns: [{ room: 'uva_ravana_falls', creature: 'false_yakka', max: 2, respawn: 240 }],
      prizes: [
        { rank: 1, coins: 520, items: [['kings_cordial', 2], ['devil_mask', 1]], title: 'Breaker of Masks', xp: 760 },
        { rank: 2, coins: 260, items: [['kings_cordial', 1]], xp: 460 },
        { rank: 3, coins: 130, xp: 280 },
      ],
      participation: { xp: 70 },
      gossip: ['Knock the mask off and he is a frightened man from the next valley. They fight twice as hard for fear of being known.', 'A yakka does not carry an axe with the Disava’s own smith’s mark on it. I looked. I have not said so to the Disava.', 'The drivers would sooner lose the salt than look one of them in the face. That is the whole of the Demon King’s army: the drivers’ eyes.'],
    },
  ],
};
