import type {
  ContainerSpec, DamageType, Id, ItemDef, ItemType, Text, TopicDef, WeaponSpec, WearSlot,
} from '../engine/types';

/**
 * Small builders that keep the content packs readable. They only assemble plain
 * definition objects: everything they return could equally be written out by hand.
 */

type Extra = Partial<ItemDef>;

function addTags(base: string[], extra?: string[]): string[] | undefined {
  const all = [...new Set([...base, ...(extra ?? [])])];
  return all.length ? all : undefined;
}

/** Any item: id, name, type, weight (lb), value (challis), description, then any other fields. */
export function item(id: Id, name: string, type: ItemType, weight: number, value: number, desc: string, x: Extra = {}): ItemDef {
  return { id, name, type, weight, value, desc, ...x };
}

/** A weapon. Instances roll a quality; blades are tagged so that they fit scabbards. */
export function weapon(
  id: Id, name: string, skill: Id, dmg: [number, number], type: DamageType, speed: number,
  weight: number, value: number, desc: string, x: Extra & { w?: Partial<WeaponSpec> } = {},
): ItemDef {
  const { w, tags, ...rest } = x;
  const base = skill === 'blades' ? ['weapon', 'blade'] : ['weapon'];
  return {
    id, name, type: 'weapon', weight, value, desc, quality: true,
    weapon: { skill, dmg, type, speed, ...w },
    ...rest,
    tags: addTags(base, tags),
  };
}

/** Something worn. With a defense above zero it is armour, otherwise clothing. */
export function wear(id: Id, name: string, slot: WearSlot, defense: number, weight: number, value: number, desc: string, x: Extra = {}): ItemDef {
  return {
    id, name, type: defense > 0 ? 'armor' : 'clothing', weight, value, desc, slot,
    ...(defense > 0 ? { armor: { defense } } : {}),
    ...x,
  };
}

/** Food: eaten for health (and usually a little stamina). Stacks to ten. */
export function food(id: Id, name: string, weight: number, value: number, heal: number, desc: string, x: Extra = {}): ItemDef {
  const { consume, tags, ...rest } = x;
  return {
    id, name, type: 'food', weight, value, desc, stack: 10,
    consume: { verb: 'eat', heal, stamina: Math.round(heal / 2), ...consume },
    ...rest,
    tags: addTags(['food'], tags),
  };
}

/** A drink: restores stamina. */
export function drink(id: Id, name: string, weight: number, value: number, stamina: number, desc: string, x: Extra = {}): ItemDef {
  const { consume, tags, ...rest } = x;
  return {
    id, name, type: 'drink', weight, value, desc, stack: 6,
    consume: { verb: 'drink', stamina, ...consume },
    ...rest,
    tags: addTags(['drink'], tags),
  };
}

/** A remedy. */
export function medicine(id: Id, name: string, weight: number, value: number, consume: NonNullable<ItemDef['consume']>, desc: string, x: Extra = {}): ItemDef {
  return { id, name, type: 'medicine', weight, value, desc, stack: 10, consume, ...x };
}

/** A raw or worked material. Stacks to fifty. */
export function mat(id: Id, name: string, weight: number, value: number, desc: string, tags: string[] = [], x: Extra = {}): ItemDef {
  return { id, name, type: 'material', weight, value, desc, stack: 50, ...x, tags: addTags(tags, x.tags) };
}

/** A tool with the listed capabilities. */
export function tool(id: Id, name: string, caps: string[], weight: number, value: number, desc: string, x: Extra = {}): ItemDef {
  return { id, name, type: 'tool', weight, value, desc, tool: caps, ...x };
}

/** A container that can be carried (and worn, if a slot is given). */
export function box(id: Id, name: string, capacity: number, weight: number, value: number, desc: string, x: Extra & { c?: Partial<ContainerSpec> } = {}): ItemDef {
  const { c, ...rest } = x;
  return { id, name, type: 'container', weight, value, desc, container: { capacity, ...c }, ...rest };
}

/** A fixed object in a room: furniture, a workbench, a chest that cannot be carried off. */
export function fixture(id: Id, name: string, desc: string, x: Extra & { c?: ContainerSpec } = {}): ItemDef {
  const { c, ...rest } = x;
  return { id, name, type: 'fixture', weight: 0, value: 0, desc, fixed: true, decay: 0, ...(c ? { container: c } : {}), ...rest };
}

/** A rough gemstone that can be cut on the lapidary wheel. `value` is the price per carat. */
export function rough(id: Id, name: string, family: string, hardness: number, value: number, cutInto: Id, desc: string, x: Extra = {}): ItemDef {
  return {
    id, name, type: 'gem', weight: 0.05, bulk: 0.1, value, desc, quality: true,
    gem: { family, hardness, cutInto },
    ...x,
    tags: addTags(['gem', 'rough_gem'], x.tags),
  };
}

/** A cut gemstone, ready to be set in jewelry. `value` is the price per carat. */
export function cutGem(
  id: Id, name: string, family: string, hardness: number, value: number,
  bonus: NonNullable<NonNullable<ItemDef['gem']>['bonus']>, desc: string, x: Extra = {},
): ItemDef {
  return {
    id, name, type: 'gem', weight: 0.05, bulk: 0.1, value, desc, quality: true,
    gem: { family, hardness, bonus },
    ...x,
    tags: addTags(['gem', 'cut_gem'], x.tags),
  };
}

/** A fish as it comes out of the water. `weight` is the typical weight; `value` the price of a typical fish. */
export function fish(id: Id, name: string, weight: number, value: number, desc: string, x: Extra = {}): ItemDef {
  return {
    id, name, type: 'material', weight, value, desc, decay: 3600,
    ...x,
    tags: addTags(['fish'], x.tags),
  };
}

/**
 * A conversation topic. `keys` are the words that raise it, separated by `|`; the first is
 * the one shown in the topic menu ("work|job|employment").
 */
export function topic(keys: string, text: Text, x: Partial<TopicDef> = {}): TopicDef {
  return { keys: keys.split('|'), text, ...x };
}
