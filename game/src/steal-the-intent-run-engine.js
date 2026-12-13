// steal-the-intent-run-engine.js
// INTENT THIEF v2: every enemy shows its next move as a numbered intent.
// STEAL that intent and it becomes a card in your hand — the enemy stands
// there with empty hands and loses the turn. FORGE fuses a stolen intent
// with one of your cards into a single forged card with both effects.
// Stolen and forged cards ECHO when played: the effect repeats at half.
// Cards tear each time they are played; torn in half = double, then gone.
import { CARDS, ENEMIES, RELICS, ACTS, BOSS_IDS } from "./ninety-six-cards-twenty-eight-enemies-twenty-four-relics.js";

export function mulberry(seed) {
  let a = seed >>> 0;
  return () => { a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

let uid = 1;
export const inst = (cardId) => ({ uid: uid++, cardId, tears: 0, stolen: null });
export const cardOf = (c) => c.stolen || CARDS[c.cardId];
export const hasRelic = (s, name) => s.relics.some((r) => RELICS[r].name === name);

export function newRun(seed = 20261212) {
  uid = 1;
  const s = { seed, rng: mulberry(seed), screen: "map", act: 0, row: -1,
    hp: 74, maxHp: 74, gold: 99, deck: [], relics: [], log: [], battle: null,
    reward: null, choice: null, stolenTotal: 0, tornTotal: 0, forgedTotal: 0, battlesWon: 0,
    help: false, flash: "", target: 0 };
  const starter = [0,1,16,6,7,8,9,15,25,34,3,13];
  s.deck = starter.map(inst);
  s.map = makeMap(s);
  log(s, "Run started · seed " + seed + " · steal their next move.");
  return s;
}
export function log(s, msg) { s.log.unshift(msg); s.log = s.log.slice(0, 6); }

export function makeMap(s) {
  const rows = [];
  for (let r = 0; r < 9; r++) {
    const row = [];
    for (let c = 0; c < 3; c++) {
      let kind = "battle";
      const roll = s.rng();
      if (r === 8) kind = "boss";
      else if (r === 3 || r === 6) kind = c === 1 ? "elite" : (roll < 0.5 ? "rest" : "shop");
      else if (roll < 0.16) kind = "event";
      else if (roll < 0.30) kind = "shop";
      else if (roll < 0.42) kind = "rest";
      row.push({ row: r, col: c, kind, done: false,
        x: 52 + c * 74 + Math.floor(s.rng() * 18 - 9), y: 408 - r * 52 });
    }
    rows.push(row);
  }
  return rows;
}
export const available = (s) => s.map[Math.min(s.row + 1, 8)] || [];

function shuffle(s, arr) { for (let i = arr.length - 1; i > 0; i--) {
  const j = Math.floor(s.rng() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; }

export function startBattle(s, kind) {
  const act = ACTS[s.act];
  const pool = ENEMIES.map((e) => e.id).filter((id) => !BOSS_IDS.includes(id));
  const pick = () => pool[Math.floor(s.rng() * pool.length)];
  let ids;
  if (kind === "boss") ids = [act.boss];
  else if (kind === "elite") ids = [pick(), pick()];
  else ids = s.rng() < 0.45 ? [pick(), pick()] : [pick()];
  const scale = 1 + s.act * 0.3 + (kind === "elite" ? 0.3 : 0);
  const enemies = ids.map((id) => { const e = ENEMIES[id];
    const hp = Math.round(e.hp * scale);
    return { id, name: e.name, hp, maxHp: hp, block: 0, strength: 0,
      vulnerable: hasRelic(s, "Wax Ear") ? 2 : 0, intent: pickIntent(s, id), stolenFrom: false }; });
  s.battle = { kind, enemies, turn: 1, energy: 0, maxEnergy: 3 + (hasRelic(s, "Second Pocket") ? 1 : 0),
    block: hasRelic(s, "Brass Thimble") ? 6 : 0, hand: [], draw: shuffle(s, s.deck.slice()),
    discard: [], stoleThisTurn: false, freeFirst: hasRelic(s, "Pocket Watch"), stealFree: false, tearsThisBattle: 0 };
  s.screen = "battle"; s.target = 0;
  startTurn(s, true);
  log(s, (kind === "boss" ? "BOSS · " : kind === "elite" ? "ELITE · " : "") +
    enemies.map((e) => e.name).join(" + ") + " — intents showing.");
}
function pickIntent(s, id) { const list = ENEMIES[id].intents;
  return { ...list[Math.floor(s.rng() * list.length)] }; }

function drawCards(s, n) { const b = s.battle;
  for (let i = 0; i < n; i++) {
    if (!b.draw.length) { if (!b.discard.length) return; b.draw = shuffle(s, b.discard); b.discard = []; }
    b.hand.push(b.draw.pop()); } }
function startTurn(s, first = false) { const b = s.battle;
  b.energy = b.maxEnergy; b.stoleThisTurn = false; if (!first) b.block = 0;
  drawCards(s, 5 + (first && hasRelic(s, "Glass Eye") ? 1 : 0)); }

// STEAL: the named mechanic. The enemy's numbered intent leaves its head,
// lands in your hand as a free card, and the enemy does nothing this turn.
export function stealIntent(s, ei) {
  const b = s.battle; if (!b || s.screen !== "battle") return false;
  const e = b.enemies[ei]; if (!e || e.hp <= 0 || e.stolenFrom) return false;
  if (b.stoleThisTurn) { s.flash = "One steal per turn — choose whose move matters."; return false; }
  const cost = (hasRelic(s, "Torn Map Corner") || b.stealFree) ? 0 : 1;
  if (b.energy < cost) { s.flash = "Not enough Energy to steal."; return false; }
  b.energy -= cost; b.stealFree = false; b.stoleThisTurn = true;
  const it = e.intent;
  const stolenCard = { name: "Stolen: " + it.label, cost: 0, kind: "stolen",
    dmg: it.kind === "attack" ? it.value + e.strength : 0,
    block: it.kind === "defend" ? it.value : it.kind === "buff" ? 6 : 0,
    draw: it.kind === "buff" ? 2 : 0, energy: it.kind === "heal" ? 1 : 0,
    heal: it.kind === "heal" ? it.value : 0,
    text: "Their next move, now yours. Free. Single use." };
  b.hand.push({ uid: uid++, cardId: -1, tears: 0, stolen: stolenCard });
  e.intent = { kind: "stunned", value: 0, label: "Empty-handed!" };
  e.stolenFrom = true; s.stolenTotal++;
  if (hasRelic(s, "Red Ribbon")) s.hp = Math.min(s.maxHp, s.hp + 2);
  log(s, "STOLE “" + it.label + "” (" + it.value + ") from " + e.name + " → card in hand.");
  s.flash = "Intent stolen! Play their own move back at them.";
  return true;
}

// FORGE: fuse a stolen intent in hand with the next card beside it into one
// forged card carrying BOTH effects. Costs 1 Energy (0 with Forger's Glove).
export function forgeIntent(s) {
  const b = s.battle; if (!b || s.screen !== "battle") return false;
  const si = b.hand.findIndex((c) => c.stolen && c.stolen.kind === "stolen");
  if (si < 0) { s.flash = "FORGE needs a stolen intent in hand — steal first."; return false; }
  const oi = b.hand.findIndex((c, i) => i !== si && !c.stolen);
  if (oi < 0) { s.flash = "FORGE needs one of your cards beside the stolen intent."; return false; }
  const cost = hasRelic(s, "Forger's Glove") ? 0 : 1;
  if (b.energy < cost) { s.flash = "Not enough Energy to FORGE."; return false; }
  b.energy -= cost;
  const stolen = b.hand[si].stolen, other = cardOf(b.hand[oi]);
  const forged = { name: "Forged: " + stolen.name.replace("Stolen: ", "") + " + " + other.name,
    cost: other.cost, kind: "forged",
    dmg: stolen.dmg + other.dmg, block: stolen.block + other.block,
    draw: stolen.draw + other.draw, energy: stolen.energy + other.energy,
    heal: stolen.heal + other.heal,
    text: "Both effects. Echoes at half." };
  const tears = b.hand[oi].tears;
  b.hand = b.hand.filter((c, i) => i !== si && i !== oi);
  b.hand.unshift({ uid: uid++, cardId: -1, tears, stolen: forged });
  s.forgedTotal++;
  if (hasRelic(s, "Inkwell Heart")) s.hp = Math.min(s.maxHp, s.hp + 3);
  log(s, "FORGED “" + forged.name + "” — both effects, one card.");
  s.flash = "Forged! Play it and it ECHOES at half effect.";
  return true;
}

export function playCard(s, hi) {
  const b = s.battle; if (!b || s.screen !== "battle") return false;
  const c = b.hand[hi]; if (!c) return false;
  const card = cardOf(c);
  const cost = b.freeFirst ? 0 : card.cost;
  if (b.energy < cost) { s.flash = "Not enough Energy for " + card.name + "."; return false; }
  b.energy -= cost; b.freeFirst = false;
  b.hand.splice(hi, 1);
  c.plays = (c.plays || c.tears * 2) + 1;
  c.tears = Math.min(3, Math.floor(c.plays / 2));
  const tornInHalf = !c.stolen && c.plays >= 6;
  const mult = tornInHalf ? 2 : 1;
  const target = b.enemies[s.target]?.hp > 0 ? b.enemies[s.target]
    : b.enemies.find((e) => e.hp > 0);
  if (card.dmg && target) {
    const dealt = card.dmg * mult + (target.vulnerable || 0);
    const through = Math.max(0, dealt - target.block);
    target.block = Math.max(0, target.block - dealt); target.hp -= through;
    log(s, card.name + (tornInHalf ? " TORN IN HALF ×2" : "") + " → " + dealt + " to " + target.name + ".");
  } else log(s, card.name + (tornInHalf ? " TORN IN HALF ×2" : "") + " played.");
  b.block += card.block * mult;
  s.hp = Math.min(s.maxHp, s.hp + card.heal * mult);
  b.energy += card.energy * mult;
  if (card.name === "Pickpocket" || card.name === "Moonlight Heist") b.stealFree = true;
  if (card.draw) drawCards(s, card.draw * mult);
  // ECHO: a stolen or forged card rings again at half effect.
  if (c.stolen) {
    const echoDmg = target && target.hp > 0 ? Math.ceil(card.dmg / 2) : 0;
    if (echoDmg) { const through = Math.max(0, echoDmg - target.block);
      target.block = Math.max(0, target.block - echoDmg); target.hp -= through; }
    b.block += Math.ceil(card.block / 2);
    s.hp = Math.min(s.maxHp, s.hp + Math.ceil(card.heal / 2));
    log(s, "ECHO — " + card.name + " repeats at half effect" +
      (echoDmg ? " (" + echoDmg + " more to " + target.name + ")" : "") + ".");
  }
  if (tornInHalf) { s.tornTotal++; b.tearsThisBattle++;
    s.deck = s.deck.filter((d) => d.uid !== c.uid);
    if (b.tearsThisBattle === 3 && hasRelic(s, "The Blank Page"))
      s.hp = Math.min(s.maxHp, s.hp + 6);
    s.flash = card.name + " tore in half — double effect, gone for the run.";
  } else if (!c.stolen) b.discard.push(c);
  if (b.enemies.every((e) => e.hp <= 0)) winBattle(s);
  return true;
}

export function endTurn(s) {
  const b = s.battle; if (!b || s.screen !== "battle") return;
  b.discard.push(...b.hand.filter((c) => !c.stolen)); b.hand = [];
  for (const e of b.enemies) {
    if (e.hp <= 0) continue;
    const it = e.intent;
    if (it.kind === "attack") { const dmg = it.value + e.strength;
      const through = Math.max(0, dmg - b.block);
      b.block = Math.max(0, b.block - dmg); s.hp -= through;
      log(s, e.name + " used " + it.label + " for " + dmg + (through ? " (" + through + " through)." : " — fully blocked."));
    } else if (it.kind === "defend") { e.block += it.value; log(s, e.name + " gained " + it.value + " Block."); }
    else if (it.kind === "buff") { e.strength += it.value; log(s, e.name + " grew stronger (+" + it.value + ")."); }
    else if (it.kind === "heal") { e.hp = Math.min(e.maxHp, e.hp + it.value); log(s, e.name + " healed " + it.value + "."); }
    else log(s, e.name + " stood empty-handed. The stolen move never came.");
    e.stolenFrom = false; e.intent = pickIntent(s, e.id);
  }
  if (s.hp <= 0) { s.hp = 0; s.screen = "gameover"; log(s, "The run ends. The map keeps your deck."); return; }
  b.turn++; startTurn(s);
}

function winBattle(s) {
  const b = s.battle; s.battlesWon++;
  let gold = 18 + Math.floor(s.rng() * 22) + s.act * 10 + (b.kind === "elite" ? 35 : b.kind === "boss" ? 80 : 0);
  if (hasRelic(s, "Gold Tooth")) gold = Math.round(gold * 1.25);
  s.gold += gold;
  s.hp = Math.min(s.maxHp, s.hp + 6 + (hasRelic(s, "Warm Candle") ? 4 : 0));
  const picks = shuffle(s, CARDS.map((c) => c.id)).slice(0, 3);
  let relic = null;
  if (b.kind !== "battle") { const owned = new Set(s.relics);
    const pool = RELICS.map((r) => r.id).filter((id) => !owned.has(id));
    if (pool.length) relic = pool[Math.floor(s.rng() * pool.length)]; }
  s.reward = { gold, picks, relic, boss: b.kind === "boss" };
  s.screen = "reward"; s.battle = null;
  log(s, "Won. +" + gold + " gold" + (relic !== null ? " · relic offered" : "") + ". Choose a card.");
}

export function takeReward(s, pickIdx) {
  if (!s.reward) return;
  if (pickIdx >= 0) { const c = inst(s.reward.picks[pickIdx]); s.deck.push(c);
    log(s, "Added " + CARDS[c.cardId].name + " to the deck (" + s.deck.length + " cards)."); }
  else { s.gold += 15; log(s, "Skipped the card. +15 gold."); }
  if (s.reward.relic !== null && !s.relics.includes(s.reward.relic)) {
    s.relics.push(s.reward.relic); log(s, "Relic: " + RELICS[s.reward.relic].name + "."); }
  const wasBoss = s.reward.boss; s.reward = null;
  if (wasBoss) { if (s.act >= ACTS.length - 1) { s.screen = "victory"; return; }
    s.act++; s.row = -1; s.map = makeMap(s); s.hp = Math.min(s.maxHp, s.hp + 20);
    log(s, ACTS[s.act].name + " — healed 20. New map, meaner intents."); }
  s.screen = "map";
}

export function enterRoom(s, node) {
  node.done = true; s.row = node.row;
  if (node.kind === "battle" || node.kind === "elite" || node.kind === "boss")
    return startBattle(s, node.kind);
  const discount = hasRelic(s, "Spare Key") ? 0.8 : 1;
  if (node.kind === "rest") s.choice = { title: "REST · mend or repair?",
    options: [
      { label: "Sleep — heal 22 HP", run: () => { s.hp = Math.min(s.maxHp, s.hp + 22); } },
      { label: "Repair every tear in the deck", run: () => s.deck.forEach((c) => c.tears = 0) },
      { label: "Tear a card on purpose — gain a relic roll", run: () => {
        const c = s.deck[Math.floor(s.rng() * s.deck.length)]; if (c) c.tears = 2; s.gold += 30; } }] };
  else if (node.kind === "shop") { const c1 = Math.floor(s.rng() * CARDS.length), c2 = Math.floor(s.rng() * CARDS.length);
    s.choice = { title: "SHOP · gold " + s.gold,
      options: [
        { label: "Buy " + CARDS[c1].name + " — " + Math.round(55 * discount) + "g",
          run: () => { if (s.gold >= 55 * discount) { s.gold -= Math.round(55 * discount); s.deck.push(inst(c1)); } } },
        { label: "Buy " + CARDS[c2].name + " — " + Math.round(55 * discount) + "g",
          run: () => { if (s.gold >= 55 * discount) { s.gold -= Math.round(55 * discount); s.deck.push(inst(c2)); } } },
        { label: "Sell a torn card — +40g, card leaves deck", run: () => {
          const i = s.deck.findIndex((c) => c.tears > 0);
          if (i >= 0) { s.deck.splice(i, 1); s.gold += 40; } } }] }; }
  else s.choice = { title: "STRANGE ROOM · a door with your name on it",
    options: [
      { label: "Open it — gamble: 50% +70g, 50% −12 HP", run: () => {
        if (s.rng() < 0.5) s.gold += 70; else s.hp = Math.max(1, s.hp - 12); } },
      { label: "Knock politely — heal 10, draw a map corner", run: () => {
        s.hp = Math.min(s.maxHp, s.hp + 10); if (!s.relics.includes(2)) s.relics.push(2); } },
      { label: "Steal the doorknob — +35g", run: () => { s.gold += 35; s.stolenTotal++; } }] };
  s.screen = "choice";
}
export function takeChoice(s, i) { if (!s.choice) return;
  s.choice.options[i].run(); log(s, s.choice.options[i].label + " — done.");
  s.choice = null; s.screen = "map"; }
