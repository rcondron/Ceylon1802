import type { RoomDef, RoomFlag } from './types';

/**
 * The painted view of a room: one of ten archetype paintings, chosen by what
 * the room is — its flags, its name and the ground it stands on — so that
 * every room in the island shows a fitting scene under its description.
 */

const has = (room: RoomDef, flag: RoomFlag) => (room.flags ?? []).includes(flag);
const named = (room: RoomDef, re: RegExp) => re.test(room.title) || re.test(room.id);

export function artFor(room: RoomDef): string {
  // The name of the place speaks first.
  if (named(room, /tavern|arrack|toddy shop|punch house|tap ?room/i)) return 'the_tavern';
  if (has(room, 'inn') || named(room, /\binn\b|rest house|resthouse/i)) return 'the_wayside_inn';
  if (has(room, 'market') || named(room, /market|bazaar|fair\b/i)) return 'the_market';

  switch (room.terrain) {
    case 'mine': return 'the_gem_mine';
    case 'cave': return 'the_mine_passage';
    case 'building':
      if (named(room, /shop|store|chandler|trader|merchant|emporium|goldsmith|pawn|apothecar|counting|bank|godown|warehouse|customs|exchange/i)) {
        return 'the_merchants_shop';
      }
      return 'the_forest_dwelling';
    case 'village': return 'the_forest_village';
    case 'town':
      // A town square or lane bustles like a market; the rest reads as a settlement.
      return named(room, /square|green|esplanade|parade|street|lane|wharf|quay|fort|gate/i)
        ? 'the_market' : 'the_forest_village';
    case 'field': return 'the_forest_village';
    case 'beach': case 'sea': case 'underwater': case 'mountain': return 'the_coastal_cliffs';
    default:
      // Jungle, forest, road, river, lake, swamp, plain, ruin: the wild crossing.
      return 'the_jungle_crossing';
  }
}
