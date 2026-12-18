// shots.js — deterministic screenshot states (?shot=title|table|win|loss)
// so the entry's screenshots are real, reproducible renders of this code:
// a title, a mid-duel table with both hands and life totals, and endings.
import { cardById } from './cards.js';
import { newGame } from './engine.js';

function unit(id, hpDelta = 0, ready = true) {
  const base = cardById(id);
  return { ...base, maxHp: base.hp, hp: base.hp + hpDelta, ready, justPlayed: false };
}

function handOf(ids) { return ids.map((id) => ({ ...cardById(id) })); }

// A tense round-5 table: guards up, synergy live, lethal almost in reach.
export function tableShot() {
  const game = newGame(18);
  game.round = 5;
  game.player.life = 14;
  game.foe.life = 11;
  game.player.maxShells = 5; game.player.shells = 4;
  game.foe.maxShells = 5; game.foe.shells = 1;
  game.player.board = [unit('crab', -1, false), unit('seahorse', 0, true), unit('lanternfish', 0, true)];
  game.foe.board = [unit('angler', 0, false), unit('turtle', -3, false), null];
  game.player.hand = handOf(['squid', 'keeper', 'minnow', 'manta', 'firefly']);
  game.foe.hand = handOf(['eel', 'coral', 'shark', 'jelly']);
  game.player.deck = game.player.deck.slice(0, 8);
  game.foe.deck = game.foe.deck.slice(0, 9);
  game.log = ['You play Vault Seahorse — Tide kin is live. The Banker is at 11 life…'];
  return game;
}

export function winShot() {
  const game = tableShot();
  game.foe.life = 0;
  game.player.life = 9;
  game.winner = 'player';
  game.phase = 'over';
  game.log = ['Interest Shark strikes the Drowned Banker for 7. The ledger closes!'];
  return game;
}

export function lossShot() {
  const game = tableShot();
  game.player.life = 0;
  game.foe.life = 6;
  game.winner = 'foe';
  game.phase = 'over';
  game.log = ['The Final Balance strikes you for 8. Foreclosed by the deep.'];
  return game;
}
