// keyboard-mouse-and-sound.js — entry point.
// Mouse: click rooms, STEAL INTENT buttons, cards, enemies (target), END TURN.
// Keys: 1-5 play card · S steal first intent · E/Enter end turn · Tab target
//       H help · R restart. Static, offline, no network requests.
import { draw, hitboxes } from "./render-map-hand-intents-and-hud.js";
import { newRun, enterRoom, playCard, stealIntent, forgeIntent, endTurn, takeReward,
  takeChoice, startBattle, inst, log } from "./steal-the-intent-run-engine.js";
import { CARDS } from "./ninety-six-cards-twenty-eight-enemies-twenty-four-relics.js";

const canvas = document.getElementById("intent-thief-canvas");
const g = canvas.getContext("2d");
const params = new URLSearchParams(location.search);
const seed = Number(params.get("seed") || 20261212);
let s = newRun(seed);
let mouse = { x: -99, y: -99 };
let audio = null;
function beep(freq = 520, ms = 70) {
  try { audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const o = audio.createOscillator(), gain = audio.createGain();
    o.frequency.value = freq; o.type = "triangle";
    gain.gain.setValueAtTime(0.06, audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + ms / 1000);
    o.connect(gain).connect(audio.destination); o.start(); o.stop(audio.currentTime + ms / 1000);
  } catch (e) { /* sound is decoration; never break the game */ }
}

function act(action, arg) {
  if (action === "room") { enterRoom(s, arg); beep(392); }
  else if (action === "card") { if (playCard(s, arg)) beep(660); }
  else if (action === "steal") { if (stealIntent(s, arg)) beep(880, 110); }
  else if (action === "forge") { if (forgeIntent(s)) beep(990, 130); }
  else if (action === "target") { s.target = arg; beep(440, 40); }
  else if (action === "endturn") { endTurn(s); beep(262); }
  else if (action === "reward") { takeReward(s, arg); beep(784); }
  else if (action === "choice") { takeChoice(s, arg); beep(523); }
  else if (action === "restart") { s = newRun(seed); beep(392); }
}
canvas.addEventListener("mousemove", (ev) => {
  const r = canvas.getBoundingClientRect();
  mouse = { x: (ev.clientX - r.left) * 1280 / r.width,
            y: (ev.clientY - r.top) * 480 / r.height };
});
canvas.addEventListener("click", () => {
  for (let i = hitboxes.length - 1; i >= 0; i--) { const h = hitboxes[i];
    if (mouse.x >= h.x && mouse.x <= h.x + h.w && mouse.y >= h.y && mouse.y <= h.y + h.h) {
      act(h.action, h.arg); return; } }
});
window.addEventListener("keydown", (ev) => {
  const k = ev.key.toLowerCase();
  if (k >= "1" && k <= "9") {
    if (s.screen === "battle") act("card", Number(k) - 1);
    else if (s.screen === "choice") act("choice", Number(k) - 1);
    else if (s.screen === "reward" && Number(k) <= 3) act("reward", Number(k) - 1);
  } else if (k === "s" && s.battle) {
    const i = s.battle.enemies.findIndex((e) => e.hp > 0 && !e.stolenFrom);
    if (i >= 0) act("steal", i);
  } else if (k === "f" && s.battle) act("forge", 0);
  else if (k === "e" || k === "enter") act("endturn", 0);
  else if (k === "tab") { ev.preventDefault();
    if (s.battle) s.target = (s.target + 1) % s.battle.enemies.length; }
  else if (k === "h") s.help = !s.help;
  else if (k === "r") act("restart", 0);
});

// --- deterministic mid-run staging for screenshots (real engine states) ---
function markMap(s2, uptoRow, col) {
  s2.map.forEach((row) => row.forEach((n) => { n.done = n.row < uptoRow || (n.row === uptoRow && n.col === col); }));
  s2.row = uptoRow;
}
function setHand(s2, specs) {
  s2.battle.hand = specs.map((sp) => {
    if (sp.stolen) return { uid: 9000 + sp.stolen.value, cardId: -1, tears: 0, stolen: sp.stolen };
    const c = inst(sp.id); c.tears = sp.tears || 0; return c; });
}
function stage(shot) {
  s = newRun(seed);
  if (shot === "cover") {
    s.act = 2; s.hp = 47; s.gold = 183; s.relics = [2, 12, 13, 8];
    s.stolenTotal = 11; s.forgedTotal = 4; s.tornTotal = 2;
    s.deck = [0,1,6,7,9,15,16,21,25,30,34,40,44,46,47,13,18,27,36,42,48,53,60,71,84,95].map(inst);
    markMap(s, 4, 1); startBattle(s, "elite");
    s.battle.enemies = [
      { id: 16, name: "Echo Knight", hp: 31, maxHp: 70, block: 0, strength: 0, vulnerable: 0,
        intent: { kind: "attack", value: 10, label: "Echo Strike" }, stolenFrom: false },
      { id: 17, name: "Forge Golem", hp: 52, maxHp: 91, block: 6, strength: 3, vulnerable: 0,
        intent: { kind: "attack", value: 18, label: "White Heat" }, stolenFrom: false }];
    s.battle.turn = 3; s.battle.energy = 2; s.battle.maxEnergy = 4; s.battle.block = 9;
    setHand(s, [
      { stolen: { name: "Forged: First Strike + Marked Card", cost: 1, kind: "forged", dmg: 19, block: 0, draw: 0,
        energy: 0, heal: 0, text: "Both effects. Echoes at half." } },
      { stolen: { name: "Stolen: Hammerfall", cost: 0, kind: "stolen", dmg: 14, block: 0, draw: 0,
        energy: 0, heal: 0, text: "Their next move, now yours. Free. Single use." } },
      { id: 8 }, { id: 95, tears: 2 }, { id: 9 }]);
    s.battle.draw = s.deck.slice(0, 18); s.battle.discard = s.deck.slice(18, 26);
    s.flash = "FORGED “First Strike + Marked Card” = 19 damage, then ECHOES for 10 more.";
    s.log = ["FORGED “First Strike + Marked Card” — both effects, one card.",
      "STOLE “Hammerfall” (14) from Forge Golem → card in hand.",
      "Echo Knight announces Echo Strike (10).",
      "The Author's Pen is torn 2/3 — one tear from splitting ×2."];
  } else if (shot === "map") {
    s.hp = 58; s.gold = 124; s.relics = [2, 12, 5]; s.stolenTotal = 5; s.forgedTotal = 2; s.tornTotal = 1;
    s.deck = [0,0,1,6,6,7,9,15,16,21,25,30,34,40,48,49,53,60,71,84].map(inst);
    s.deck[3].tears = 2; s.deck[8].tears = 1;
    markMap(s, 2, 1); s.screen = "map";
    log(s, "Elite beaten. Relic: Forger's Glove — FORGE is free.");
  } else if (shot === "steal") {
    s.hp = 39; s.gold = 141; s.relics = [2, 12, 8]; s.stolenTotal = 9; s.forgedTotal = 3; s.tornTotal = 3;
    s.deck = [0,1,6,7,15,19,21,25,30,34,40,44,46,47,13,27].map(inst);
    markMap(s, 4, 0); startBattle(s, "elite");
    s.battle.enemies = [
      { id: 2, name: "Ledger Golem", hp: 44, maxHp: 83, block: 0, strength: 0, vulnerable: 0,
        intent: { kind: "stunned", value: 0, label: "Empty-handed!" }, stolenFrom: true },
      { id: 1, name: "Paper Moth", hp: 22, maxHp: 39, block: 0, strength: 0, vulnerable: 0,
        intent: { kind: "attack", value: 11, label: "Flame Dive" }, stolenFrom: false }];
    s.battle.turn = 4; s.battle.energy = 1; s.battle.maxEnergy = 3; s.battle.block = 5;
    setHand(s, [
      { stolen: { name: "Stolen: Compound Interest", cost: 0, kind: "stolen", dmg: 16, block: 0,
        draw: 0, energy: 0, heal: 0, text: "Their next move, now yours. Free. Single use." } },
      { id: 19 }, { id: 7 }, { id: 36, tears: 2 }, { id: 15 }]);
    s.battle.draw = s.deck.slice(0, 10); s.battle.discard = s.deck.slice(10, 16);
    s.flash = "Press F to FORGE “Compound Interest” into Chandelier Drop — 38 damage + ECHO.";
    s.log = ["STOLE “Compound Interest” (16) from Ledger Golem.",
      "Ledger Golem stood empty-handed.", "FORGE ready: stolen intent + your card."];
  } else if (shot === "boss") {
    s.act = 4; s.hp = 33; s.gold = 264; s.relics = [2, 12, 13, 1, 8, 11];
    s.stolenTotal = 31; s.forgedTotal = 12; s.tornTotal = 9; s.battlesWon = 34;
    s.deck = [0,1,6,7,9,15,16,19,21,25,30,34,36,40,44,46,47,13,18,27,42,45,48,53,60,71,84,95].map(inst);
    markMap(s, 7, 1); startBattle(s, "boss");
    s.battle.enemies = [
      { id: 13, name: "The Author", hp: 41, maxHp: 130, block: 0, strength: 4, vulnerable: 0,
        intent: { kind: "attack", value: 22, label: "Kill Your Darling" }, stolenFrom: false }];
    s.battle.turn = 6; s.battle.energy = 3; s.battle.maxEnergy = 4; s.battle.block = 12;
    setHand(s, [
      { stolen: { name: "Forged: Rewrite You + Your Own Signature", cost: 3, kind: "forged", dmg: 37, block: 10, draw: 0,
        energy: 0, heal: 0, text: "Both effects. Echoes at half." } },
      { id: 36, tears: 2 }, { id: 95 }, { id: 9 }, { id: 21 }]);
    s.battle.draw = s.deck.slice(0, 19); s.battle.discard = s.deck.slice(19, 28);
    s.flash = "Steal “Kill Your Darling” (22) and FORGE it — or play the 37-damage forged card now.";
    s.log = ["FORGED “Rewrite You + Your Own Signature” = 37 damage + 10 Block.",
      "Last Page is torn 2/3 — splitting it deals 52, then it is gone.",
      "31 intents stolen · 12 forged this run."];
  }
}

const shot = params.get("shot");
if (shot) {
  stage(shot);
  draw(g, s, 1000, mouse);           // frozen frame: byte-identical renders
  window.__shotReady = true;
} else {
  const loop = (t) => { draw(g, s, t, mouse); requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
}
export { CARDS };
