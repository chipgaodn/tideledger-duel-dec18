// render.js — draws the flooded ledger table: keeper bars with life and
// shells, the Banker's fanned card backs, three lanes a side, and the
// player's hand with big readable costs, attack and health.
import { FAMILIES } from './cards.js';
import { legalTargets } from './engine.js';

const $ = (id) => document.getElementById(id);
const LANE_NAMES = ['West shoal', 'Ledger channel', 'East shoal'];

export function makeBubbles() {
  const box = $('bubbles');
  let seed = 12345;
  const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  for (let i = 0; i < 42; i++) {
    const b = document.createElement('i');
    const size = 4 + rnd() * 17;
    b.style.width = b.style.height = `${size}px`;
    b.style.left = `${rnd() * 1260}px`;
    b.style.bottom = `${-30 - rnd() * 120}px`;
    b.style.animationDuration = `${9 + rnd() * 14}s`;
    b.style.animationDelay = `${-rnd() * 16}s`;
    box.appendChild(b);
  }
}

export function cardElement(card, opts = {}) {
  const fam = FAMILIES[card.family];
  const el = document.createElement('div');
  el.className = 'card' + (opts.foe ? ' foeCard' : '');
  el.style.setProperty('--color', fam.color);
  el.style.setProperty('--deep', fam.deep);
  const hurt = card.maxHp !== undefined && card.hp < card.maxHp;
  el.innerHTML = `
    <div class="cost" title="Costs ${card.cost} shells">${card.cost}</div>
    <div class="cardName">${card.name}</div>
    <div class="art">
      <svg viewBox="0 0 100 80" preserveAspectRatio="xMidYMid meet"><path d="${card.art}"/></svg>
      <span class="bub" style="width:11px;height:11px;left:12px;top:8px"></span>
      <span class="bub" style="width:7px;height:7px;left:26px;top:22px"></span>
      <span class="bub" style="width:9px;height:9px;right:14px;bottom:9px"></span>
    </div>
    <div class="cardText">${card.text}</div>
    ${card.guard ? '<div class="guardBadge">🛡 GUARD</div>' : ''}
    ${opts.sleeping ? '<div class="zzz">z z</div>' : ''}
    <div class="familyTag">${fam.icon} ${fam.name}</div>
    <div class="stats">
      <div class="stat atk" title="Attack">⚔${card.atk}</div>
      <div class="stat hp${hurt ? ' hurt' : ''}" title="Health">♥${card.hp}</div>
    </div>`;
  return el;
}

function shellsHtml(side) {
  let pips = '';
  for (let i = 0; i < side.maxShells; i++) {
    pips += `<span class="shellPip${i < side.shells ? '' : ' spent'}"></span>`;
  }
  return `<b>🐚 ${side.shells}/${side.maxShells}</b>${pips}`;
}

function renderLanes(game, ui, who, containerId) {
  const box = $(containerId);
  box.innerHTML = '';
  const side = game[who];
  const legal = ui.attacker !== null ? legalTargets(game, 'player') : null;
  side.board.forEach((unit, lane) => {
    const laneEl = document.createElement('div');
    laneEl.className = 'lane';
    laneEl.dataset.label = LANE_NAMES[lane];
    if (who === 'player' && ui.selected !== null && !unit) {
      laneEl.classList.add('open');
      laneEl.title = 'Summon here';
      laneEl.addEventListener('click', () => ui.onLane(lane));
    }
    if (unit) {
      const sleeping = who === 'player' && !unit.ready && game.turn === 'player';
      const el = cardElement(unit, { foe: who === 'foe', sleeping });
      if (who === 'player' && unit.ready && game.turn === 'player' && !game.winner) {
        el.classList.add(ui.attacker === lane ? 'attacking' : 'ready');
        el.title = 'Ready — click, then choose a target';
        el.addEventListener('click', () => ui.onAttacker(lane));
      }
      if (who === 'foe' && legal && legal.lanes.includes(lane)) {
        laneEl.classList.add('targetable');
        el.title = 'Strike this creature';
        el.addEventListener('click', () => ui.onTarget(lane));
      }
      if (ui.shake && ui.shake.who === who && ui.shake.lane === lane) el.classList.add('shake');
      laneEl.appendChild(el);
    }
    box.appendChild(laneEl);
  });
}

export function floatNumber(anchorEl, text, color = '#ff6b5e') {
  if (!anchorEl) return;
  const stage = $('stage').getBoundingClientRect();
  const r = anchorEl.getBoundingClientRect();
  const scale = stage.width / 1280;
  const el = document.createElement('div');
  el.className = 'floatNum';
  el.textContent = text;
  el.style.color = color;
  el.style.left = `${(r.left - stage.left) / scale + r.width / scale / 2 - 24}px`;
  el.style.top = `${(r.top - stage.top) / scale + 18}px`;
  $('stage').appendChild(el);
  setTimeout(() => el.remove(), 1100);
}

export function render(game, ui) {
  $('roundLabel').textContent = `Round ${game.round}`;
  $('foeLife').innerHTML = `<span class="heart">♥</span><span>${Math.max(0, game.foe.life)}</span>`;
  $('youLife').innerHTML = `<span class="heart">♥</span><span>${Math.max(0, game.player.life)}</span>`;
  $('foeLife').classList.toggle('low', game.foe.life <= 6);
  $('youLife').classList.toggle('low', game.player.life <= 6);
  $('foeShells').innerHTML = shellsHtml(game.foe);
  $('youShells').innerHTML = shellsHtml(game.player);
  $('foeDeck').textContent = game.foe.deck.length;
  $('youDeck').textContent = game.player.deck.length;
  $('foeHandCount').textContent = game.foe.hand.length;
  $('youHandCount').textContent = game.player.hand.length;
  $('logLine').textContent = game.log[game.log.length - 1] || '';

  const foeHand = $('foeHand');
  foeHand.innerHTML = '';
  game.foe.hand.forEach((_, i) => {
    const back = document.createElement('div');
    back.className = 'cardBack';
    const mid = (game.foe.hand.length - 1) / 2;
    back.style.setProperty('--tilt', `${(i - mid) * 5}deg`);
    back.style.setProperty('--lift', `${Math.abs(i - mid) * 3}px`);
    foeHand.appendChild(back);
  });

  renderLanes(game, ui, 'foe', 'foeLanes');
  renderLanes(game, ui, 'player', 'youLanes');

  const hand = $('hand');
  hand.innerHTML = '';
  const mid = (game.player.hand.length - 1) / 2;
  game.player.hand.forEach((card, i) => {
    const el = cardElement(card);
    const affordable = card.cost <= game.player.shells && game.player.board.some((c) => !c);
    el.classList.add(affordable && game.turn === 'player' && !game.winner ? 'playable' : 'unaffordable');
    if (ui.selected === i) el.classList.add('selected');
    el.style.setProperty('--tilt', `${(i - mid) * 3.2}deg`);
    el.style.setProperty('--lift', `${Math.abs(i - mid) * 7}px`);
    el.innerHTML += `<div class="keyHint">${i + 1}</div>`;
    el.title = affordable ? `Play ${card.name} (${card.cost} shells)` : `Needs ${card.cost} shells`;
    el.addEventListener('click', () => ui.onHand(i));
    hand.appendChild(el);
  });

  const legal = ui.attacker !== null ? legalTargets(game, 'player') : null;
  $('foePortrait').classList.toggle('targetable', !!(legal && legal.face));
  $('endTurnBtn').disabled = game.turn !== 'player' || !!game.winner || ui.busy;
  $('hint').textContent = ui.hint;
  $('hint').style.display = ui.hint ? '' : 'none';
}

export function showOverlay(id, statsHtml = '') {
  for (const name of ['titleOverlay', 'winOverlay', 'lossOverlay']) {
    $(name).classList.toggle('show', name === id);
  }
  if (id === 'winOverlay') $('winStats').innerHTML = statsHtml;
  if (id === 'lossOverlay') $('lossStats').innerHTML = statsHtml;
}

export function statsHtml(game) {
  const creatures = game.player.board.filter(Boolean).length;
  return `
    <div><b>${Math.max(0, game.player.life)} ♥</b>your life left</div>
    <div><b>${Math.max(0, game.foe.life)} ♥</b>Banker's life</div>
    <div><b>${game.round}</b>rounds fought</div>
    <div><b>${creatures}</b>creatures standing</div>`;
}
