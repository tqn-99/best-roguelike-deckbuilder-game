// render-map-hand-intents-and-hud.js
// One 1280x480 frame that always shows the five things the brief demands:
// the branching room MAP (left), the HAND of named cards (bottom), the
// ENERGY counter (big orb, partly spent), enemies with numbered INTENTS
// (centre, each with a STEAL button), and the DECK (piles + count in HUD).
import { CARDS, ENEMIES, RELICS, ACTS, ROOM_KINDS } from "./ninety-six-cards-twenty-eight-enemies-twenty-four-relics.js";
import { cardOf, available } from "./steal-the-intent-run-engine.js";

export const hitboxes = [];
const INK = "#0e1626", PANEL = "#1a2742", PANEL2 = "#22335a", PARCH = "#f4e3ba",
  GOLD = "#f5b942", RED = "#e5484d", TEAL = "#2dd4bf", PURPLE = "#c084fc",
  TEXT = "#eef2ff", MUTED = "#9fb2d8";
function rr(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); }
function box(g, x, y, w, h, fill, stroke) { rr(g, x, y, w, h, 10);
  g.fillStyle = fill; g.fill(); if (stroke) { g.strokeStyle = stroke; g.lineWidth = 2; g.stroke(); } }
function txt(g, s, x, y, size, color = TEXT, align = "left", weight = 700) {
  g.fillStyle = color; g.font = weight + " " + size + "px system-ui, sans-serif";
  g.textAlign = align; g.textBaseline = "middle"; g.fillText(s, x, y); }
function wrap(g, s, x, y, maxW, size, color, lh = size + 3) {
  g.font = "600 " + size + "px system-ui, sans-serif"; g.fillStyle = color;
  g.textAlign = "left"; g.textBaseline = "middle";
  const words = s.split(" "); let line = "", yy = y;
  for (const w of words) { if (g.measureText(line + w).width > maxW && line) {
      g.fillText(line, x, yy); yy += lh; line = ""; } line += w + " "; }
  if (line) g.fillText(line, x, yy); return yy; }
function hit(x, y, w, h, action, arg) { hitboxes.push({ x, y, w, h, action, arg }); }

export function draw(g, s, t, mouse) {
  hitboxes.length = 0;
  const grad = g.createLinearGradient(0, 0, 0, 480);
  grad.addColorStop(0, "#16233f"); grad.addColorStop(1, INK);
  g.fillStyle = grad; g.fillRect(0, 0, 1280, 480);
  // faint paper stars / dust, deterministic positions
  g.fillStyle = "rgba(244,227,186,0.20)";
  for (let i = 0; i < 70; i++) { const x = (i * 173) % 1280, y = (i * 97) % 440 + 40;
    g.fillRect(x, y, 2, 2); }
  drawTopBar(g, s);
  drawMap(g, s, t);
  if (s.screen === "battle" || s.screen === "reward") drawBattle(g, s, t, mouse);
  else if (s.screen === "map") drawMapScreen(g, s);
  else if (s.screen === "choice") drawChoice(g, s);
  else drawEnd(g, s);
  if (s.screen === "reward") drawReward(g, s, mouse);
  if (s.help) drawHelp(g);
  txt(g, "96 named cards · 28 enemies with intents · 5 acts · 24 relics · STEAL → FORGE → ECHO · torn in half = ×2, then gone",
    640, 471, 13, MUTED, "center", 600);
}

function drawTopBar(g, s) {
  g.fillStyle = "#0a1120"; g.fillRect(0, 0, 1280, 46);
  txt(g, "INTENT THIEF", 14, 23, 27, GOLD, "left", 900);
  txt(g, "— steal their next move, play it as a card", 196, 24, 19, TEXT, "left", 800);
  txt(g, "♥ " + s.hp + "/" + s.maxHp, 700, 23, 20, "#ff8a8e", "left", 900);
  txt(g, "◈ " + s.gold + " gold", 800, 23, 19, GOLD, "left", 900);
  txt(g, "🂠 deck " + s.deck.length, 912, 23, 19, TEXT, "left", 900);
  txt(g, "stolen " + s.stolenTotal + " · forged " + (s.forgedTotal || 0) + " · torn " + s.tornTotal, 1270, 23, 15, PURPLE, "right", 800);
}

function drawMap(g, s, t) {
  box(g, 8, 54, 240, 404, PANEL, "#33477a");
  txt(g, ACTS[s.act].name, 128, 72, 15, GOLD, "center", 900);
  txt(g, "MAP OF ROOMS — boss ends the act", 128, 90, 12, MUTED, "center", 700);
  const my = (n) => 430 - n.row * 34;
  // branching paths between rows
  g.strokeStyle = "rgba(159,178,216,0.45)"; g.lineWidth = 2;
  for (let r = 0; r < 8; r++) for (const n of s.map[r]) for (const m of s.map[r + 1])
    if (Math.abs(n.col - m.col) <= 1) { g.beginPath(); g.moveTo(n.x, my(n)); g.lineTo(m.x, my(m)); g.stroke(); }
  const avail = s.screen === "map" ? available(s) : [];
  for (const row of s.map) for (const n of row) {
    const isAvail = avail.includes(n);
    const pulse = isAvail ? 3 + Math.sin(t / 220) * 2 : 0;
    g.beginPath(); g.arc(n.x, my(n), 12 + pulse, 0, 7);
    g.fillStyle = n.done ? TEAL : n.kind === "boss" ? RED : isAvail ? GOLD : PANEL2; g.fill();
    g.strokeStyle = isAvail ? "#fff3d6" : "#0a1120"; g.lineWidth = isAvail ? 3 : 2; g.stroke();
    txt(g, ROOM_KINDS[n.kind].icon, n.x, my(n) + 1, 15, n.done || isAvail ? "#101826" : TEXT, "center", 900);
    if (isAvail) hit(n.x - 22, my(n) - 22, 44, 44, "room", n);
  }
  const next = avail[0];
  txt(g, s.screen === "map" && next ? "▶ choose a glowing room" :
    "rooms cleared: " + s.map.flat().filter((n) => n.done).length + " / 27",
    128, 450, 12, TEAL, "center", 800);
  // relics under map title area, named
  wrap(g, "RELICS: " + (s.relics.length ? s.relics.map((r) => RELICS[r].name).join(" · ") : "none yet — elites drop them"),
    20, 112, 216, 11, PURPLE, 13);
}

function drawEnemy(g, s, e, x, y, t, idx) {
  const bob = Math.sin(t / 500 + idx * 2) * 4;
  const dead = e.hp <= 0;
  g.save(); if (dead) g.globalAlpha = 0.35;
  // cloak silhouette, shape varies by enemy
  const hue = ["#7c3aed", "#0f766e", "#b45309", "#be123c"][e.id % 4];
  g.fillStyle = hue; g.beginPath();
  g.moveTo(x - 50, y + 46); g.quadraticCurveTo(x - 56, y - 22 + bob, x, y - 44 + bob);
  g.quadraticCurveTo(x + 56, y - 22 + bob, x + 50, y + 46); g.closePath(); g.fill();
  g.fillStyle = "#0a1120"; g.beginPath(); g.arc(x, y - 12 + bob, 26, 0, 7); g.fill();
  g.fillStyle = e.stolenFrom ? MUTED : GOLD;
  g.beginPath(); g.arc(x - 10, y - 14 + bob, 5, 0, 7); g.arc(x + 10, y - 14 + bob, 5, 0, 7); g.fill();
  txt(g, dead ? "✕" : ["♟", "🦋", "♜", "☂", "🕯", "♞", "📚", "🪞", "🔔", "🎉", "🗝", "🐍", "♛", "✒",
    "👺", "🐺", "♞", "🔨", "🤿", "🦢", "💸", "🗿", "🔐", "🕷", "⛪", "🐙", "🧽", "📖"][e.id] || "♟",
    x, y + 24 + bob, 30, TEXT, "center");
  g.restore();
  txt(g, e.name, x, y + 58, 17, TEXT, "center", 900);
  // HP bar
  box(g, x - 62, y + 68, 124, 15, "#0a1120", "#33477a");
  g.fillStyle = RED; g.fillRect(x - 60, y + 70, 120 * Math.max(0, e.hp / e.maxHp), 11);
  txt(g, e.hp + " / " + e.maxHp + (e.block ? "  🛡" + e.block : "") +
    (e.strength ? "  STR+" + e.strength : ""), x, y + 76, 12, "#fff", "center", 900);
  if (dead) return;
  // INTENT bubble — the stealable next move
  const it = e.intent;
  const ix = x - 92, iy = y - 122;
  box(g, ix, iy, 184, 54, e.stolenFrom ? "#334155" : "#3b1020", e.stolenFrom ? MUTED : RED);
  const icon = it.kind === "attack" ? "⚔" : it.kind === "defend" ? "🛡" :
    it.kind === "buff" ? "▲" : it.kind === "heal" ? "♥" : "∅";
  txt(g, icon + " " + (it.kind === "stunned" ? "NO MOVE" : it.value), x, iy + 17, 24,
    e.stolenFrom ? MUTED : "#ffb3b8", "center", 900);
  txt(g, "“" + it.label + "”", x, iy + 41, 13, TEXT, "center", 700);
  if (!e.stolenFrom && s.screen === "battle") {
    box(g, x - 62, iy + 57, 124, 27, PURPLE, "#e9d5ff");
    txt(g, "STEAL INTENT →", x, iy + 71, 15, "#2e1065", "center", 900);
    hit(x - 62, iy + 57, 124, 27, "steal", idx);
  }
  hit(x - 60, y - 50, 120, 140, "target", idx);
  if (s.target === idx) { g.strokeStyle = GOLD; g.lineWidth = 3;
    rr(g, x - 68, y - 52, 136, 142, 14); g.stroke(); }
}

function drawCard(g, c, x, y, w, h, opts = {}) {
  const card = cardOf(c);
  const lift = opts.hover ? -14 : 0;
  box(g, x, y + lift, w, h, card.kind === "forged" ? "#fde68a" : c.stolen ? "#e9d5ff" : PARCH,
    card.kind === "forged" ? "#b45309" : c.stolen ? PURPLE : "#8a6d3b");
  g.fillStyle = card.kind === "attack" ? RED : card.kind === "forged" ? "#b45309" :
    card.kind === "stolen" ? "#7c3aed" : card.kind === "power" ? GOLD : TEAL;
  g.fillRect(x, y + lift, w, 8);
  // cost orb
  g.beginPath(); g.arc(x + 20, y + lift + 26, 16, 0, 7);
  g.fillStyle = "#2563eb"; g.fill(); g.strokeStyle = "#dbeafe"; g.lineWidth = 2; g.stroke();
  txt(g, String(card.cost), x + 20, y + lift + 27, 20, "#fff", "center", 900);
  wrap(g, card.name, x + 42, y + lift + 18, w - 48, card.name.length > 24 ? 13 : 16, "#241a08", 15);
  const bits = [];
  if (card.dmg) bits.push("⚔ " + card.dmg);
  if (card.block) bits.push("BLK " + card.block);
  if (card.draw) bits.push("DRAW+" + card.draw);
  if (card.energy) bits.push("⚡+" + card.energy);
  if (card.heal) bits.push("♥+" + card.heal);
  txt(g, bits.join("  ") || "—", x + w / 2, y + lift + 76, 20, "#7c2d12", "center", 900);
  wrap(g, card.text, x + 10, y + lift + 98, w - 20, 12, "#4a3a1a", 14);
  if (card.kind === "forged") txt(g, "⚒ FORGED · ECHOES ×½ ⚒", x + w / 2, y + lift + h - 13, 12, "#92400e", "center", 900);
  else if (c.stolen) txt(g, "★ STOLEN · ECHOES ×½ ★", x + w / 2, y + lift + h - 13, 12, "#7c3aed", "center", 900);
  else if (c.tears > 0) {
    txt(g, "✂".repeat(c.tears), x + w - 8, y + lift + 22, 15, RED, "right", 900);
    txt(g, "torn " + c.tears + "/3" + (c.tears === 2 ? " · splits ×2!" : ""),
      x + w - 8, y + lift + h - 13, 11, RED, "right", 900);
  } else txt(g, card.kind.toUpperCase(), x + w / 2, y + lift + h - 13, 11, "#8a6d3b", "center", 800);
  if (opts.dim) { g.fillStyle = "rgba(14,22,38,0.45)"; rr(g, x, y + lift, w, h, 10); g.fill(); }
}

function drawBattle(g, s, t, mouse) {
  const b = s.battle;
  // player
  txt(g, "🧥", 318, 168, 54, TEXT, "center");
  txt(g, "YOU, THE THIEF", 318, 206, 14, TEAL, "center", 900);
  txt(g, "♥ " + s.hp + (b && b.block ? "   🛡 " + b.block : ""), 318, 226, 17, TEXT, "center", 900);
  if (b) {
    const n = b.enemies.length;
    b.enemies.forEach((e, i) => drawEnemy(g, s, e,
      n === 1 ? 720 : 590 + i * 300, 202, t, i));
    // turn + steal banner
    box(g, 430, 50, 560, 27, "#2e1065", PURPLE);
    txt(g, "TURN " + b.turn + " · STEAL → FORGE (F) → ECHO · keys 1–5 play · E end turn",
      710, 64, 15, "#e9d5ff", "center", 800);
    // log
    box(g, 1012, 54, 260, 118, PANEL, "#33477a");
    txt(g, "RUN LOG", 1024, 68, 13, GOLD, "left", 900);
    s.log.slice(0, 3).forEach((m, i) => wrap(g, "· " + m, 1024, 90 + i * 30, 238, 11, MUTED, 13));
    if (s.flash) txt(g, s.flash, 710, 294, 15, GOLD, "center", 900);
    drawHand(g, s, mouse);
  }
}

function drawHand(g, s, mouse) {
  const b = s.battle;
  // ENERGY orb — partly spent, impossible to miss
  g.beginPath(); g.arc(322, 372, 46, 0, 7);
  g.fillStyle = "#1d4ed8"; g.fill(); g.strokeStyle = "#93c5fd"; g.lineWidth = 4; g.stroke();
  txt(g, b.energy + "/" + b.maxEnergy, 322, 362, 30, "#fff", "center", 900);
  txt(g, "ENERGY", 322, 390, 13, "#dbeafe", "center", 900);
  for (let i = 0; i < b.maxEnergy; i++) { g.beginPath();
    g.arc(296 + i * 18, 430, 7, 0, 7);
    g.fillStyle = i < b.energy ? GOLD : "#334155"; g.fill(); }
  // draw + discard piles = the deck, visible
  box(g, 386, 330, 64, 92, PANEL2, GOLD);
  txt(g, "🂠", 418, 362, 30, TEXT, "center");
  txt(g, "DECK", 418, 392, 12, GOLD, "center", 900);
  txt(g, String(b.draw.length), 418, 408, 16, TEXT, "center", 900);
  // hand of named cards
  const hand = b.hand, w = Math.min(172, 700 / Math.max(1, hand.length) - 8), h = 150;
  hand.forEach((c, i) => {
    const x = 462 + i * (w + 8), y = 306;
    const hover = mouse && mouse.x >= x && mouse.x <= x + w && mouse.y >= y - 16 && mouse.y <= y + h;
    drawCard(g, c, x, y, w, h, { hover, dim: cardOf(c).cost > b.energy && !b.freeFirst });
    txt(g, String(i + 1), x + w - 12, y - 8, 13, MUTED, "center", 900);
    hit(x, y - 16, w, h + 16, "card", i);
  });
  box(g, 1176, 330, 88, 92, PANEL2, MUTED);
  txt(g, "DISCARD", 1220, 356, 12, MUTED, "center", 900);
  txt(g, String(b.discard.length), 1220, 384, 24, TEXT, "center", 900);
  // FORGE button — fuses stolen intent + your card
  const canForge = b.hand.some((c) => c.stolen && c.stolen.kind === "stolen") &&
    b.hand.some((c) => !c.stolen);
  box(g, 1176, 196, 88, 58, canForge ? "#b45309" : "#334155", canForge ? "#fde68a" : MUTED);
  txt(g, "⚒ FORGE", 1220, 216, 16, canForge ? "#fff7ed" : MUTED, "center", 900);
  txt(g, canForge ? "intent+card (F)" : "steal first (F)", 1220, 238, 11, canForge ? "#fde68a" : MUTED, "center", 800);
  hit(1176, 196, 88, 58, "forge", 0);
  // END TURN
  box(g, 1176, 262, 88, 52, RED, "#fecdd3");
  txt(g, "END", 1220, 280, 18, "#fff", "center", 900);
  txt(g, "TURN ⏎", 1220, 300, 14, "#fff", "center", 900);
  hit(1176, 262, 88, 52, "endturn", 0);
}

function drawMapScreen(g, s) {
  txt(g, ACTS[s.act].name, 770, 76, 26, GOLD, "center", 900);
  txt(g, ACTS[s.act].rooms + " · choose a glowing room on the map (left)", 770, 104, 15, MUTED, "center", 700);
  const avail = available(s);
  avail.forEach((n, i) => { const x = 420 + i * 250;
    box(g, x, 126, 220, 108, PANEL, GOLD);
    txt(g, ROOM_KINDS[n.kind].icon, x + 110, 162, 40, GOLD, "center");
    txt(g, ROOM_KINDS[n.kind].label, x + 110, 202, 17, TEXT, "center", 900);
    hit(x, 126, 220, 108, "room", n); });
  box(g, 300, 252, 950, 196, PANEL, "#33477a");
  txt(g, "YOUR DECK — " + s.deck.length + " cards (✂ = tears; torn in half = ×2, then it is gone)",
    316, 272, 15, TEAL, "left", 900);
  s.deck.slice(0, 24).forEach((c, i) => {
    const x = 316 + (i % 4) * 236, y = 298 + Math.floor(i / 4) * 24;
    txt(g, "· " + CARDS[c.cardId].name + " (" + CARDS[c.cardId].cost + ")" +
      (c.tears ? " ✂".repeat(c.tears) : ""), x, y, 14, TEXT, "left", 700); });
  txt(g, "RELICS: " + s.relics.map((r) => RELICS[r].name + " — " + RELICS[r].text).join("   "),
    316, 434, 12, PURPLE, "left", 700);
}

function drawChoice(g, s) {
  txt(g, s.choice.title, 770, 96, 28, GOLD, "center", 900);
  s.choice.options.forEach((o, i) => { const y = 150 + i * 92;
    box(g, 430, y, 680, 76, PANEL, TEAL);
    txt(g, (i + 1) + ".  " + o.label, 770, y + 38, 19, TEXT, "center", 800);
    hit(430, y, 680, 76, "choice", i); });
  txt(g, "♥ " + s.hp + "/" + s.maxHp + " · ◈ " + s.gold + " gold · deck " + s.deck.length + " cards",
    770, 442, 16, MUTED, "center", 800);
}

function drawReward(g, s, mouse) {
  g.fillStyle = "rgba(8,12,24,0.72)"; g.fillRect(256, 46, 1024, 414);
  txt(g, "VICTORY — +" + s.reward.gold + " gold" +
    (s.reward.relic !== null ? " · relic: " + RELICS[s.reward.relic].name : ""),
    768, 92, 28, GOLD, "center", 900);
  txt(g, "Choose 1 card for your deck — it tears as you play it — torn in half means ×2, then gone",
    768, 122, 16, TEXT, "center", 700);
  s.reward.picks.forEach((id, i) => { const x = 400 + i * 250;
    drawCard(g, { cardId: id, tears: 0, stolen: null }, x, 150, 210, 210, {});
    hit(x, 150, 210, 210, "reward", i); });
  box(g, 628, 386, 280, 44, PANEL2, MUTED);
  txt(g, "Skip — take 15 gold", 768, 408, 17, TEXT, "center", 800);
  hit(628, 386, 280, 44, "reward", -1);
}

function drawEnd(g, s) {
  const win = s.screen === "victory";
  txt(g, win ? "🏆 THE AUTHOR IS UNWRITTEN" : "☠ THE RUN ENDS HERE", 768, 130, 38,
    win ? GOLD : RED, "center", 900);
  txt(g, win ? "You stole the final move and played it back. The last page is yours."
    : "The map keeps your deck. Somewhere, an intent you never stole is still waiting.",
    768, 176, 17, TEXT, "center", 700);
  const stats = [["Battles won", s.battlesWon], ["Intents stolen", s.stolenTotal],
    ["Cards forged", s.forgedTotal || 0], ["Cards torn in half", s.tornTotal],
    ["Deck size", s.deck.length], ["Relics", s.relics.length]];
  stats.forEach((st, i) => { const x = 430 + (i % 3) * 240, y = 240 + Math.floor(i / 3) * 84;
    box(g, x, y, 210, 66, PANEL, "#33477a");
    txt(g, String(st[1]), x + 105, y + 24, 26, GOLD, "center", 900);
    txt(g, st[0], x + 105, y + 50, 13, MUTED, "center", 800); });
  box(g, 618, 396, 300, 46, TEAL, "#ccfbf1");
  txt(g, "↻ NEW RUN (R)", 768, 419, 19, "#042f2e", "center", 900);
  hit(618, 396, 300, 46, "restart", 0);
}

function drawHelp(g) {
  g.fillStyle = "rgba(8,12,24,0.88)"; g.fillRect(190, 40, 900, 400);
  box(g, 190, 40, 900, 400, PANEL, GOLD);
  txt(g, "HOW TO PLAY — INTENT THIEF", 640, 74, 28, GOLD, "center", 900);
  const lines = [
    "1 · Enemies announce their NEXT MOVE as a numbered intent (⚔ 12, 🛡 10, ▲ 3).",
    "2 · Click STEAL INTENT (or press S): that move leaves their head and becomes",
    "     a free card in YOUR hand. The enemy stands empty-handed and skips its turn.",
    "3 · FORGE (F): fuse a stolen intent with one of your cards — both effects, one card.",
    "     Stolen and forged cards ECHO when played: the effect repeats at half strength.",
    "4 · Cards TEAR as you play them. Torn in half: double effect,",
    "     then it leaves your deck for the rest of the run. Spend your best cards wisely.",
    "5 · Climb 5 acts of branching maps: battles, elites, rests, shops, strange rooms.",
    "     Each act ends at a BOSS. Beat the Author in Act V to win the run.",
    "Keys: 1–5 play · S steal · F forge · E/Enter end turn · Tab target · H help · R restart",
  ];
  lines.forEach((l, i) => txt(g, l, 240, 122 + i * 34, 17, TEXT, "left", 700));
}
