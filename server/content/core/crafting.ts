import type { ContentPack, RecipeDef } from '../../engine/types';
import { arms } from './items_arms';
import { crafted } from './items_crafted';
import { provisions } from './items_food';
import { gear } from './items_gear';
import { goods } from './items_goods';
import { tools } from './items_tools';

/**
 * The recipe book. A recipe is known to everyone unless it is marked `learned`,
 * in which case a teacher, a book or a quest must grant it.
 *
 * Tools listed must be in hand; ingredients need only be carried. Inputs may be an
 * item id or `tag:<tag>` (any item with that tag — the cheapest is used first, and
 * one-of-a-kind things are never used up by a tag).
 */

const NAMES = new Map([...arms, ...gear, ...tools, ...provisions, ...goods, ...crafted].map(i => [i.id, i.name]));

type In = [string, number][];
interface Opt {
  id?: string; name?: string; qty?: number; time?: number; xp?: number; difficulty?: number;
  learned?: boolean; desc?: string; station?: string | null; tools?: string[];
}

/** A page of the book: recipes sharing a skill, a heading, and usually a station and tools. */
function page(skill: string, category: string, base: { station?: string; tools?: string[] } = {}) {
  return (output: string, rank: number, inputs: In, o: Opt = {}): RecipeDef => {
    const station = o.station === null ? undefined : o.station ?? base.station;
    const need = o.tools ?? base.tools;
    return {
      id: o.id ?? `r_${output}`,
      name: o.name ?? NAMES.get(output) ?? output.replace(/_/g, ' '),
      skill, rank, category, inputs, output,
      ...(station ? { station } : {}),
      ...(need?.length ? { tools: need } : {}),
      ...(o.qty ? { qty: o.qty } : {}),
      ...(o.time ? { time: o.time } : {}),
      xp: o.xp ?? Math.round(6 + rank * 0.9),
      ...(o.difficulty !== undefined ? { difficulty: o.difficulty } : {}),
      ...(o.learned ? { learned: true } : {}),
      ...(o.desc ? { desc: o.desc } : {}),
    };
  };
}

// ─────────────────────────────── Cooking ───────────────────────────────

const grill = page('cooking', 'Plain fare', { station: 'fire' });
const pot = page('cooking', 'Pot dishes', { station: 'fire', tools: ['pot'] });
const sweet = page('cooking', 'Sweetmeats', { station: 'fire', tools: ['pot'] });
const larder = page('cooking', 'Larder');

const cooking: RecipeDef[] = [
  grill('grilled_fish', 0, [['tag:fish', 1]], { desc: 'Any fish, gutted and laid over the coals.' }),
  grill('roti', 0, [['rice', 1], ['coconut', 1]], { qty: 3 }),
  grill('kurakkan_roti', 5, [['kurakkan', 1], ['coconut', 1]], { qty: 3 }),
  grill('roast_fowl', 5, [['fowl', 1], ['sea_salt', 1]]),
  grill('roast_boar', 12, [['boar_meat', 1], ['pepper', 1], ['sea_salt', 1]], { qty: 2 }),
  grill('dried_venison', 10, [['venison', 1], ['sea_salt', 1]], { qty: 3, time: 5 }),
  pot('rice_ball', 0, [['rice', 1]], { qty: 2 }),
  pot('boiled_manioc', 0, [['manioc_root', 2]], { qty: 2 }),
  pot('rice_gruel', 3, [['rice', 1], ['wild_herbs', 1]], { qty: 2, desc: 'Kola kenda: the green morning gruel.' }),
  pot('kiribath', 6, [['rice', 2], ['coconut', 1], ['sea_salt', 1]], { qty: 3 }),
  pot('hoppers', 8, [['rice', 1], ['coconut', 1], ['palm_sap', 1]], { qty: 4 }),
  pot('pittu', 10, [['rice', 1], ['coconut', 2]], { qty: 3 }),
  pot('rice_and_curry', 10, [['rice', 1], ['tag:vegetable', 1], ['chillies', 1]], { qty: 2 }),
  pot('string_hoppers', 12, [['rice', 2], ['coconut', 1]], { qty: 4 }),
  pot('fish_curry', 15, [['tag:fish', 1], ['coconut', 1], ['chillies', 1], ['turmeric', 1]], { qty: 2 }),
  pot('venison_stew', 18, [['venison', 1], ['wild_yam', 1], ['red_onions', 1], ['pepper', 1]], { qty: 2 }),
  pot('talapa', 0, [['kurakkan', 1]], { name: 'kurakkan talapa', qty: 2, time: 4, xp: 8, desc: 'Finger-millet flour shaken into boiling water and beaten with a stick until the stick stands up by itself; then turned out and rolled into balls with wet hands.' }),
  pot('ambul_thiyal', 20, [['tag:fish', 1], ['pepper', 1], ['tamarind', 1], ['sea_salt', 1]], { qty: 2, desc: 'Sour fish, cooked dry so that it keeps a week.' }),
  pot('spiced_curry', 25, [['rice', 1], ['tag:meat', 1], ['pepper', 1], ['cardamom', 1], ['coconut', 1]], { qty: 2 }),
  pot('crab_curry', 30, [['mud_crab', 1], ['coconut', 1], ['chillies', 2], ['pepper', 1]], { qty: 2 }),
  pot('kool', 35, [['tag:fish', 1], ['mud_crab', 1], ['lagoon_prawns', 1], ['manioc_root', 1], ['chillies', 1]], { qty: 3, learned: true, desc: 'The seafood broth of the Jaffna fishing villages.' }),
  pot('lamprais', 45, [['rice', 2], ['tag:meat', 2], ['brinjal', 1], ['plantain', 1], ['cardamom', 1], ['palm_leaf', 1]], { qty: 2, learned: true, desc: 'A Burgher feast baked in a leaf.' }),
  pot('ranawara_tea', 4, [['wild_herbs', 2]], { qty: 2 }),
  pot('coconut_oil', 5, [['coconut', 3]], { time: 5 }),
  sweet('jaggery', 8, [['kitul_sap', 2]], { qty: 2, time: 5 }),
  sweet('kavum', 22, [['rice', 1], ['jaggery', 1], ['coconut_oil', 1]], { qty: 4 }),
  sweet('kokis', 28, [['rice', 1], ['coconut', 1], ['coconut_oil', 1]], { qty: 5 }),
  sweet('kitul_treacle', 0, [['kitul_sap', 2]], { name: 'kitul treacle', time: 4, xp: 10, desc: 'Kitul sap boiled down slowly and skimmed until it coats the ladle, and stopped before it sets to jaggery.' }),
  sweet('aggala', 4, [['rice', 2], ['jaggery', 1], ['pepper', 1]], { name: 'aggala', qty: 4, time: 4, xp: 10, desc: 'Rice roasted dry in the pot until it smells of nuts, pounded, and kneaded hot with melted jaggery and a reckless quantity of pepper; then rolled between the palms into balls that will keep a month.' }),
  larder('dried_fish', 3, [['tag:fish', 2], ['sea_salt', 1]], { qty: 3, time: 4, desc: 'Split, salted and laid in the sun.' }),
  larder('lime_juice', 0, [['lime', 2], ['jaggery', 1]], { qty: 2 }),
  larder('betel_quid', 0, [['betel_leaf', 1], ['areca_nut', 1], ['chunam', 1]], { qty: 3 }),
  larder('cheroot', 10, [['tobacco_leaf', 2]], { qty: 3 }),
];

// ─────────────────────────────── Brewing ───────────────────────────────

const brew = page('brewing', 'Toddy and arrack');

const brewing: RecipeDef[] = [
  brew('toddy', 0, [['palm_sap', 2]], { qty: 2, time: 4, desc: 'Leave the sap alone for a morning and it does the rest itself.' }),
  brew('arrack', 15, [['toddy', 3], ['firewood', 1]], { station: 'still', time: 6 }),
  brew('old_arrack', 40, [['arrack', 3], ['plank', 1]], { station: 'still', qty: 2, time: 6, learned: true, desc: 'Arrack rounded off in a halmilla cask.' }),
];

// ─────────────────────────────── Medicine ───────────────────────────────

const grind = page('alchemy', 'Salves and pastes', { tools: ['mortar'] });
const decoct = page('alchemy', 'Decoctions', { station: 'fire', tools: ['pot'] });
const burn = page('alchemy', 'Burning and leaching', { station: 'fire' });

const remedies: RecipeDef[] = [
  page('medicine', 'Dressings')('bandage', 0, [['cotton_cloth', 1]], { qty: 4 }),
  grind('herbal_tonic', 0, [['wild_herbs', 2], ['gotukola', 1]], { qty: 2 }),
  grind('leech_paste', 5, [['chunam', 1], ['tobacco_leaf', 1], ['sea_salt', 1]], { qty: 3 }),
  grind('healing_salve', 10, [['kohomba_leaf', 2], ['coconut_oil', 1], ['turmeric', 1]], { qty: 2 }),
  grind('sandalwood_paste', 15, [['sandalwood_chip', 2]], { qty: 2 }),
  grind('snakebite_poultice', 25, [['ekaweriya_root', 1], ['kohomba_leaf', 1], ['chunam', 1]], { qty: 2 }),
  grind('scholars_ghee', 28, [['gotukola', 3], ['honey_comb', 1], ['coconut_oil', 1]], { qty: 2 }),
  decoct('citronella_oil', 12, [['maana_grass', 3], ['coconut_oil', 1]], { qty: 2 }),
  decoct('ginger_warmer', 14, [['ginger', 2], ['pepper', 1], ['jaggery', 1]], { qty: 2 }),
  decoct('fever_draught', 18, [['pathpadagam', 1], ['venivel_vine', 1], ['ginger', 1]], { qty: 2 }),
  decoct('physicians_draught', 30, [['iramusu_root', 1], ['aralu_nut', 2], ['venivel_vine', 1], ['honey_comb', 1]], { qty: 2 }),
  decoct('strength_arishta', 32, [['aralu_nut', 2], ['iramusu_root', 1], ['jaggery', 1], ['toddy', 1]], { qty: 2 }),
  decoct('ironwood_decoction', 40, [['kohomba_leaf', 2], ['venivel_vine', 2], ['bear_fat', 1]], { qty: 2, learned: true }),
  decoct('kings_cordial', 55, [['rumassala_herb', 1], ['cloud_orchid', 1], ['honey_comb', 1], ['iramusu_root', 1], ['old_arrack', 1]], { learned: true, desc: 'The cordial once made for the kings at Kandy.' }),
  burn('snake_stone', 35, [['deer_antler', 1], ['charcoal', 1]], { learned: true, desc: 'Horn charred in a sealed pot until it will cling to a wound and draw it.' }),
  burn('chunam', 3, [['seashell', 4], ['firewood', 1]], { qty: 2, desc: 'Shells burnt to lime and slaked.' }),
  burn('chunam', 6, [['coral_chunk', 2], ['firewood', 1]], { id: 'r_chunam_coral', name: 'pot of chunam from coral', qty: 3 }),
  burn('saltpetre', 8, [['bat_guano', 3], ['firewood', 1]], { tools: ['pot'], desc: 'Cave earth leached with hot water and boiled down to crystals.' }),
  page('alchemy', 'Lights')('lamp_oil', 0, [['coconut_oil', 2]]),
  page('alchemy', 'Lights')('candle', 2, [['beeswax', 1], ['thread', 1]], { qty: 2 }),
];

// ─────────────────────────────── Camp, field and trail ───────────────────────────────

const camp = page('camping', 'Camp gear');
const trail = page('hunting', 'Trap and arrow');

const fieldcraft: RecipeDef[] = [
  camp('torch', 0, [['firewood', 1], ['coir_fibre', 1], ['coconut_oil', 1]], { qty: 2 }),
  camp('climbing_loop', 0, [['coir_fibre', 4]], { desc: 'A loop of rope for the ankles: the palm climber’s whole equipment.' }),
  camp('coir_rope', 3, [['coir_fibre', 6]], { time: 4 }),
  camp('palm_shelter', 0, [['palm_leaf', 6], ['bamboo_pole', 3], ['jungle_vine', 2]], { tools: ['knife'], time: 5, desc: 'A lean-to that will keep off one night’s rain.' }),
  camp('bee_smoker', 6, [['clay', 1], ['coir_fibre', 2]]),
  camp('diving_stone', 5, [['cut_stone', 1], ['coir_rope', 1]]),
  camp('canvas_tent', 15, [['canvas', 3], ['bamboo_pole', 4], ['coir_rope', 1]], { tools: ['needle'], time: 6 }),
  camp('hunters_hide', 30, [['canvas', 2], ['leather', 2], ['bamboo_pole', 3], ['jungle_vine', 4]], { tools: ['needle'], time: 6 }),
  camp('officers_marquee', 50, [['canvas', 8], ['bamboo_pole', 8], ['coir_rope', 2], ['silk_cloth', 1], ['iron_fittings', 1]], { tools: ['needle'], station: 'workbench', time: 8, learned: true }),
  trail('snare', 0, [['jungle_vine', 2], ['bamboo_pole', 1]], { tools: ['knife'] }),
  trail('clay_pellet', 0, [['clay', 1]], { qty: 20, station: 'fire' }),
  trail('reed_arrow', 0, [['bamboo_pole', 1], ['fowl_feather', 2]], { qty: 10, tools: ['knife'] }),
];

// ─────────────────────────────── Spinning, weaving and sewing ───────────────────────────────

const spin = page('tailoring', 'Thread and cloth');
const sew = page('tailoring', 'Clothing', { tools: ['needle'] });
const weave = page('tailoring', 'Basketry and nets');

const tailoring: RecipeDef[] = [
  spin('thread', 0, [['cotton_boll', 3]], { qty: 2 }),
  spin('fishing_line', 2, [['jungle_vine', 2]]),
  spin('cotton_cloth', 10, [['thread', 4]], { station: 'loom', time: 5 }),
  spin('canvas', 20, [['thread', 8]], { station: 'loom', time: 6 }),
  spin('dumbara_mat', 40, [['coir_fibre', 6], ['lac', 1]], { station: 'loom', time: 6, learned: true, desc: 'The patterned mat of the Dumbara valley weavers.' }),
  sew('cotton_sarong', 0, [['cotton_cloth', 1]]),
  sew('turban', 2, [['cotton_cloth', 1]]),
  sew('knuckle_wraps', 3, [['cotton_cloth', 1]]),
  sew('cotton_shirt', 3, [['cotton_cloth', 1], ['thread', 1]]),
  sew('canvas_sack', 5, [['canvas', 1], ['thread', 1]]),
  sew('herb_satchel', 6, [['cotton_cloth', 1], ['thread', 1]]),
  sew('pilgrim_whites', 6, [['cotton_cloth', 2], ['thread', 1]]),
  sew('leech_gaiters', 7, [['cotton_cloth', 1], ['thread', 1], ['coconut_oil', 1]]),
  sew('cotton_robe', 8, [['cotton_cloth', 2], ['thread', 1]]),
  sew('shoulder_bag', 9, [['canvas', 1], ['thread', 1]]),
  sew('canvas_trousers', 10, [['canvas', 1], ['thread', 1]]),
  sew('padded_jacket', 15, [['cotton_cloth', 3], ['cotton_boll', 4], ['thread', 2]], { time: 5 }),
  sew('oilskin_cape', 22, [['canvas', 2], ['coconut_oil', 2], ['thread', 1]], { time: 5 }),
  sew('silk_sash', 25, [['silk_cloth', 1]]),
  sew('silk_sarong', 30, [['silk_cloth', 1], ['thread', 1]]),
  sew('kandyan_jacket', 35, [['cotton_cloth', 2], ['silk_cloth', 1], ['thread', 2]], { time: 5 }),
  weave('straw_hat', 0, [['palm_leaf', 3]]),
  weave('palm_basket', 0, [['palm_leaf', 4]]),
  weave('gunny_sack', 0, [['coir_fibre', 6]]),
  weave('talipot_shade', 5, [['ola_leaf', 3], ['bamboo_pole', 1]]),
  weave('wicker_shield', 6, [['rattan_cane', 4]]),
  weave('gem_basket', 6, [['rattan_cane', 3], ['bamboo_pole', 1]]),
  weave('fish_creel', 8, [['rattan_cane', 3]]),
  weave('divers_net_bag', 10, [['fishing_line', 3]]),
  weave('rattan_pack', 12, [['rattan_cane', 5], ['jungle_vine', 2]], { time: 5 }),
  weave('cast_net', 18, [['fishing_line', 4], ['lead_balls', 1]], { time: 6 }),
  weave('fine_gem_basket', 28, [['rattan_cane', 5], ['fishing_line', 1]], { time: 5 }),
  weave('fine_cast_net', 38, [['fishing_line', 8], ['lead_balls', 2], ['thread', 2]], { time: 6 }),
];

// ─────────────────────────────── Leather ───────────────────────────────

const tan = page('leatherworking', 'Tanning', { station: 'tanning_vat' });
const cobble = page('leatherworking', 'Leather goods', { tools: ['awl'] });
const fur = page('leatherworking', 'Hides and furs', { tools: ['awl'] });

const leatherwork: RecipeDef[] = [
  tan('leather', 0, [['tag:hide', 1], ['aralu_nut', 2], ['chunam', 1]], { qty: 2, time: 5, desc: 'Any hide, limed, scraped and steeped in myrobalan liquor.' }),
  tan('fine_leather', 25, [['deer_hide', 1], ['aralu_nut', 2], ['coconut_oil', 1]], { time: 6 }),
  cobble('sandals', 0, [['leather', 1]]),
  cobble('leather_belt', 2, [['leather', 1]]),
  cobble('belt_pouch', 3, [['leather', 1]]),
  cobble('knife_sheath', 4, [['leather', 1]]),
  cobble('leather_cap', 5, [['leather', 1], ['thread', 1]]),
  cobble('work_gloves', 6, [['leather', 1], ['thread', 1]]),
  cobble('leather_vest', 8, [['leather', 2], ['thread', 1]]),
  cobble('gun_sling', 8, [['leather', 1]]),
  cobble('quiver', 9, [['leather', 2], ['thread', 1]]),
  cobble('archers_bracer', 10, [['leather', 1]]),
  cobble('leather_boots', 10, [['leather', 2], ['thread', 1]], { time: 5 }),
  cobble('leather_jerkin', 12, [['leather', 3], ['thread', 1]], { time: 5 }),
  cobble('leather_leggings', 12, [['leather', 2]]),
  cobble('sword_scabbard', 12, [['leather', 2], ['plank', 1]]),
  cobble('cartridge_box', 15, [['leather', 2], ['plank', 1]]),
  cobble('hobnailed_boots', 18, [['leather_boots', 1], ['iron_nails', 1]]),
  cobble('studded_jerkin', 20, [['leather_jerkin', 1], ['iron_nails', 2]]),
  cobble('gem_pouch', 20, [['fine_leather', 1], ['thread', 1]]),
  cobble('leather_gauntlets', 20, [['leather', 2], ['thread', 1]]),
  cobble('leather_knapsack', 22, [['leather', 4], ['thread', 2], ['iron_fittings', 1]], { time: 6 }),
  cobble('hardened_vest', 22, [['leather', 3], ['beeswax', 2]], { station: 'fire', time: 5, desc: 'Leather boiled in wax until it rings like wood.' }),
  cobble('sea_boots', 25, [['leather', 3], ['tallow', 1], ['thread', 1]], { time: 5 }),
  cobble('explorers_pack', 40, [['fine_leather', 3], ['canvas', 2], ['iron_fittings', 1], ['thread', 2]], { time: 6 }),
  fur('hide_shield', 15, [['buffalo_hide', 1], ['rattan_cane', 2]]),
  fur('hide_greaves', 18, [['buffalo_hide', 1], ['thread', 1]]),
  fur('boiled_hide_coat', 30, [['buffalo_hide', 2], ['beeswax', 2], ['thread', 2]], { station: 'fire', time: 6 }),
  fur('bear_fur_cloak', 34, [['bear_pelt', 2], ['thread', 2]], { time: 6 }),
  fur('leopard_mantle', 38, [['leopard_pelt', 2], ['fine_leather', 1], ['thread', 1]], { time: 6 }),
  fur('sambar_coat', 45, [['deer_hide', 4], ['fine_leather', 2], ['thread', 2]], { time: 6 }),
  fur('crocodile_coat', 50, [['crocodile_skin', 3], ['fine_leather', 2], ['thread', 2]], { time: 8 }),
];

// ─────────────────────────────── Smithing ───────────────────────────────

const smelt = page('smithing', 'Smelting', { station: 'forge' });
const forge = page('smithing', 'Tools and ironware', { station: 'forge', tools: ['hammer'] });
const blade = page('smithing', 'Weapons', { station: 'forge', tools: ['hammer', 'tongs'] });
const plate = page('smithing', 'Armour', { station: 'forge', tools: ['hammer', 'tongs'] });

const smithing: RecipeDef[] = [
  smelt('charcoal', 0, [['firewood', 3]], { qty: 2, station: 'fire', time: 5, desc: 'Wood smothered and cooked black.' }),
  smelt('iron_ingot', 0, [['iron_ore', 3], ['charcoal', 2]], { time: 5 }),
  smelt('copper_ingot', 8, [['copper_nugget', 3], ['charcoal', 1]], { time: 5 }),
  smelt('brass_ingot', 15, [['copper_ingot', 2], ['zinc_spelter', 1], ['charcoal', 1]], { qty: 3, time: 5 }),
  smelt('steel_ingot', 30, [['iron_ingot', 2], ['charcoal', 3], ['clay', 1]], { time: 8, learned: true, desc: 'Iron sealed in a clay crucible with green wood and held at a white heat: the old steel of the island.' }),
  forge('small_knife', 2, [['iron_ingot', 1]]),
  forge('iron_nails', 3, [['iron_ingot', 1]], { qty: 3 }),
  forge('smiths_tongs', 4, [['iron_ingot', 2]]),
  forge('smiths_hammer', 4, [['iron_ingot', 2], ['rough_timber', 1]]),
  forge('mammoty', 5, [['iron_ingot', 2], ['rough_timber', 1]]),
  forge('hatchet', 6, [['iron_ingot', 2], ['rough_timber', 1]]),
  forge('fish_hooks', 6, [['iron_ingot', 1]], { qty: 6 }),
  forge('sickle', 7, [['iron_ingot', 1], ['rough_timber', 1]]),
  forge('tapping_knife', 8, [['iron_ingot', 1]]),
  forge('crowbar', 8, [['iron_ingot', 3]]),
  forge('iron_arrow', 8, [['reed_arrow', 10], ['iron_ingot', 1]], { qty: 10 }),
  forge('pickaxe', 9, [['iron_ingot', 3], ['rough_timber', 1]]),
  forge('kaththa', 9, [['iron_ingot', 2], ['rough_timber', 1]]),
  forge('masons_trowel', 9, [['iron_ingot', 1], ['rough_timber', 1]]),
  forge('iron_fittings', 10, [['iron_ingot', 2]]),
  forge('peeling_knife', 10, [['iron_ingot', 1], ['brass_ingot', 1]]),
  forge('oyster_knife', 10, [['iron_ingot', 1], ['rough_timber', 1]]),
  forge('skinning_knife', 11, [['iron_ingot', 1], ['deer_antler', 1]]),
  forge('cooking_pot', 12, [['copper_ingot', 2]]),
  forge('felling_axe', 14, [['iron_ingot', 3], ['rough_timber', 1]]),
  forge('wire_snare', 14, [['iron_ingot', 1]], { qty: 2 }),
  forge('grappling_hook', 16, [['iron_ingot', 3], ['coir_rope', 1]]),
  forge('lantern', 22, [['brass_ingot', 2], ['iron_fittings', 1]]),
  forge('hand_saw', 24, [['steel_ingot', 1], ['rough_timber', 1]]),
  forge('chisel_set', 26, [['steel_ingot', 1], ['rough_timber', 1]]),
  forge('lockpicks', 28, [['steel_ingot', 1]], { learned: true }),
  forge('broadhead_arrow', 28, [['reed_arrow', 10], ['steel_ingot', 1]], { qty: 10 }),
  forge('steel_mammoty', 30, [['steel_ingot', 2], ['rough_timber', 1]]),
  forge('steel_pickaxe', 32, [['steel_ingot', 2], ['iron_ingot', 1], ['rough_timber', 1]]),
  forge('fine_peeling_knife', 34, [['steel_ingot', 1], ['brass_ingot', 1], ['ebony_billet', 1]]),
  forge('jewelers_tools', 40, [['steel_ingot', 2], ['brass_ingot', 1], ['ebony_billet', 1]], { time: 6 }),
  blade('fishing_spear', 4, [['iron_ingot', 1], ['bamboo_pole', 1]]),
  blade('javelin', 6, [['iron_ingot', 1], ['bamboo_pole', 1]], { qty: 2 }),
  blade('throwing_knife', 9, [['iron_ingot', 1]], { qty: 2 }),
  blade('iron_cutlass', 10, [['iron_ingot', 3], ['leather', 1]], { time: 5 }),
  blade('boar_spear', 12, [['iron_ingot', 2], ['kitul_heartwood', 1]], { time: 5 }),
  blade('lascarin_pike', 18, [['iron_ingot', 2], ['kitul_heartwood', 1], ['brass_ingot', 1]], { time: 5 }),
  blade('war_mace', 20, [['iron_ingot', 4], ['rough_timber', 1]], { time: 5 }),
  blade('ankus', 22, [['iron_ingot', 2], ['brass_ingot', 1], ['rough_timber', 1]], { time: 5 }),
  blade('piha_kaetta', 28, [['steel_ingot', 1], ['brass_ingot', 1], ['buffalo_horn', 1]], { time: 6, desc: 'The Kandyan knife, its hilt and blade overlaid with brass and silver.' }),
  blade('malay_kris', 30, [['steel_ingot', 2], ['ebony_billet', 1]], { time: 6, learned: true }),
  blade('keteriya', 33, [['steel_ingot', 2], ['kitul_heartwood', 1]], { time: 6 }),
  blade('kastane', 35, [['steel_ingot', 2], ['brass_ingot', 1], ['leather', 1]], { time: 6, desc: 'The short curved sword of the island, with a lion’s head for a pommel.' }),
  blade('patisthana', 38, [['steel_ingot', 2], ['kitul_heartwood', 1], ['brass_ingot', 1]], { time: 6 }),
  blade('watered_talwar', 52, [['steel_ingot', 4], ['silver_bar', 1], ['fine_leather', 1]], { time: 8, learned: true }),
  blade('gilt_kastane', 58, [['steel_ingot', 3], ['gold_bar', 1], ['cut_ruby', 2], ['fine_leather', 1]], { time: 8, learned: true, desc: 'A sword of rank, such as the king gives with a title.' }),
  plate('steel_cap', 16, [['iron_ingot', 3], ['leather', 1]]),
  plate('iron_morion', 26, [['iron_ingot', 4], ['brass_ingot', 1], ['leather', 1]], { time: 5 }),
  plate('lascarin_cuirass', 30, [['iron_ingot', 6], ['leather', 2]], { time: 6 }),
  plate('brass_greaves', 30, [['brass_ingot', 3], ['leather', 1]], { time: 5 }),
  plate('brass_war_cap', 34, [['brass_ingot', 4], ['leather', 1]], { time: 5 }),
  plate('brass_bossed_shield', 36, [['brass_ingot', 3], ['plank', 2], ['leather', 1]], { time: 6 }),
  plate('mail_mittens', 40, [['steel_ingot', 2], ['leather', 1]], { time: 6 }),
  plate('kandyan_brigandine', 42, [['steel_ingot', 4], ['leather', 3], ['cotton_cloth', 2]], { time: 8 }),
  plate('steel_tassets', 44, [['steel_ingot', 3], ['leather', 2]], { time: 6 }),
];

// ─────────────────────────────── Gunsmithing ───────────────────────────────

const powder = page('gunsmithing', 'Powder and shot');
const gun = page('gunsmithing', 'Firearms', { station: 'gunbench', tools: ['hammer'] });

const gunsmithing: RecipeDef[] = [
  powder('paper_cartridge', 0, [['gunpowder', 1], ['lead_balls', 1], ['cartridge_paper', 1]], { qty: 12 }),
  powder('lead_balls', 3, [['lead_bar', 1]], { qty: 3, station: 'fire' }),
  powder('gun_kit', 8, [['iron_ingot', 1], ['cotton_cloth', 1], ['coconut_oil', 1]]),
  powder('gunpowder', 10, [['saltpetre', 3], ['sulphur', 1], ['charcoal', 1]], { qty: 2, tools: ['mortar'], desc: 'Three parts nitre, one of brimstone, one of charcoal — ground wet, and nowhere near a pipe.' }),
  powder('fine_cartridge', 30, [['gunpowder', 2], ['lead_balls', 1], ['cartridge_paper', 1], ['tallow', 1]], { qty: 12 }),
  gun('flintlock_pistol', 25, [['gun_lock', 1], ['gun_barrel', 1], ['plank', 1]], { time: 6 }),
  gun('fowling_piece', 28, [['gun_lock', 1], ['gun_barrel', 1], ['plank', 2]], { time: 6 }),
  gun('gun_barrel', 30, [['iron_ingot', 4], ['charcoal', 2]], { station: 'forge', time: 8, desc: 'A skelp of iron welded round a mandrel, then bored and proved.' }),
  gun('gun_lock', 35, [['steel_ingot', 1], ['iron_ingot', 1], ['brass_ingot', 1]], { time: 8 }),
  gun('bondikula', 38, [['gun_lock', 1], ['gun_barrel', 1], ['kitul_heartwood', 1], ['brass_ingot', 1]], { time: 8, learned: true, desc: 'The long Sinhala gun, stocked in kitul and bound with brass.' }),
  gun('blunderbuss', 42, [['gun_lock', 1], ['gun_barrel', 1], ['brass_ingot', 2], ['plank', 1]], { time: 8 }),
  gun('duelling_pistol', 55, [['gun_lock', 1], ['gun_barrel', 1], ['ebony_billet', 1], ['silver_bar', 1]], { time: 8, learned: true }),
  gun('kodituwakku', 62, [['gun_lock', 1], ['gun_barrel', 2], ['kitul_heartwood', 2], ['iron_fittings', 2]], { time: 10, learned: true, desc: 'The heavy wall-gun of the Kandyan passes, fired from a rest.' }),
  gun('baker_rifle', 70, [['gun_lock', 1], ['gun_barrel', 2], ['calamander_billet', 1], ['brass_ingot', 2]], { time: 10, learned: true }),
];

// ─────────────────────────────── Carpentry ───────────────────────────────

const whittle = page('carpentry', 'Whittling', { tools: ['knife'] });
const join = page('carpentry', 'Joinery', { station: 'workbench', tools: ['saw'] });
const bowyer = page('carpentry', 'Bows and rods', { station: 'workbench', tools: ['knife'] });
const carve = page('carpentry', 'Carving', { station: 'workbench', tools: ['chisel'] });

const carpentry: RecipeDef[] = [
  whittle('walking_stick', 0, [['rough_timber', 1]]),
  whittle('bamboo_staff', 0, [['bamboo_pole', 1]]),
  whittle('bamboo_rod', 2, [['bamboo_pole', 1], ['fishing_line', 1], ['fish_hooks', 1]]),
  whittle('throwing_stick', 3, [['rough_timber', 1]], { qty: 2 }),
  whittle('pellet_bow', 4, [['bamboo_pole', 1], ['jungle_vine', 1]]),
  whittle('dop_stick', 5, [['rough_timber', 1], ['lac', 1]]),
  whittle('blowpipe', 8, [['bamboo_pole', 1], ['clay', 1]]),
  whittle('ironwood_cudgel', 10, [['kitul_heartwood', 1]]),
  whittle('horn_nose_clip', 14, [['buffalo_horn', 1]]),
  join('plank', 0, [['rough_timber', 1]], { qty: 2 }),
  join('carpenters_mallet', 2, [['rough_timber', 2]]),
  join('wooden_crate', 6, [['plank', 4], ['iron_nails', 1]], { time: 5 }),
  join('lacquer_box', 20, [['plank', 1], ['lac', 2]]),
  join('sea_chest', 24, [['plank', 6], ['iron_fittings', 2], ['iron_nails', 2]], { time: 6 }),
  join('lacquered_shield', 25, [['plank', 2], ['lac', 3], ['leather', 1]], { time: 5 }),
  join('small_strongbox', 30, [['plank', 2], ['iron_fittings', 2], ['iron_ingot', 2]], { time: 6 }),
  bowyer('hunting_bow', 12, [['bow_stave', 1], ['sinew', 2]], { time: 5 }),
  bowyer('kitul_rod', 16, [['kitul_heartwood', 1], ['fishing_line', 1], ['fish_hooks', 1]]),
  bowyer('kandyan_bow', 26, [['bow_stave', 2], ['sinew', 2], ['lac', 1]], { time: 6 }),
  bowyer('vedda_bow', 34, [['bow_stave', 2], ['sinew', 3], ['jungle_vine', 1]], { time: 6, learned: true, desc: 'The long bow of the forest people, strung with bark fibre. It is not taught to strangers lightly.' }),
  bowyer('sea_rod', 36, [['kitul_heartwood', 2], ['fishing_line', 2], ['fish_hooks', 1], ['brass_ingot', 1]], { time: 6 }),
  bowyer('bintenne_great_bow', 48, [['bow_stave', 3], ['sinew', 4], ['buffalo_horn', 1]], { time: 8, learned: true }),
  bowyer('horn_bow', 56, [['buffalo_horn', 2], ['sinew', 4], ['bow_stave', 1], ['lac', 1]], { time: 8, learned: true }),
  carve('carved_comb', 20, [['buffalo_horn', 1]]),
  carve('devil_mask', 35, [['rough_timber', 1], ['lac', 2]], { time: 6, learned: true, desc: 'A sanni mask, carved of light kaduru wood and painted to frighten a fever out of the sick.' }),
  carve('ebony_elephant', 40, [['ebony_billet', 1]], { time: 6 }),
];

// ─────────────────────────────── Building trades ───────────────────────────────

const yard = page('construction', 'Builder’s yard');
const kiln = page('construction', 'Pottery and brick', { station: 'kiln' });

const building: RecipeDef[] = [
  yard('cadjan', 0, [['palm_leaf', 2]], { desc: 'Half a frond plaited into a roofing panel.' }),
  yard('lime_mortar', 2, [['chunam', 3]], { tools: ['trowel'] }),
  yard('mortar_and_pestle', 8, [['cut_stone', 1]], { tools: ['chisel'], time: 5 }),
  kiln('clay_lamp', 0, [['clay', 1]], { qty: 2 }),
  kiln('water_pot', 3, [['clay', 2]]),
  kiln('clay_bricks', 5, [['clay', 6], ['firewood', 2]], { time: 6 }),
  kiln('clay_jar', 6, [['clay', 3]]),
  kiln('roof_tiles', 12, [['clay', 5], ['firewood', 2]], { time: 6 }),
];

// ─────────────────────────────── Lapidary and jewelry ───────────────────────────────

const lap = page('lapidary', 'The cutter’s bench', { tools: ['mortar'] });
const gold = page('jewelry', 'Metal', { station: 'forge' });
const plain = page('jewelry', 'Plain pieces', { tools: ['jewelers_tools'] });
const set = page('jewelry', 'Gem-set pieces', { tools: ['jewelers_tools'] });
const charm = page('jewelry', 'Charms and trophies');

const SET_DESC = 'Hold the stone you mean to use; otherwise the first cut stone you carry goes into the setting.';

const jewelcraft: RecipeDef[] = [
  lap('polishing_powder', 0, [['rock_crystal', 2]], { desc: 'Crystal pounded to flour and graded through cloth.' }),
  lap('polishing_powder', 5, [['gem_chips', 3]], { id: 'r_polishing_powder_chips', name: 'packet of polishing powder from gem chips', qty: 2 }),
  gold('gold_bar', 10, [['gold_nugget', 5]], { time: 5 }),
  charm('tusk_necklace', 0, [['boar_tusk', 2], ['sinew', 1]]),
  charm('nacre_pendant', 3, [['mother_of_pearl', 2], ['thread', 1]], { tools: ['knife'] }),
  charm('chank_bangle', 8, [['chank_shell', 1]], { tools: ['saw'] }),
  charm('pearl_string', 10, [['seed_pearl', 12], ['thread', 1]], { tools: ['needle'] }),
  charm('croc_tooth_necklace', 10, [['crocodile_tooth', 5], ['sinew', 1]]),
  charm('shark_tooth_necklace', 12, [['shark_tooth', 4], ['sinew', 1]]),
  charm('bear_claw_necklace', 14, [['bear_claw', 4], ['sinew', 1]]),
  charm('leopard_claw_necklace', 18, [['leopard_claw', 3], ['silver_bar', 1]], { tools: ['jewelers_tools'] }),
  plain('copper_bangle', 0, [['copper_ingot', 1]]),
  plain('brass_ear_studs', 3, [['brass_ingot', 1]]),
  plain('brass_anklet', 5, [['brass_ingot', 1]]),
  plain('silver_bangle', 12, [['silver_bar', 1]]),
  plain('silver_ring', 14, [['silver_bar', 1]]),
  plain('silver_anklet', 15, [['silver_bar', 1]]),
  plain('silver_chain', 18, [['silver_bar', 1]]),
  plain('silver_hairpin', 20, [['silver_bar', 1]]),
  plain('silver_earrings', 24, [['silver_bar', 1]], { desc: 'Filigree, which is mostly patience.' }),
  plain('gold_bangle', 34, [['gold_bar', 1]]),
  plain('gold_ring', 36, [['gold_bar', 1]]),
  plain('gold_earrings', 40, [['gold_bar', 1]]),
  plain('gold_necklace', 42, [['gold_bar', 1]]),
  set('silver_ring', 20, [['silver_bar', 1], ['tag:cut_gem', 1]], { id: 'r_silver_ring_set', name: 'gem-set silver ring', desc: SET_DESC }),
  set('silver_chain', 24, [['silver_bar', 1], ['tag:cut_gem', 1]], { id: 'r_silver_chain_set', name: 'gem-set silver pendant', desc: SET_DESC }),
  set('silver_bangle', 26, [['silver_bar', 1], ['tag:cut_gem', 1]], { id: 'r_silver_bangle_set', name: 'gem-set silver bangle', desc: SET_DESC }),
  set('silver_earrings', 30, [['silver_bar', 1], ['tag:cut_gem', 1]], { id: 'r_silver_earrings_set', name: 'gem-set silver earrings', desc: SET_DESC }),
  set('silver_hairpin', 30, [['silver_bar', 1], ['tag:cut_gem', 1]], { id: 'r_silver_hairpin_set', name: 'gem-set silver hairpin', desc: SET_DESC }),
  set('pearl_necklace', 32, [['pearl', 5], ['silver_bar', 1]]),
  set('gold_ring', 44, [['gold_bar', 1], ['tag:cut_gem', 1]], { id: 'r_gold_ring_set', name: 'gem-set gold ring', desc: SET_DESC }),
  set('gold_bangle', 46, [['gold_bar', 1], ['tag:cut_gem', 1]], { id: 'r_gold_bangle_set', name: 'gem-set gold bangle', desc: SET_DESC }),
  set('gold_earrings', 50, [['gold_bar', 1], ['tag:cut_gem', 1]], { id: 'r_gold_earrings_set', name: 'gem-set gold earrings', desc: SET_DESC }),
  set('gold_necklace', 52, [['gold_bar', 1], ['tag:cut_gem', 1]], { id: 'r_gold_necklace_set', name: 'gem-set gold necklace', desc: SET_DESC }),
  set('navaratna_ring', 70, [
    ['gold_bar', 1], ['cut_ruby', 1], ['pearl', 1], ['coral_chunk', 1], ['cut_tourmaline', 1], ['cut_yellow_sapphire', 1],
    ['matara_diamond', 1], ['cut_blue_sapphire', 1], ['cut_garnet', 1], ['cats_eye_cabochon', 1],
  ], { time: 10, xp: 400, learned: true, desc: 'The nine gems in one ring. Few goldsmiths living have made one.' }),
];

export const recipes: RecipeDef[] = [
  ...cooking, ...brewing, ...remedies, ...fieldcraft, ...tailoring, ...leatherwork,
  ...smithing, ...gunsmithing, ...carpentry, ...building, ...jewelcraft,
];

export const crafting: ContentPack = { items: crafted, recipes };
