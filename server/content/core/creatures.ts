import type { Behavior, CreatureDef, Id } from '../../engine/types';

/**
 * The island's animals, and the people who will fight you.
 *
 * Numbers are written against one reference curve, so that a creature's level means the same thing everywhere:
 *   health ≈ 12 + 7L + 0.15L²,  average hit ≈ 2 + 0.9L,  experience ≈ 8 + 4L + 0.35L².
 * `tough`, `fierce` and `worth` scale those for prey (below 1) and for bosses (above 1), and the
 * damage of a named attack is written on the same curve.
 *
 * BALANCE then turns reference numbers into the ones the engine fights with. It is the one place to
 * make the whole bestiary harder or gentler: `npm run balance` plays out the fights and shows the effect.
 */
export const BALANCE = {
  /** Every creature's health: a little more at low levels, where fights are short, and a little less at high ones, where they are long. */
  health: (level: number): number => 1.3 - 0.007 * level,
  /** Every creature's damage, named attacks included. */
  hit: 1.5,
  /** A boss is quicker and surer than its level alone would make it. */
  bossAccuracy: 6,
  bossDefense: 4,
};

interface Opts extends Partial<CreatureDef> {
  /** Multiplier on health. */
  tough?: number;
  /** Multiplier on damage. */
  fierce?: number;
  /** Multiplier on experience. */
  worth?: number;
}

export function creature(id: Id, name: string, level: number, behavior: Behavior, desc: string, o: Opts = {}): CreatureDef {
  const { tough = 1, fierce = 1, worth = 1, attacks, ...rest } = o;
  const prey = behavior === 'passive' || behavior === 'skittish';
  const boss = behavior === 'boss';
  const avg = (2 + 0.9 * level) * fierce * (prey ? 0.6 : 1) * BALANCE.hit;
  const scaled = (n: number): number => Math.max(1, Math.round(n * BALANCE.hit));
  return {
    id, name, level, behavior, desc,
    hp: Math.max(4, Math.round((12 + 7 * level + 0.15 * level * level) * tough * (prey ? 0.7 : 1) * BALANCE.health(level))),
    attack: [Math.max(1, Math.round(avg * 0.6)), Math.max(2, Math.round(avg * 1.4))],
    xp: Math.round((8 + 4 * level + 0.35 * level * level) * worth * (prey ? 0.7 : 1)),
    ...(attacks ? { attacks: attacks.map(a => ({ ...a, dmg: [scaled(a.dmg[0]), scaled(a.dmg[1])] as [number, number] })) } : {}),
    ...(boss ? { accuracy: level * 2 + 6 + BALANCE.bossAccuracy, defense: level * 2 + 4 + BALANCE.bossDefense } : {}),
    ...rest,
  };
}

const beast = ['beast'];
const human = ['human'];

export const creatures: CreatureDef[] = [
  // ───────────── Vermin and small game ─────────────
  creature('wharf_rat', 'wharf rat', 1, 'territorial', 'A sleek brown rat the size of a kitten, grown bold on spilled rice.',
    { damageType: 'bite', tags: [...beast, 'vermin'], loot: [{ item: 'rat_tail', chance: 0.85 }], death: 'The rat squeals and lies still.' }),
  creature('bandicoot', 'bandicoot rat', 2, 'passive', 'A big, bristling field rat with a snout like a pig’s. It can clear a seed-bed in a night.',
    { damageType: 'bite', tags: [...beast, 'vermin'], loot: [{ item: 'rat_tail', chance: 0.9 }] }),
  creature('land_crab', 'land crab', 1, 'passive', 'A purple-backed crab that sidles off with one claw raised like a fencer.',
    { damageType: 'claw', tags: beast, loot: [{ item: 'crab_meat', chance: 0.6 }], nocorpse: true }),
  creature('jungle_fowl', 'jungle fowl', 1, 'skittish', 'The wild cock of the island: flame-orange hackles, a purple tail, and a crow like a rusty hinge.',
    { tags: [...beast, 'game', 'bird'], loot: [{ item: 'fowl' }, { item: 'fowl_feather', qty: [1, 4] }], nocorpse: true }),
  creature('hare', 'black-naped hare', 1, 'skittish', 'A lean hare with a dark patch at the back of its neck, all ears and nerves.',
    { tags: [...beast, 'game'], loot: [{ item: 'hare' }], nocorpse: true }),
  creature('peafowl', 'peacock', 3, 'skittish', 'A peacock, trailing a train of green and bronze through the scrub as if it owned the place.',
    { tags: [...beast, 'game', 'bird'], loot: [{ item: 'peacock_feather', qty: [1, 5] }, { item: 'fowl', chance: 0.7 }], nocorpse: true }),
  creature('giant_squirrel', 'giant squirrel', 2, 'skittish', 'A grizzled squirrel as long as a man’s arm, scolding from a branch.', { tags: beast, nocorpse: true }),
  creature('fruit_bat', 'flying fox', 2, 'skittish', 'A fox-faced bat with a yard of leathery wing.', { tags: beast, active: 'night', nocorpse: true, damageType: 'bite' }),
  creature('pariah_dog', 'pariah dog', 2, 'territorial', 'A rib-thin yellow dog with a torn ear and a low opinion of strangers.', { damageType: 'bite', tags: beast }),
  creature('scorpion', 'black scorpion', 2, 'territorial', 'A glossy scorpion as long as a hand, tail curled over its back.',
    { damageType: 'venom', tags: [...beast, 'vermin'], nocorpse: true, attacks: [{ name: 'sting', dmg: [1, 4], type: 'venom', status: ['poison', 20, 0.3], msg: '{creature} whips its tail forward and stings {target}' }] }),
  creature('giant_centipede', 'giant centipede', 3, 'aggressive', 'A foot of jointed red armour on yellow legs, moving like spilled water.',
    { damageType: 'venom', tags: [...beast, 'vermin'], nocorpse: true, attacks: [{ name: 'bite', dmg: [2, 6], type: 'venom', status: ['poison', 25, 0.35] }] }),
  creature('toque_macaque', 'toque monkey', 3, 'skittish', 'A rilawa: a small red-faced monkey with a whorl of hair like a badly fitting cap. It is weighing up what you are carrying.',
    { damageType: 'bite', tags: beast, loot: [{ item: 'voc_duit', chance: 0.1 }, { item: 'mango', chance: 0.25 }] }),
  creature('mongoose', 'mongoose', 3, 'territorial', 'A grizzled grey mongoose, quick as thought, with small red eyes.', { damageType: 'bite', tags: beast }),
  creature('palm_civet', 'palm civet', 3, 'skittish', 'A long, dark, ring-tailed cat-thing that lives on toddy and stolen fruit.', { tags: beast, active: 'night', damageType: 'bite' }),
  creature('rat_snake', 'rat snake', 2, 'passive', 'A garandiya: six feet of harmless olive-brown snake, welcome in any granary.', { tags: [...beast, 'snake'], damageType: 'bite', skin: [{ item: 'snake_skin', chance: 0.6 }] }),

  // ───────────── Snakes ─────────────
  creature('cobra', 'cobra', 5, 'territorial', 'A naya, reared a third of its length off the ground, hood spread to show the spectacle mark. It sways, and waits for you to be the one who makes a mistake.',
    {
      damageType: 'venom', tags: [...beast, 'snake'], tough: 0.8,
      attacks: [{ name: 'strike', dmg: [3, 8], type: 'venom', status: ['poison', 40, 0.45], msg: '{creature} strikes like a whip-crack and buries its fangs in {target}' }],
      loot: [{ item: 'snake_fang', qty: [1, 2], chance: 0.8 }], skin: [{ item: 'snake_skin' }],
    }),
  creature('hump_nosed_viper', 'hump-nosed viper', 6, 'territorial', 'A stubby brown viper the exact colour of leaf litter, with an upturned snout.',
    {
      damageType: 'venom', tags: [...beast, 'snake'], tough: 0.7,
      attacks: [{ name: 'bite', dmg: [4, 9], type: 'venom', status: ['poison', 45, 0.5] }],
      loot: [{ item: 'snake_fang', qty: [1, 2], chance: 0.8 }], skin: [{ item: 'snake_skin' }],
    }),
  creature('russells_viper', 'tic polonga', 8, 'aggressive', 'Russell’s viper: thick as a wrist, chained with dark ovals, hissing like a kettle. The most feared snake in Ceylon, and it does not back down.',
    {
      damageType: 'venom', tags: [...beast, 'snake'], keywords: ['viper', 'polonga', 'snake'],
      attacks: [{ name: 'strike', dmg: [6, 13], type: 'venom', status: ['poison', 60, 0.6], msg: '{creature} lunges and drives its long fangs into {target}' }],
      loot: [{ item: 'snake_fang', qty: 2 }], skin: [{ item: 'snake_skin', qty: [1, 2] }],
    }),
  creature('python', 'rock python', 10, 'territorial', 'A pimbura: fifteen feet of muscle patterned like a carpet, draped along a branch as though poured there.',
    {
      damageType: 'crush', tags: [...beast, 'snake'], tough: 1.2,
      attacks: [
        { name: 'bite', dmg: [5, 11], type: 'bite' },
        { name: 'coil', dmg: [8, 15], type: 'crush', status: ['stunned', 4, 0.3], msg: '{creature} throws a coil round {target} and squeezes' },
      ],
      skin: [{ item: 'python_skin', chance: 0.9 }],
    }),

  // ───────────── Jungle and scrub ─────────────
  creature('jackal', 'jackal', 4, 'pack', 'A rangy golden jackal with black-tipped ears. Where there is one there are five.',
    { damageType: 'bite', tags: beast, flee: 0.25, skin: [{ item: 'jackal_pelt' }] }),
  creature('water_monitor', 'water monitor', 4, 'territorial', 'A kabaragoya: a six-foot lizard with a forked blue tongue and a tail like a carter’s whip.',
    { damageType: 'claw', tags: beast, attacks: [{ name: 'bite', dmg: [2, 6], type: 'bite' }, { name: 'tail lash', dmg: [3, 8], type: 'crush' }], skin: [{ item: 'monitor_skin' }] }),
  creature('porcupine', 'porcupine', 5, 'territorial', 'A rattling ball of black-and-white quills that runs at you backwards.',
    {
      damageType: 'pierce', tags: beast, armor: 3,
      attacks: [{ name: 'quill-thrust', dmg: [3, 8], type: 'pierce', status: ['bleeding', 15, 0.3], msg: '{creature} backs into {target} in a clatter of quills' }],
      loot: [{ item: 'porcupine_quill', qty: [2, 6] }],
    }),
  creature('wild_boar', 'wild boar', 5, 'aggressive', 'A bristling, high-shouldered boar with yellow tushes and no patience whatever.',
    {
      damageType: 'pierce', tags: [...beast, 'game'],
      attacks: [{ name: 'gore', dmg: [4, 10], type: 'pierce', status: ['bleeding', 15, 0.2] }, { name: 'charge', dmg: [5, 9], type: 'crush' }],
      loot: [{ item: 'boar_meat', qty: [1, 2] }, { item: 'boar_tusk', chance: 0.4 }], skin: [{ item: 'boar_hide' }, { item: 'tallow', chance: 0.5 }],
    }),
  creature('spotted_deer', 'spotted deer', 4, 'skittish', 'A chital: white spots on red-gold, enormous dark eyes, and one hoof always lifted to run.',
    { tags: [...beast, 'game', 'deer'], loot: [{ item: 'venison', qty: [1, 2] }, { item: 'deer_antler', chance: 0.3 }], skin: [{ item: 'deer_hide' }, { item: 'sinew', qty: [1, 2], chance: 0.7 }] }),
  creature('fishing_cat', 'fishing cat', 7, 'territorial', 'A heavy, short-tailed cat, grey with black spots, crouched over the water like an angler.',
    { damageType: 'claw', tags: beast, flee: 0.3, loot: [{ item: 'small_fish', chance: 0.4 }] }),
  creature('sambar', 'sambar stag', 9, 'territorial', 'A deer as big as a pony, shaggy and dark, with antlers like the bare branches of a tree.',
    {
      tags: [...beast, 'game', 'deer'], damageType: 'pierce', flee: 0.3,
      loot: [{ item: 'venison', qty: [2, 4] }, { item: 'sambar_antler', chance: 0.5 }], skin: [{ item: 'deer_hide', qty: 2 }, { item: 'sinew', qty: [2, 3], chance: 0.8 }],
    }),
  creature('hornet_swarm', 'swarm of hornets', 6, 'aggressive', 'Debara: a boiling brown cloud from a nest the size of a rice-sack. People have died of this.',
    {
      article: 'a', damageType: 'venom', tags: [...beast, 'swarm'], nocorpse: true, tough: 0.6, resist: { slash: 0.5, pierce: 0.6, crush: 0.3, shot: 0.8, fire: -0.5 },
      attacks: [{ name: 'sting', dmg: [3, 8], type: 'venom', status: ['poison', 20, 0.4], msg: 'The hornets cover {target}, stinging' }],
      death: 'The swarm thins, scatters and is gone.', keywords: ['hornets', 'swarm', 'debara'],
    }),
  creature('wild_buffalo', 'wild buffalo', 11, 'aggressive', 'A slate-grey bull buffalo with horns a yard long, staring at you down a wet black nose. It has already decided.',
    {
      damageType: 'crush', tags: beast, tough: 1.4, armor: 4,
      attacks: [{ name: 'hook', dmg: [8, 16], type: 'pierce', status: ['bleeding', 20, 0.25] }, { name: 'trample', dmg: [9, 17], type: 'crush', status: ['stunned', 3, 0.2] }],
      loot: [{ item: 'buffalo_horn', qty: [1, 2], chance: 0.8 }], skin: [{ item: 'buffalo_hide' }, { item: 'sinew', qty: [2, 4], chance: 0.8 }, { item: 'tallow', qty: [1, 2], chance: 0.6 }],
    }),
  creature('sloth_bear', 'sloth bear', 13, 'aggressive', 'A shaggy black bear with a long pale muzzle and claws like bill-hooks. The villagers fear it more than the leopard: it goes for the face.',
    {
      damageType: 'claw', tags: beast, tough: 1.2,
      attacks: [{ name: 'maul', dmg: [10, 19], type: 'claw', status: ['bleeding', 25, 0.4], msg: '{creature} rears and rakes {target} with its claws' }, { name: 'bite', dmg: [8, 16], type: 'bite' }],
      loot: [{ item: 'bear_claw', qty: [1, 3] }, { item: 'bear_fat', chance: 0.6 }], skin: [{ item: 'bear_pelt', chance: 0.9 }],
    }),
  creature('leopard', 'leopard', 16, 'aggressive', 'A kotiya: seven feet of dappled gold flowing through the undergrowth without stirring a leaf. It looks at you the way you look at dinner.',
    {
      damageType: 'claw', tags: [...beast, 'cat'], accuracy: 44, defense: 42,
      attacks: [
        { name: 'rake', dmg: [12, 22], type: 'claw', status: ['bleeding', 25, 0.4] },
        { name: 'pounce', dmg: [14, 24], type: 'crush', status: ['stunned', 3, 0.25], msg: '{creature} springs and bears {target} to the ground' },
        { name: 'bite', dmg: [13, 21], type: 'bite' },
      ],
      loot: [{ item: 'leopard_claw', qty: [1, 3] }], skin: [{ item: 'leopard_pelt', chance: 0.85 }],
    }),
  creature('mountain_leopard', 'mist leopard', 32, 'aggressive', 'A leopard of the high plains: heavier, darker and thicker-furred than its lowland cousins, and grey with dew.',
    {
      damageType: 'claw', tags: [...beast, 'cat'],
      attacks: [
        { name: 'rake', dmg: [24, 42], type: 'claw', status: ['bleeding', 30, 0.45] },
        { name: 'pounce', dmg: [26, 46], type: 'crush', status: ['stunned', 3, 0.3], msg: '{creature} comes out of the mist in one bound and bears {target} down' },
      ],
      loot: [{ item: 'leopard_claw', qty: [2, 4] }], skin: [{ item: 'leopard_pelt' }],
    }),

  // ───────────── Water's edge ─────────────
  creature('mugger_crocodile', 'marsh crocodile', 9, 'aggressive', 'A broad-snouted crocodile lying like a log in the shallows, except that logs do not watch.',
    {
      damageType: 'bite', tags: [...beast, 'crocodile'], armor: 5, tough: 1.3,
      attacks: [{ name: 'bite', dmg: [7, 15], type: 'bite', status: ['bleeding', 20, 0.3], msg: '{creature} snaps its jaws shut on {target}' }, { name: 'tail sweep', dmg: [6, 12], type: 'crush', status: ['stunned', 3, 0.2] }],
      loot: [{ item: 'crocodile_tooth', qty: [1, 3] }], skin: [{ item: 'crocodile_skin', chance: 0.7 }],
    }),
  creature('estuarine_crocodile', 'estuarine crocodile', 18, 'aggressive', 'The great salt-water crocodile: sixteen feet of ridged olive hide and a head as long as a table.',
    {
      damageType: 'bite', tags: [...beast, 'crocodile'], armor: 8, tough: 1.4,
      attacks: [{ name: 'bite', dmg: [14, 26], type: 'bite', status: ['bleeding', 25, 0.4], msg: '{creature} snaps its jaws shut on {target}' }, { name: 'death roll', dmg: [18, 30], type: 'crush', status: ['stunned', 4, 0.25], msg: '{creature} seizes {target} and rolls' }],
      loot: [{ item: 'crocodile_tooth', qty: [2, 5] }], skin: [{ item: 'crocodile_skin' }],
    }),

  // ───────────── Beneath the sea ─────────────
  creature('stingray', 'stingray', 8, 'territorial', 'A flat brown diamond half buried in the sand, with a tail like a riding-whip.',
    { damageType: 'venom', tags: [...beast, 'sea'], attacks: [{ name: 'sting', dmg: [6, 12], type: 'venom', status: ['poison', 40, 0.5] }], loot: [{ item: 'stingray_barb', chance: 0.7 }], nocorpse: true }),
  creature('moray_eel', 'moray eel', 10, 'territorial', 'A mottled head as thick as a thigh, gaping from a hole in the coral, full of glass teeth.',
    { damageType: 'bite', tags: [...beast, 'sea'], attacks: [{ name: 'bite', dmg: [8, 15], type: 'bite', status: ['bleeding', 20, 0.4] }], nocorpse: true }),
  creature('great_barracuda', 'great barracuda', 11, 'aggressive', 'A motionless silver lance hanging in the blue, grinning.',
    { damageType: 'bite', tags: [...beast, 'sea'], nocorpse: true, loot: [{ item: 'barracuda', chance: 0.5 }] }),
  creature('sea_snake', 'banded sea snake', 12, 'territorial', 'A paddle-tailed snake ringed in black and pale blue, swimming with lazy grace. Its venom is worse than a cobra’s.',
    { damageType: 'venom', tags: [...beast, 'sea', 'snake'], tough: 0.7, attacks: [{ name: 'bite', dmg: [8, 14], type: 'venom', status: ['poison', 70, 0.6] }], nocorpse: true, loot: [{ item: 'snake_fang', chance: 0.6 }] }),
  creature('reef_shark', 'reef shark', 14, 'aggressive', 'A grey shark with black-tipped fins, circling closer on each pass.',
    { damageType: 'bite', tags: [...beast, 'sea', 'shark'], attacks: [{ name: 'bite', dmg: [11, 21], type: 'bite', status: ['bleeding', 25, 0.4] }], loot: [{ item: 'shark_tooth', qty: [1, 3] }], skin: [{ item: 'shark_skin', chance: 0.6 }] }),
  creature('bull_shark', 'bull shark', 22, 'aggressive', 'A thick, blunt, bad-tempered shark that comes right up the river mouths.',
    { damageType: 'bite', tags: [...beast, 'sea', 'shark'], tough: 1.2, attacks: [{ name: 'bite', dmg: [17, 31], type: 'bite', status: ['bleeding', 30, 0.45] }, { name: 'ram', dmg: [14, 24], type: 'crush', status: ['stunned', 3, 0.2] }], loot: [{ item: 'shark_tooth', qty: [2, 4] }], skin: [{ item: 'shark_skin' }] }),
  creature('tiger_shark', 'tiger shark', 30, 'aggressive', 'A striped monster with a head like a coal-scuttle. It eats turtles shell and all.',
    { damageType: 'bite', tags: [...beast, 'sea', 'shark'], tough: 1.3, attacks: [{ name: 'bite', dmg: [24, 42], type: 'bite', status: ['bleeding', 30, 0.5] }], loot: [{ item: 'shark_tooth', qty: [3, 6] }], skin: [{ item: 'shark_skin', qty: 2 }] }),

  // ───────────── Protected creatures ─────────────
  creature('elephant', 'wild elephant', 25, 'passive', 'A cow elephant, grey as a monsoon cloud, fanning her ears and stripping a branch with casual, enormous strength. A calf leans against her leg.',
    { tags: beast, tough: 3, protected: 'You lower your weapon. On this island the elephant belongs to the king, to the temples and to itself, and no one who harms one is forgiven.', keywords: ['elephant'] }),
  creature('tusker', 'great tusker', 30, 'passive', 'A bull elephant with tusks that sweep almost to the ground, moving through the trees like a hill that has decided to walk. Perhaps one in a hundred bulls carries ivory like that.',
    { tags: beast, tough: 4, protected: 'You could no more strike that animal than strike a temple. You stand very still until it has gone by.', keywords: ['tusker', 'elephant'] }),
  creature('slender_loris', 'slender loris', 1, 'passive', 'A tiny, stick-limbed creature clinging to a twig, regarding you with eyes like two brown lamps.',
    { tags: beast, active: 'night', protected: 'It blinks at you, slowly. You find you cannot.' }),
  creature('pangolin', 'pangolin', 3, 'passive', 'A walking pine-cone with a long snout, shuffling from one ant-hill to the next.',
    { tags: beast, active: 'night', protected: 'It rolls itself into an armoured ball and waits for you to go away. You go away.' }),
  creature('sea_turtle', 'sea turtle', 6, 'passive', 'A great green turtle, hauling herself up the beach with slow sweeps of her flippers.',
    { tags: [...beast, 'sea'], protected: 'The fishermen say that whoever harms a nesting turtle will catch nothing for seven years. You let her be.' }),

  // ───────────── People ─────────────
  creature('footpad', 'footpad', 3, 'aggressive', 'A thin man with a cloth over the lower half of his face and a cudgel held low.',
    { tags: human, damageType: 'crush', coins: [2, 12], flee: 0.25, loot: [{ item: 'ironwood_cudgel', chance: 0.05 }, { item: 'arrack', chance: 0.15 }, { item: 'betel_quid', chance: 0.4 }, { item: 'small_strongbox', chance: 0.05 }], nocorpse: true, death: 'The footpad drops his cudgel, clutches his ribs and stumbles away into the dark.' }),
  creature('smuggler', 'smuggler', 6, 'territorial', 'A hard-eyed boatman with a cutlass in his sash and a bale he would rather you had not seen.',
    { tags: human, damageType: 'slash', coins: [6, 30], flee: 0.2, rep: [['smugglers', -3], ['crown', 1]], loot: [{ item: 'arrack', chance: 0.3 }, { item: 'cinnamon_bark', qty: [1, 3], chance: 0.3 }, { item: 'iron_cutlass', chance: 0.04 }, { item: 'small_strongbox', chance: 0.1 }], nocorpse: true, death: 'The smuggler goes down cursing, rolls into the shadows and is gone.' }),
  creature('deserter', 'deserter', 8, 'aggressive', 'A gaunt soldier in the rags of a red coat, with a musket he has kept clean when he kept nothing else.',
    {
      tags: human, damageType: 'pierce', coins: [4, 26], flee: 0.2,
      attacks: [{ name: 'bayonet thrust', dmg: [5, 12], type: 'pierce' }, { name: 'musket shot', dmg: [9, 18], type: 'shot', weight: 0.4, msg: '{creature} levels his musket and fires at {target}' }],
      loot: [{ item: 'paper_cartridge', qty: [1, 4], chance: 0.6 }, { item: 'ships_biscuit', qty: [1, 2], chance: 0.5 }, { item: 'bandage', chance: 0.3 }], nocorpse: true,
      death: 'The deserter throws down his musket and runs for the trees.',
    }),
  creature('river_pirate', 'river pirate', 9, 'pack', 'A raft-robber of the upper river, stripped to a loincloth and oiled so that no hand can hold him.',
    { tags: human, damageType: 'slash', coins: [8, 36], flee: 0.2, loot: [{ item: 'kaththa', chance: 0.06 }, { item: 'arrack', chance: 0.25 }], nocorpse: true, death: 'The pirate dives into the brown water and does not come up where you can see.' }),
  creature('dacoit', 'dacoit', 13, 'pack', 'A highway robber with a spear, a shield, and a blackened face.',
    { tags: human, damageType: 'pierce', coins: [14, 60], flee: 0.15, loot: [{ item: 'javelin', chance: 0.08 }, { item: 'hide_shield', chance: 0.03 }, { item: 'herbal_tonic', chance: 0.2 }, { item: 'monkey_paw', chance: 0.06 }], nocorpse: true, death: 'The dacoit falls back, bleeding, and is dragged off by his fellows.' }),
  creature('dacoit_chief', 'dacoit chief', 16, 'boss', 'A big scarred man in a stolen officer’s sash, with a keteriya axe over his shoulder and a price on his head in three provinces.',
    {
      tags: human, tough: 2.4, worth: 4, coins: [150, 320], damageType: 'slash',
      attacks: [{ name: 'axe sweep', dmg: [14, 26], type: 'slash', status: ['bleeding', 20, 0.3] }, { name: 'shield bash', dmg: [10, 18], type: 'crush', status: ['stunned', 3, 0.3] }],
      loot: [{ item: 'keteriya', chance: 0.25 }, { item: 'physicians_draught', qty: 2 }, { item: 'silver_ducatoon', qty: [2, 6] }], nocorpse: true,
      death: 'The chief crashes to his knees. "Enough," he says. "Enough." His men are already running.',
    }),
  creature('sea_rover', 'sea rover', 20, 'pack', 'A pirate of the Malabar coast in a quilted coat, with a long knife in each hand.',
    { tags: human, damageType: 'slash', coins: [30, 110], flee: 0.15, loot: [{ item: 'malay_kris', chance: 0.05 }, { item: 'old_arrack', chance: 0.1 }, { item: 'silver_ducatoon', chance: 0.2 }], nocorpse: true, death: 'The rover breaks off and runs for the boats.' }),
  creature('renegade', 'renegade mercenary', 28, 'pack', 'A soldier of fortune who has sold his sword to five flags and betrayed four. His kit is superb and none of it matches.',
    {
      tags: human, damageType: 'slash', coins: [60, 200], flee: 0.1, armor: 9,
      attacks: [{ name: 'sabre cut', dmg: [22, 38], type: 'slash', status: ['bleeding', 25, 0.3] }, { name: 'pistol shot', dmg: [28, 46], type: 'shot', weight: 0.3, msg: '{creature} draws a pistol left-handed and fires at {target}' }],
      loot: [{ item: 'fine_cartridge', qty: [2, 6], chance: 0.5 }, { item: 'physicians_draught', chance: 0.3 }, { item: 'officers_sabre', chance: 0.04 }], nocorpse: true,
      death: 'The renegade staggers back, salutes you ironically with his broken blade, and collapses.',
    }),
  creature('false_yakka', 'masked robber', 36, 'pack', 'A robber in a horned and fanged dance mask and a kilt of dried leaves, shrieking. The mask is carved wood; the axe is entirely real.',
    {
      tags: human, damageType: 'slash', coins: [90, 260], armor: 10, keywords: ['yakka', 'robber', 'masked'],
      attacks: [{ name: 'axe blow', dmg: [28, 48], type: 'slash', status: ['bleeding', 25, 0.35] }, { name: 'torch thrust', dmg: [22, 36], type: 'fire', status: ['burning', 15, 0.35], weight: 0.4 }],
      loot: [{ item: 'devil_mask', chance: 0.15 }, { item: 'kings_cordial', chance: 0.15 }, { item: 'gold_nugget', chance: 0.08 }], nocorpse: true,
      death: 'The mask splits and falls away. Under it is only a frightened man, who crawls off into the dark.',
    }),

  // ───────────── Named terrors (bosses) ─────────────
  creature('king_rat', 'the Godown King', 4, 'boss', 'A grey-muzzled monster of a rat, the size of a terrier, with one eye and a tail as thick as a rope’s end. Lesser rats pour round it like courtiers.',
    {
      article: '', tags: [...beast, 'vermin'], damageType: 'bite', tough: 1.8, worth: 3, keywords: ['king', 'rat'],
      attacks: [{ name: 'bite', dmg: [4, 9], type: 'bite', status: ['bleeding', 10, 0.25] }],
      loot: [{ item: 'rat_tail', qty: 3 }, { item: 'silver_ducatoon', chance: 0.5 }], nocorpse: true, death: 'The Godown King gives one last furious shriek and dies as it lived: biting.',
    }),
  creature('man_eater', 'the Man-Eater', 24, 'boss', 'An old leopard, gaunt, with a broken canine and a porcupine quill festered deep in one paw. It cannot catch deer any longer. It has found something slower.',
    {
      article: '', tags: [...beast, 'cat'], damageType: 'claw', tough: 2.3, worth: 4, keywords: ['man-eater', 'leopard', 'maneater'],
      attacks: [
        { name: 'rake', dmg: [17, 30], type: 'claw', status: ['bleeding', 30, 0.45] },
        { name: 'pounce', dmg: [19, 33], type: 'crush', weight: 0.5, status: ['stunned', 3, 0.3], msg: 'The Man-Eater drops on {target} from above without a sound' },
      ],
      loot: [{ item: 'leopard_claw', qty: 4 }], skin: [{ item: 'leopard_pelt' }],
    }),
  creature('maha_kimbula', 'Maha Kimbula', 26, 'boss', 'The Great Crocodile: twenty feet long, black with age, with a brass anklet grown into the scales of the left foreleg. No one knows whose it was.',
    {
      article: '', tags: [...beast, 'crocodile'], damageType: 'bite', tough: 2.42, worth: 4, armor: 10, keywords: ['crocodile', 'kimbula', 'old one', 'great crocodile'],
      attacks: [
        { name: 'bite', dmg: [19, 33], type: 'bite', status: ['bleeding', 30, 0.4], msg: 'Maha Kimbula’s jaws crash shut on {target}' },
        { name: 'death roll', dmg: [21, 36], type: 'crush', weight: 0.5, status: ['stunned', 4, 0.3], msg: 'Maha Kimbula clamps its jaws on {target} and rolls, and rolls' },
        { name: 'tail sweep', dmg: [16, 28], type: 'crush', weight: 0.6 },
      ],
      loot: [{ item: 'crocodile_tooth', qty: [5, 8] }, { item: 'ancient_kahavanu', qty: [1, 3] }], skin: [{ item: 'crocodile_skin', qty: 2 }],
    }),
  creature('masked_captain', 'the Demon King', 42, 'boss', 'A giant of a man in a towering mask of eighteen faces, cloaked in bearskin, with a cavalry sabre in one fist and a burning brand in the other. His voice booms from behind the wood. It has a Rotterdam accent.',
    {
      article: '', tags: human, damageType: 'slash', tough: 2.5, worth: 5, armor: 13, coins: [900, 1600], keywords: ['demon', 'king', 'captain'],
      attacks: [
        { name: 'sabre cut', dmg: [33, 55], type: 'slash', status: ['bleeding', 30, 0.4] },
        { name: 'firebrand', dmg: [29, 48], type: 'fire', status: ['burning', 20, 0.4], msg: 'The Demon King thrusts his blazing brand into {target}' },
        { name: 'roar', dmg: [14, 24], type: 'crush', status: ['weakened', 20, 0.4], weight: 0.5, msg: 'The Demon King bellows through the mask, and the cavern throws it back a hundredfold at {target}' },
      ],
      loot: [{ item: 'devil_mask' }, { item: 'kings_cordial', qty: 3 }, { item: 'gold_bar', qty: [1, 2] }], nocorpse: true,
      death: 'The great mask topples from his shoulders and splits on the stone. The man beneath is old, grey and astonished. "Thirty years," he says, "thirty years they believed it," and he begins, horribly, to laugh.',
    }),
  creature('white_naga', 'the White Cobra', 45, 'boss', 'A cobra as thick as a palm trunk and white as salt, coiled on a heap of old gold. Its hood, spread, would shade a table. The stories say the dead kings set nagas to guard what they buried. The stories did not mention the size.',
    {
      article: '', tags: [...beast, 'snake'], damageType: 'venom', tough: 2.3, worth: 6, armor: 10, keywords: ['cobra', 'naga', 'snake'],
      attacks: [
        { name: 'strike', dmg: [34, 56], type: 'venom', status: ['poison', 30, 0.4], msg: 'The White Cobra strikes (a blur as long as a boat) and its fangs go into {target}' },
        { name: 'coil', dmg: [33, 54], type: 'crush', status: ['stunned', 3, 0.25] },
        { name: 'spray of venom', dmg: [20, 34], type: 'venom', status: ['weakened', 25, 0.5], weight: 0.5, msg: 'The White Cobra rears back and spits a mist of venom into the eyes of {target}' },
      ],
      loot: [{ item: 'snake_fang', qty: 2 }, { item: 'ancient_kahavanu', qty: [6, 12] }, { item: 'cut_padparadscha', chance: 0.5 }], skin: [{ item: 'python_skin', qty: 3 }],
    }),
];
