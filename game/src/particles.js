// Sunpatch Garden — particles and floating text (the juice).
// One clear job: short-lived visual feedback for planting, watering,
// harvesting and growth, plus the "+coins" numbers that float up.

export class Particles {
  constructor() {
    this.items = [];
    this.floaters = [];
  }

  burst(x, y, opts = {}) {
    const count = opts.count ?? 14;
    const colors = opts.colors ?? ['#7bc96f', '#a9e08a', '#f2b705'];
    const speed = opts.speed ?? 90;
    const size = opts.size ?? 4;
    const up = opts.up ?? -60;
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const v = speed * (0.4 + Math.random() * 0.8);
      this.items.push({
        kind: opts.kind ?? 'dot',
        x, y,
        vx: Math.cos(angle) * v,
        vy: Math.sin(angle) * v * 0.6 + up * 0.4,
        life: 0.55 + Math.random() * 0.45,
        maxLife: 1,
        size: size * (0.6 + Math.random() * 0.8),
        color: colors[i % colors.length],
        rot: Math.random() * Math.PI,
        spin: (Math.random() - 0.5) * 6,
      });
    }
  }

  droplets(x, y) {
    this.burst(x, y, { count: 18, colors: ['#7ec8f2', '#a8dcf5', '#4aa8dd'], speed: 60, size: 3, up: -30, kind: 'drop' });
  }

  sparkles(x, y) {
    this.burst(x, y, { count: 10, colors: ['#fff3a0', '#f2b705', '#ffffff'], speed: 40, size: 3, up: -50, kind: 'star' });
  }

  floater(x, y, text, color = '#2f7d32') {
    this.floaters.push({ x, y, text, color, life: 1.2, maxLife: 1.2 });
  }

  update(dt) {
    for (const p of this.items) {
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 160 * dt;
      p.rot += p.spin * dt;
    }
    this.items = this.items.filter((p) => p.life > 0);
    for (const f of this.floaters) {
      f.life -= dt;
      f.y -= 42 * dt;
    }
    this.floaters = this.floaters.filter((f) => f.life > 0);
  }

  draw(ctx) {
    for (const p of this.items) {
      const a = Math.max(0, p.life / p.maxLife);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      if (p.kind === 'drop') {
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size * 0.6, p.size, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.kind === 'star') {
        ctx.beginPath();
        for (let i = 0; i < 4; i++) {
          const ang = (i * Math.PI) / 2;
          ctx.lineTo(Math.cos(ang) * p.size, Math.sin(ang) * p.size);
          ctx.lineTo(Math.cos(ang + Math.PI / 4) * p.size * 0.35, Math.sin(ang + Math.PI / 4) * p.size * 0.35);
        }
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size, p.size * 0.55, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    for (const f of this.floaters) {
      const a = Math.max(0, Math.min(1, f.life / 0.6));
      ctx.save();
      ctx.globalAlpha = a;
      ctx.font = 'bold 20px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.lineWidth = 4;
      ctx.strokeStyle = 'rgba(255,255,255,0.9)';
      ctx.strokeText(f.text, f.x, f.y);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, f.y);
      ctx.restore();
    }
  }
}
