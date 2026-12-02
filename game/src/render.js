// Sunpatch Garden — everything the player sees.
// One clear job: draw the top bar, calendar, side panel, beds, bottom bar,
// modals and title screen from the state, each frame.

import {
  CANVAS_H, CANVAS_W, CAN_MAX, COMPOST_PRICE, CROP_ORDER, CROPS,
  GRID_COLS, GRID_ROWS, PALETTE, SEASONS, WEATHER,
} from './config.js';
import { drawCrop, drawWateringCan, drawWeed, soilColors } from './crops.js';
import {
  LAYOUT, endDayRect, modalButtonRect, modalRect, muteRect, pauseRect,
  plotCenter, plotRect, pointInRect, seedBuyRect, seedRowRect, toolRect,
  wellRect,
} from './layout.js';
import { basketValue, isMature, seasonOf, sellPrice, stageOf, starCrop, weatherToday } from './state.js';

const TOOL_INFO = {
  plant: { key: 'Q', name: 'Trowel', hint: 'Plant seeds' },
  water: { key: 'W', name: 'Watering Can', hint: 'Water a bed' },
  harvest: { key: 'E', name: 'Harvest Hands', hint: 'Pick ripe crops' },
  compost: { key: 'F', name: 'Compost', hint: 'Feed a crop +1 day' },
};

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, opts = {}) {
  ctx.save();
  ctx.font = opts.font ?? '14px Verdana, sans-serif';
  ctx.textAlign = opts.align ?? 'left';
  ctx.textBaseline = opts.baseline ?? 'alphabetic';
  ctx.fillStyle = opts.color ?? PALETTE.ink;
  if (opts.stroke) {
    ctx.lineWidth = opts.stroke;
    ctx.strokeStyle = opts.strokeColor ?? '#fff';
    ctx.strokeText(str, x, y);
  }
  ctx.fillText(str, x, y);
  ctx.restore();
}

function drawSun(ctx, x, y, r, t) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(t * 0.1);
  ctx.fillStyle = PALETTE.gold;
  ctx.beginPath();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const r1 = r * 1.35;
    const r2 = r * 1.1;
    ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1);
    ctx.lineTo(Math.cos(a + Math.PI / 12) * r2, Math.sin(a + Math.PI / 12) * r2);
  }
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffdf6b';
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawTopBar(ctx, state) {
  const season = seasonOf(state);
  ctx.fillStyle = '#fff3d6';
  ctx.fillRect(0, 0, CANVAS_W, LAYOUT.topBar.h);
  ctx.fillStyle = season.accent;
  ctx.fillRect(0, LAYOUT.topBar.h - 4, CANVAS_W, 4);
  drawSun(ctx, 34, 28, 13, state.time);
  text(ctx, 'SUNPATCH GARDEN', 56, 34, { font: 'bold 22px Georgia, serif', color: '#4a3419' });
  const weather = WEATHER[weatherToday(state)];
  text(ctx, `${season.name}  ·  Day ${state.day} / ${season.days}`, 420, 24, { font: 'bold 16px Verdana, sans-serif', align: 'center' });
  text(ctx, `${weather.icon} ${weather.name}`, 420, 44, { font: '13px Verdana, sans-serif', color: PALETTE.softInk, align: 'center' });
  // Coins and the season goal.
  text(ctx, `🪙 ${state.coins}`, 860, 34, { font: 'bold 20px Verdana, sans-serif', color: '#8a6d00' });
  const goalW = 170;
  const gx = 950;
  ctx.fillStyle = '#e8dcc3';
  roundRect(ctx, gx, 20, goalW, 16, 8);
  ctx.fill();
  const frac = Math.min(1, state.earnedThisSeason / season.goal);
  ctx.fillStyle = frac >= 1 ? '#4c8a3f' : PALETTE.gold;
  roundRect(ctx, gx, 20, Math.max(16, goalW * frac), 16, 8);
  ctx.fill();
  text(ctx, `Goal ${state.earnedThisSeason}/${season.goal}c`, gx + goalW / 2, 32, { font: '11px Verdana, sans-serif', align: 'center', color: '#4a3419' });
  // Mute / pause buttons.
  for (const [rect, label] of [[muteRect(), state.muted ? '🔇' : '🔊'], [pauseRect(), '⏸']]) {
    ctx.fillStyle = '#fff';
    roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 8);
    ctx.fill();
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.stroke();
    text(ctx, label, rect.x + rect.w / 2, rect.y + rect.h / 2 + 6, { font: '16px Verdana, sans-serif', align: 'center' });
  }
}

function drawCalendar(ctx, state) {
  const season = seasonOf(state);
  const { x, y, w, h } = LAYOUT.calendar;
  ctx.fillStyle = 'rgba(255,248,231,0.85)';
  roundRect(ctx, x, y, w, h, 8);
  ctx.fill();
  const cellW = (w - 8 - 250) / season.days;
  for (let d = 0; d < season.days; d++) {
    const cx = x + 4 + d * cellW;
    const isToday = d === state.day - 1;
    const isPast = d < state.day - 1;
    if (isToday) {
      ctx.fillStyle = PALETTE.gold;
      roundRect(ctx, cx + 1, y + 3, cellW - 2, h - 6, 6);
      ctx.fill();
    }
    const wx = WEATHER[state.forecast[d]];
    text(ctx, `${d + 1}`, cx + cellW / 2, y + 15, { font: 'bold 10px Verdana, sans-serif', align: 'center', color: isToday ? '#4a3419' : PALETTE.softInk });
    text(ctx, isPast ? '✓' : wx.icon, cx + cellW / 2, y + 31, { font: '12px Verdana, sans-serif', align: 'center', color: isPast ? '#4c8a3f' : PALETTE.ink });
  }
  const star = starCrop(state);
  text(ctx, `★ Star: ${star.name} 2× (${sellPrice(state, star.id)}c)`, x + w - 8, y + 24, { font: 'bold 12px Verdana, sans-serif', align: 'right', color: '#8a6d00' });
}

function drawToolButton(ctx, state, i, toolId) {
  const r = toolRect(i);
  const info = TOOL_INFO[toolId];
  const active = state.tool === toolId;
  ctx.fillStyle = active ? '#ffe9a8' : '#fff';
  roundRect(ctx, r.x, r.y, r.w, r.h, 10);
  ctx.fill();
  ctx.strokeStyle = active ? PALETTE.gold : PALETTE.panelEdge;
  ctx.lineWidth = active ? 3 : 1.5;
  ctx.stroke();
  ctx.lineWidth = 1;
  let extra = '';
  if (toolId === 'water') extra = `  💧 ${state.can}/${CAN_MAX}`;
  if (toolId === 'compost') extra = `  ×${state.compost}`;
  text(ctx, `${info.name}${extra}`, r.x + 12, r.y + 19, { font: 'bold 14px Verdana, sans-serif' });
  text(ctx, `${info.hint}  [${info.key}]`, r.x + 12, r.y + 36, { font: '11px Verdana, sans-serif', color: PALETTE.softInk });
  if (toolId === 'water') {
    const bw = r.w - 24;
    ctx.fillStyle = '#e3f0f7';
    roundRect(ctx, r.x + 12, r.y + 39, bw, 4, 2);
    ctx.fill();
    ctx.fillStyle = '#4aa8dd';
    roundRect(ctx, r.x + 12, r.y + 39, Math.max(4, (bw * state.can) / CAN_MAX), 4, 2);
    ctx.fill();
  }
}

function drawSeedRow(ctx, state, i, cropId) {
  const crop = CROPS[cropId];
  const r = seedRowRect(i);
  const selected = state.selectedSeed === cropId && state.tool === 'plant';
  ctx.fillStyle = selected ? '#e8f5d8' : '#fff';
  roundRect(ctx, r.x, r.y, r.w, r.h, 8);
  ctx.fill();
  ctx.strokeStyle = selected ? '#4c8a3f' : PALETTE.panelEdge;
  ctx.lineWidth = selected ? 2 : 1;
  ctx.stroke();
  ctx.lineWidth = 1;
  ctx.fillStyle = crop.fruit;
  ctx.beginPath();
  ctx.arc(r.x + 16, r.y + 18, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = crop.leaf;
  ctx.beginPath();
  ctx.ellipse(r.x + 16, r.y + 8, 5, 3, -0.5, 0, Math.PI * 2);
  ctx.fill();
  const star = cropId === seasonOf(state).star ? ' ★' : '';
  text(ctx, `${crop.name}${star}`, r.x + 30, r.y + 15, { font: 'bold 12px Verdana, sans-serif' });
  text(ctx, `${crop.days}d · ${crop.sellPrice}c${star ? ' ×2' : ''}`, r.x + 30, r.y + 29, { font: '11px Verdana, sans-serif', color: PALETTE.softInk });
  text(ctx, `×${state.seeds[cropId]}`, r.x + r.w - 62, r.y + 22, { font: 'bold 13px Verdana, sans-serif', align: 'right' });
  const b = seedBuyRect(i);
  ctx.fillStyle = state.coins >= crop.seedPrice ? '#4c8a3f' : '#b9b09a';
  roundRect(ctx, b.x, b.y, b.w, b.h, 6);
  ctx.fill();
  text(ctx, `+${crop.seedPrice}c`, b.x + b.w / 2, b.y + 19, { font: 'bold 11px Verdana, sans-serif', align: 'center', color: '#fff' });
}

function drawPanel(ctx, state) {
  const p = LAYOUT.panel;
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, p.x, p.y, p.w, p.h, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.stroke();
  text(ctx, 'TOOLS', p.x + 12, 130, { font: 'bold 12px Verdana, sans-serif', color: PALETTE.softInk });
  const tools = ['plant', 'water', 'harvest', 'compost'];
  tools.forEach((t, i) => drawToolButton(ctx, state, i, t));
  text(ctx, 'SEEDS  —  click to plant, + to buy', p.x + 12, 366, { font: 'bold 12px Verdana, sans-serif', color: PALETTE.softInk });
  CROP_ORDER.forEach((id, i) => drawSeedRow(ctx, state, i, id));
  text(ctx, 'HARVEST BASKET', p.x + 12, 632, { font: 'bold 12px Verdana, sans-serif', color: PALETTE.softInk });
  let bx = p.x + 12;
  for (const id of CROP_ORDER) {
    const n = state.basket[id];
    ctx.fillStyle = n > 0 ? CROPS[id].fruit : '#e8e0cc';
    ctx.beginPath();
    ctx.arc(bx + 11, 650, 11, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, `${n}`, bx + 11, 654, { font: 'bold 11px Verdana, sans-serif', align: 'center', color: n > 0 ? '#fff' : '#8a7a5c' });
    bx += 36;
  }
  text(ctx, `Basket value ${basketValue(state)}c · Harvests ${state.harvests}`, p.x + 12, 670, { font: '11px Verdana, sans-serif', color: PALETTE.softInk });
  const w = wellRect();
  ctx.fillStyle = state.can >= CAN_MAX ? '#b9b09a' : '#4aa8dd';
  roundRect(ctx, w.x, w.y, w.w, w.h, 8);
  ctx.fill();
  text(ctx, '⛲ Refill watering can  [R]  —  free', w.x + w.w / 2, w.y + 20, { font: 'bold 12px Verdana, sans-serif', align: 'center', color: '#fff' });
}

function drawBed(ctx, state, index) {
  const plot = state.plots[index];
  const r = plotRect(index);
  const hovered = state.hoverPlot === index;
  const keyCursor = state.keyCursor === index && state.screen === 'playing';
  const colors = soilColors(plot.moisture);
  ctx.save();
  if (plot.pop > 0) {
    const k = 1 + Math.sin(plot.pop * 18) * 0.03;
    ctx.translate(r.x + r.w / 2, r.y + r.h / 2);
    ctx.scale(k, 1 / k);
    ctx.translate(-(r.x + r.w / 2), -(r.y + r.h / 2));
  }
  ctx.fillStyle = PALETTE.bedEdge;
  roundRect(ctx, r.x - 3, r.y - 3, r.w + 6, r.h + 6, 12);
  ctx.fill();
  ctx.fillStyle = colors.base;
  roundRect(ctx, r.x, r.y, r.w, r.h, 10);
  ctx.fill();
  ctx.strokeStyle = colors.line;
  ctx.lineWidth = 1.5;
  for (let i = 1; i <= 3; i++) {
    ctx.beginPath();
    ctx.moveTo(r.x + 12, r.y + (r.h / 4) * i);
    ctx.lineTo(r.x + r.w - 12, r.y + (r.h / 4) * i);
    ctx.stroke();
  }
  if (plot.moisture >= 2) {
    ctx.fillStyle = 'rgba(90,160,220,0.25)';
    roundRect(ctx, r.x, r.y, r.w, r.h, 10);
    ctx.fill();
  }
  const c = plotCenter(index);
  if (plot.weed) {
    drawWeed(ctx, c.x, c.y + 30, 1.1, state.time);
    text(ctx, '🌿 weed — click to clear', c.x, r.y + 24, { font: 'bold 11px Verdana, sans-serif', align: 'center', color: '#d8f0c0' });
  } else if (plot.crop) {
    const stage = stageOf(plot);
    drawCrop(ctx, plot.crop, stage, c.x, r.y + r.h - 28, 1.3, state.time);
    if (isMature(plot)) {
      const tw = 0.6 + 0.4 * Math.sin(state.time * 4 + index);
      ctx.save();
      ctx.globalAlpha = tw;
      ctx.fillStyle = PALETTE.gold;
      ctx.beginPath();
      ctx.arc(r.x + r.w - 16, r.y + 16, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff';
      text(ctx, '✓', r.x + r.w - 16, r.y + 20, { font: 'bold 12px Verdana, sans-serif', align: 'center' });
      ctx.restore();
    }
    const crop = CROPS[plot.crop];
    const label = isMature(plot) ? `${crop.name} — ripe!` : `${crop.name} · ${Math.max(0, crop.days - plot.progress).toFixed(1)}d left`;
    text(ctx, label, c.x, r.y + 20, { font: 'bold 11px Verdana, sans-serif', align: 'center', color: '#fff', stroke: 3, strokeColor: 'rgba(0,0,0,0.45)' });
  } else {
    text(ctx, 'empty bed', c.x, c.y, { font: '12px Verdana, sans-serif', align: 'center', color: 'rgba(255,255,255,0.55)' });
  }
  // Fertility dots.
  for (let i = 0; i < 2; i++) {
    ctx.fillStyle = i < plot.fertility ? '#f2e3c0' : 'rgba(0,0,0,0.3)';
    ctx.beginPath();
    ctx.arc(r.x + 14 + i * 12, r.y + r.h - 12, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  // Moisture drops.
  for (let i = 0; i < plot.moisture; i++) {
    ctx.fillStyle = '#7ec8f2';
    ctx.beginPath();
    ctx.arc(r.x + r.w - 14 - i * 12, r.y + r.h - 12, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  if (hovered || keyCursor) {
    ctx.strokeStyle = keyCursor ? PALETTE.gold : '#fff';
    ctx.lineWidth = keyCursor ? 3 : 2;
    if (keyCursor) ctx.setLineDash([6, 4]);
    roundRect(ctx, r.x - 3, r.y - 3, r.w + 6, r.h + 6, 12);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.restore();
}

function drawBottomBar(ctx, state) {
  const b = LAYOUT.bottomBar;
  text(ctx, state.message, b.x, b.y + 22, { font: 'italic 14px Georgia, serif', color: '#5a4630' });
  const sel = CROPS[state.selectedSeed];
  text(ctx, `Selected: ${sel.name} seed  ·  ${sel.blurb}`, b.x, b.y + 46, { font: '12px Verdana, sans-serif', color: PALETTE.softInk });
  text(ctx, 'Keys: 1–6 seeds · Q/W/E/F tools · R refill · Arrows + Enter to tend a bed · Space end day · P pause · H help', b.x, b.y + 70, { font: '11px Verdana, sans-serif', color: PALETTE.softInk });
  const e = endDayRect();
  ctx.fillStyle = '#e8a100';
  roundRect(ctx, e.x, e.y, e.w, e.h, 12);
  ctx.fill();
  ctx.strokeStyle = '#b87e00';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.lineWidth = 1;
  text(ctx, '🌙  End Day', e.x + e.w / 2, e.y + 26, { font: 'bold 18px Verdana, sans-serif', align: 'center', color: '#fff' });
  text(ctx, '[Space]', e.x + e.w / 2, e.y + 46, { font: '11px Verdana, sans-serif', align: 'center', color: '#fff' });
}

function drawTooltip(ctx, state) {
  if (state.hoverPlot < 0 || state.screen !== 'playing') return;
  const plot = state.plots[state.hoverPlot];
  if (!plot.crop && !plot.weed) return;
  const r = plotRect(state.hoverPlot);
  const lines = [];
  if (plot.weed) {
    lines.push('Weed', 'Click with any tool to clear it.');
  } else {
    const crop = CROPS[plot.crop];
    const stageNames = ['Seed', 'Sprout', 'Growing', 'Budding', 'Ripe!'];
    lines.push(`${crop.name} — ${stageNames[stageOf(plot)]}`);
    lines.push(isMature(plot) ? `Ready! Sells for ${sellPrice(state, plot.crop)}c.` : `${Math.max(0, crop.days - plot.progress).toFixed(1)} days to ripen.`);
    lines.push(`Soil: ${['dry', 'moist', 'soaked'][plot.moisture]} · Fertility ${plot.fertility}/2`);
  }
  const w = 210;
  const h = 24 + lines.length * 18;
  let x = Math.min(r.x + r.w + 8, CANVAS_W - w - 8);
  let y = Math.min(r.y, CANVAS_H - h - 8);
  ctx.fillStyle = 'rgba(58,44,28,0.94)';
  roundRect(ctx, x, y, w, h, 8);
  ctx.fill();
  lines.forEach((line, i) => {
    text(ctx, line, x + 10, y + 22 + i * 18, { font: i === 0 ? 'bold 12px Verdana, sans-serif' : '12px Verdana, sans-serif', color: '#fff8e7' });
  });
}

function drawModalShell(ctx, title, subtitle) {
  ctx.fillStyle = 'rgba(40,28,12,0.55)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  const m = modalRect();
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, m.x, m.y, m.w, m.h, 16);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.lineWidth = 1;
  text(ctx, title, m.x + m.w / 2, m.y + 48, { font: 'bold 26px Georgia, serif', align: 'center' });
  if (subtitle) text(ctx, subtitle, m.x + m.w / 2, m.y + 76, { font: 'italic 14px Georgia, serif', align: 'center', color: PALETTE.softInk });
  return m;
}

function drawButton(ctx, rect, label, sub, enabled = true) {
  ctx.fillStyle = enabled ? '#4c8a3f' : '#b9b09a';
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 10);
  ctx.fill();
  text(ctx, label, rect.x + rect.w / 2, rect.y + 24, { font: 'bold 15px Verdana, sans-serif', align: 'center', color: '#fff' });
  if (sub) text(ctx, sub, rect.x + rect.w / 2, rect.y + 42, { font: '11px Verdana, sans-serif', align: 'center', color: '#e8f5d8' });
}

function drawDayEnd(ctx, state) {
  const s = state.daySummary;
  const m = drawModalShell(ctx, `Day ${s.day} complete`, 'The garden rests overnight.');
  const rows = [
    `🌱  ${s.grew} crop${s.grew === 1 ? '' : 's'} grew a stage`,
    `✅  ${s.ready} crop${s.ready === 1 ? '' : 's'} ripe and ready to pick`,
    s.thirsty > 0 ? `💧  ${s.thirsty} crop${s.thirsty === 1 ? '' : 's'} stayed thirsty — water them!` : '💧  Every crop had water',
    s.weeds > 0 ? `🌿  ${s.weeds} weed${s.weeds === 1 ? '' : 's'} sprouted overnight` : '🌿  No new weeds',
    s.earned > 0 ? `🪙  You earned ${s.earned} coins today` : null,
    s.note ? `🌦  ${s.note}` : null,
    s.weather ? `Tomorrow: ${WEATHER[s.weather].icon} ${WEATHER[s.weather].name}` : 'Tomorrow: a new season dawns',
  ].filter(Boolean);
  rows.forEach((row, i) => text(ctx, row, m.x + 48, m.y + 116 + i * 30, { font: '15px Verdana, sans-serif' }));
  drawButton(ctx, modalButtonRect(0), 'Continue to Day ' + (s.day + 1), '[Enter / click]', true);
}

function drawSeasonEnd(ctx, state) {
  const r = state.seasonResult;
  const title = r.won ? `${r.season} harvest complete! 🎉` : `${r.season} is over`;
  const sub = r.won
    ? `Goal met: ${r.earned} of ${r.goal} coins earned.`
    : `Goal missed: ${r.earned} of ${r.goal} coins. The garden keeps what it learned.`;
  const m = drawModalShell(ctx, title, sub);
  const rows = [
    `🪙  Coins in pocket: ${r.coins}`,
    `🌻  Harvests this game: ${r.harvests}`,
    `⭐  Garden score: ${r.score}`,
    r.won ? 'The village market loved your produce!' : 'Tip: plant the star crop — it pays double.',
  ];
  rows.forEach((row, i) => text(ctx, row, m.x + 48, m.y + 116 + i * 30, { font: '15px Verdana, sans-serif' }));
  if (r.won && state.seasonIndex < SEASONS.length - 1) {
    drawButton(ctx, modalButtonRect(0), `Next: ${SEASONS[state.seasonIndex + 1].name}`, '[Enter]', true);
    drawButton(ctx, modalButtonRect(1), 'Replay this season', '[R]', true);
  } else {
    drawButton(ctx, modalButtonRect(0), 'Play this season again', '[Enter]', true);
    drawButton(ctx, modalButtonRect(1), 'Back to title', '[T]', true);
  }
}

function drawPause(ctx, state) {
  const m = drawModalShell(ctx, 'Paused', 'The garden waits for you.');
  text(ctx, 'P — resume    ·    R — restart season    ·    T — title screen', m.x + m.w / 2, m.y + 140, { font: '14px Verdana, sans-serif', align: 'center', color: PALETTE.softInk });
  drawButton(ctx, modalButtonRect(0), 'Resume', '[P / Enter]', true);
}

function drawHelp(ctx, state) {
  const m = drawModalShell(ctx, 'How to play', 'Grow, harvest, and beat the season goal.');
  const rows = [
    '1. Pick a seed (click a packet, or keys 1–6).',
    '2. Click an empty bed to plant it (tool Q).',
    '3. Water it with the can (tool W) — crops only grow in moist soil.',
    '4. Pick ripe crops with the harvest hands (tool E).',
    '5. End the day (Space) and watch everything grow overnight.',
    '6. Rain waters every bed for free. Heat dries them out.',
    '7. The season star crop pays double — plan around it!',
    '8. Weeds block beds; clear them. Compost feeds a crop a day early.',
    '9. Dewberries regrow after harvest. Sunflowers pay a bee bonus.',
  ];
  rows.forEach((row, i) => text(ctx, row, m.x + 48, m.y + 112 + i * 28, { font: '14px Verdana, sans-serif' }));
  drawButton(ctx, modalButtonRect(0), 'Back to the garden', '[H / Enter]', true);
}

function drawTitle(ctx, state) {
  const season = SEASONS[0];
  const sky = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
  sky.addColorStop(0, '#bfe8ff');
  sky.addColorStop(0.6, '#e8f5d8');
  sky.addColorStop(1, '#8fce6e');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  drawSun(ctx, 1080, 110, 46, state.time);
  // A little show garden across the bottom.
  for (let i = 0; i < 5; i++) {
    const x = 180 + i * 190;
    ctx.fillStyle = '#6b4a2f';
    roundRect(ctx, x, 520, 160, 90, 12);
    ctx.fill();
    ctx.fillStyle = '#8a6844';
    roundRect(ctx, x + 6, 526, 148, 78, 10);
    ctx.fill();
  }
  const demo = ['radish', 'lettuce', 'sunflower', 'tomato', 'pumpkin'];
  demo.forEach((id, i) => drawCrop(ctx, id, 4, 260 + i * 190, 606, 1.2, state.time));
  text(ctx, 'SUNPATCH GARDEN', CANVAS_W / 2, 190, { font: 'bold 64px Georgia, serif', align: 'center', color: '#2f4a1e', stroke: 6 });
  text(ctx, 'a tiny game about soil, water and patience', CANVAS_W / 2, 232, { font: 'italic 20px Georgia, serif', align: 'center', color: '#4a6b35' });
  const pulse = 0.65 + 0.35 * Math.sin(state.time * 2.4);
  ctx.save();
  ctx.globalAlpha = pulse;
  text(ctx, 'Press Enter or click to start', CANVAS_W / 2, 320, { font: 'bold 22px Verdana, sans-serif', align: 'center', color: '#3a2c1c' });
  ctx.restore();
  const lines = [
    'Plant seeds · water the beds · harvest when ripe · end the day and watch it grow',
    'Three seasons, one goal each: Spring 150c · Summer 320c · Autumn 520c',
    'The season star crop pays double — plant for the season, not just for today.',
  ];
  lines.forEach((line, i) => text(ctx, line, CANVAS_W / 2, 380 + i * 28, { font: '15px Verdana, sans-serif', align: 'center', color: '#3a2c1c' }));
  text(ctx, 'An original game — art, music and code drawn and written for Sunpatch Garden.', CANVAS_W / 2, 680, { font: '12px Verdana, sans-serif', align: 'center', color: 'rgba(58,44,28,0.75)' });
}

export function render(ctx, state, particles) {
  ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
  if (state.screen === 'title') {
    drawTitle(ctx, state);
    particles.draw(ctx);
    return;
  }
  const season = seasonOf(state);
  // Sky + grass backdrop.
  const sky = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
  sky.addColorStop(0, season.sky);
  sky.addColorStop(0.55, '#dcefc8');
  sky.addColorStop(1, season.grass);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  drawTopBar(ctx, state);
  drawCalendar(ctx, state);
  drawPanel(ctx, state);
  // Garden ground.
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  roundRect(ctx, LAYOUT.garden.x, LAYOUT.garden.y, LAYOUT.garden.w, LAYOUT.garden.h, 14);
  ctx.fill();
  for (let i = 0; i < GRID_COLS * GRID_ROWS; i++) drawBed(ctx, state, i);
  drawBottomBar(ctx, state);
  drawTooltip(ctx, state);
  particles.draw(ctx);
  // Watering can follows the mouse when the can is in hand.
  if (state.screen === 'playing' && state.tool === 'water' && state.mouse) {
    drawWateringCan(ctx, state.mouse.x + 26, state.mouse.y - 6, 1.0);
    if (state.mouseDownAt && state.time - state.mouseDownAt < 0.4) {
      ctx.fillStyle = '#7ec8f2';
      for (let i = 0; i < 5; i++) {
        ctx.beginPath();
        ctx.arc(state.mouse.x + 8 + i * 4, state.mouse.y + 18 + i * 6, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  if (state.screen === 'dayend') drawDayEnd(ctx, state);
  if (state.screen === 'seasonend') drawSeasonEnd(ctx, state);
  if (state.screen === 'paused') drawPause(ctx, state);
  if (state.screen === 'help') drawHelp(ctx, state);
}

export { drawButton, modalButtonRect, modalRect, pointInRect };
