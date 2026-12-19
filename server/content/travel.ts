import type { Link } from './index';

/**
 * The roads, ferries and passages that join the regions together.
 *
 * Each region file describes only itself; this file says how one country leads into the
 * next. A link gives the room and direction on one side and the room on the other, and
 * the way back is added automatically. Sea passages and river boats are not exits: they
 * are sold by skippers and boatmen (`services.transport` on the people concerned).
 */
export const links: Link[] = [
  // ── Colombo ⇄ Negombo: over the Kelani mouth, then up the Dutch canal road ──
  {
    from: 'colombo_point', dir: 'north', to: 'negombo_canal_road',
    exit: { msg: 'A fisherman is taking his log canoe over the bar and lets you squat in the bow. The brown river slides under you, cold where it meets the sea. On the far bank a brick-edged canal runs away north under the palms, with a road beside it, and you take the road. Hours later the palms open on a wide green marsh.' },
    backExit: { msg: 'You walk the canal road south with the marsh at your back, hour after hour, palm gardens on one hand and the slow brown canal on the other, until the road ends at the Kelani. A canoe is crossing; the man poles you over to the sand-spit at Mutwal without being asked.' },
  },
  // ── Colombo ⇄ the Kelani Valley: the Grandpass road, east along the river bank ──
  {
    from: 'colombo_grandpass', dir: 'east', to: 'kelani_ferry',
    exit: {
      if: { any: [{ hasItem: 'travel_pass' }, { minLevel: 5 }] },
      blocked: 'A lascarin at the toll-bar looks you up and down and shakes his head. “Up-river? Not by yourself, and not as green as that. The jak-tree road eats newcomers. Come back with a pass from the Fort, or with a little more of the island on your boots.” (Level 5, or a travel pass.)',
      msg: 'You pass the toll-bar at Grandpass and take the river road east. For an hour it runs between garden walls; then the walls end, the river opens on your left, brown and enormous, and ahead of you a ferry is creeping across it on a rope.',
    },
    backExit: { msg: 'You follow the river road west, past the first garden walls and the toll-bar, into the noise and dust of Grandpass.' },
  },
  // ── Colombo ⇄ Galle and the southern coast: the Galle road, south from Colpetty ──
  {
    from: 'colombo_colpetty', dir: 'south', to: 'galle_kalutara',
    exit: {
      if: { any: [{ hasItem: 'travel_pass' }, { minLevel: 8 }] },
      blocked: 'A carter resting his bullocks under a tree watches you set off south, and calls you back. “The Galle road? Seventy miles, four rivers, and gentlemen at the ferries who are not gentlemen. You have not the look of it yet. Go when you have.” (Level 8, or a travel pass.)',
      msg: 'You take the Galle road south. It runs for mile upon mile under an unbroken roof of coconut palms, the surf never out of hearing on your right hand; you ferry two rivers, sleep at a wayside shed, and on the second day come down to a third and greater river, with a small white fort on a hill above it.',
    },
    backExit: { msg: 'You cross the Kalu Ganga by the ferry and take the road north, two days under the palms with the sea on your left, until the gardens of Colpetty close in and the flagstaff of Colombo shows over the trees.' },
  },
];
