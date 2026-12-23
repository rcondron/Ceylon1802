import type { BackgroundDef } from '../../engine/character';
import type { AttrKey, ContentPack, FactionDef, Id, SkillDef } from '../../engine/types';

const s = (id: Id, name: string, category: SkillDef['category'], attr: AttrKey, desc: string): SkillDef => ({ id, name, category, attr, desc });

export const skills: SkillDef[] = [
  // ── Fighting ──
  s('blades', 'Blades', 'combat', 'agility', 'Knives, cutlasses, sabres and the lion-hilted kastane.'),
  s('clubs', 'Clubs & Axes', 'combat', 'strength', 'Cudgels, hammers, hatchets and maces: anything that wins by weight.'),
  s('polearms', 'Spears & Staves', 'combat', 'strength', 'Staves, boar spears, pikes and halberds.'),
  s('unarmed', 'Unarmed', 'combat', 'agility', 'Fists, feet and the holds of angam, the old fighting art of the island.'),
  s('archery', 'Archery', 'combat', 'perception', 'The hunting bow, the Vedda long bow and the pellet bow.'),
  s('firearms', 'Firearms', 'combat', 'perception', 'Pistols, muskets, fowling pieces and the long Kandyan gun.'),
  s('throwing', 'Throwing', 'combat', 'agility', 'Knives, javelins, harpoons and whatever else comes to hand.'),
  s('defense', 'Parrying', 'combat', 'endurance', 'Turning blows with shield, staff or blade.'),
  s('dodge', 'Dodging', 'combat', 'agility', 'Not being where the blow lands.'),
  s('tactics', 'Tactics', 'combat', 'intellect', 'Reading a fight: telling blows come more often to those who think.'),
  s('acrobatics', 'Acrobatics', 'combat', 'agility', 'Leaps, rolls and vaults: closing on a foe in one bound (LEAP), and flipping clear of one (FLIP).'),
  // ── Living off the land ──
  s('foraging', 'Foraging', 'survival', 'perception', 'Finding fruit, herbs, roots and useful things in wild places.'),
  s('fishing', 'Fishing', 'survival', 'willpower', 'Rod, hand-line and cast net, in river, lagoon and open sea.'),
  s('hunting', 'Hunting', 'survival', 'perception', 'Tracking game, setting snares and dressing a carcass.'),
  s('mining', 'Mining', 'survival', 'strength', 'Sinking pits, breaking ore and washing gem gravel.'),
  s('woodcutting', 'Woodcutting', 'survival', 'strength', 'Felling and splitting timber, from firewood to ebony.'),
  s('farming', 'Farming', 'survival', 'endurance', 'Paddy, chena gardens, betel and vegetable plots.'),
  s('peeling', 'Cinnamon Peeling', 'survival', 'agility', 'The peeler’s art: lifting the bark of the cinnamon shoot in one unbroken quill.'),
  s('camping', 'Camping', 'survival', 'endurance', 'Tents, fires and a dry bed in wet country.'),
  s('climbing', 'Climbing', 'survival', 'agility', 'Palms, cliffs, rock faces and rigging.'),
  s('diving', 'Diving', 'survival', 'endurance', 'Holding breath and working under water, as the pearl divers do.'),
  s('navigation', 'Navigation', 'survival', 'intellect', 'Finding the way by stars, coast and jungle sign.'),
  s('stealth', 'Stealth', 'survival', 'agility', 'Moving unseen and unheard.'),
  // ── Crafts ──
  s('cooking', 'Cooking', 'craft', 'intellect', 'Rice and curry, hoppers, smoked fish and sweetmeats.'),
  s('brewing', 'Distilling', 'craft', 'intellect', 'Toddy, vinegar, treacle and arrack.'),
  s('alchemy', 'Apothecary', 'craft', 'intellect', 'Salves, tonics, oils and draughts compounded from herbs.'),
  s('medicine', 'Medicine', 'craft', 'intellect', 'Binding wounds, setting bones and making remedies work harder.'),
  s('smithing', 'Smithing', 'craft', 'strength', 'Smelting iron and steel and forging tools and weapons.'),
  s('gunsmithing', 'Gunsmithing', 'craft', 'intellect', 'Locks, stocks and barrels; powder and cartridges.'),
  s('carpentry', 'Carpentry', 'craft', 'agility', 'Planks, bows, furniture, boats’ fittings and carved work.'),
  s('construction', 'Building', 'craft', 'strength', 'Raising walls, bridges, wells and roofs with many hands.'),
  s('tailoring', 'Weaving & Tailoring', 'craft', 'agility', 'Spinning, weaving, sailmaking and sewing clothes and tents.'),
  s('leatherworking', 'Leatherworking', 'craft', 'agility', 'Tanning hides and making boots, belts, packs and armour.'),
  s('lapidary', 'Gem Cutting', 'craft', 'perception', 'Cutting and polishing stones on the lapidary’s wheel.'),
  s('jewelry', 'Jewellery', 'craft', 'agility', 'Working silver, gold and brass and setting stones.'),
  // ── Dealing with people ──
  s('bartering', 'Bartering', 'social', 'presence', 'Haggling a price down, or up.'),
  s('appraisal', 'Appraisal', 'social', 'perception', 'Judging the worth of a stone, a pearl or a curio.'),
  s('diplomacy', 'Diplomacy', 'social', 'presence', 'Courtesy, patience and the right word: good turns earn more regard.'),
  s('lore', 'Lore', 'social', 'intellect', 'Histories, inscriptions, legends and the reading of old scripts.'),
  s('gaming', 'Gaming', 'social', 'intellect', 'Pancha, olinda keliya and the other games of the island.'),
  s('lockpicking', 'Lockpicking', 'social', 'agility', 'Opening what was meant to stay shut.'),
];

export const factions: FactionDef[] = [
  {
    id: 'crown', name: 'the Crown government',
    desc: 'Governor North’s administration of the Maritime Provinces, a Crown colony since the first day of 1802: the garrison, the customs house and the civil servants.',
    rivals: [['kandy', 0.25], ['smugglers', 0.5]],
  },
  {
    id: 'kandy', name: 'the Kingdom of Kandy',
    desc: 'The court of King Sri Vikrama Rajasinha in the hills, its chiefs, its guards at the mountain passes and its people.',
    rivals: [['crown', 0.25]],
  },
  {
    id: 'merchants', name: 'the merchants of the Pettah',
    desc: 'Moor, Chetty, Burgher and Sinhalese traders whose godowns and credit hold the coast’s commerce together.',
    rivals: [['smugglers', 0.25]],
  },
  { id: 'sangha', name: 'the Sangha', desc: 'The monks and temples of the island, keepers of learning, medicine and merit.' },
  { id: 'fishers', name: 'the fishing villages', desc: 'The boat-owning families of the coast, from Negombo’s lagoon to the southern bays.' },
  { id: 'cinnamon', name: 'the Mahabadda', desc: 'The Cinnamon Department and the Salagama peelers who harvest the island’s most guarded crop.' },
  { id: 'gemmers', name: 'the gem-diggers of Sabaragamuwa', desc: 'Pit owners, washers, burners and cutters of the gem country around Ratnapura.' },
  { id: 'pearlers', name: 'the pearl fishery', desc: 'Divers, boat-owners, shark-charmers and dealers who gather at Arippu when the banks are fished.' },
  { id: 'jaffna', name: 'the people of Jaffnapatnam', desc: 'The farmers, scholars, temple trustees and traders of the northern peninsula.' },
  { id: 'vedda', name: 'the Vedda', desc: 'The forest people of Bintenne, the island’s first inhabitants, who call themselves Wanniyala-Aetto.' },
  {
    id: 'smugglers', name: 'the free traders',
    desc: 'Those who move cinnamon, arrack, gems and salt past the customs house by night.',
    rivals: [['crown', 0.5]],
  },
];

export const BACKGROUNDS: Record<string, BackgroundDef> = Object.fromEntries(([
  {
    id: 'deckhand', name: 'Deckhand',
    desc: 'You worked your passage before the mast and were paid off on the Colombo wharf. Strong hands, a head for heights and a sailor’s knife.',
    attrs: { strength: 2, endurance: 1, agility: 1 },
    skills: { climbing: 8, blades: 5, fishing: 5, navigation: 4, unarmed: 4 },
    wear: ['sailors_jacket', 'canvas_trousers', 'canvas_sack'],
    kit: [['worn_cutlass', 1], ['ships_biscuit', 3], ['water_gourd', 1], ['coir_rope', 1]],
    coins: 70,
  },
  {
    id: 'ships_clerk', name: 'Ship’s Clerk',
    desc: 'You kept the purser’s books until the ship sold out from under you. Quick with figures, quicker with a pen.',
    attrs: { intellect: 2, perception: 1, presence: 1 },
    skills: { bartering: 8, appraisal: 6, lore: 5, navigation: 3, blades: 2 },
    wear: ['cotton_shirt', 'canvas_trousers', 'leather_boots', 'canvas_sack'],
    kit: [['quill_knife', 1], ['ledger_book', 1], ['bread_loaf', 2], ['water_gourd', 1]],
    coins: 120,
  },
  {
    id: 'traders_assistant', name: 'Trader’s Assistant',
    desc: 'You carried samples and counted change for a Pettah merchant, and learned what everything is worth and who wants it.',
    attrs: { presence: 2, intellect: 1, perception: 1 },
    skills: { bartering: 10, appraisal: 5, diplomacy: 5, gaming: 3, cooking: 2 },
    wear: ['cotton_shirt', 'cotton_sarong', 'sandals', 'canvas_sack'],
    kit: [['small_knife', 1], ['rice_ball', 3], ['cinnamon_bark', 2], ['water_gourd', 1]],
    coins: 140,
  },
  {
    id: 'runaway_apprentice', name: 'Runaway Apprentice',
    desc: 'You fled a hard master’s workshop with his second-best hammer. You know your way round a forge and a locked door.',
    attrs: { agility: 2, strength: 1, intellect: 1 },
    skills: { smithing: 8, carpentry: 5, lockpicking: 5, stealth: 4, clubs: 3 },
    wear: ['cotton_shirt', 'brown_leather_pants', 'leather_boots', 'canvas_sack'],
    kit: [['smiths_hammer', 1], ['bread_loaf', 2], ['tinderbox', 1], ['water_gourd', 1]],
    coins: 60,
  },
  {
    id: 'farmers_child', name: 'Farmer’s Child',
    desc: 'You grew up between the paddy bund and the chena clearing, and came to town when the harvest failed.',
    attrs: { endurance: 2, strength: 1, willpower: 1 },
    skills: { farming: 10, foraging: 6, cooking: 4, woodcutting: 4, clubs: 2 },
    wear: ['cotton_shirt', 'cotton_sarong', 'straw_hat', 'canvas_sack'],
    kit: [['mammoty', 1], ['rice_ball', 4], ['chilli_seed', 3], ['water_gourd', 1]],
    coins: 50,
  },
  {
    id: 'former_soldier', name: 'Former Soldier',
    desc: 'You carried a musket for one flag or another until the regiment was broken up. The drill never leaves you.',
    attrs: { strength: 1, endurance: 2, willpower: 1 },
    skills: { firearms: 8, blades: 6, defense: 6, tactics: 4, camping: 3 },
    wear: ['padded_jacket', 'canvas_trousers', 'leather_boots', 'canvas_sack'],
    kit: [['worn_cutlass', 1], ['ships_biscuit', 3], ['bandage', 2], ['water_gourd', 1]],
    coins: 65,
  },
  {
    id: 'temple_student', name: 'Temple Student',
    desc: 'You learned letters, medicine and patience in a temple school, and left to see the world the texts describe.',
    attrs: { willpower: 2, intellect: 2 },
    skills: { lore: 10, medicine: 7, alchemy: 5, foraging: 3, diplomacy: 3 },
    wear: ['cotton_robe', 'sandals', 'canvas_sack'],
    kit: [['walking_stick', 1], ['herbal_tonic', 2], ['bandage', 2], ['rice_ball', 2], ['water_gourd', 1]],
    coins: 55,
  },
  {
    id: 'fishermans_kin', name: 'Fisherman’s Kin',
    desc: 'Salt water raised you. You can mend a net blindfold, read the surf, and swim like something with fins.',
    attrs: { endurance: 1, agility: 1, perception: 2 },
    skills: { fishing: 10, diving: 6, navigation: 4, throwing: 4, cooking: 3 },
    wear: ['cotton_shirt', 'cotton_sarong', 'straw_hat', 'canvas_sack'],
    kit: [['fishing_spear', 1], ['hand_line', 1], ['dried_fish', 3], ['water_gourd', 1]],
    coins: 55,
  },
] as BackgroundDef[]).map(b => [b.id, b]));

export const basics: ContentPack = { skills, factions };
