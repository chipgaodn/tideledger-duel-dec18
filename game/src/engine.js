// engine.js — Tideledger Duel rules: three flooded lanes, shells that
// grow by one each round, family synergy, guards, swift strikes, and a
// 20-life duel against the Drowned Banker. Pure state, no DOM.
import { DECK_RECIPE, cardById } from './cards.js';

export const LANES = 3;
export const START_LIFE = 20;

// Small seedable RNG so ?seed= deals the same duel every time.
export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

function shuffledDeck(rng) {
  const deck = DECK_RECIPE.map((id) => ({ ...cardById(id) }));
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

function makeSide(rng) {
  return {
    life: START_LIFE, shells: 0, maxShells: 0,
    deck: shuffledDeck(rng), hand: [], board: [null, null, null],
    fatigue: 0,
  };
}

export function newGame(seed = 7) {
  const rng = makeRng(seed);
  const game = {
    rng, round: 1, turn: 'player', phase: 'play', winner: null,
    player: makeSide(rng), foe: makeSide(rng),
    log: ['The ledger floods. Your move, reef-keeper.'],
    lastEvent: null,
  };
  for (let i = 0; i < 5; i++) { drawCard(game, 'player'); drawCard(game, 'foe'); }
  startTurn(game, 'player', true);
  return game;
}

export function drawCard(game, who) {
  const side = game[who];
  if (side.deck.length === 0) {
    side.fatigue += 1;
    side.life -= side.fatigue;
    game.log.push(`${who === 'player' ? 'You' : 'The Banker'} draw${who === 'player' ? '' : 's'} from an empty ledger: −${side.fatigue} life.`);
    checkWinner(game);
    return null;
  }
  const card = side.deck.pop();
  if (side.hand.length < 7) side.hand.push(card);
  return card;
}

// Shells refill each turn and the cap grows by one each round.
export function startTurn(game, who, first = false) {
  const side = game[who];
  game.turn = who;
  side.maxShells = Math.min(8, side.maxShells + 1);
  side.shells = side.maxShells;
  for (const c of side.board) if (c) c.ready = true;
  if (!first) drawCard(game, who);
}

export function familyKin(side, family, exceptLane = -1) {
  return side.board.some((c, i) => c && i !== exceptLane && c.family === family);
}

export function canPlay(game, who, handIndex) {
  const side = game[who];
  const card = side.hand[handIndex];
  return !!card && card.cost <= side.shells && side.board.some((c) => !c) && !game.winner;
}

// Summon a hand card into a lane; returns an event describing what fired.
export function playCard(game, who, handIndex, lane) {
  const side = game[who], other = game[who === 'player' ? 'foe' : 'player'];
  const card = side.hand[handIndex];
  if (!card || side.board[lane] || card.cost > side.shells) return null;
  side.hand.splice(handIndex, 1);
  side.shells -= card.cost;
  const unit = { ...card, maxHp: card.hp, ready: !!card.swift, justPlayed: true };
  const kin = familyKin(side, card.family, lane);
  const notes = [];
  if (kin && card.family === 'tide') { unit.atk += 1; notes.push('Tide kin +1 attack'); }
  if (kin && card.family === 'reef') { unit.hp += 2; unit.maxHp += 2; notes.push('Reef kin +2 health'); }
  if (kin && card.family === 'abyss') { other.life -= 1; notes.push('Abyss kin bites for 1'); }
  if (kin && card.family === 'lantern') { side.shells += 1; notes.push('Lantern kin +1 shell'); }
  side.board[lane] = unit;
  if (card.draw) drawCard(game, who);
  if (card.heal) side.life = Math.min(START_LIFE, side.life + card.heal);
  if (card.bite) other.life -= card.bite;
  if (card.shell) side.shells += card.shell;
  if (card.buffHp) {
    const ally = side.board.find((c, i) => c && i !== lane);
    if (ally) { ally.hp += card.buffHp; ally.maxHp += card.buffHp; }
  }
  const whoName = who === 'player' ? 'You play' : 'The Banker plays';
  game.log.push(`${whoName} ${card.name}${notes.length ? ' — ' + notes.join(', ') : ''}.`);
  checkWinner(game);
  return { type: 'play', who, lane, card: unit, notes };
}

export function legalTargets(game, who) {
  const other = game[who === 'player' ? 'foe' : 'player'];
  const guards = other.board.map((c, i) => (c && c.guard ? i : -1)).filter((i) => i >= 0);
  if (guards.length) return { lanes: guards, face: false };
  return { lanes: other.board.map((c, i) => (c ? i : -1)).filter((i) => i >= 0), face: true };
}

// A ready creature strikes a lane creature (trading damage) or the keeper.
export function attack(game, who, lane, targetLane) {
  const side = game[who], other = game[who === 'player' ? 'foe' : 'player'];
  const unit = side.board[lane];
  if (!unit || !unit.ready || game.winner) return null;
  const legal = legalTargets(game, who);
  unit.ready = false;
  if (targetLane === -1) {
    if (!legal.face) return null;
    other.life -= unit.atk;
    game.log.push(`${unit.name} strikes ${who === 'player' ? 'the Drowned Banker' : 'you'} for ${unit.atk}.`);
    checkWinner(game);
    return { type: 'face', who, lane, amount: unit.atk };
  }
  if (!legal.lanes.includes(targetLane)) return null;
  const defender = other.board[targetLane];
  defender.hp -= unit.atk;
  unit.hp -= defender.atk;
  game.log.push(`${unit.name} (${unit.atk}) clashes with ${defender.name} (${defender.atk}).`);
  const deaths = [];
  if (defender.hp <= 0) { other.board[targetLane] = null; deaths.push(defender.name); }
  if (unit.hp <= 0) { side.board[lane] = null; deaths.push(unit.name); }
  if (deaths.length) game.log.push(`${deaths.join(' and ')} sink${deaths.length > 1 ? '' : 's'} beneath the ledger.`);
  checkWinner(game);
  return { type: 'clash', who, lane, targetLane, deaths };
}

export function checkWinner(game) {
  if (game.foe.life <= 0 && game.player.life > 0) game.winner = 'player';
  else if (game.player.life <= 0) game.winner = 'foe';
  if (game.winner) game.phase = 'over';
  return game.winner;
}

export function endTurn(game) {
  if (game.winner) return;
  if (game.turn === 'foe') game.round += 1;
  startTurn(game, game.turn === 'player' ? 'foe' : 'player');
}
