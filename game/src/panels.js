// Panels and HUD: the top bar, spot/time chips, shop + logbook overlay, catch card
// and day summary. Panels stay out of the water and every control is a big tap target.
import { FIELD, FONT, SPOTS, TIMES, RODS, BAITS, BUTTON, DAY_SECONDS } from './config.js';
import { SPECIES } from './species.js';

export const CHIPS = {
  spots: SPOTS.map((_, i) => ({ x: 16 + i * 118, y: 656, w: 110, h: 52 })),
  time: { x: 378, y: 656, w: 128, h: 52 },
  shop: { x: 514, y: 656, w: 128, h: 52 },
  pause: { x: 650, y: 656, w: 96, h: 52 },
};
export const SHOP = { x: 560, y: 78, w: 704, h: 560 };
export function shopRows() {
  const rows = [];
  RODS.forEach((r, i) => rows.push({ kind: 'rod', index: i, x: SHOP.x + 22, y: SHOP.y + 92 + i * 62, w: 316, h: 54 }));
  BAITS.forEach((b, i) => rows.push({ kind: 'bait', index: i, x: SHOP.x + 356, y: SHOP.y + 92 + i * 62, w: 316, h: 54 }));
  rows.push({ kind: 'sell', index: 0, x: SHOP.x + 22, y: SHOP.y + 292, w: 316, h: 54 });
  rows.push({ kind: 'close', index: 0, x: SHOP.x + 356, y: SHOP.y + 292, w: 316, h: 54 });
  return rows;
}
export function hit(rect, p) { return p.x >= rect.x && p.x <= rect.x + rect.w && p.y >= rect.y && p.y <= rect.y + rect.h; }

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function text(ctx, v, x, y, size, color, align, bold) {
  ctx.font = `${bold ? '700 ' : ''}${size}px ${FONT}`;
  ctx.fillStyle = color; ctx.textAlign = align || 'left'; ctx.textBaseline = 'middle';
  ctx.fillText(v, x, y);
}
function chip(ctx, rect, label, sub, active) {
  ctx.fillStyle = active ? '#f2b83a' : 'rgba(10,26,40,0.85)';
  rr(ctx, rect.x, rect.y, rect.w, rect.h, 10); ctx.fill();
  ctx.strokeStyle = active ? '#fff3c4' : '#3a6a8a'; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, label, rect.x + rect.w / 2, rect.y + 18, 17, active ? '#243447' : '#eef4fa', 'center', true);
  text(ctx, sub, rect.x + rect.w / 2, rect.y + 38, 12, active ? '#5a4a1e' : '#9fc4dc', 'center');
}

export function drawHud(ctx, world) {
  const s = world.state;
  ctx.fillStyle = 'rgba(7,20,33,0.92)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.hudH);
  ctx.fillStyle = '#f2b83a'; ctx.fillRect(0, FIELD.hudH - 3, FIELD.width, 3);
  text(ctx, 'TIDEGLOW BAY', 18, 24, 24, '#ffe9a8', 'left', true);
  text(ctx, `Day ${s.day} · fill the 12-species logbook`, 18, 47, 13, '#9fc4dc');
  // coin
  ctx.fillStyle = '#f2c94c'; ctx.beginPath(); ctx.arc(348, 31, 11, 0, 6.29); ctx.fill();
  ctx.strokeStyle = '#b98a1e'; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, `${s.coins}`, 366, 32, 24, '#fff3c4', 'left', true);
  text(ctx, 'coins', 366, 50, 11, '#9fc4dc');
  // day timer bar
  text(ctx, `Day time ${Math.ceil(s.dayLeft)}s`, 470, 20, 15, '#eef4fa', 'left', true);
  ctx.fillStyle = '#1d3a52'; rr(ctx, 470, 32, 190, 14, 7); ctx.fill();
  ctx.fillStyle = s.dayLeft < 30 ? '#e5534b' : '#4fc38a';
  rr(ctx, 470, 32, 190 * Math.max(0, s.dayLeft / DAY_SECONDS), 14, 7); ctx.fill();
  text(ctx, `${world.spot().name} · ${world.time().name}`, 690, 20, 16, '#eef4fa', 'left', true);
  text(ctx, `${world.rod().name} + ${world.bait().name}`, 690, 44, 13, '#9fc4dc');
  text(ctx, `Catches ${s.catches}`, 950, 20, 18, '#eef4fa', 'left', true);
  text(ctx, `Creel worth ${world.creelWorth()}c`, 950, 44, 13, '#9fc4dc');
  text(ctx, `Logbook ${world.logbookCount()}/12`, 1120, 20, 18, '#ffe9a8', 'left', true);
  text(ctx, s.phase === 'reel' ? 'REELING!' : s.phase.toUpperCase(), 1120, 44, 13, '#9fc4dc');
}

export function drawBottomBar(ctx, world) {
  const s = world.state;
  ctx.fillStyle = 'rgba(7,20,33,0.92)';
  ctx.fillRect(0, FIELD.bottomY, FIELD.width, FIELD.height - FIELD.bottomY);
  SPOTS.forEach((sp, i) => chip(ctx, CHIPS.spots[i], sp.short, i === s.spot ? 'fishing here' : 'tap: move', i === s.spot));
  chip(ctx, CHIPS.time, world.time().name.toUpperCase(), 'tap: next time', false);
  chip(ctx, CHIPS.shop, 'SHOP + LOG', 'gear · sell · book', s.panel === 'shop');
  chip(ctx, CHIPS.pause, s.paused ? 'RESUME' : 'PAUSE', s.muted ? 'muted (M)' : 'P · M mute', s.paused);
  text(ctx, 'Hold SPACE / mouse / button: charge cast, release to cast · press on ! to hook · hold/release to reel', 16, 642, 13, '#cfe6f4');
  // big context button
  const label = s.phase === 'ready' ? 'HOLD: CAST' : s.phase === 'charging' ? 'RELEASE!' : s.phase === 'bite' ? 'HOOK!' :
    s.phase === 'reel' ? (s.reel.tension > 0.8 ? 'RELEASE!' : 'HOLD: REEL') : s.phase === 'caught' ? 'NICE! TAP' : 'WAIT…';
  const hot = s.phase === 'bite' || (s.phase === 'reel' && s.reel.tension > 0.8);
  ctx.fillStyle = hot ? '#e5534b' : '#f2b83a';
  rr(ctx, BUTTON.x, BUTTON.y, BUTTON.w, BUTTON.h, 12); ctx.fill();
  ctx.strokeStyle = '#fff3c4'; ctx.lineWidth = 3; ctx.stroke();
  text(ctx, label, BUTTON.x + BUTTON.w / 2, BUTTON.y + 27, 22, '#243447', 'center', true);
}

export function drawReelMeters(ctx, world) {
  const s = world.state;
  if (s.phase !== 'reel' && s.phase !== 'charging') return;
  const x = 884; const y = 84; const w = 372;
  ctx.fillStyle = 'rgba(7,20,33,0.88)'; rr(ctx, x - 14, y - 12, w + 28, s.phase === 'reel' ? 148 : 84, 12); ctx.fill();
  ctx.strokeStyle = '#3a6a8a'; ctx.lineWidth = 2; ctx.stroke();
  if (s.phase === 'charging') {
    text(ctx, 'CAST POWER', x, y + 10, 16, '#ffe9a8', 'left', true);
    ctx.fillStyle = '#1d3a52'; rr(ctx, x, y + 24, w, 20, 9); ctx.fill();
    ctx.fillStyle = '#f2b83a'; rr(ctx, x, y + 24, w * s.charge, 20, 9); ctx.fill();
    text(ctx, `${(7 + (16 * world.rod().power - 7) * s.charge).toFixed(1)} m — release to cast`, x, y + 60, 14, '#eef4fa');
    return;
  }
  const r = s.reel;
  text(ctx, `LINE TENSION — ${r.species.name}`, x, y + 8, 16, '#ffe9a8', 'left', true);
  // tension bar with zones
  ctx.fillStyle = '#2e7d4f'; rr(ctx, x, y + 20, w * 0.62, 20, 8); ctx.fill();
  ctx.fillStyle = '#d9a62e'; ctx.fillRect(x + w * 0.62, y + 20, w * 0.2, 20);
  ctx.fillStyle = '#c23b31'; ctx.fillRect(x + w * 0.82, y + 20, w * 0.18, 20);
  const nx = x + w * Math.min(1, r.tension);
  ctx.fillStyle = '#ffffff'; ctx.fillRect(nx - 3, y + 14, 6, 32);
  text(ctx, r.tension > 0.82 ? 'RED — RELEASE!' : r.surging ? 'SURGE! Ease off…' : 'green: reel hard', x, y + 54, 15, r.tension > 0.82 ? '#ff9a8a' : '#bfe8cf', 'left', true);
  text(ctx, `Distance ${Math.max(0, r.distance).toFixed(1)} m`, x, y + 82, 15, '#eef4fa', 'left', true);
  text(ctx, 'Fish stamina', x + 190, y + 82, 13, '#9fc4dc');
  ctx.fillStyle = '#1d3a52'; rr(ctx, x + 190, y + 92, 182, 13, 6); ctx.fill();
  ctx.fillStyle = r.stamina <= 0 ? '#8a93a3' : '#4fc3f7'; rr(ctx, x + 190, y + 92, 182 * r.stamina, 13, 6); ctx.fill();
  text(ctx, r.stamina <= 0 ? 'TIRED — reel it in!' : 'hold in green to tire it', x, y + 118, 13, '#9fc4dc');
}

export function drawCatchCard(ctx, world, drawFish) {
  const s = world.state;
  if (s.phase !== 'caught' || !s.caughtCard) return;
  const c = s.caughtCard;
  const x = 430; const y = 120; const w = 420; const h = 300;
  ctx.fillStyle = 'rgba(7,20,33,0.94)'; rr(ctx, x, y, w, h, 16); ctx.fill();
  ctx.strokeStyle = '#f2b83a'; ctx.lineWidth = 3; ctx.stroke();
  text(ctx, 'CAUGHT!', x + w / 2, y + 32, 26, '#ffe9a8', 'center', true);
  if (c.isNew) { ctx.fillStyle = '#4fc38a'; rr(ctx, x + w - 150, y + 14, 132, 30, 8); ctx.fill(); text(ctx, 'NEW SPECIES!', x + w - 84, y + 30, 15, '#0a2418', 'center', true); }
  drawFish(ctx, c.species, x + w / 2, y + 118, 2.6, 1, s.t);
  text(ctx, c.species.name, x + w / 2, y + 186, 26, '#eef4fa', 'center', true);
  text(ctx, `${c.kg.toFixed(2)} kg · ${c.cm} cm · worth ${c.value} coins`, x + w / 2, y + 216, 18, '#cfe6f4', 'center');
  text(ctx, '★'.repeat(c.species.stars) + '☆'.repeat(5 - c.species.stars), x + w / 2, y + 244, 22, '#f2c94c', 'center');
  text(ctx, `Catches today: ${s.catches} · creel worth ${world.creelWorth()}c — sell in SHOP`, x + w / 2, y + 274, 14, '#9fc4dc', 'center');
}

export function drawShop(ctx, world, drawFish) {
  const s = world.state;
  if (s.panel !== 'shop') return;
  ctx.fillStyle = 'rgba(4,12,20,0.72)'; ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.fillStyle = '#0d2438'; rr(ctx, SHOP.x, SHOP.y, SHOP.w, SHOP.h, 16); ctx.fill();
  ctx.strokeStyle = '#f2b83a'; ctx.lineWidth = 3; ctx.stroke();
  text(ctx, 'DOCK SHOP + DAY LOG', SHOP.x + 24, SHOP.y + 28, 24, '#ffe9a8', 'left', true);
  text(ctx, `Coins ${s.coins} · creel worth ${world.creelWorth()}c · earned today ${s.earnedToday}c`, SHOP.x + 24, SHOP.y + 56, 15, '#cfe6f4');
  text(ctx, 'RODS', SHOP.x + 24, SHOP.y + 80, 15, '#9fc4dc', 'left', true);
  text(ctx, 'BAITS', SHOP.x + 358, SHOP.y + 80, 15, '#9fc4dc', 'left', true);
  for (const row of shopRows()) {
    let label; let sub; let active = false; let afford = true;
    if (row.kind === 'rod') {
      const r = RODS[row.index]; active = s.rod === row.index; afford = s.ownedRods[row.index] || s.coins >= r.price;
      label = `${r.name} ${s.ownedRods[row.index] ? (active ? '· EQUIPPED' : '· owned') : `· ${r.price}c`}`; sub = r.blurb;
    } else if (row.kind === 'bait') {
      const b = BAITS[row.index]; active = s.bait === row.index; afford = s.ownedBaits[row.index] || s.coins >= b.price;
      label = `${b.name} ${s.ownedBaits[row.index] ? (active ? '· IN USE' : '· owned') : `· ${b.price}c`}`; sub = b.blurb;
    } else if (row.kind === 'sell') { label = `SELL CREEL — ${world.creelWorth()}c`; sub = `${s.creel.length} fish in the creel`; afford = world.creelWorth() > 0; }
    else { label = 'BACK TO FISHING'; sub = 'B or tap to close'; }
    ctx.fillStyle = active ? '#f2b83a' : afford ? '#173a56' : '#122636';
    rr(ctx, row.x, row.y, row.w, row.h, 10); ctx.fill();
    ctx.strokeStyle = active ? '#fff3c4' : '#3a6a8a'; ctx.lineWidth = 2; ctx.stroke();
    text(ctx, label, row.x + 14, row.y + 18, 16, active ? '#243447' : afford ? '#eef4fa' : '#6e8296', 'left', true);
    text(ctx, sub, row.x + 14, row.y + 39, 12, active ? '#5a4a1e' : '#9fc4dc');
  }
  // day log + logbook grid
  const ly = SHOP.y + 368;
  text(ctx, `TODAY'S LOG — ${s.catches} catches, day worth ${world.creelWorth() + s.earnedToday}c`, SHOP.x + 24, ly, 15, '#ffe9a8', 'left', true);
  const recent = s.dayLog.slice(-4).reverse();
  if (!recent.length) text(ctx, 'No catches yet today. The bay is waiting.', SHOP.x + 24, ly + 24, 13, '#9fc4dc');
  recent.forEach((c, i) => text(ctx, `${c.species.name} ${c.kg.toFixed(2)}kg — ${c.value}c`, SHOP.x + 24, ly + 24 + i * 19, 13, '#cfe6f4'));
  text(ctx, `LOGBOOK ${world.logbookCount()}/12`, SHOP.x + 358, ly, 15, '#ffe9a8', 'left', true);
  SPECIES.forEach((sp, i) => {
    const gx = SHOP.x + 358 + (i % 4) * 80; const gy = ly + 22 + Math.floor(i / 4) * 46;
    const got = s.logbook[sp.id];
    ctx.fillStyle = got ? '#173a56' : '#0a1c2c'; rr(ctx, gx, gy, 74, 42, 8); ctx.fill();
    if (got) drawFish(ctx, sp, gx + 37, gy + 17, 0.62, 1, s.t);
    else text(ctx, '?', gx + 37, gy + 18, 18, '#4a6a82', 'center', true);
    text(ctx, got ? `${got.kg.toFixed(1)}kg` : '——', gx + 37, gy + 34, 10, '#9fc4dc', 'center');
  });
}

export function drawDayOver(ctx, world) {
  const s = world.state;
  if (s.phase !== 'dayover') return;
  const d = s.daySummary || {};
  ctx.fillStyle = 'rgba(4,12,20,0.78)'; ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  const x = 340; const y = 150; const w = 600; const h = 380;
  ctx.fillStyle = '#0d2438'; rr(ctx, x, y, w, h, 18); ctx.fill();
  ctx.strokeStyle = '#f2b83a'; ctx.lineWidth = 3; ctx.stroke();
  text(ctx, `DAY ${s.day} COMPLETE`, x + w / 2, y + 44, 32, '#ffe9a8', 'center', true);
  text(ctx, `Catches: ${d.catches || 0}`, x + w / 2, y + 100, 22, '#eef4fa', 'center');
  text(ctx, `Day's worth: ${d.earned || 0} coins (creel sold at close)`, x + w / 2, y + 136, 20, '#cfe6f4', 'center');
  text(ctx, d.best ? `Best fish: ${d.best.species.name} ${d.best.kg.toFixed(2)} kg — ${d.best.value}c` : 'Best fish: none today', x + w / 2, y + 172, 20, '#cfe6f4', 'center');
  text(ctx, `Logbook: ${d.logbook || 0}/12 species · Coins: ${s.coins}`, x + w / 2, y + 208, 20, '#ffe9a8', 'center', true);
  text(ctx, (d.logbook || 0) >= 12 ? 'LOGBOOK COMPLETE — master of Tideglow Bay!' : 'New spots, times and glow bait find the rare ones.', x + w / 2, y + 248, 16, '#9fc4dc', 'center');
  ctx.fillStyle = '#f2b83a'; rr(ctx, x + 170, y + 282, 260, 56, 12); ctx.fill();
  text(ctx, 'NEXT DAY →', x + w / 2, y + 311, 22, '#243447', 'center', true);
}

export function drawMessage(ctx, world) {
  const s = world.state;
  if (s.messageT <= 0 || !s.message) return;
  ctx.font = `700 18px ${FONT}`;
  const w = Math.min(836, ctx.measureText(s.message).width + 40);
  ctx.fillStyle = 'rgba(7,20,33,0.9)'; rr(ctx, 14, 76, w, 40, 10); ctx.fill();
  ctx.strokeStyle = '#3a6a8a'; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, s.message, 14 + w / 2, 97, 18, '#eef4fa', 'center', true);
}
