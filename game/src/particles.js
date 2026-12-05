// Particles: small bursts on BANK and on TIP, plus floating score text.
// Capped and palette-only, so a frozen screenshot frame never turns into
// noise. Visual only; the sim never reads particles.
import { PALETTE } from './palette.js';

export function createParticles() {
  return { list: [], floats: [] };
}

const BURST_COLORS = [PALETTE.brass, PALETTE.teal, PALETTE.parchmentSoft];

export function burst(particles, rng, x, y, n) {
  const count = Math.min(n, 40 - particles.list.length);
  for (let i = 0; i < count; i += 1) {
    const angle = rng() * Math.PI * 2;
    const speed = 40 + rng() * 120;
    particles.list.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 40,
      life: 0,
      maxLife: 0.5 + rng() * 0.5,
      size: 2 + rng() * 3,
      color: BURST_COLORS[i % BURST_COLORS.length],
    });
  }
}

export function floatText(particles, x, y, text, color) {
  particles.floats.push({ x, y, text, color, life: 0, maxLife: 1.4 });
}

export function stepParticles(particles, dt) {
  for (const p of particles.list) {
    p.life += dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 160 * dt;
  }
  particles.list = particles.list.filter((p) => p.life < p.maxLife);
  for (const f of particles.floats) {
    f.life += dt;
    f.y -= 28 * dt;
  }
  particles.floats = particles.floats.filter((f) => f.life < f.maxLife);
}

export function drawParticles(ctx, particles) {
  for (const p of particles.list) {
    const a = 1 - p.life / p.maxLife;
    ctx.globalAlpha = a;
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
  }
  for (const f of particles.floats) {
    const a = f.life < 0.9 ? 1 : 1 - Math.max(0, (f.life - 0.9) / 0.5);
    ctx.globalAlpha = Math.max(0, Math.min(1, a));
    ctx.fillStyle = f.color;
    ctx.font = '800 26px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(f.text, f.x, f.y);
  }
  ctx.globalAlpha = 1;
}
