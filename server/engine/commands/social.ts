import * as combat from '../combat';
import * as npcs from '../npcs';
import { players, type PendingOffer, type Player } from '../state';
import { money } from '../text';
import { joinParty } from './fight';
import { acceptItemOffer } from './inventory';
import { register } from './registry';

/** ACCEPT and DECLINE: answering what other players propose, and taking up offered work. */

function pending(p: Player): PendingOffer | null {
  if (p.offer && p.offer.expires > Date.now()) return p.offer;
  p.offer = null;
  return null;
}

function accept(p: Player, arg: string): void {
  const offer = arg.trim() ? null : pending(p);
  if (!offer) { npcs.acceptQuest(p, arg); return; }
  if (offer.kind === 'item') { acceptItemOffer(p); return; }

  p.offer = null;
  const from = players.get(offer.fromId);
  if (!from) { p.send('error', `${offer.fromName} is no longer about.`); return; }
  if (offer.kind === 'party') { joinParty(p, from); return; }

  // A duel.
  const wager = offer.wager ?? 0;
  if (from.roomId !== p.roomId) { p.send('error', `${from.name} is no longer here.`); return; }
  if (p.isDown || from.isDown || p.duel || from.duel || p.target || from.target) { p.send('error', 'This is not the moment for it.'); return; }
  if (p.coins < wager) { p.send('error', `You cannot cover the stake of ${money(wager)}.`); from.send('text', `${p.name} cannot cover the stake.`); return; }
  if (from.coins < wager) { p.send('error', `${from.name} can no longer cover the stake.`); return; }
  combat.startDuel(from, p, wager);
}

function decline(p: Player): void {
  const offer = pending(p);
  if (!offer) {
    if (p.session.offered) { delete p.session.offered; p.send('text', 'You shake your head. Perhaps another time.'); return; }
    p.send('text', 'Nobody has proposed anything to you.');
    return;
  }
  p.offer = null;
  const what = offer.kind === 'item' ? 'offer' : offer.kind === 'duel' ? 'challenge' : 'invitation';
  p.send('text', `You decline ${offer.fromName}'s ${what}.`);
  players.get(offer.fromId)?.send('text', `${p.name} declines your ${what}.`);
}

register(['accept', 'agree', 'yes'], (p, arg) => accept(p, arg), { cat: 'People', usage: 'ACCEPT [quest] — take up work offered to you, or agree to a player\'s offer, challenge or invitation.' });
register(['decline', 'refuse', 'no'], p => decline(p), { cat: 'People', usage: 'DECLINE — turn down an offer, challenge or invitation.', free: true });
