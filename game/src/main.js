// main.js — wires the table: mouse and keyboard play, the Banker's
// animated turn, overlays, scaling to the window, and ?shot= states.
import { cardById } from './cards.js';
import { newGame, playCard, attack, endTurn, canPlay, legalTargets } from './engine.js';
import { bankerPlay, bankerAttack } from './ai.js';
import { makeBubbles, render, cardElement, showOverlay, statsHtml, floatNumber } from './render.js';
import { tableShot, winShot, lossShot } from './shots.js';
import { sfx, setMuted, isMuted } from './audio.js';

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed')) || 7;
const shot = params.get('shot');

let game = newGame(seed);
const ui = {
  selected: null, attacker: null, busy: false, shake: null,
  hint: '', onHand, onLane, onAttacker, onTarget,
};

function fitStage() {
  const scale = Math.min(innerWidth / 1280, innerHeight / 720);
  document.getElementById('stage').style.transform = `scale(${scale})`;
}
addEventListener('resize', fitStage);

function refresh() {
  if (game.winner) ui.hint = '';
  else if (ui.busy) ui.hint = '🎩 The Drowned Banker is counting his shells…';
  else if (ui.attacker !== null) {
    const legal = legalTargets(game, 'player');
    ui.hint = legal.face
      ? '⚔ Choose a target — or strike the Banker himself (click his portrait)'
      : '🛡 A Guard blocks the way — strike the Guard first';
  } else if (ui.selected !== null) {
    ui.hint = `🐚 ${game.player.hand[ui.selected].name}: click a glowing lane to summon`;
  } else if (game.turn === 'player') {
    const ready = game.player.board.some((c) => c && c.ready);
    ui.hint = ready
      ? '⚔ Your move — play a card, or click a glowing creature to attack'
      : '🐚 Your move — click a card in your hand, then a lane';
  }
  render(game, ui);
}

function laneElement(who, lane) {
  const box = document.getElementById(who === 'foe' ? 'foeLanes' : 'youLanes');
  return box.children[lane];
}

function afterAction(event) {
  ui.shake = null;
  if (event && event.type === 'clash') {
    sfx.clash();
    ui.shake = { who: event.who === 'player' ? 'foe' : 'player', lane: event.targetLane };
  }
  if (event && event.type === 'face') sfx.face();
  refresh();
  if (event && event.type === 'face') {
    const portrait = document.getElementById(event.who === 'player' ? 'foePortrait' : 'youPortrait');
    floatNumber(portrait, `−${event.amount} ♥`);
  }
  if (game.winner) {
    setTimeout(() => {
      if (game.winner === 'player') { sfx.win(); showOverlay('winOverlay', statsHtml(game)); }
      else { sfx.loss(); showOverlay('lossOverlay', statsHtml(game)); }
      refresh();
    }, 650);
  }
}

function onHand(i) {
  if (ui.busy || game.turn !== 'player' || game.winner) return;
  if (!canPlay(game, 'player', i)) {
    sfx.error();
    ui.hint = game.player.hand[i].cost > game.player.shells
      ? `🐚 Not enough shells — ${game.player.hand[i].name} costs ${game.player.hand[i].cost}, you have ${game.player.shells}`
      : 'All three lanes are full';
    render(game, ui);
    return;
  }
  ui.selected = ui.selected === i ? null : i;
  ui.attacker = null;
  sfx.select();
  refresh();
}

function onLane(lane) {
  if (ui.selected === null || ui.busy) return;
  const event = playCard(game, 'player', ui.selected, lane);
  ui.selected = null;
  if (event) { sfx.play(); afterAction(event); }
}

function onAttacker(lane) {
  if (ui.busy || game.turn !== 'player' || game.winner) return;
  ui.attacker = ui.attacker === lane ? null : lane;
  ui.selected = null;
  sfx.select();
  refresh();
}

function onTarget(targetLane) {
  if (ui.attacker === null || ui.busy) return;
  const event = attack(game, 'player', ui.attacker, targetLane);
  ui.attacker = null;
  if (event) afterAction(event);
}

document.getElementById('foePortrait').addEventListener('click', () => onTarget(-1));

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function bankerTurn() {
  ui.busy = true;
  refresh();
  await wait(620);
  let move;
  while (!game.winner && (move = bankerPlay(game))) {
    const event = playCard(game, 'foe', move.handIndex, move.lane);
    sfx.play();
    afterAction(event);
    await wait(640);
  }
  let strike;
  while (!game.winner && (strike = bankerAttack(game))) {
    const event = attack(game, 'foe', strike.lane, strike.targetLane);
    if (!event) break;
    afterAction(event);
    await wait(680);
  }
  ui.busy = false;
  if (!game.winner) {
    endTurn(game);
    sfx.turn();
    game.log.push(`Round ${game.round} — shells refill to ${game.player.maxShells}. Your move.`);
  }
  refresh();
}

function playerEndTurn() {
  if (ui.busy || game.turn !== 'player' || game.winner) return;
  ui.selected = null;
  ui.attacker = null;
  endTurn(game);
  sfx.turn();
  bankerTurn();
}

function restart() {
  game = newGame((Math.random() * 1e9) | 0);
  ui.selected = null;
  ui.attacker = null;
  ui.busy = false;
  showOverlay(null);
  sfx.draw();
  refresh();
}

document.getElementById('endTurnBtn').addEventListener('click', playerEndTurn);
document.getElementById('restartBtn').addEventListener('click', restart);
document.getElementById('playBtn').addEventListener('click', () => { showOverlay(null); sfx.play(); refresh(); });
document.getElementById('winAgainBtn').addEventListener('click', restart);
document.getElementById('lossAgainBtn').addEventListener('click', restart);
document.getElementById('muteBtn').addEventListener('click', (e) => {
  setMuted(!isMuted());
  e.target.textContent = isMuted() ? 'Sound: off' : 'Sound: on';
});

addEventListener('keydown', (e) => {
  const titleUp = document.getElementById('titleOverlay').classList.contains('show');
  if (e.key >= '1' && e.key <= '7') onHand(Number(e.key) - 1);
  else if (e.key === 'Enter') {
    if (titleUp) document.getElementById('playBtn').click();
    else if (game.winner) restart();
    else if (ui.selected !== null) {
      const lane = game.player.board.findIndex((c) => !c);
      if (lane >= 0) onLane(lane);
    } else if (ui.attacker !== null) {
      const legal = legalTargets(game, 'player');
      onTarget(legal.face ? -1 : legal.lanes[0]);
    }
  } else if (e.key === ' ') { e.preventDefault(); playerEndTurn(); }
  else if (e.key === 'r' || e.key === 'R') restart();
  else if (e.key === 'm' || e.key === 'M') document.getElementById('muteBtn').click();
  else if (e.key === 'Escape') { ui.selected = null; ui.attacker = null; refresh(); }
});

// Title hero cards: the shark, the sunfish and the turtle, fanned.
const hero = document.getElementById('heroCards');
for (const id of ['shark', 'sunfish', 'turtle']) hero.appendChild(cardElement(cardById(id)));

makeBubbles();
fitStage();

if (shot === 'table') {
  game = tableShot();
  ui.selected = 0;
  showOverlay(null);
  refresh();
} else if (shot === 'win') {
  game = winShot();
  showOverlay('winOverlay', statsHtml(game));
  refresh();
} else if (shot === 'loss') {
  game = lossShot();
  showOverlay('lossOverlay', statsHtml(game));
  refresh();
} else {
  showOverlay('titleOverlay');
  refresh();
}
