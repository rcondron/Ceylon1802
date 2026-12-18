import type { ContentPack, FishEntry, FishTableDef, LootEntry, LootTableDef, NodeDef } from '../../engine/types';

/**
 * Everything that is taken from the land and the water: resource nodes that rooms can
 * reference, the forage and snare tables for each kind of country, the gem-washing
 * table, and the fishing tables.
 *
 * Node `name` is used mid-sentence ("X is working at the cinnamon bushes"), and
 * `desc` is the line shown in the room, so both are written to be read that way.
 */

type V = NodeDef['verb'];

function node(
  id: string, name: string, desc: string, verb: V, skill: string, difficulty: number,
  yields: LootEntry[], x: Partial<NodeDef> = {},
): NodeDef {
  return {
    id, name, desc, verb, skill, difficulty, yields,
    stamina: 5, charges: [4, 7], respawn: 600,
    xp: Math.round(4 + difficulty * 0.6),
    ...x,
  };
}

const y = (item: string, qty: number | [number, number] = 1, chance?: number, minRank?: number): LootEntry =>
  ({ item, qty, ...(chance !== undefined ? { chance } : {}), ...(minRank ? { minRank } : {}) });

export const nodes: NodeDef[] = [
  // ── Palms ──
  node('coconut_palms', 'the coconut palms', 'Coconut palms lean out overhead, heavy with clusters of nuts.', 'climb', 'climbing', 2,
    [y('coconut', [1, 3]), y('king_coconut', 1, 0.2), y('palm_leaf', [1, 2], 0.4)],
    { tool: 'climbing_loop', keywords: ['palm', 'palms', 'coconut', 'coconuts'], stamina: 6, time: 4,
      success: 'You twist the nuts free and let them thump down into the sand.',
      fail: 'You get half-way up, lose your grip on the ringed trunk, and slide back down with skinned shins.',
      hazard: { chance: 0.04, do: [{ msg: 'A dry frond gives way under your hand and you come down hard.', damage: 4 }] } }),
  node('king_coconut_palms', 'the king coconut palms', 'A stand of short thambili palms carries bright orange nuts within easy reach.', 'pick', 'foraging', 0,
    [y('king_coconut', [1, 2])], { keywords: ['thambili', 'king', 'coconut', 'palms'], stamina: 3, charges: [3, 5], respawn: 480 }),
  node('toddy_palms', 'the toddy palms', 'Several palms here are joined crown to crown by tappers’ ropes, their flower-stalks bound and bruised for toddy.', 'tap', 'climbing', 8,
    [y('palm_sap', [1, 2])],
    { tool: 'tapping_knife', rank: 5, keywords: ['toddy', 'palms', 'palm', 'sap'], stamina: 7, time: 4,
      success: 'You pare a fresh slice from the flower-stalk and the sap runs sweet and cloudy.',
      fail: 'The cut is wrong; the stalk only weeps a few drops.' }),
  node('kitul_palms', 'the kitul palms', 'Tall fishtail palms stand here, their great flower-heads hanging like green hair.', 'tap', 'climbing', 14,
    [y('kitul_sap', [1, 2])],
    { tool: 'tapping_knife', rank: 10, keywords: ['kitul', 'fishtail', 'palms', 'palm', 'sap'], stamina: 8, time: 5,
      success: 'You shave the bound flower and set your pot beneath; the sap comes thick and golden.',
      fail: 'The flower is not ready. You get nothing for your climb.' }),
  node('areca_palms', 'the areca palms', 'Slender areca palms, straight as spears, carry bunches of orange nuts under their crowns.', 'climb', 'climbing', 6,
    [y('areca_nut', [2, 5])],
    { tool: 'climbing_loop', rank: 3, keywords: ['areca', 'palms', 'nuts', 'puwak'], stamina: 6, time: 4,
      success: 'You cut a bunch loose and it rattles down through the fronds.' }),
  node('palmyra_palms', 'the palmyra palms', 'Black-trunked palmyra palms rattle their stiff fans in the wind.', 'cut', 'foraging', 4,
    [y('ola_leaf', [1, 3]), y('palm_leaf', [1, 3], 0.6)],
    { tool: 'machete', keywords: ['palmyra', 'palms', 'fan', 'fans', 'leaves'], stamina: 5,
      success: 'You lop down young fans and trim them.' }),

  // ── Cinnamon and spice ──
  node('cinnamon_bushes', 'the cinnamon bushes', 'Coppiced cinnamon bushes crowd together here, their young shoots red at the tips.', 'peel', 'peeling', 3,
    [y('cinnamon_bark', [1, 3])],
    { tool: 'peeling_knife', keywords: ['cinnamon', 'bushes', 'bush', 'shoots', 'kurundu'], stamina: 4, charges: [5, 8], respawn: 540,
      success: 'You ring the shoot, slit it, and ease the bark off whole in a long curl.',
      fail: 'The bark tears and comes away in useless flakes. The sap is not running in this shoot.' }),
  node('old_cinnamon_grove', 'the old cinnamon trees', 'Cinnamon grown wild into real trees stands here, the bark thick and dark and rich with oil.', 'peel', 'peeling', 24,
    [y('cinnamon_bark', [3, 5])],
    { tool: 'peeling_knife', rank: 20, keywords: ['cinnamon', 'trees', 'tree', 'grove', 'kurundu'], stamina: 6, time: 4, charges: [4, 6], respawn: 900,
      success: 'The old bark lifts with a crack, heavy and fragrant.',
      fail: 'The old bark is tight to the wood. You spoil a strip getting it off.' }),
  node('pepper_vines', 'the pepper vines', 'Pepper vines climb the tree trunks here, hung with strings of green and red berries.', 'pick', 'foraging', 14,
    [y('pepper', [1, 3])], { rank: 10, keywords: ['pepper', 'vines', 'vine', 'berries'], stamina: 4 }),
  node('cardamom_thicket', 'the cardamom thicket', 'Wild cardamom grows in the wet shade, its pods clustered close against the ground.', 'pick', 'foraging', 24,
    [y('cardamom', [1, 3])],
    { rank: 20, keywords: ['cardamom', 'thicket', 'pods', 'enasal'], stamina: 4, charges: [3, 5], respawn: 900,
      hazard: { chance: 0.12, do: [{ if: { not: { wearing: 'tag:leechproof' } }, msg: 'Leeches loop up out of the wet leaf-litter and fasten on your ankles.', status: ['leeches', 120] }] } }),
  node('turmeric_patch', 'the turmeric patch', 'Broad turmeric leaves mark a patch where the yellow roots can be grubbed up.', 'dig', 'foraging', 5,
    [y('turmeric', [1, 3])], { tool: 'shovel', keywords: ['turmeric', 'patch', 'roots', 'kaha'], stamina: 5 }),
  node('tamarind_tree', 'the tamarind tree', 'A huge old tamarind spreads its feathery shade, hung with brown pods.', 'pick', 'foraging', 2,
    [y('tamarind', [1, 3])], { keywords: ['tamarind', 'tree', 'pods', 'siyambala'], stamina: 3 }),
  node('betel_vines', 'the betel vines', 'Betel vines twine up a row of stakes, their heart-shaped leaves glossy and dark.', 'pick', 'foraging', 2,
    [y('betel_leaf', [2, 5])], { keywords: ['betel', 'vines', 'vine', 'leaves', 'bulath'], stamina: 3 }),

  // ── Fruit, roots and herbs ──
  node('fruit_trees', 'the fruit trees', 'Fruit trees gone half wild grow here: mango, plantain and papaya among the weeds.', 'pick', 'foraging', 0,
    [y('mango', [1, 2], 0.6), y('plantain', [1, 3], 0.6), y('papaya', 1, 0.35), y('lime', [1, 3], 0.4)],
    { keywords: ['fruit', 'trees', 'tree', 'mango', 'plantain', 'papaya'], stamina: 3, charges: [4, 6], respawn: 480,
      fail: 'What you can reach is green, or the bats have been at it.' }),
  node('jak_tree', 'the jak tree', 'A great jak tree bears fruit the size of grain sacks straight out of its trunk.', 'cut', 'foraging', 4,
    [y('jackfruit', 1), y('breadfruit', 1, 0.3)],
    { tool: 'knife', keywords: ['jak', 'jack', 'jackfruit', 'tree', 'kos'], stamina: 5, charges: [2, 4], respawn: 900,
      success: 'You saw through the stalk and catch the spiny weight of it against your chest.' }),
  node('cashew_trees', 'the cashew trees', 'Low, crooked cashew trees sprawl over the sand, hung with red cashew-apples.', 'pick', 'foraging', 3,
    [y('cashew_nuts', [1, 3])], { keywords: ['cashew', 'trees', 'tree', 'kaju'], stamina: 3 }),
  node('wood_apple_trees', 'the wood-apple trees', 'Thorny wood-apple trees have dropped their hard grey fruit in the dust.', 'gather', 'foraging', 2,
    [y('wood_apple', [1, 3])], { keywords: ['wood-apple', 'woodapple', 'wood', 'apple', 'trees', 'divul'], stamina: 3 }),
  node('pineapple_patch', 'the pineapple patch', 'Spiky pineapple plants make a patch of ground here not to be walked through.', 'cut', 'foraging', 4,
    [y('pineapple', [1, 2])], { tool: 'knife', keywords: ['pineapple', 'pineapples', 'patch', 'annasi'], stamina: 3, charges: [2, 4] }),
  node('yam_bank', 'the yam bank', 'Yam vines trail over a bank of soft red earth.', 'dig', 'foraging', 3,
    [y('wild_yam', [1, 3])], { tool: 'shovel', keywords: ['yam', 'yams', 'bank', 'vines'], stamina: 5 }),
  node('lotus_pond', 'the lotus pond', 'Pink lotus stand above the still water; their roots lie in the mud beneath.', 'gather', 'foraging', 4,
    [y('lotus_root', [1, 2])],
    { keywords: ['lotus', 'pond', 'roots', 'nelum'], stamina: 5,
      success: 'You wade in to the thighs and feel out the fat roots with your feet.',
      hazard: { chance: 0.15, do: [{ if: { not: { wearing: 'tag:leechproof' } }, msg: 'When you wade out again your legs are black with leeches.', status: ['leeches', 120] }] } }),
  node('berry_bushes', 'the berry bushes', 'Thorny bushes along the path are spotted with dark berries.', 'pick', 'foraging', 0,
    [y('wild_berries', [1, 3])], { keywords: ['berry', 'berries', 'bushes', 'bush'], stamina: 2, charges: [3, 5], respawn: 420 }),
  node('herb_patch', 'the herb patch', 'Low green herbs grow thick in the damp ground here.', 'gather', 'foraging', 3,
    [y('wild_herbs', [1, 3]), y('gotukola', [1, 2], 0.5), y('kohomba_leaf', [1, 2], 0.3)],
    { keywords: ['herb', 'herbs', 'patch', 'gotukola'], stamina: 3, respawn: 480 }),
  node('neem_tree', 'the kohomba tree', 'A kohomba tree, bitter in every leaf, shades the path.', 'pick', 'foraging', 2,
    [y('kohomba_leaf', [2, 4])], { keywords: ['kohomba', 'neem', 'margosa', 'tree', 'leaves'], stamina: 3 }),
  node('medicinal_grove', 'the medicine trees', 'This part of the forest is a physician’s garden run wild: creepers, roots and nut-trees that every vedarala knows.', 'gather', 'foraging', 20,
    [y('iramusu_root', [1, 2], 0.6), y('venivel_vine', [1, 2], 0.5), y('aralu_nut', [1, 3], 0.6), y('pathpadagam', [1, 2], 0.4)],
    { rank: 15, keywords: ['medicine', 'medicinal', 'trees', 'grove', 'creepers', 'roots'], stamina: 4, charges: [3, 5], respawn: 900,
      fail: 'You cannot tell the right creeper from its poisonous cousin, and leave both alone.' }),
  node('snakeroot_bank', 'the snakeroot bank', 'On a dry bank grows ekaweriya, the snakeroot, whose root is the cure for venom.', 'dig', 'foraging', 32,
    [y('ekaweriya_root', [1, 2])],
    { rank: 25, tool: 'shovel', keywords: ['snakeroot', 'ekaweriya', 'bank', 'root'], stamina: 5, charges: [2, 3], respawn: 1500,
      hazard: { chance: 0.12, do: [{ msg: 'Something stirs in the roots. A hood rises out of the hole you have made!', spawn: 'cobra' }] } }),
  node('rumassala_slope', 'the herb-covered slope', 'The slope is thick with plants that grow nowhere else on this coast.', 'gather', 'foraging', 16,
    [y('rumassala_herb', [1, 2]), y('wild_herbs', [1, 2], 0.5)],
    { rank: 12, keywords: ['slope', 'herbs', 'herb', 'plants'], stamina: 4, charges: [2, 4], respawn: 1200 }),
  node('orchid_branch', 'the mossy bough', 'High on a mossy bough, a spray of pale orchids hangs in the mist.', 'climb', 'climbing', 38,
    [y('cloud_orchid', 1)],
    { rank: 30, keywords: ['orchid', 'orchids', 'bough', 'branch'], stamina: 10, time: 5, charges: [1, 2], respawn: 3600,
      success: 'You inch out along the bough and lift the orchid away with its roots whole.',
      fail: 'The moss is slick as soap. You cannot reach it.',
      hazard: { chance: 0.1, do: [{ msg: 'Your foot goes from under you and you fall through the branches.', damage: 14 }] } }),
  node('maana_grass', 'the maana grass', 'Maana grass stands shoulder-high here, its blades edged like saws.', 'cut', 'foraging', 5,
    [y('maana_grass', [2, 4])], { tool: 'sickle', keywords: ['maana', 'mana', 'grass'], stamina: 4 }),
  node('lac_trees', 'the lac trees', 'The twigs of these trees are crusted with the red resin of the lac insect.', 'cut', 'foraging', 14,
    [y('lac', [1, 2])], { rank: 12, tool: 'knife', keywords: ['lac', 'trees', 'twigs', 'resin'], stamina: 3, charges: [3, 4], respawn: 1200 }),
  node('wild_cotton', 'the cotton trees', 'Silk-cotton trees have split their pods, and white floss lies caught in the scrub.', 'gather', 'foraging', 3,
    [y('cotton_boll', [1, 3])], { keywords: ['cotton', 'trees', 'floss', 'pods'], stamina: 3 }),

  // ── Wood, cane and fibre ──
  node('deadfall', 'the deadfall', 'Fallen branches lie about, dry enough to burn.', 'gather', 'foraging', 0,
    [y('firewood', [1, 3]), y('jungle_vine', 1, 0.2)],
    { keywords: ['deadfall', 'branches', 'wood', 'firewood', 'sticks'], stamina: 3, charges: [5, 8], respawn: 300, xp: 2,
      success: 'You break up dead branches and tie a bundle.' }),
  node('driftwood', 'the driftwood', 'The tide has left a line of bleached driftwood along the sand.', 'gather', 'foraging', 0,
    [y('firewood', [1, 2]), y('plank', 1, 0.08), y('coir_fibre', [1, 2], 0.25)],
    { keywords: ['driftwood', 'wood', 'wrack'], stamina: 3, charges: [4, 6], respawn: 420, xp: 2 }),
  node('coconut_husks', 'the husk pits', 'Coconut husks lie rotting in pits of brackish water, ready to be beaten into coir.', 'gather', 'foraging', 2,
    [y('coir_fibre', [2, 4])],
    { keywords: ['husk', 'husks', 'pits', 'coir'], stamina: 5, success: 'You haul out a soaked husk and beat the fibre free with a stick. It stinks nobly.' }),
  node('vine_tangle', 'the vine tangle', 'Creepers as thick as a thumb hang in loops from the canopy.', 'cut', 'foraging', 0,
    [y('jungle_vine', [2, 4])], { tool: 'knife', keywords: ['vine', 'vines', 'creepers', 'tangle', 'lianas'], stamina: 3, respawn: 420 }),
  node('bamboo_clump', 'the bamboo clump', 'A clump of giant bamboo creaks and knocks in the wind.', 'cut', 'woodcutting', 2,
    [y('bamboo_pole', [1, 3])], { tool: 'machete', keywords: ['bamboo', 'clump', 'poles'], stamina: 5,
      success: 'You cut through at the joint and drag the pole clear of the clump.' }),
  node('rattan_thicket', 'the rattan thicket', 'Rattan canes climb through the trees here on stems armed with hooked thorns.', 'cut', 'woodcutting', 12,
    [y('rattan_cane', [1, 3])],
    { rank: 8, tool: 'machete', keywords: ['rattan', 'thicket', 'cane', 'canes', 'wewel'], stamina: 6,
      fail: 'The cane is hooked fast in the canopy; you cannot drag it down.',
      hazard: { chance: 0.15, do: [{ msg: 'The hooked thorns rake your arms as the cane whips free.', damage: 3 }] } }),
  node('timber_trees', 'the timber trees', 'Straight young trees stand here, the right girth for poles and posts.', 'chop', 'woodcutting', 4,
    [y('rough_timber', [1, 2]), y('firewood', [1, 2], 0.6)],
    { tool: 'axe', keywords: ['timber', 'trees', 'tree', 'poles'], stamina: 8, time: 5,
      success: 'The tree leans, cracks, and comes down. You trim it where it lies.' }),
  node('kobbe_stand', 'the kobbe trees', 'A stand of kobbe grows here, the tough, springy wood that bowyers ask for.', 'chop', 'woodcutting', 16,
    [y('bow_stave', 1, 0.7), y('firewood', [1, 2], 0.5)],
    { rank: 12, tool: 'axe', keywords: ['kobbe', 'trees', 'tree', 'stand'], stamina: 8, time: 5, charges: [2, 4], respawn: 1200,
      success: 'You fell a clean stem and split a stave out of the heart of it.',
      fail: 'The stem you chose is twisted in the grain. Firewood, no more.' }),
  node('kitul_grove', 'the old kitul palms', 'Dead and dying kitul palms stand here; their black heartwood is hard as iron.', 'chop', 'woodcutting', 22,
    [y('kitul_heartwood', 1), y('firewood', [1, 2], 0.5)],
    { rank: 18, tool: 'axe', keywords: ['kitul', 'palms', 'heartwood', 'grove'], stamina: 9, time: 5, charges: [2, 4], respawn: 1200 }),
  node('teak_stand', 'the teak trees', 'Teak trees planted in a Dutchman’s time have grown tall and straight, with leaves as big as platters.', 'chop', 'woodcutting', 26,
    [y('teak_log', 1), y('firewood', [1, 2], 0.5)],
    { rank: 20, tool: 'axe', keywords: ['teak', 'trees', 'tree', 'stand'], stamina: 10, time: 6, charges: [2, 4], respawn: 1500 }),
  node('sandalwood_tree', 'the sandalwood tree', 'A small grey tree here gives off a sweet smell where its bark is bruised: sandalwood.', 'cut', 'woodcutting', 30,
    [y('sandalwood_chip', [1, 3])],
    { rank: 25, tool: 'machete', keywords: ['sandalwood', 'tree', 'sandal'], stamina: 6, charges: [2, 3], respawn: 1800 }),
  node('ebony_trees', 'the ebony trees', 'Among the grey trunks stand a few ebony trees, their bark black and scaled.', 'chop', 'woodcutting', 42,
    [y('ebony_billet', 1)],
    { rank: 35, tool: 'axe', keywords: ['ebony', 'trees', 'tree', 'kaluwara'], stamina: 12, time: 6, charges: [1, 3], respawn: 2400,
      success: 'Under the pale sapwood, the heart is black as a moonless night. You split out a billet.',
      fail: 'The axe skates and rings. Ebony does not give itself up easily.' }),
  node('calamander_trees', 'the calamander trees', 'Calamander grows here, rarest of the island’s woods, its heartwood striped like a tiger.', 'chop', 'woodcutting', 58,
    [y('calamander_billet', 1)],
    { rank: 50, tool: 'axe', keywords: ['calamander', 'trees', 'tree', 'kalumediriya'], stamina: 14, time: 6, charges: [1, 2], respawn: 3600 }),

  // ── Earth and stone ──
  node('clay_bank', 'the clay bank', 'The stream has cut into a bank of smooth grey clay.', 'dig', 'mining', 2,
    [y('clay', [2, 4])], { tool: 'shovel', keywords: ['clay', 'bank'], stamina: 6 }),
  node('salt_pan', 'the salt pans', 'Shallow pans of sea water lie drying in the sun, crusted white at the edges.', 'harvest', 'foraging', 3,
    [y('sea_salt', [2, 4])],
    { keywords: ['salt', 'pans', 'pan', 'lewaya'], stamina: 5, if: { not: { weather: ['rain', 'storm'] } },
      blocked: 'The pans are awash with rain. There will be no salt to rake until the sun has been at them.',
      success: 'You rake the crust into a heap and fill your basket.' }),
  node('coral_bank', 'the coral bank', 'Dead coral lies in a bank along the shallows: the lime-burners’ quarry.', 'dig', 'mining', 5,
    [y('coral_chunk', [1, 3]), y('seashell', [1, 2], 0.3)],
    { tool: 'crowbar', keywords: ['coral', 'bank'], stamina: 7, success: 'You lever a mass of coral loose and break it up.' }),
  node('stone_quarry', 'the quarry face', 'A face of banded grey gneiss has been worked here with wedges and fire.', 'mine', 'mining', 12,
    [y('cut_stone', [1, 2])],
    { rank: 5, tool: 'pickaxe', keywords: ['quarry', 'face', 'stone', 'rock', 'gneiss'], stamina: 10, time: 6,
      success: 'A block splits away along the grain of the rock, nearly square.',
      fail: 'The block shatters into rubble as it falls.' }),
  node('iron_outcrop', 'the iron outcrop', 'Rusty red stone crops out here, heavy in the hand: iron ore.', 'mine', 'mining', 6,
    [y('iron_ore', [1, 3])], { tool: 'pickaxe', keywords: ['iron', 'ore', 'outcrop', 'rock'], stamina: 9, time: 5 }),
  node('copper_vein', 'the copper vein', 'A vein of green-stained rock runs through the stone, flecked with native copper.', 'mine', 'mining', 20,
    [y('copper_nugget', [1, 2])],
    { rank: 15, tool: 'pickaxe', keywords: ['copper', 'vein', 'rock'], stamina: 10, time: 5, charges: [3, 5], respawn: 1200 }),
  node('plumbago_seam', 'the plumbago seam', 'A seam of plumbago shows in the rock, black and greasy and bright as lead.', 'mine', 'mining', 30,
    [y('plumbago', [1, 3])],
    { rank: 25, tool: 'pickaxe', keywords: ['plumbago', 'graphite', 'seam', 'lead'], stamina: 10, time: 5, charges: [3, 5], respawn: 1200 }),
  node('nitre_earth', 'the cave earth', 'The cave floor is deep in the droppings of a million bats, crusted white with nitre.', 'dig', 'mining', 10,
    [y('bat_guano', [2, 4]), y('saltpetre', 1, 0.35)],
    { tool: 'shovel', keywords: ['cave', 'earth', 'guano', 'nitre', 'droppings', 'floor'], stamina: 7,
      success: 'You shovel the reeking stuff into a heap and pick the white crystals out of it.',
      hazard: { chance: 0.08, do: [{ msg: 'The roof comes alive with a shriek and a storm of leather wings!', spawn: ['fruit_bat', 2] }] } }),
  node('gravel_bar', 'the gravel bar', 'Where the river slackens it has dropped a bar of blue-grey gravel.', 'dig', 'mining', 5,
    [y('gem_gravel', [1, 2])],
    { tool: 'shovel', keywords: ['gravel', 'bar', 'illam'], stamina: 8, time: 4, charges: [3, 5], respawn: 900,
      success: 'You dig down through the sand to the heavy gravel beneath and fill a basket.' }),
  node('gem_pit', 'the gem pit', 'A timbered pit goes down through yellow clay to the illam, the gem gravel.', 'dig', 'mining', 20,
    [y('gem_gravel', [2, 4])],
    { rank: 15, tool: 'shovel', keywords: ['gem', 'pit', 'illam', 'gravel'], stamina: 10, time: 5, charges: [4, 6], respawn: 1200,
      success: 'Standing to the knees in seep-water, you fill baskets with the heavy gravel.',
      fail: 'The pit is making water faster than you can bale. You dig nothing but mud.' }),
  node('deep_gem_pit', 'the deep workings', 'A shaft, shored with areca trunks and ferns, drops into darkness: an old working that reached the richest gravel.', 'dig', 'mining', 40,
    [y('gem_gravel', [3, 6])],
    { rank: 35, tool: 'shovel', keywords: ['deep', 'workings', 'shaft', 'pit', 'illam'], stamina: 12, time: 6, charges: [3, 5], respawn: 1800,
      hazard: { chance: 0.07, do: [{ msg: 'A prop cracks. Clay and water come down on you in the dark!', damage: 16 }] } }),
  node('gold_stream', 'the gravel shallows', 'Black sand lies in the lee of the boulders: a sign, old washers say, of gold.', 'pan', 'mining', 36,
    [y('gold_nugget', 1, 0.3), y('gem_gravel', 1, 0.5)],
    { rank: 30, tool: 'gem_basket', keywords: ['shallows', 'gravel', 'sand', 'gold', 'stream'], stamina: 8, time: 5, charges: [3, 5], respawn: 1800,
      success: 'Something bright stays behind in the black sand.',
      fail: 'Black sand and nothing else.' }),

  // ── Shore and sea ──
  node('tideline', 'the tideline', 'The tide has left a wrack of weed and shells along the sand.', 'gather', 'foraging', 0,
    [y('seashell', [1, 3]), y('cowrie_shells', 1, 0.2), y('coral_chunk', 1, 0.2), y('mother_of_pearl', 1, 0.04)],
    { keywords: ['tideline', 'wrack', 'shells', 'weed', 'shore'], stamina: 2, charges: [4, 6], respawn: 420, xp: 2 }),
  node('oyster_bed', 'the oyster bed', 'Below the boat the pearl oysters lie in thousands on the rock, six fathoms down.', 'dive', 'diving', 18,
    [y('pearl_oyster', [1, 4]), y('seashell', 1, 0.2)],
    { rank: 10, tool: 'diving_stone', keywords: ['oyster', 'oysters', 'bed', 'bank', 'paar'], stamina: 12, time: 5, charges: [6, 10], respawn: 900,
      success: 'The stone takes you down in a rush. You tear oysters from the rock until your chest burns, then kick for the light.',
      fail: 'You cannot clear your ears, and have to come up with an empty net.' }),
  node('chank_bed', 'the chank bed', 'On the sandy bottom, chank shells plough their slow furrows.', 'dive', 'diving', 26,
    [y('chank_shell', [1, 2]), y('seashell', [1, 2], 0.4)],
    { rank: 20, tool: 'diving_stone', keywords: ['chank', 'chanks', 'bed', 'conch', 'shells'], stamina: 12, time: 5, charges: [4, 6], respawn: 1200 }),
  node('sponge_reef', 'the coral garden', 'Through the clear water you can see a garden of coral, alive with small bright fish.', 'dive', 'diving', 8,
    [y('coral_chunk', [1, 2]), y('seashell', [1, 3], 0.6), y('mother_of_pearl', 1, 0.1)],
    { keywords: ['coral', 'garden', 'reef'], stamina: 9, time: 4,
      success: 'You go down among the fish and come up with your hands full.' }),

  // ── Honey ──
  node('bee_rock', 'the bee rock', 'High under the overhang hang the great black combs of the rock bees, each as long as a man.', 'climb', 'climbing', 22,
    [y('honey_comb', [1, 3]), y('beeswax', [1, 2], 0.7)],
    { rank: 15, tool: 'smoker', keywords: ['bee', 'bees', 'rock', 'comb', 'combs', 'honey', 'bambara'], stamina: 12, time: 6, charges: [2, 4], respawn: 2400,
      success: 'Smoke rolls up the rock and the bees boil off the comb. You cut it away in dripping slabs.',
      fail: 'The smoke blows the wrong way. You come down again faster than you went up.',
      hazard: { chance: 0.18, do: [{ msg: 'The swarm finds you.', spawn: 'hornet_swarm' }] } }),
  node('hollow_bee_tree', 'the bee tree', 'Small dark bees come and go from a hole in a hollow tree.', 'gather', 'foraging', 8,
    [y('honey_comb', 1), y('beeswax', 1, 0.5)],
    { tool: 'smoker', keywords: ['bee', 'bees', 'tree', 'honey', 'hollow'], stamina: 5, charges: [1, 3], respawn: 1800,
      success: 'You smoke the nest drowsy and reach in for the comb.' }),
];

// ─────────────────────────────── Foraging ───────────────────────────────

const w = (item: string, weight: number, qty: number | [number, number] = 1, minRank?: number): LootEntry =>
  ({ item, weight, qty, ...(minRank ? { minRank } : {}) });

const forage = (terrain: string, pick: number | [number, number], entries: LootEntry[]): LootTableDef =>
  ({ id: `forage_${terrain}`, pick, entries });

export const forageTables: LootTableDef[] = [
  forage('jungle', [1, 2], [
    w('wild_herbs', 20, [1, 2]), w('jungle_vine', 14, [1, 2]), w('firewood', 10), w('wild_berries', 12, [1, 3]), w('wild_yam', 8),
    w('mango', 6), w('plantain', 6, [1, 2]), w('gotukola', 8), w('kohomba_leaf', 6), w('earthworms', 8, [2, 4]), w('fowl_feather', 4, [1, 2]),
    w('iramusu_root', 5, 1, 10), w('venivel_vine', 5, 1, 12), w('aralu_nut', 5, [1, 2], 10), w('pathpadagam', 4, 1, 15), w('honey_comb', 3, 1, 15),
    w('pepper', 3, 1, 20), w('lac', 2, 1, 20), w('porcupine_quill', 2, 1, 20), w('peacock_feather', 2, 1, 25), w('ekaweriya_root', 2, 1, 30), w('sandalwood_chip', 1, 1, 40),
  ]),
  forage('forest', [1, 2], [
    w('wild_herbs', 18, [1, 2]), w('firewood', 14, [1, 2]), w('wild_berries', 12, [1, 3]), w('jungle_vine', 8), w('gotukola', 6), w('earthworms', 8, [2, 4]),
    w('wild_yam', 6), w('fowl_feather', 4, [1, 2]), w('aralu_nut', 5, [1, 2], 10), w('iramusu_root', 4, 1, 10), w('honey_comb', 3, 1, 15),
    w('cardamom', 3, 1, 25), w('deer_antler', 2, 1, 20), w('cloud_orchid', 1, 1, 45),
  ]),
  forage('swamp', [1, 2], [
    w('earthworms', 16, [2, 5]), w('lotus_root', 12), w('wild_herbs', 10), w('gotukola', 12, [1, 2]), w('jungle_vine', 6), w('clay', 8),
    w('lagoon_prawns', 5, 1, 8), w('mud_crab', 4, 1, 12), w('pathpadagam', 4, 1, 15), w('snake_skin', 2, 1, 20),
  ]),
  forage('beach', [1, 2], [
    w('seashell', 22, [1, 3]), w('coconut', 10), w('coir_fibre', 10, [1, 2]), w('firewood', 8), w('cowrie_shells', 6), w('coral_chunk', 6),
    w('palm_leaf', 8, [1, 2]), w('prawn_bait', 6, [1, 3]), w('sea_salt', 4), w('cashew_nuts', 4, [1, 2]), w('mother_of_pearl', 2, 1, 15),
    w('chank_shell', 1, 1, 25), w('shark_tooth', 1, 1, 20), w('voc_duit', 1, 1, 30),
  ]),
  forage('field', 1, [
    w('wild_herbs', 16, [1, 2]), w('earthworms', 14, [2, 4]), w('gotukola', 10, [1, 2]), w('maana_grass', 8, [1, 2]), w('wild_berries', 8, [1, 2]),
    w('fowl_feather', 5, [1, 2]), w('kohomba_leaf', 6), w('lime', 4, [1, 2]), w('turmeric', 3, 1, 10), w('chilli_seed', 2, [1, 2], 10),
  ]),
  forage('plain', 1, [
    w('maana_grass', 16, [1, 3]), w('wild_herbs', 12), w('firewood', 8), w('wood_apple', 8), w('wild_berries', 8, [1, 2]), w('fowl_feather', 5, [1, 2]),
    w('aralu_nut', 5, [1, 2], 8), w('deer_antler', 2, 1, 15), w('porcupine_quill', 2, 1, 15), w('peacock_feather', 3, 1, 15), w('honey_comb', 2, 1, 20),
  ]),
  forage('mountain', 1, [
    w('wild_herbs', 14, [1, 2]), w('firewood', 10), w('maana_grass', 8, [1, 2]), w('wild_berries', 10, [1, 3]), w('rock_crystal', 2, 1, 15),
    w('iramusu_root', 4, 1, 10), w('cardamom', 3, 1, 20), w('rumassala_herb', 2, 1, 25), w('cloud_orchid', 1, 1, 40), w('sambar_antler', 1, 1, 30),
  ]),
  forage('river', 1, [
    w('earthworms', 16, [2, 5]), w('clay', 10), w('wild_herbs', 10), w('gotukola', 8, [1, 2]), w('bamboo_pole', 6), w('firewood', 6),
    w('lotus_root', 6), w('live_minnow', 6, [1, 3], 8), w('gem_gravel', 2, 1, 20), w('rock_crystal', 1, 1, 25),
  ]),
  forage('lake', 1, [
    w('lotus_root', 16, [1, 2]), w('earthworms', 14, [2, 5]), w('gotukola', 10, [1, 2]), w('wild_herbs', 10), w('clay', 8),
    w('fowl_feather', 6, [1, 2]), w('live_minnow', 6, [1, 3], 8), w('peacock_feather', 2, 1, 20),
  ]),
  forage('village', 1, [
    w('coconut', 12), w('firewood', 10), w('plantain', 8, [1, 2]), w('palm_leaf', 10, [1, 2]), w('wild_herbs', 10), w('lime', 6, [1, 2]),
    w('fowl_feather', 6, [1, 2]), w('kohomba_leaf', 6), w('coir_fibre', 6, [1, 2]), w('earthworms', 8, [2, 4]),
  ]),
  forage('road', 1, [
    w('wild_herbs', 14), w('firewood', 12), w('wild_berries', 10, [1, 2]), w('kohomba_leaf', 6), w('jungle_vine', 6), w('earthworms', 8, [2, 4]),
    w('wood_apple', 4), w('voc_duit', 1, 1, 20),
  ]),
  forage('ruin', 1, [
    w('wild_herbs', 14), w('jungle_vine', 10, [1, 2]), w('firewood', 8), w('porcelain_shard', 4), w('gotukola', 6), w('snake_skin', 3),
    w('voc_duit', 3, 1, 10), w('carved_moonstone_fragment', 1, 1, 30), w('ancient_kahavanu', 1, 1, 35), w('roman_coin', 1, 1, 40),
  ]),
  forage('cave', 1, [
    w('bat_guano', 20, [1, 2]), w('rock_crystal', 4, 1, 10), w('saltpetre', 6, 1, 8), w('snake_skin', 4), w('firewood', 3),
    w('porcelain_shard', 2), w('ancient_kahavanu', 1, 1, 35),
  ]),
  forage('underwater', 1, [
    w('seashell', 20, [1, 3]), w('coral_chunk', 12), w('mother_of_pearl', 5), w('pearl_oyster', 5, 1, 10), w('chank_shell', 3, 1, 20),
    w('porcelain_shard', 3), w('silver_ducatoon', 1, 1, 30),
  ]),
];

// ─────────────────────────────── Snares ───────────────────────────────

const snareTable = (terrain: string, entries: LootEntry[]): LootTableDef => ({ id: `snare_${terrain}`, pick: 1, entries });

export const snareTables: LootTableDef[] = [
  { id: 'snare_game', pick: 1, entries: [w('hare', 30), w('fowl', 30), w('fowl_feather', 15, [2, 4]), w('porcupine_quill', 8, [1, 3], 10), w('monitor_skin', 4, 1, 15)] },
  snareTable('jungle', [w('fowl', 30), w('hare', 18), w('fowl_feather', 12, [2, 4]), w('porcupine_quill', 10, [1, 3], 8), w('monitor_skin', 6, 1, 12), w('peacock_feather', 5, [1, 2], 15), w('snake_skin', 4, 1, 10)]),
  snareTable('forest', [w('fowl', 26), w('hare', 26), w('fowl_feather', 12, [2, 4]), w('porcupine_quill', 10, [1, 3], 8), w('deer_hide', 3, 1, 25)]),
  snareTable('plain', [w('hare', 36), w('fowl', 20), w('peacock_feather', 8, [1, 3], 10), w('fowl_feather', 12, [2, 4]), w('monitor_skin', 6, 1, 12)]),
  snareTable('field', [w('hare', 34), w('fowl', 26), w('fowl_feather', 14, [2, 4]), w('rat_tail', 10)]),
  snareTable('swamp', [w('fowl', 24), w('monitor_skin', 12, 1, 8), w('snake_skin', 10), w('mud_crab', 10), w('fowl_feather', 10, [2, 4])]),
  snareTable('mountain', [w('hare', 34), w('fowl', 22), w('fowl_feather', 10, [2, 4]), w('porcupine_quill', 10, [1, 3], 8), w('deer_hide', 3, 1, 25)]),
];

// ─────────────────────────────── Gem washing ───────────────────────────────

/**
 * One wash of a basket of illam. Most baskets give crystal and garnet; the
 * sapphires come to those who have learned where the heavy stones settle.
 * (Each stone then rolls its own weight in carats and its own quality.)
 */
export const gemWash: LootTableDef = {
  id: 'gem_wash',
  pick: [1, 2],
  entries: [
    w('rock_crystal', 30), w('rough_garnet', 22), w('rough_amethyst', 14), w('rough_moonstone', 12), w('rough_tourmaline', 10),
    w('rough_zircon', 8, 1, 8), w('rough_topaz', 7, 1, 10), w('geuda', 8, 1, 12), w('rough_aquamarine', 5, 1, 15), w('rough_spinel', 5, 1, 18),
    w('rough_yellow_sapphire', 4, 1, 22), w('rough_pink_sapphire', 3, 1, 28), w('rough_blue_sapphire', 3, 1, 32), w('gold_nugget', 2, 1, 20),
    w('rough_cats_eye', 2, 1, 38), w('rough_star_sapphire', 1.5, 1, 45), w('rough_ruby', 1.2, 1, 52), w('rough_padparadscha', 0.6, 1, 60),
  ],
};

// ─────────────────────────────── Fishing ───────────────────────────────

const f = (item: string, weight: number, lb: [number, number], difficulty: number, likes: string[] = [], x: Partial<FishEntry> = {}): FishEntry =>
  ({ item, weight, lb, difficulty, ...(likes.length ? { likes } : {}), ...x });

const SHORE_JUNK: LootEntry[] = [
  { item: 'seashell' }, { item: 'coir_fibre' }, { item: 'empty_bottle' }, { item: 'sandals', chance: 0.1 }, { item: 'voc_duit', chance: 0.08 },
];
const FRESH_JUNK: LootEntry[] = [
  { item: 'firewood' }, { item: 'clay' }, { item: 'empty_gourd' }, { item: 'lotus_root', chance: 0.2 }, { item: 'gem_gravel', chance: 0.05 },
];
const DEEP_JUNK: LootEntry[] = [
  { item: 'seashell' }, { item: 'coral_chunk' }, { item: 'empty_bottle' }, { item: 'porcelain_shard', chance: 0.1 }, { item: 'silver_ducatoon', chance: 0.03 },
];

export const fishTables: FishTableDef[] = [
  {
    id: 'harbour', name: 'harbour water', junk: SHORE_JUNK,
    entries: [
      f('small_fish', 30, [0.2, 1], 4, ['fresh', 'lagoon']), f('sardine', 28, [0.1, 0.5], 4, ['reef']), f('mullet', 18, [0.5, 3], 10, ['lagoon']),
      f('reef_fish', 10, [0.5, 3], 14, ['reef']), f('mud_crab', 6, [0.5, 2.5], 12, ['lagoon']), f('trevally', 4, [2, 12], 30, ['predator', 'sea'], { minRank: 10 }),
      f('barracuda', 2, [4, 18], 40, ['predator'], { minRank: 18 }),
    ],
  },
  {
    id: 'lagoon', name: 'lagoon water', junk: SHORE_JUNK,
    entries: [
      f('small_fish', 22, [0.2, 1], 4, ['lagoon', 'fresh']), f('mullet', 22, [0.5, 3], 10, ['lagoon']), f('pearl_spot', 16, [0.3, 1.5], 10, ['lagoon']),
      f('lagoon_prawns', 16, [0.2, 0.8], 8, ['lagoon']), f('mud_crab', 10, [0.5, 3], 14, ['lagoon']), f('barramundi', 6, [4, 30], 38, ['predator', 'lagoon'], { minRank: 12 }),
      f('river_eel', 4, [1, 6], 22, ['fresh'], { minRank: 5 }),
      f('ghost_of_the_lagoon', 0.25, [40, 55], 62, ['predator'], { minRank: 25, legendary: 'the Ghost of the Lagoon', if: { time: ['night', 'dusk'] } }),
    ],
  },
  {
    id: 'river', name: 'river water', junk: FRESH_JUNK,
    entries: [
      f('small_fish', 26, [0.2, 1], 4, ['fresh']), f('snakehead', 18, [1, 6], 18, ['fresh', 'predator']), f('river_eel', 12, [1, 6], 20, ['fresh']),
      f('pearl_spot', 12, [0.3, 1.5], 10, ['fresh']), f('walaya', 8, [3, 25], 34, ['predator', 'fresh'], { minRank: 10 }),
      f('mahseer', 5, [4, 40], 44, ['fresh'], { minRank: 18 }),
      f('old_man_of_the_kelani', 0.25, [95, 125], 66, ['predator'], { minRank: 30, legendary: 'the Old Man of the Kelani', if: { weather: ['rain', 'storm', 'mist'] } }),
    ],
  },
  {
    id: 'hill_stream', name: 'hill-stream water', junk: FRESH_JUNK,
    entries: [
      f('stone_sucker', 30, [0.1, 0.6], 8, ['fresh']), f('small_fish', 20, [0.2, 1], 6, ['fresh']), f('river_eel', 10, [1, 5], 22, ['fresh']),
      f('mahseer', 12, [3, 45], 44, ['fresh'], { minRank: 15 }),
      f('rathu_raja', 0.3, [55, 72], 70, ['fresh'], { minRank: 35, legendary: 'Rathu Raja, the Red King of the hill pools', if: { time: 'dawn' } }),
    ],
  },
  {
    id: 'tank', name: 'tank water', junk: FRESH_JUNK,
    entries: [
      f('small_fish', 26, [0.2, 1], 4, ['fresh']), f('snakehead', 20, [1, 7], 18, ['fresh', 'predator']), f('pearl_spot', 14, [0.3, 1.5], 10, ['fresh']),
      f('river_eel', 10, [1, 6], 20, ['fresh']), f('walaya', 12, [3, 30], 34, ['predator', 'fresh'], { minRank: 10 }),
    ],
  },
  {
    id: 'reef', name: 'reef water', junk: DEEP_JUNK,
    entries: [
      f('reef_fish', 28, [0.5, 3], 12, ['reef']), f('sardine', 16, [0.1, 0.5], 4, ['reef']), f('red_snapper', 16, [2, 12], 28, ['reef']),
      f('large_grouper', 8, [8, 60], 46, ['reef', 'predator'], { minRank: 15 }), f('trevally', 10, [2, 20], 32, ['predator', 'sea']),
      f('barracuda', 8, [4, 25], 40, ['predator'], { minRank: 12 }), f('mud_crab', 5, [0.5, 3], 12, ['reef']),
      f('grey_widow', 0.25, [820, 980], 74, ['predator'], { minRank: 40, legendary: 'the Grey Widow, the old shark of the reef', if: { tide: 'high' } }),
    ],
  },
  {
    id: 'open_sea', name: 'open sea', junk: DEEP_JUNK,
    entries: [
      f('sardine', 18, [0.1, 0.5], 4, ['sea']), f('skipjack', 22, [3, 15], 30, ['sea']), f('seer_fish', 16, [6, 40], 40, ['sea', 'predator'], { minRank: 10 }),
      f('trevally', 12, [2, 25], 32, ['sea', 'predator']), f('barracuda', 8, [4, 25], 40, ['predator']),
      f('yellowfin', 8, [20, 120], 56, ['sea', 'deep'], { minRank: 22 }), f('shark', 5, [30, 150], 58, ['predator', 'deep'], { minRank: 25 }),
      f('sailfish', 3, [40, 130], 64, ['deep', 'sea'], { minRank: 32 }),
    ],
  },
  {
    id: 'deep_sea', name: 'deep water', junk: DEEP_JUNK,
    entries: [
      f('skipjack', 20, [4, 18], 30, ['sea']), f('seer_fish', 16, [8, 45], 40, ['sea', 'predator']), f('yellowfin', 16, [25, 140], 56, ['deep', 'sea'], { minRank: 20 }),
      f('shark', 10, [40, 180], 58, ['predator', 'deep'], { minRank: 22 }), f('sailfish', 8, [50, 140], 64, ['deep'], { minRank: 30 }),
      f('large_grouper', 6, [10, 70], 46, ['deep']),
      f('king_of_the_bank', 0.3, [220, 280], 82, ['deep'], { minRank: 50, legendary: 'the King of the Bank, the great marlin of the deep water' }),
    ],
  },
  {
    id: 'pearl_banks', name: 'the shallow banks', junk: DEEP_JUNK,
    entries: [
      f('reef_fish', 24, [0.5, 3], 12, ['reef']), f('sardine', 18, [0.1, 0.5], 4, ['reef', 'sea']), f('red_snapper', 14, [2, 12], 28, ['reef']),
      f('trevally', 12, [2, 20], 32, ['predator', 'sea']), f('seer_fish', 10, [6, 35], 40, ['sea', 'predator'], { minRank: 10 }),
      f('large_grouper', 8, [8, 60], 46, ['reef', 'predator'], { minRank: 15 }), f('shark', 5, [30, 120], 58, ['predator'], { minRank: 25 }),
      f('pearl_eater', 0.3, [340, 420], 68, ['reef'], { minRank: 32, legendary: 'the Pearl-Eater, the giant grouper of the oyster banks', if: { tide: 'low' } }),
    ],
  },
];

export const gathering: ContentPack = {
  nodes,
  lootTables: [...forageTables, ...snareTables, gemWash],
  fishTables,
};
