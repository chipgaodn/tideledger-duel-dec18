// ai.js — the Drowned Banker's brain: readable, counterable heuristics.
// It spends shells on the best value card, prefers lanes opposite your
// weakest creature, trades up where it can, and goes face when ahead.
import { canPlay, legalTargets, familyKin } from './engine.js';

function cardValue(game, card) {
  let v = card.atk * 1.4 + card.hp + (card.guard ? 1.6 : 0) + (card.swift ? 1.2 : 0);
  if (card.bite) v += card.bite * 1.5;
  if (card.draw) v += 2;
  if (card.heal) v += game.foe.life < 12 ? card.heal : card.heal * 0.4;
  if (card.shell) v += 0.8;
  if (familyKin(game.foe, card.family)) v += 1.5;
  return v - card.cost * 0.55;
}

// Next summon the Banker wants to make, or null when it is done playing.
export function bankerPlay(game) {
  const foe = game.foe;
  let best = null;
  foe.hand.forEach((card, i) => {
    if (!canPlay(game, 'foe', i)) return;
    const v = cardValue(game, card);
    if (!best || v > best.v) best = { i, v, card };
  });
  if (!best) return null;
  // Lane choice: face an empty lane for pressure, else the weakest foe.
  let lane = -1, laneScore = -Infinity;
  foe.board.forEach((c, i) => {
    if (c) return;
    const opposite = game.player.board[i];
    let score = opposite ? (best.card.atk >= opposite.hp ? 3 : 0) - opposite.atk * 0.3 : 2;
    if (best.card.guard && opposite) score += 1;
    if (score > laneScore) { laneScore = score; lane = i; }
  });
  return lane < 0 ? null : { handIndex: best.i, lane };
}

// Next attack: lethal first, then a favourable trade, then face.
export function bankerAttack(game) {
  const foe = game.foe, legal = legalTargets(game, 'foe');
  const ready = foe.board.map((c, i) => (c && c.ready ? i : -1)).filter((i) => i >= 0);
  if (!ready.length) return null;
  const totalFace = ready.reduce((sum, i) => sum + foe.board[i].atk, 0);
  if (legal.face && totalFace >= game.player.life) {
    return { lane: ready[0], targetLane: -1 };
  }
  for (const lane of ready) {
    const unit = foe.board[lane];
    for (const t of legal.lanes) {
      const defender = game.player.board[t];
      const kills = unit.atk >= defender.hp;
      const survives = unit.hp > defender.atk;
      if (kills && (survives || defender.atk >= 4 || defender.guard)) {
        return { lane, targetLane: t };
      }
    }
  }
  if (legal.face) {
    // Hold back a big guard when behind; otherwise press the keeper.
    const lane = ready.find((i) => !(foe.board[i].guard && game.foe.life < 10)) ?? ready[0];
    return { lane, targetLane: -1 };
  }
  // A guard blocks the way: send the smallest attacker into it.
  const lane = ready.sort((a, b) => foe.board[a].atk - foe.board[b].atk)[0];
  return { lane, targetLane: legal.lanes[0] };
}
