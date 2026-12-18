import type { ItemDef } from '../../engine/types';
import { item, tool } from '../kit';

/** Tools of every trade, lights, tents and travelling gear. */

export const tools: ItemDef[] = [
  // ───────────── Digging, cutting, gathering ─────────────
  tool('pickaxe', 'pickaxe', ['pickaxe'], 6.0, 70, 'An iron pick on an ash handle, one point blunt and one sharp.', { tier: 1, keywords: ['pick'] }),
  tool('steel_pickaxe', 'steel pickaxe', ['pickaxe'], 6.0, 520, 'A pick with points of hard Sinhala steel that keep their edge in quartz.', { tier: 2, level: 12, keywords: ['pick'] }),
  tool('miners_bar', 'miner’s bar', ['pickaxe', 'crowbar'], 9.0, 1400, 'A long alavanguwa: a steel bar chisel-pointed at one end and clawed at the other. In practised hands it opens rock like a door.',
    { tier: 3, level: 24, keywords: ['bar', 'crowbar', 'alavanguwa'] }),
  tool('mammoty', 'mammoty', ['hoe', 'shovel'], 4.0, 35, 'The island’s all-purpose digging hoe: a broad iron blade set at right angles to a short handle.', { tier: 1, keywords: ['hoe', 'spade'] }),
  tool('steel_mammoty', 'steel mammoty', ['hoe', 'shovel'], 4.0, 380, 'A mammoty with a blade of good steel, light and keen. It goes through root and clay alike.', { tier: 2, level: 10, keywords: ['hoe', 'spade'] }),
  tool('sickle', 'sickle', ['sickle', 'knife'], 0.8, 28, 'A curved reaping hook with a serrated edge.', { tier: 1 }),
  tool('peeling_knife', 'peeling knife', ['peeling_knife', 'knife'], 0.4, 40, 'A kokaththa: the cinnamon peeler’s small round-ended knife, with a brass rod for loosening the bark.',
    { tier: 1, keywords: ['kokaththa'] }),
  tool('fine_peeling_knife', 'peeler’s heirloom knife', ['peeling_knife', 'knife'], 0.4, 600, 'A peeling knife ground down by three generations of the same family until it fits one kind of hand exactly.',
    { tier: 3, level: 12 }),
  tool('tapping_knife', 'tapper’s knife', ['tapping_knife', 'knife'], 0.6, 45, 'A broad, razor-thin blade for slicing the flower of the palm so that the sap runs.', { tier: 1 }),
  tool('climbing_loop', 'climbing loop', ['climbing_loop'], 0.5, 15, 'A ring of twisted coir that binds the ankles together so that the feet grip a palm trunk.', { keywords: ['loop'] }),
  tool('coir_rope', 'coil of coir rope', ['rope'], 4.0, 24, 'Thirty fathoms of coconut-fibre rope: rough on the hands, light, and it will not rot in salt water.',
    { keywords: ['rope'], plural: 'coils of coir rope' }),
  tool('grappling_hook', 'grappling hook', ['grapple'], 3.0, 140, 'A three-pronged iron hook with an eye for a line.', { keywords: ['grapnel', 'hook'] }),
  tool('crowbar', 'crowbar', ['crowbar'], 5.0, 60, 'A yard of iron with a claw at one end.', { keywords: ['bar'] }),
  tool('bee_smoker', 'smoke pot', ['smoker'], 1.5, 30, 'A clay pot with a pierced lid, packed with green leaves over coals, to drowse bees.', { keywords: ['smoker', 'pot'] }),

  // ───────────── Fishing ─────────────
  tool('hand_line', 'hand-line', ['fishing_rod'], 0.4, 10, 'A coil of stout line on a wooden winder, with a hook and a pebble of lead: the whole tackle of half the island’s fishermen.', { tier: 0, keywords: ['line', 'handline', 'winder'] }),
  tool('bamboo_rod', 'bamboo fishing rod', ['fishing_rod'], 1.5, 30, 'A whippy cane rod with a twisted-fibre line and an iron hook.', { tier: 1, keywords: ['rod', 'pole'] }),
  tool('kitul_rod', 'kitul fishing rod', ['fishing_rod'], 1.8, 320, 'A rod split from the black heartwood of the kitul palm, supple as a whip and near unbreakable.',
    { tier: 2, level: 8, keywords: ['rod', 'pole'] }),
  tool('sea_rod', 'deep-sea hand-line', ['fishing_rod'], 3.0, 1300, 'A heavy tarred line on a wooden reel, with a wire trace and a forged hook the length of a finger. For fish that fight back.',
    { tier: 3, level: 20, keywords: ['line', 'handline', 'rod'] }),
  tool('cast_net', 'cast net', ['cast_net'], 5.0, 90, 'A circular throw-net weighted round the rim with lead. Thrown well, it opens like a flower.', { tier: 1, keywords: ['net'] }),
  tool('fine_cast_net', 'fine-meshed cast net', ['cast_net'], 4.5, 700, 'A cast net knotted from the best cotton twine, so even that it lands without a sound.', { tier: 2, level: 14, keywords: ['net'] }),

  // ───────────── Hunting ─────────────
  tool('snare', 'snare', ['snare'], 0.3, 10, 'A running noose of twisted fibre with a peg and a trigger stick.', { stack: 10 }),
  tool('wire_snare', 'wire snare', ['snare'], 0.3, 60, 'A noose of brass wire that no hare can bite through.', { stack: 10, tier: 2, level: 10 }),

  // ───────────── Fire, water, light ─────────────
  tool('tinderbox', 'tinderbox', ['tinderbox'], 0.4, 30, 'A tin with flint, steel and charred linen. Fire in your pocket.', { keywords: ['flint', 'steel'] }),
  tool('water_pot', 'clay water pot', ['water_pot'], 3.0, 8, 'A round-bellied clay pot that sweats and keeps its water cool.', { keywords: ['pot', 'kalaya'] }),
  item('torch', 'torch', 'light', 1.0, 4, 'A bundle of dry coconut fronds bound tight: the hulu-atta that lights night roads all over the island.',
    { stack: 10, light: { minutes: 12 }, plural: 'torches' }),
  item('candle', 'tallow candle', 'light', 0.2, 3, 'A stub of yellow tallow.', { stack: 10, light: { minutes: 8 } }),
  item('clay_lamp', 'clay lamp', 'light', 0.5, 6, 'A little saucer lamp with a cotton wick, of the kind lit by thousands at every temple.', { light: { minutes: 20, fuel: 'lamp_oil' }, keywords: ['lamp'] }),
  item('lantern', 'tin lantern', 'light', 1.5, 90, 'A pierced tin lantern with a horn window, steady in wind and rain.', { light: { minutes: 40, fuel: 'lamp_oil' }, keywords: ['lantern', 'lamp'] }),
  item('bullseye_lantern', 'bull’s-eye lantern', 'light', 2.0, 650, 'A brass lantern with a thick glass lens that throws a beam like a pointing finger, and a shutter to hide it.',
    { light: { minutes: 90, fuel: 'lamp_oil' }, level: 12, keywords: ['lantern', 'lamp'] }),
  item('lamp_oil', 'flask of lamp oil', 'misc', 1.0, 8, 'A stoppered flask of coconut oil, clear and sweet-smelling.', { stack: 10, keywords: ['oil'], tags: ['oil'] }),

  // ───────────── Workshop tools ─────────────
  tool('carpenters_mallet', 'carpenter’s mallet', ['hammer', 'mallet'], 2.0, 30, 'A square-headed mallet of tamarind wood.', { tier: 1, keywords: ['mallet', 'hammer'] }),
  tool('hand_saw', 'hand saw', ['saw'], 2.0, 80, 'A broad-bladed saw with a carved handle.', { tier: 1, keywords: ['saw'] }),
  tool('chisel_set', 'set of chisels', ['chisel'], 1.5, 110, 'Six chisels in a canvas roll, from a broad firmer to a carver’s fine veiner.', { tier: 1, keywords: ['chisel', 'chisels'], plural: 'sets of chisels' }),
  tool('masons_trowel', 'mason’s trowel', ['trowel'], 1.0, 45, 'A pointed trowel, its blade worn thin and bright by lime mortar.', { tier: 1, keywords: ['trowel'] }),
  tool('smiths_tongs', 'smith’s tongs', ['tongs'], 2.5, 50, 'Long-reined iron tongs.', { keywords: ['tongs'], plural: 'pairs of smith’s tongs', article: 'a pair of' }),
  tool('needle_and_thread', 'needle case', ['needle'], 0.1, 20, 'A bamboo case of needles, an awl and a hank of waxed thread.', { keywords: ['needle', 'needles'] }),
  tool('leather_awl', 'leatherworker’s awl', ['awl'], 0.3, 35, 'A stubby awl and a pair of harness needles stuck in a cork.', { keywords: ['awl'] }),
  tool('mortar_and_pestle', 'mortar and pestle', ['mortar'], 3.0, 40, 'A granite mortar with a pestle worn to fit it.', { keywords: ['mortar', 'pestle'], plural: 'mortars and pestles' }),
  tool('cooking_pot', 'cooking pot', ['pot'], 2.5, 14, 'A round clay chatty, black outside and seasoned within.', { keywords: ['pot', 'chatty'] }),
  tool('gun_kit', 'gun-cleaning kit', ['gun_kit'], 1.0, 150, 'A worm, a pricker, a turnscrew, brick-dust, sweet oil and a bundle of tow, in a leather wallet.', { keywords: ['kit'] }),
  tool('lockpicks', 'set of lockpicks', ['lockpick'], 0.2, 180, 'A roll of bent wires and a tension bar. Possession is not a crime. Explaining them might be.',
    { keywords: ['picks', 'lockpick', 'lockpicks'], plural: 'sets of lockpicks' }),
  tool('jewelers_tools', 'jeweller’s tools', ['jewelers_tools'], 1.0, 220, 'Pliers, gravers, a draw-plate, a tiny hammer and a blowpipe for the lamp, in a fitted box.',
    { keywords: ['tools', 'pliers'], article: 'some', plural: 'sets of jeweller’s tools' }),
  tool('dop_stick', 'dop stick', ['dop'], 0.2, 25, 'A wooden holder to which a stone is cemented with lac while it is held to the wheel.', { keywords: ['dop'] }),

  // ───────────── Gems and pearls ─────────────
  tool('gem_basket', 'gem-washing basket', ['gem_basket'], 1.5, 40, 'A wide conical basket of split cane. Swirled in a stream it throws out mud and keeps the heavy stones in its point.',
    { tier: 1, keywords: ['basket', 'watti'] }),
  tool('fine_gem_basket', 'close-woven gem basket', ['gem_basket'], 1.4, 520, 'A washing basket woven so close that nothing bigger than a mustard seed escapes it.', { tier: 2, level: 14, keywords: ['basket', 'watti'] }),
  tool('blowpipe', 'gem-burner’s blowpipe', ['blowpipe'], 0.5, 120, 'A length of brass tube for blowing a charcoal fire to white heat around a clouded stone.', { keywords: ['pipe', 'blowpipe'] }),
  tool('jewelers_loupe', 'jeweller’s glass', ['loupe'], 0.1, 400, 'A small lens in a brass ring. The world inside a stone is larger than it looks.',
    { skillBonus: { appraisal: 6 }, keywords: ['loupe', 'glass', 'lens'] }),
  tool('diving_stone', 'diving stone', ['diving_stone'], 30.0, 20, 'A smooth granite weight on a rope stirrup. A diver rides it to the bottom and leaves it to be hauled up.',
    { hands: 2, keywords: ['stone', 'weight'] }),
  tool('oyster_knife', 'oyster knife', ['oyster_knife', 'knife'], 0.3, 25, 'A short stiff blade for prising shells.', { tier: 1 }),
  item('horn_nose_clip', 'horn nose-clip', 'clothing', 0.05, 30, 'A springy clip of buffalo horn that pinches the nostrils shut under water.',
    { slot: 'ears', skillBonus: { diving: 5 }, keywords: ['clip', 'noseclip'] }),

  // ───────────── Finding the way ─────────────
  tool('brass_compass', 'brass compass', ['compass'], 0.4, 500, 'A pocket compass in a brass case, its card painted with a fleur-de-lis for north.', { skillBonus: { navigation: 8 }, keywords: ['compass'] }),
  tool('spyglass', 'spyglass', ['spyglass'], 1.0, 800, 'A three-draw telescope bound in shagreen.', { skillBonus: { navigation: 3, hunting: 3 }, keywords: ['telescope', 'glass'] }),

  // ───────────── Tents ─────────────
  item('palm_shelter', 'palm-leaf shelter', 'structure', 6.0, 20, 'A bundle of plaited cadjan panels and a few poles: half an hour’s work makes a lean-to that turns most rain.',
    { shelter: { capacity: 1, storage: 12, hours: 8, rest: 1.3 }, keywords: ['shelter', 'tent', 'lean-to'] }),
  item('canvas_tent', 'canvas tent', 'structure', 14.0, 420, 'A two-man bell tent of sailcloth with poles, pegs and guy-lines in a roll.',
    { shelter: { capacity: 2, storage: 40, hours: 24, rest: 1.6 }, keywords: ['tent'], level: 5 }),
  item('officers_marquee', 'officer’s marquee', 'structure', 30.0, 2600, 'A double-roofed campaign tent with a fly, a ground-sheet and room for a camp bed, a table and several opinions.',
    { hands: 2, shelter: { capacity: 6, storage: 100, hours: 72, rest: 2 }, keywords: ['tent', 'marquee'], level: 18 }),
  item('hunters_hide', 'hunter’s hide', 'structure', 9.0, 900, 'A low shelter of oiled hides on a folding frame, dyed the colour of dead leaves. From ten paces it is a bush.',
    { shelter: { capacity: 2, storage: 30, hours: 48, rest: 1.7 }, keywords: ['hide', 'tent'], level: 14 }),

  // ───────────── Keys and odd gear ─────────────
  item('skeleton_key', 'skeleton key', 'key', 0.1, 2500, 'A key filed down to almost nothing, which is why it fits almost everything.', { tags: ['skeleton'], unique: true, level: 20 }),
  item('empty_gourd', 'empty gourd', 'misc', 0.3, 2, 'A dried bottle-gourd with a wooden stopper, waiting for water.', { stack: 5, keywords: ['gourd', 'bottle'], fill: 'water_gourd' }),
  item('empty_bottle', 'empty bottle', 'misc', 0.5, 2, 'A squat bottle of dark green glass.', { stack: 10, keywords: ['bottle'] }),
  item('cowrie_shells', 'handful of cowries', 'misc', 0.1, 6, 'Six polished cowrie shells, the dice of the island.', { stack: 20, tags: ['shell'], keywords: ['cowries', 'cowrie', 'shells'], plural: 'handfuls of cowries' }),
];
