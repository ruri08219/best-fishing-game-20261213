// Rendering: sky and water moods per time of day, the three spots' scenery, species-shaped
// fish, the angler and bending rod, line, bobber, ripples and splashes. Panels come from panels.js.
import { FIELD, FONT, ANGLER, SPOTS, TIMES } from './config.js';
import { drawHud, drawBottomBar, drawReelMeters, drawCatchCard, drawShop, drawDayOver, drawMessage } from './panels.js';

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };
  function resize() {
    const ratio = window.devicePixelRatio || 1;
    canvas.width = Math.round(window.innerWidth * ratio);
    canvas.height = Math.round(window.innerHeight * ratio);
    view.scale = Math.min(canvas.width / FIELD.width, canvas.height / FIELD.height);
    view.x = (canvas.width - FIELD.width * view.scale) / 2;
    view.y = (canvas.height - FIELD.height * view.scale) / 2;
  }
  window.addEventListener('resize', resize);
  resize();

  function grad(x0, y0, x1, y1, stops) {
    const g = ctx.createLinearGradient(x0, y0, x1, y1);
    stops.forEach((c, i) => g.addColorStop(i / (stops.length - 1), c));
    return g;
  }
  function text(c, v, x, y, size, color, align, bold) {
    c.font = `${bold ? '700 ' : ''}${size}px ${FONT}`;
    c.fillStyle = color; c.textAlign = align || 'left'; c.textBaseline = 'middle';
    c.fillText(v, x, y);
  }

  function drawFish(c, sp, x, y, scale, dir, t) {
    const s = scale;
    const wag = Math.sin(t * 7 + x * 0.02) * 0.16;
    c.save(); c.translate(x, y); c.scale(dir * s, s);
    const body = sp.body; const fin = sp.fin;
    if (sp.shape === 'ray') {
      c.fillStyle = body;
      c.beginPath(); c.ellipse(0, 0, 46, 15, 0, 0, 6.29); c.fill();
      c.beginPath(); c.moveTo(-40, 0); c.quadraticCurveTo(-70, -6 + wag * 30, -86, 2); c.lineWidth = 4; c.strokeStyle = fin; c.stroke();
      c.fillStyle = sp.spots2 || '#fff';
      [[-18, -5], [2, -8], [18, -3], [-4, 3], [26, 2]].forEach(([dx, dy]) => { c.beginPath(); c.arc(dx, dy, 3.2, 0, 6.29); c.fill(); });
    } else if (sp.shape === 'eel') {
      c.strokeStyle = body; c.lineWidth = 11; c.lineCap = 'round';
      c.beginPath(); c.moveTo(-52, Math.sin(t * 5) * 7);
      c.quadraticCurveTo(-20, -10, 8, 2); c.quadraticCurveTo(30, 10, 48, -2); c.stroke();
      c.fillStyle = sp.glowSpots;
      [-34, -12, 10, 30].forEach((dx) => { c.beginPath(); c.arc(dx, Math.sin(t * 5 + dx) * 4, 3, 0, 6.29); c.fill(); });
    } else {
      const long = sp.shape === 'slim' || sp.shape === 'cat' || sp.shape === 'lantern';
      const tall = sp.shape === 'flat' ? 26 : sp.shape === 'round' ? 20 : 15;
      const len = long ? 40 : 34;
      // tail
      c.fillStyle = fin;
      c.beginPath(); c.moveTo(-len + 6, 0);
      c.lineTo(-len - 16, -13 + wag * 22); c.lineTo(-len - 16, 13 + wag * 22); c.closePath(); c.fill();
      // body
      c.fillStyle = body;
      c.beginPath(); c.ellipse(0, 0, len, tall, 0, 0, 6.29); c.fill();
      c.fillStyle = sp.belly;
      c.beginPath(); c.ellipse(4, tall * 0.42, len * 0.72, tall * 0.5, 0, 0, 3.14); c.fill();
      // dorsal fin
      c.fillStyle = fin;
      c.beginPath(); c.moveTo(-12, -tall + 3); c.quadraticCurveTo(2, -tall - 11, 16, -tall + 4); c.closePath(); c.fill();
      if (sp.id === 'perch') {
        c.fillStyle = 'rgba(30,60,20,0.55)';
        [-18, -4, 10, 22].forEach((dx) => c.fillRect(dx, -tall + 3, 5, tall * 2 - 6));
      }
      if (sp.spots2 && sp.shape !== 'ray') {
        c.fillStyle = sp.spots2;
        [[-14, -6], [8, -9], [18, 4], [-2, 7]].forEach(([dx, dy]) => { c.beginPath(); c.arc(dx, dy, 4.4, 0, 6.29); c.fill(); });
      }
      if (sp.glowSpots) {
        c.fillStyle = sp.glowSpots;
        [-20, -6, 8, 20].forEach((dx) => { c.beginPath(); c.arc(dx, 2, 2.8, 0, 6.29); c.fill(); });
      }
      if (sp.shape === 'cat') {
        c.strokeStyle = sp.belly; c.lineWidth = 2;
        c.beginPath(); c.moveTo(len - 4, 3); c.quadraticCurveTo(len + 12, 8, len + 20, 5); c.stroke();
        c.beginPath(); c.moveTo(len - 4, 7); c.quadraticCurveTo(len + 10, 14, len + 17, 13); c.stroke();
      }
      if (sp.shape === 'lantern') {
        c.strokeStyle = fin; c.lineWidth = 2.5;
        c.beginPath(); c.moveTo(len - 8, -tall + 4); c.quadraticCurveTo(len + 4, -tall - 12, len + 12, -tall - 4); c.stroke();
        c.fillStyle = '#fff7ae'; c.beginPath(); c.arc(len + 13, -tall - 3, 5, 0, 6.29); c.fill();
      }
      // pectoral fin + eye
      c.fillStyle = fin;
      c.beginPath(); c.ellipse(10, 7, 9, 4.5, 0.6, 0, 6.29); c.fill();
      c.fillStyle = '#10202e'; c.beginPath(); c.arc(len - 11, -4, 3.4, 0, 6.29); c.fill();
      c.fillStyle = '#fff'; c.beginPath(); c.arc(len - 10, -5, 1.2, 0, 6.29); c.fill();
    }
    c.restore();
  }

  function drawScene(world) {
    const s = world.state; const time = world.time(); const spot = world.spot();
    // sky
    ctx.fillStyle = grad(0, FIELD.hudH, 0, FIELD.waterY, time.sky);
    ctx.fillRect(0, FIELD.hudH, FIELD.width, FIELD.waterY - FIELD.hudH);
    // stars
    if (time.stars) {
      ctx.fillStyle = 'rgba(255,255,240,0.85)';
      for (let i = 0; i < time.stars; i++) {
        const x = (i * 173) % 1280; const y = FIELD.hudH + 12 + ((i * 97) % 150);
        ctx.fillRect(x, y, 2, 2);
      }
    }
    // sun / moon
    ctx.fillStyle = time.sun.color;
    ctx.beginPath(); ctx.arc(time.sun.x, time.sun.y, time.sun.r, 0, 6.29); ctx.fill();
    if (time.id === 'night') { ctx.fillStyle = time.sky[1]; ctx.beginPath(); ctx.arc(time.sun.x + 10, time.sun.y - 6, time.sun.r - 6, 0, 6.29); ctx.fill(); }
    // clouds
    ctx.fillStyle = time.id === 'night' ? 'rgba(20,36,66,0.8)' : 'rgba(255,255,255,0.55)';
    [[300, 130], [560, 100], [880, 150], [1140, 96]].forEach(([cx, cy], i) => {
      const x = cx + Math.sin(s.t * 0.05 + i) * 8;
      ctx.beginPath(); ctx.ellipse(x, cy, 62, 15, 0, 0, 6.29); ctx.ellipse(x + 34, cy + 5, 44, 12, 0, 0, 6.29); ctx.fill();
    });
    // distant shore
    ctx.fillStyle = time.id === 'night' ? '#0c1e33' : '#2a5a6e';
    ctx.beginPath(); ctx.moveTo(0, FIELD.waterY);
    ctx.quadraticCurveTo(420, FIELD.waterY - 46, 760, FIELD.waterY - 18);
    ctx.quadraticCurveTo(1040, FIELD.waterY - 52, 1280, FIELD.waterY - 22);
    ctx.lineTo(1280, FIELD.waterY); ctx.closePath(); ctx.fill();
    // water
    ctx.fillStyle = grad(0, FIELD.waterY, 0, FIELD.bottomY, time.water);
    ctx.fillRect(0, FIELD.waterY, FIELD.width, FIELD.bottomY - FIELD.waterY);
    // light rays (day) / glow plankton (night)
    if (time.id === 'midday' || time.id === 'dawn') {
      ctx.fillStyle = 'rgba(255,255,220,0.07)';
      for (let i = 0; i < 5; i++) {
        const x = 420 + i * 180 + Math.sin(s.t * 0.4 + i) * 10;
        ctx.beginPath(); ctx.moveTo(x, FIELD.waterY); ctx.lineTo(x + 46, FIELD.waterY); ctx.lineTo(x + 110, FIELD.bottomY); ctx.lineTo(x + 30, FIELD.bottomY); ctx.closePath(); ctx.fill();
      }
    }
    if (time.glow > 0.4) {
      ctx.fillStyle = `rgba(174,242,154,${0.25 * time.glow})`;
      for (let i = 0; i < 40; i++) {
        const x = (i * 211 + Math.sin(s.t + i) * 6) % 1280;
        const y = FIELD.waterY + 20 + ((i * 83) % 300);
        ctx.beginPath(); ctx.arc(x, y, 1.8, 0, 6.29); ctx.fill();
      }
    }
    drawSpotScenery(world);
    // bubbles
    ctx.strokeStyle = 'rgba(220,245,255,0.5)'; ctx.lineWidth = 1;
    for (const b of s.bubbles) { ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 6.29); ctx.stroke(); }
    // fish
    for (const f of s.fish) {
      const dir = f.vx >= 0 ? 1 : -1;
      const hooked = s.phase === 'reel' && s.wait.fish === f;
      drawFish(ctx, f.species, f.x, f.y, f.size * (hooked ? 1.35 : 1), hooked ? -1 : dir, s.t + f.phase);
      if (hooked) {
        text(ctx, f.species.name, f.x, f.y - 44, 15, '#ffe9a8', 'center', true);
      }
    }
    // surface waves
    ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = 0; x <= 1280; x += 16) {
      const y = FIELD.waterY + Math.sin(x * 0.03 + s.t * 2.2) * 2.4;
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
    // ripples + particles
    for (const r of s.ripples) {
      ctx.strokeStyle = `rgba(255,255,255,${Math.max(0, 0.6 - r.t)})`; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(r.x, r.y, r.r, r.r * 0.26, 0, 0, 6.29); ctx.stroke();
    }
    ctx.fillStyle = 'rgba(230,248,255,0.9)';
    for (const p of s.particles) { ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.29); ctx.fill(); }
    drawAngler(world);
    // sun/moon reflection path
    ctx.fillStyle = 'rgba(255,240,200,0.10)';
    ctx.fillRect(time.sun.x - 26, FIELD.waterY + 4, 52, FIELD.bottomY - FIELD.waterY - 10);
  }

  function drawSpotScenery(world) {
    const s = world.state; const spot = world.spot(); const time = world.time();
    const wy = FIELD.waterY; const by = FIELD.bottomY;
    // sandy bottom
    ctx.fillStyle = time.id === 'night' ? '#12304a' : '#c9b078';
    ctx.beginPath(); ctx.moveTo(0, by);
    ctx.quadraticCurveTo(400, by - 26, 780, by - 10); ctx.quadraticCurveTo(1080, by - 30, 1280, by - 14);
    ctx.lineTo(1280, by); ctx.closePath(); ctx.fill();
    if (spot.id === 'pier') {
      ctx.fillStyle = '#6e4a2a';
      [90, 200, 300].forEach((x) => ctx.fillRect(x, wy - 8, 16, by - wy - 30));
      ctx.fillStyle = '#4a6e3a';
      for (let i = 0; i < 8; i++) {
        const x = 420 + i * 105;
        ctx.beginPath(); ctx.moveTo(x, by - 8); ctx.quadraticCurveTo(x + 6, by - 70, x - 4, by - 96 - (i % 3) * 12); ctx.lineWidth = 5; ctx.strokeStyle = '#4a6e3a'; ctx.stroke();
      }
    } else if (spot.id === 'mangrove') {
      ctx.strokeStyle = '#4a3220'; ctx.lineWidth = 9; ctx.lineCap = 'round';
      [[380, 0], [520, 1], [700, 0], [920, 1], [1120, 0]].forEach(([x, flip]) => {
        ctx.beginPath(); ctx.moveTo(x, wy - 4);
        ctx.quadraticCurveTo(x + (flip ? 30 : -30), wy + 90, x + (flip ? 8 : -8), by - 16); ctx.stroke();
        ctx.lineWidth = 5;
        ctx.beginPath(); ctx.moveTo(x + (flip ? 16 : -16), wy + 70); ctx.quadraticCurveTo(x + 40, wy + 130, x + 52, by - 20); ctx.stroke();
        ctx.lineWidth = 9;
      });
      ctx.fillStyle = '#2e5a34';
      [380, 520, 700, 920, 1120].forEach((x) => { ctx.beginPath(); ctx.ellipse(x, wy - 26, 52, 20, 0, 0, 6.29); ctx.fill(); });
    } else {
      // reef coral
      const corals = ['#e86a8a', '#f29a5a', '#b87ad9', '#e86a8a', '#f2c94c'];
      corals.forEach((col, i) => {
        const x = 430 + i * 180;
        ctx.strokeStyle = col; ctx.lineWidth = 7; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(x, by - 10); ctx.lineTo(x, by - 52); ctx.stroke();
        ctx.lineWidth = 5;
        ctx.beginPath(); ctx.moveTo(x, by - 34); ctx.lineTo(x - 18, by - 56); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x, by - 40); ctx.lineTo(x + 18, by - 62); ctx.stroke();
      });
      ctx.fillStyle = '#5a6e7a';
      [[560, 30], [840, 44], [1100, 26]].forEach(([x, r]) => { ctx.beginPath(); ctx.ellipse(x, by - 12, r, r * 0.5, 0, 0, 6.29); ctx.fill(); });
    }
    // reeds at shore
    ctx.strokeStyle = '#3f7a3a'; ctx.lineWidth = 3;
    for (let i = 0; i < 7; i++) {
      const x = 1180 + i * 13;
      ctx.beginPath(); ctx.moveTo(x, wy + 6); ctx.quadraticCurveTo(x + 3, wy - 26, x + (i % 2 ? 7 : -5), wy - 44 - (i % 3) * 8); ctx.stroke();
    }
  }

  function drawAngler(world) {
    const s = world.state; const time = world.time();
    const wy = FIELD.waterY;
    // dock
    ctx.fillStyle = '#7a5230'; ctx.fillRect(0, wy - 10, 340, 14);
    ctx.fillStyle = '#5e3f24'; ctx.fillRect(0, wy + 4, 340, 6);
    [40, 160, 300].forEach((x) => { ctx.fillStyle = '#4e341e'; ctx.fillRect(x, wy + 4, 14, 60); });
    // lantern posts
    [70, 300].forEach((x) => {
      ctx.fillStyle = '#3a2a1a'; ctx.fillRect(x, wy - 74, 7, 66);
      const glow = time.glow;
      if (glow > 0) {
        const g = ctx.createRadialGradient(x + 3, wy - 82, 2, x + 3, wy - 82, 46);
        g.addColorStop(0, `rgba(255,220,130,${0.55 * glow})`); g.addColorStop(1, 'rgba(255,220,130,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x + 3, wy - 82, 46, 0, 6.29); ctx.fill();
      }
      ctx.fillStyle = glow > 0 ? '#ffd98a' : '#c9b078';
      ctx.fillRect(x - 4, wy - 92, 15, 18);
      ctx.strokeStyle = '#3a2a1a'; ctx.lineWidth = 2; ctx.strokeRect(x - 4, wy - 92, 15, 18);
    });
    // angler
    const ax = ANGLER.x; const ay = wy - 10;
    ctx.fillStyle = '#33506e'; ctx.fillRect(ax - 9, ay - 34, 9, 34); ctx.fillRect(ax + 3, ay - 34, 9, 34); // legs
    ctx.fillStyle = '#e86a4a'; ctx.beginPath(); ctx.ellipse(ax, ay - 52, 17, 21, 0, 0, 6.29); ctx.fill(); // body
    ctx.strokeStyle = '#e86a4a'; ctx.lineWidth = 8; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(ax + 8, ay - 58); ctx.lineTo(ANGLER.rodBaseX + 6, ANGLER.rodBaseY + 16); ctx.stroke(); // arm
    ctx.fillStyle = '#f2c49a'; ctx.beginPath(); ctx.arc(ax, ay - 84, 12, 0, 6.29); ctx.fill(); // head
    ctx.fillStyle = '#f2b83a'; ctx.beginPath(); ctx.ellipse(ax, ay - 92, 19, 6, 0, 0, 6.29); ctx.fill(); // hat brim
    ctx.fillRect(ax - 10, ay - 104, 20, 12);
    // rod (bends with tension / charge)
    const bend = s.phase === 'reel' ? s.reel.tension * 46 : s.phase === 'charging' ? s.charge * 20 : 6;
    const tipX = ANGLER.rodTipX; const tipY = ANGLER.rodTipY + bend * 0.4;
    ctx.strokeStyle = world.rod().color; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(ANGLER.rodBaseX, ANGLER.rodBaseY);
    ctx.quadraticCurveTo(ANGLER.rodBaseX + 70, ANGLER.rodBaseY - 34 + bend * 0.3, tipX, tipY); ctx.stroke();
    // line
    let target = null;
    if (s.phase === 'reel' && s.wait.fish) target = { x: s.wait.fish.x + 30, y: s.wait.fish.y };
    else if (s.bobber.active) target = { x: s.bobber.x, y: s.bobber.y };
    if (target) {
      const tension = s.phase === 'reel' ? s.reel.tension : 0.2;
      ctx.strokeStyle = tension > 0.82 ? '#ff5a4a' : tension > 0.6 ? '#f2c94c' : 'rgba(240,250,255,0.9)';
      ctx.lineWidth = tension > 0.6 ? 2.6 : 1.6;
      const sag = (1 - tension) * 26;
      ctx.beginPath(); ctx.moveTo(tipX, tipY);
      ctx.quadraticCurveTo((tipX + target.x) / 2, (tipY + target.y) / 2 + sag, target.x, target.y); ctx.stroke();
    }
    // bobber
    if (s.bobber.active && s.phase !== 'reel') {
      const b = s.bobber;
      ctx.fillStyle = '#e5534b'; ctx.beginPath(); ctx.arc(b.x, b.y, 8, 3.14, 6.29); ctx.fill();
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(b.x, b.y, 8, 0, 3.14); ctx.fill();
      ctx.fillStyle = '#243447'; ctx.fillRect(b.x - 1.5, b.y - 14, 3, 7);
      if (s.phase === 'bite') {
        ctx.fillStyle = '#e5534b'; ctx.beginPath(); ctx.arc(b.x, b.y - 42, 17, 0, 6.29); ctx.fill();
        text(ctx, '!', b.x, b.y - 41, 26, '#ffffff', 'center', true);
        ctx.fillStyle = 'rgba(7,20,33,0.9)';
        ctx.beginPath(); ctx.roundRect(b.x - 42, b.y - 84, 84, 26, 8); ctx.fill();
        text(ctx, 'PRESS!', b.x, b.y - 70, 17, '#ffb3a3', 'center', true);
      }
    }
    // creel bucket with catch count
    ctx.fillStyle = '#8a5a2a'; ctx.fillRect(108, wy - 34, 34, 24);
    ctx.strokeStyle = '#5e3f24'; ctx.lineWidth = 2; ctx.strokeRect(108, wy - 34, 34, 24);
    text(ctx, `${s.creel.length}`, 125, wy - 22, 15, '#ffe9a8', 'center', true);
    text(ctx, 'creel', 125, wy - 44, 11, '#eef4fa', 'center');
    // caught fish jump
    if (s.phase === 'caught' && s.caughtCard) {
      const jt = Math.min(1, (s.t - s.lastCatchAt) / 0.7);
      const jy = wy - Math.sin(jt * 3.14) * 60;
      drawFish(ctx, s.caughtCard.species, 390, jy, 1.5, -1, s.t);
    }
  }

  function draw(world) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#0a1622'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    ctx.save();
    ctx.beginPath(); ctx.rect(0, 0, FIELD.width, FIELD.height); ctx.clip();
    drawScene(world);
    drawReelMeters(ctx, world);
    drawHud(ctx, world);
    drawBottomBar(ctx, world);
    drawMessage(ctx, world);
    drawCatchCard(ctx, world, drawFish);
    drawShop(ctx, world, drawFish);
    drawDayOver(ctx, world);
    if (world.state.paused) {
      ctx.fillStyle = 'rgba(4,12,20,0.6)'; ctx.fillRect(0, 0, FIELD.width, FIELD.height);
      text(ctx, 'PAUSED — press P to resume', FIELD.width / 2, FIELD.height / 2, 34, '#ffe9a8', 'center', true);
    }
    ctx.restore();
  }
  return { draw, view, drawFish };
}
