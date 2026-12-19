/** Status effects: temporary conditions on a character (buffs, ailments). */

export interface StatusDef {
  id: string;
  name: string;
  /** A small picture for the condition bar, so a player sees at a glance what ails or helps them. */
  icon: string;
  good: boolean;
  desc: string;
  /** Applied every 5 seconds: health / stamina change per point of potency. */
  tick?: { hp?: number; sp?: number };
  /** Multipliers and flat modifiers while active. */
  mods?: {
    damage?: number;      // multiplier on damage dealt
    accuracy?: number;    // flat bonus to hit rolls
    defense?: number;     // flat bonus to defense
    regen?: number;       // multiplier on natural recovery
    xp?: number;          // multiplier on experience gained
    luck?: number;        // flat bonus to luck rolls
  };
  on: string;
  off: string;
}

const list: StatusDef[] = [
  { id: 'poison', icon: '☠️', name: 'Poisoned', good: false, desc: 'Venom burns in your blood.', tick: { hp: -2 }, on: 'A cold numbness spreads from the wound — you have been poisoned!', off: 'The venom has run its course.' },
  { id: 'bleeding', icon: '🩸', name: 'Bleeding', good: false, desc: 'An open wound is bleeding.', tick: { hp: -1 }, on: 'Blood runs freely from the wound.', off: 'The bleeding has stopped.' },
  { id: 'fever', icon: '🤒', name: 'Jungle fever', good: false, desc: 'A sweating fever saps your strength.', tick: { sp: -3 }, mods: { damage: 0.85, regen: 0.5 }, on: 'A hot shiver runs through you. You are coming down with fever.', off: 'The fever breaks and your head clears.' },
  { id: 'leeches', icon: '🪱', name: 'Leeches', good: false, desc: 'Leeches have fastened on your legs.', tick: { hp: -1 }, on: 'You feel a cold crawl at your ankles — leeches!', off: 'The last of the leeches drops away.' },
  { id: 'drenched', icon: '💧', name: 'Drenched', good: false, desc: 'Soaked to the skin.', mods: { regen: 0.75 }, on: 'You are soaked to the skin.', off: 'Your clothes have dried out.' },
  { id: 'stunned', icon: '💫', name: 'Stunned', good: false, desc: 'Reeling and unable to act.', mods: { defense: -6 }, on: 'Your head rings and the world swims.', off: 'Your head clears.' },
  { id: 'weakened', icon: '💔', name: 'Weakened', good: false, desc: 'Still shaky from being struck down.', mods: { damage: 0.8, defense: -3 }, on: 'You feel weak and unsteady.', off: 'Your strength has returned.' },
  { id: 'burning', icon: '🔥', name: 'Burned', good: false, desc: 'A painful burn.', tick: { hp: -2 }, on: 'You are burned!', off: 'The pain of the burn dulls.' },
  { id: 'sunstruck', icon: '☀️', name: 'Sunstruck', good: false, desc: 'The heat has got to you.', tick: { sp: -2 }, mods: { accuracy: -2 }, on: 'The sun beats on your head until your vision swims.', off: 'You have cooled down.' },
  { id: 'chilled', icon: '❄️', name: 'Chilled', good: false, desc: 'The highland cold has seeped into your bones.', mods: { regen: 0.6, accuracy: -1 }, on: 'The cold bites deep. You are chilled through.', off: 'Warmth returns to your limbs.' },
  { id: 'drunk', icon: '🍶', name: 'Tipsy', good: false, desc: 'The arrack has gone to your head.', mods: { accuracy: -3, damage: 1.1 }, on: 'A warm, reckless glow spreads through you.', off: 'Your head clears.' },
  { id: 'well_fed', icon: '🍛', name: 'Well fed', good: true, desc: 'A good meal sits warm in your belly.', mods: { regen: 1.5 }, on: 'You feel well fed.', off: 'You are getting hungry again.' },
  { id: 'rested', icon: '🛌', name: 'Well rested', good: true, desc: 'A proper sleep has sharpened you. You learn faster.', mods: { xp: 1.1, regen: 1.2 }, on: 'You feel thoroughly rested.', off: 'The freshness of a good sleep has worn off.' },
  { id: 'blessed', icon: '🙏', name: 'Blessed', good: true, desc: 'You carry a blessing.', mods: { luck: 5, defense: 2 }, on: 'A calm settles over you. You feel blessed.', off: 'The blessing fades.' },
  { id: 'inspired', icon: '💡', name: 'Inspired', good: true, desc: 'Your mind is quick and eager.', mods: { xp: 1.15 }, on: 'You feel inspired.', off: 'Your inspiration fades.' },
  { id: 'refreshed', icon: '🥥', name: 'Refreshed', good: true, desc: 'Cool and clear-headed.', tick: { sp: 3 }, on: 'You feel refreshed.', off: 'The refreshment wears off.' },
  { id: 'focused', icon: '🎯', name: 'Focused', good: true, desc: 'Steady hands and a steady eye.', mods: { accuracy: 4 }, on: 'Your hands steady and your eye sharpens.', off: 'Your concentration slips.' },
  { id: 'fortified', icon: '🛡️', name: 'Fortified', good: true, desc: 'Braced against harm.', mods: { defense: 4 }, on: 'You feel braced and sturdy.', off: 'The fortifying warmth fades.' },
  { id: 'vigor', icon: '💪', name: 'Vigorous', good: true, desc: 'Strength runs hot in your limbs.', mods: { damage: 1.15 }, on: 'Strength floods your limbs.', off: 'The surge of vigor ebbs.' },
  { id: 'repellent', icon: '🌿', name: 'Leech-proofed', good: true, desc: 'Lime and tobacco juice keep the leeches off.', on: 'You rub the sharp-smelling paste on your legs.', off: 'The leech paste has worn off.' },
  { id: 'shark_charm', icon: '🦈', name: "Shark-charmer's blessing", good: true, desc: 'The shark-charmer has bound the mouths of the sharks for you.', on: 'The charmer mutters over you; the sea feels a little less hungry.', off: "The shark-charmer's binding has lapsed." },
  { id: 'mending', icon: '🩹', name: 'Mending', good: true, desc: 'A poultice is drawing the hurt out.', tick: { hp: 3 }, on: 'The poultice begins to draw the pain out.', off: 'The poultice has done its work.' },
];

export const STATUSES: Record<string, StatusDef> = Object.fromEntries(list.map(s => [s.id, s]));
export function isStatus(id: string): boolean {
  return id in STATUSES;
}
