import type { ItemDef, WearSlot } from '../../engine/types';
import { fixture, item } from '../kit';

/**
 * Jewelry and the fixed workplaces of the trades. A piece of jewelry made with a
 * cut stone remembers the stone: its name, worth and virtues become part of the piece.
 */

function jewel(id: string, name: string, slot: WearSlot, value: number, desc: string, x: Partial<ItemDef> = {}): ItemDef {
  return item(id, name, 'jewelry', 0.1, value, desc, { slot, quality: true, bulk: 0.1, ...x, tags: ['jewelry', ...(x.tags ?? [])] });
}

export const jewelry: ItemDef[] = [
  // Base metal
  jewel('copper_bangle', 'copper bangle', 'wrist', 70, 'A plain bangle of red copper, said to ease the joints.', { level: 1 }),
  jewel('brass_anklet', 'brass anklet', 'ankle', 95, 'A hollow anklet with a few seeds sealed inside, so that it whispers at every step.', { level: 2 }),
  jewel('brass_ear_studs', 'pair of brass ear-studs', 'ears', 90, 'Small domed studs of polished brass.', { plural: 'pairs of brass ear-studs', keywords: ['studs', 'earrings'], level: 2 }),

  // Silver
  jewel('silver_ring', 'silver ring', 'finger', 780, 'A broad ring of fine silver with a bezel waiting for a stone.', { level: 6 }),
  jewel('silver_bangle', 'silver bangle', 'wrist', 800, 'A bangle of twisted silver wire, closed with two lion heads.', { level: 6 }),
  jewel('silver_chain', 'silver neck-chain', 'neck', 820, 'A chain of flattened silver links, long enough to hang a pendant on the breastbone.', { keywords: ['chain', 'necklace', 'pendant'], level: 6 }),
  jewel('silver_earrings', 'pair of silver earrings', 'ears', 790, 'Earrings worked in filigree fine as cobweb, in the Jaffna manner.', { plural: 'pairs of silver earrings', keywords: ['earrings'], level: 6 }),
  jewel('silver_anklet', 'silver anklet', 'ankle', 800, 'A heavy anklet hung with a row of tiny bells.', { level: 6 }),
  jewel('silver_hairpin', 'silver hairpin', 'head', 790, 'A konda koora: the long pin that holds a knot of hair, its head worked like a lotus bud.', { keywords: ['pin', 'hairpin', 'koora'], level: 6 }),

  // Gold
  jewel('gold_ring', 'gold ring', 'finger', 3400, 'A ring of soft yellow island gold, its shoulders chased with creeper-work.', { level: 14 }),
  jewel('gold_bangle', 'gold bangle', 'wrist', 3450, 'A bangle of gold as thick as a finger, with a hinge and a pin.', { level: 14 }),
  jewel('gold_necklace', 'gold necklace', 'neck', 3500, 'A necklace of gold beads with a lotus pendant at its centre.', { keywords: ['necklace', 'pendant', 'chain'], level: 14 }),
  jewel('gold_earrings', 'pair of gold earrings', 'ears', 3400, 'Earrings like little gold bells.', { plural: 'pairs of gold earrings', keywords: ['earrings'], level: 14 }),

  // Pearl and shell
  jewel('pearl_string', 'string of seed pearls', 'neck', 420, 'A dozen seed pearls matched for colour and strung on silk.', { plural: 'strings of seed pearls', bonus: { presence: 1 }, keywords: ['string', 'pearls'], level: 8 }),
  jewel('pearl_necklace', 'pearl necklace', 'neck', 1700, 'Five matched pearls of the Mannar banks, spaced along a silver chain.', { bonus: { presence: 3 }, keywords: ['necklace', 'pearls'], level: 16 }),
  jewel('chank_bangle', 'chank bangle', 'wrist', 150, 'A bangle sawn whole from a white conch: a thing of good omen.', { bonus: { willpower: 1 }, tags: ['chank'], level: 6 }),
  jewel('nacre_pendant', 'mother-of-pearl pendant', 'neck', 110, 'A disc of rainbow shell pierced and hung on a cord.', { bonus: { luck: 1 }, keywords: ['pendant', 'nacre'], level: 4 }),

  // The hunter’s adornments
  jewel('tusk_necklace', 'boar-tusk necklace', 'neck', 80, 'Two curved tusks bound point to point on a cord of sinew.', { bonus: { strength: 1 }, keywords: ['necklace', 'tusk', 'tusks'], level: 5 }),
  jewel('croc_tooth_necklace', 'crocodile-tooth necklace', 'neck', 210, 'A row of yellow teeth drilled and knotted on a cord.', { bonus: { endurance: 2 }, keywords: ['necklace', 'teeth'], level: 10 }),
  jewel('shark_tooth_necklace', 'shark-tooth necklace', 'neck', 170, 'Serrated teeth strung with knots between, as the fishermen wear them against drowning.', { bonus: { perception: 1, luck: 1 }, keywords: ['necklace', 'teeth'], level: 12 }),
  jewel('bear_claw_necklace', 'bear-claw necklace', 'neck', 250, 'Long pale claws spaced with wooden beads.', { bonus: { strength: 2 }, keywords: ['necklace', 'claws'], level: 13 }),
  jewel('leopard_claw_necklace', 'leopard-claw necklace', 'neck', 340, 'Three hooked claws mounted in silver wire.', { bonus: { agility: 2 }, keywords: ['necklace', 'claws'], level: 16 }),

  // The masterwork
  jewel('navaratna_ring', 'navaratna ring', 'finger', 9500,
    'A heavy gold ring set with the nine gems in their proper order: ruby at the centre for the sun, and about it pearl, coral, green stone, yellow sapphire, diamond-stone, blue sapphire, cinnamon-stone and cat’s-eye. Astrologers say that the wearer walks in step with all nine planets at once.',
    { bonus: { luck: 4, presence: 2, willpower: 2, health: 20 }, keywords: ['navaratna', 'ring', 'nine'], level: 30, req: { level: 25 }, tags: ['rare'] }),
];

/** Fixed workplaces. Rooms place these as fixtures; each provides one or more crafting stations. */
export const workplaces: ItemDef[] = [
  fixture('smithy_forge', 'forge', 'A charcoal hearth of baked clay, blown by a pair of goatskin bellows, with an anvil set in a log beside it.', { stations: ['forge', 'fire'], keywords: ['forge', 'anvil', 'hearth', 'bellows'] }),
  fixture('cutting_wheel', 'lapidary wheel', 'A hanaporuwa: a lead-and-emery wheel on a wooden axle, spun back and forth by a bow, at which the gem-cutters squat all day.', { stations: ['lapidary_wheel'], keywords: ['wheel', 'hanaporuwa', 'lap'] }),
  fixture('pot_still', 'pot still', 'A big-bellied copper pot with a clay head and a bamboo worm running through a trough of water.', { stations: ['still'], keywords: ['still', 'pot'] }),
  fixture('hand_loom', 'pit loom', 'A weaver’s loom built over a pit in the floor, its warp stretched tight to a post across the room.', { stations: ['loom'], keywords: ['loom'] }),
  fixture('tanning_vat', 'tanning vat', 'A sunken vat of brown liquor in which bark and myrobalan nuts are steeping. The smell is beyond description.', { stations: ['tanning_vat'], keywords: ['vat', 'tannery'] }),
  fixture('potters_kiln', 'kiln', 'A beehive kiln of clay and brick, its mouth black with old smoke.', { stations: ['kiln'], keywords: ['kiln', 'oven'] }),
  fixture('gun_bench', 'gunsmith’s bench', 'A bench fitted with a barrel vice, a rack of files, and a tray of springs, screws and flints.', { stations: ['gunbench', 'workbench'], keywords: ['bench', 'vice'] }),
  fixture('well', 'well', 'A stone-lined well with a counterweighted sweep and a leather bucket.', { stations: ['well'], keywords: ['well', 'bucket'] }),
];

export const crafted: ItemDef[] = [...jewelry, ...workplaces];
