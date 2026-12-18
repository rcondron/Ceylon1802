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
];
