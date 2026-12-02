// Sunpatch Garden — plant art, drawn in code.
// One clear job: how every crop looks at every growth stage, plus weeds
// and soil. No image files: each plant is recognisable from its shapes.

import { CROPS, PALETTE } from './config.js';

function leaf(ctx, x, y, len, angle, color, width = 0.5) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(len / 2, 0, len / 2, len * width, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function stem(ctx, x, yBase, height, color, lean = 0) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x, yBase);
  ctx.quadraticCurveTo(x + lean, yBase - height * 0.6, x + lean * 1.4, yBase - height);
  ctx.stroke();
}

function fruitCircle(ctx, x, y, r, color, shine = true) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  if (shine) {
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.beginPath();
    ctx.arc(x - r * 0.3, y - r * 0.35, r * 0.28, 0, Math.PI * 2);
    ctx.fill();
  }
}

// The crop itself, centred at (cx, cy) on the soil line, scale ~1 for a bed.
export function drawCrop(ctx, cropId, stage, cx, cy, s, t) {
  const crop = CROPS[cropId];
  const sway = Math.sin(t * 1.6 + cx * 0.05) * 2 * s;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(s, s);
  if (stage === 0) {
    // Freshly sown: three seeds in a little mound.
    ctx.fillStyle = '#5a3a22';
    ctx.beginPath();
    ctx.ellipse(0, -2, 16, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8dcc3';
    for (const dx of [-7, 0, 7]) {
      ctx.beginPath();
      ctx.arc(dx, -4, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }
  if (stage === 1) {
    // Sprout: two small leaves on a short stem.
    stem(ctx, 0, 0, 14, '#3f9e4d');
    leaf(ctx, 0, -12, 13, -0.7, crop.leaf);
    leaf(ctx, 0, -12, 13, 0.7, crop.leaf);
    ctx.restore();
    return;
  }
  if (stage === 2) {
    // Growing: a bushy young plant.
    stem(ctx, 0, 0, 22, '#3f9e4d');
    leaf(ctx, 0, -10, 18, -1.1, crop.leaf);
    leaf(ctx, 0, -14, 18, -0.45, crop.leaf);
    leaf(ctx, 0, -14, 18, 0.45, crop.leaf);
    leaf(ctx, 0, -10, 18, 1.1, crop.leaf);
    leaf(ctx, 0, -22, 12, 0, crop.leaf, 0.4);
    ctx.restore();
    return;
  }
  if (stage === 3) {
    // Budding: full leaves plus the first buds of the fruit to come.
    stem(ctx, sway * 0.3, 0, 28, '#3f9e4d');
    leaf(ctx, 0, -12, 22, -1.2, crop.leaf);
    leaf(ctx, 0, -18, 22, -0.5, crop.leaf);
    leaf(ctx, 0, -18, 22, 0.5, crop.leaf);
    leaf(ctx, 0, -12, 22, 1.2, crop.leaf);
    leaf(ctx, 0, -28, 14, 0, crop.leaf, 0.4);
    ctx.fillStyle = crop.fruit;
    for (const [dx, dy] of [[-10, -26], [10, -26], [0, -34]]) {
      ctx.beginPath();
      ctx.arc(dx, dy, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }
  // Stage 4: mature — each crop has its own unmistakable fruit.
  ctx.translate(sway * 0.4, 0);
  if (cropId === 'radish') {
    leaf(ctx, -6, -26, 20, -0.9, crop.leaf);
    leaf(ctx, 6, -26, 20, 0.9, crop.leaf);
    leaf(ctx, 0, -30, 20, 0, crop.leaf, 0.45);
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.ellipse(0, -8, 13, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath();
    ctx.ellipse(-4, -13, 4, 6, -0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 6);
    ctx.lineTo(0, 12);
    ctx.stroke();
  } else if (cropId === 'lettuce') {
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + (i - 2) * 0.5;
      leaf(ctx, 0, -8, 26, a, i % 2 ? '#8fd07e' : crop.leaf, 0.62);
    }
    ctx.fillStyle = '#d9f2b8';
    ctx.beginPath();
    ctx.arc(0, -12, 9, 0, Math.PI * 2);
    ctx.fill();
  } else if (cropId === 'sunflower') {
    stem(ctx, 0, 0, 44, '#4c8a3f', 3);
    leaf(ctx, 0, -16, 18, -1.0, crop.leaf);
    leaf(ctx, 0, -24, 18, 1.0, crop.leaf);
    ctx.save();
    ctx.translate(4, -50);
    ctx.fillStyle = crop.fruit;
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      ctx.beginPath();
      ctx.ellipse(Math.cos(a) * 15, Math.sin(a) * 15, 8, 4, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#6b4a2f';
    ctx.beginPath();
    ctx.arc(0, 0, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8a6844';
    for (const [dx, dy] of [[-4, -3], [4, -3], [0, 4], [-4, 4], [4, 4]]) {
      ctx.beginPath();
      ctx.arc(dx, dy, 1.6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  } else if (cropId === 'tomato') {
    stem(ctx, 0, 0, 30, '#2f7d32', -4);
    leaf(ctx, -4, -14, 20, -1.1, crop.leaf);
    leaf(ctx, 2, -20, 20, 0.9, crop.leaf);
    leaf(ctx, 0, -28, 16, 0, crop.leaf, 0.45);
    fruitCircle(ctx, -12, -16, 8, crop.fruit);
    fruitCircle(ctx, 12, -22, 8, crop.fruit);
    fruitCircle(ctx, 0, -8, 9, crop.fruit);
  } else if (cropId === 'berry') {
    ctx.fillStyle = '#2e6b34';
    for (const [dx, dy, r] of [[-12, -10, 13], [12, -10, 13], [0, -18, 15], [-6, -24, 11], [7, -24, 11]]) {
      ctx.beginPath();
      ctx.arc(dx, dy, r, 0, Math.PI * 2);
      ctx.fill();
    }
    fruitCircle(ctx, -12, -14, 5, crop.fruit);
    fruitCircle(ctx, 10, -18, 5, crop.fruit);
    fruitCircle(ctx, 0, -28, 5, crop.fruit);
    fruitCircle(ctx, 4, -8, 4, crop.fruit);
    fruitCircle(ctx, -4, -22, 4, crop.fruit);
  } else if (cropId === 'pumpkin') {
    leaf(ctx, -14, -8, 20, -1.2, crop.leaf, 0.7);
    leaf(ctx, 14, -8, 20, 1.2, crop.leaf, 0.7);
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.ellipse(0, -10, 22, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c85f0e';
    ctx.lineWidth = 2;
    for (const dx of [-10, 0, 10]) {
      ctx.beginPath();
      ctx.ellipse(dx, -10, 5, 15, 0, -Math.PI / 2.4, Math.PI / 2.4);
      ctx.stroke();
    }
    ctx.strokeStyle = '#3f9e4d';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, -25);
    ctx.quadraticCurveTo(4, -32, 9, -30);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawWeed(ctx, cx, cy, s, t) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(s, s);
  ctx.strokeStyle = '#5da244';
  ctx.lineWidth = 3;
  const sway = Math.sin(t * 2 + cx) * 2;
  for (const [dx, h, lean] of [[-8, 20, -6], [0, 26, 0], [8, 20, 6]]) {
    ctx.beginPath();
    ctx.moveTo(dx, 0);
    ctx.quadraticCurveTo(dx + lean / 2 + sway * 0.3, -h * 0.6, dx + lean + sway * 0.3, -h);
    ctx.stroke();
  }
  ctx.fillStyle = '#7bc96f';
  for (const [dx, dy] of [[-12, -8], [12, -8], [0, -16]]) {
    ctx.beginPath();
    ctx.ellipse(dx, dy, 5, 3, dx * 0.1, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// A small watering can, drawn at the mouse when the can is the active tool.
export function drawWateringCan(ctx, x, y, s, tilt = -0.15) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.scale(s, s);
  ctx.fillStyle = '#4aa8dd';
  ctx.beginPath();
  ctx.moveTo(-14, -6);
  ctx.lineTo(10, -6);
  ctx.lineTo(14, 12);
  ctx.lineTo(-10, 12);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#357aa8';
  ctx.fillRect(-14, -6, 24, 4);
  ctx.strokeStyle = '#357aa8';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-14, -4);
  ctx.lineTo(-24, -12);
  ctx.lineTo(-30, -2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(-30, 0, 3.5, 0, Math.PI * 2);
  ctx.fillStyle = '#7ec8f2';
  ctx.fill();
  ctx.strokeStyle = '#357aa8';
  ctx.beginPath();
  ctx.arc(12, 2, 8, -Math.PI / 2, Math.PI / 2);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  ctx.fillRect(-10, -2, 16, 3);
  ctx.restore();
}

export function soilColors(moisture) {
  if (moisture >= 2) return { base: PALETTE.soilWet, line: '#3a2718' };
  if (moisture === 1) return { base: PALETTE.soil, line: '#54371f' };
  return { base: PALETTE.soilDry, line: '#75583a' };
}
