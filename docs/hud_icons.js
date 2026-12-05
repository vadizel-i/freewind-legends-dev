// Freewind Legends — значки HUD (дополнение к icons_concept.js, тот же стиль и палитра).
// Подключение: import { KIND } ... ; Object.assign(KIND, HUD_KIND) — потом drawBadge(ctx, size, 'coin').
import { PAL } from './icons_concept.js';

export const HUD_KIND = {
  coin:  { fam: 'honey',    glyph: glyphCoin },
  sound: { fam: 'dusk',     glyph: glyphSound },
  mute:  { fam: 'dusk',     glyph: glyphMute },
  boss:  { fam: 'rosewood', glyph: glyphCrown },
};

function ink(ctx, path, fill, w = 6) {
  ctx.lineWidth = w; ctx.strokeStyle = PAL.ink; path(); ctx.stroke();
  ctx.fillStyle = fill; path(); ctx.fill();
}

function glyphCoin(ctx, f) {
  // две монеты стопкой сзади + лицевая монета со звёздочкой
  ink(ctx, () => { ctx.beginPath(); ctx.ellipse(10, 18, 26, 12, 0, 0, 7); }, f.d, 5);
  ink(ctx, () => { ctx.beginPath(); ctx.ellipse(10, 10, 26, 12, 0, 0, 7); }, f.m, 5);
  ink(ctx, () => { ctx.beginPath(); ctx.arc(-6, -6, 26, 0, 7); }, PAL.cream, 6);
  ctx.strokeStyle = f.m; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.arc(-6, -6, 18, 0, 7); ctx.stroke();
  ctx.fillStyle = f.d; ctx.beginPath();
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 - Math.PI / 2, r = i % 2 ? 4 : 11; ctx.lineTo(-6 + Math.cos(a) * r, -6 + Math.sin(a) * r); }
  ctx.closePath(); ctx.fill();
}

function speaker(ctx) {
  ink(ctx, () => { ctx.beginPath(); ctx.moveTo(-30, -10); ctx.lineTo(-16, -10); ctx.lineTo(2, -26); ctx.lineTo(2, 26); ctx.lineTo(-16, 10); ctx.lineTo(-30, 10); ctx.closePath(); }, PAL.cream, 6);
}
function glyphSound(ctx) {
  speaker(ctx);
  ctx.lineWidth = 11; ctx.strokeStyle = PAL.ink;
  const w = () => { ctx.beginPath(); ctx.arc(6, 0, 16, -0.9, 0.9); ctx.stroke(); ctx.beginPath(); ctx.arc(6, 0, 30, -0.9, 0.9); ctx.stroke(); };
  w(); ctx.lineWidth = 5; ctx.strokeStyle = PAL.cream; w();
}
function glyphMute(ctx) {
  speaker(ctx);
  ctx.lineWidth = 11; ctx.strokeStyle = PAL.ink;
  const x = () => { ctx.beginPath(); ctx.moveTo(14, -12); ctx.lineTo(38, 12); ctx.moveTo(38, -12); ctx.lineTo(14, 12); ctx.stroke(); };
  x(); ctx.lineWidth = 5; ctx.strokeStyle = PAL.cream; x();
}

function glyphCrown(ctx, f) {
  ink(ctx, () => {
    ctx.beginPath(); ctx.moveTo(-34, 22); ctx.lineTo(-38, -16); ctx.lineTo(-18, 0); ctx.lineTo(0, -28);
    ctx.lineTo(18, 0); ctx.lineTo(38, -16); ctx.lineTo(34, 22); ctx.closePath();
  }, PAL.cream, 6);
  ctx.fillStyle = f.d; [-18, 0, 18].forEach((x, i) => { ctx.beginPath(); ctx.arc(x, 10, i === 1 ? 6 : 4.5, 0, 7); ctx.fill(); });
  // листья-зубцы — страж леса
  ctx.fillStyle = f.m; ctx.beginPath(); ctx.ellipse(0, -30, 5, 9, 0, 0, 7); ctx.fill();
}

// Табличка (плашка) — общий элемент HUD, как фон карточки внизу.
export function plaque(ctx, x, y, w, h, r = 18) {
  ctx.save();
  ctx.fillStyle = 'rgba(30,18,22,0.45)'; rr(ctx, x + 2, y + 5, w, h, r); ctx.fill();
  const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#7a5b45'); g.addColorStop(1, '#5a4338');
  ctx.fillStyle = g; rr(ctx, x, y, w, h, r); ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = PAL.ink; rr(ctx, x, y, w, h, r); ctx.stroke();
  ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(255,243,214,0.22)'; rr(ctx, x + 4, y + 4, w - 8, h - 8, r - 4); ctx.stroke();
  ctx.restore();
}
export function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
