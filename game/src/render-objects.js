// SECOND LOOK — drawing the 48 object kinds. Every object is vector shapes on
// canvas (no images, no fonts beyond the system stack), drawn from its data:
// colours c/c2, label, count, flip, and whatever a forgery trick changed
// (pattern, badge, frame, glow, shadow, variant, twin, underline, outline).

import { KINDS } from './data-objects.js';

const INK = '#26303d';
const GROUP = new Set(['fish', 'bird', 'jar', 'bottle', 'bread', 'mushroom', 'shell',
  'starfish', 'hat', 'candle', 'plant', 'pot', 'pumpkin', 'balloon', 'chair', 'barrel', 'crate',
  'snowman', 'beehive', 'campfire']);

// Per-object drawing helpers, bound to one canvas context + outline width.
function pen(ctx, o) {
  const line = o.line;
  return {
    r(x, y, w, h, fill, rad = 4) {
      ctx.beginPath(); ctx.roundRect(x, y, w, h, rad);
      if (fill) { ctx.fillStyle = fill; ctx.fill(); }
      ctx.lineWidth = line; ctx.strokeStyle = INK; ctx.stroke();
    },
    c(x, y, rad, fill) {
      ctx.beginPath(); ctx.arc(x, y, rad, 0, Math.PI * 2);
      if (fill) { ctx.fillStyle = fill; ctx.fill(); }
      ctx.lineWidth = line; ctx.strokeStyle = INK; ctx.stroke();
    },
    e(x, y, rx, ry, fill, rot = 0) {
      ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
      if (fill) { ctx.fillStyle = fill; ctx.fill(); }
      ctx.lineWidth = line; ctx.strokeStyle = INK; ctx.stroke();
    },
    poly(points, fill) {
      ctx.beginPath();
      points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.closePath();
      if (fill) { ctx.fillStyle = fill; ctx.fill(); }
      ctx.lineWidth = line; ctx.strokeStyle = INK; ctx.stroke();
    },
    line(x1, y1, x2, y2, colour = INK, w = line) {
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
      ctx.lineWidth = w; ctx.strokeStyle = colour; ctx.lineCap = 'round'; ctx.stroke();
    },
    text(str, x, y, size, colour = '#fff8ec') {
      if (!str) return;
      ctx.font = `800 ${size}px system-ui, sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = colour;
      if (o.flip) { // a mirrored object must not mirror its writing
        ctx.save(); ctx.scale(-1, 1); ctx.fillText(str, -x, y); ctx.restore();
      } else ctx.fillText(str, x, y);
    },
  };
}

// One kind, centred on origin, width s, height h. o carries all its fields.
const DRAW = {
  boat(p, o, s, h) {
    p.poly([[-s / 2, h * 0.12], [s / 2, h * 0.12], [s * 0.34, h / 2], [-s * 0.34, h / 2]], o.c);
    p.line(0, h * 0.12, 0, -h / 2, INK, 4);
    p.poly([[4, -h / 2], [4, h * 0.05], [s * 0.36, h * 0.05]], o.c2);
    p.poly([[-4, -h * 0.38], [-4, h * 0.05], [-s * 0.3, h * 0.05]], '#fff8ec');
    if (o.variant) p.c(s * 0.18, -h * 0.28, s * 0.07, o.c);
    p.text(o.label, 0, h * 0.3, Math.min(17, s * 0.14));
  },
  lighthouse(p, o, s, h) {
    p.poly([[-s * 0.3, h / 2], [-s * 0.18, -h * 0.28], [s * 0.18, -h * 0.28], [s * 0.3, h / 2]], '#fff8ec');
    p.r(-s * 0.245, -h * 0.05, s * 0.49, h * 0.16, o.c, 2);
    p.r(-s * 0.285, h * 0.26, s * 0.57, h * 0.16, o.c, 2);
    p.r(-s * 0.2, -h * 0.44, s * 0.4, h * 0.17, o.variant ? o.c2 : '#ffe9a3', 3);
    p.poly([[-s * 0.28, -h * 0.44], [0, -h / 2], [s * 0.28, -h * 0.44]], o.c2);
    p.r(-s * 0.09, h * 0.3, s * 0.18, h * 0.2, INK, 6);
  },
  house(p, o, s, h) {
    p.r(-s * 0.38, -h * 0.05, s * 0.76, h * 0.55, o.c, 3);
    p.poly([[-s / 2, -h * 0.02], [0, -h / 2], [s / 2, -h * 0.02]], o.c2);
    p.r(-s * 0.1, h * 0.18, s * 0.2, h * 0.32, INK, 4);
    p.r(-s * 0.3, h * 0.08, s * 0.16, h * 0.16, o.variant ? o.c2 : '#ffe9a3', 2);
    p.r(s * 0.15, h * 0.08, s * 0.16, h * 0.16, '#ffe9a3', 2);
    p.text(o.label, 0, -h * 0.16, Math.min(15, s * 0.15));
  },
  stall(p, o, s, h) {
    p.r(-s * 0.42, h * 0.05, s * 0.84, h * 0.45, '#a9744f', 3);
    for (let i = 0; i < 5; i++) p.poly([[(-0.5 + i * 0.2) * s, -h * 0.18], [(-0.4 + i * 0.2) * s, -h / 2], [(-0.3 + i * 0.2) * s, -h / 2], [(-0.3 + i * 0.2) * s, -h * 0.18]], i % 2 ? '#fff8ec' : o.c);
    p.line(-s * 0.42, -h * 0.18, -s * 0.42, h / 2, INK, 5);
    p.line(s * 0.42, -h * 0.18, s * 0.42, h / 2, INK, 5);
    for (let i = 0; i < 4; i++) p.c(-s * 0.3 + i * s * 0.2, h * 0.22, s * 0.075, i % 2 ? o.c2 : o.c);
    if (o.variant) p.c(0, -h * 0.3, s * 0.06, o.c2);
    p.text(o.label, 0, h * 0.4, Math.min(16, s * 0.13));
  },
  lantern(p, o, s, h) {
    p.line(0, -h / 2, 0, -h * 0.34, INK, 3);
    p.e(0, 0, s * 0.42, h * 0.36, o.c);
    p.e(0, 0, s * 0.2, h * 0.36, o.c2);
    p.r(-s * 0.16, -h * 0.42, s * 0.32, h * 0.09, INK, 2);
    p.line(0, h * 0.36, 0, h / 2, o.c2, 4);
    if (o.variant) p.c(0, 0, s * 0.09, '#ffe9a3');
  },
  tree(p, o, s, h) {
    p.r(-s * 0.07, h * 0.08, s * 0.14, h * 0.42, '#7a4a2b', 3);
    p.c(-s * 0.22, -h * 0.12, s * 0.3, o.c);
    p.c(s * 0.22, -h * 0.12, s * 0.3, o.c);
    p.c(0, -h * 0.32, s * 0.34, o.c);
    for (const [x, y] of [[-0.2, -0.3], [0.16, -0.18], [0, -0.42], [0.28, -0.34]])
      p.c(x * s, y * h, s * 0.055, o.c2);
    if (o.variant) p.c(-s * 0.05, -h * 0.05, s * 0.07, o.c2);
  },
  lamp(p, o, s, h) {
    p.line(0, h / 2, 0, -h * 0.22, INK, 6);
    p.r(-s * 0.2, h * 0.42, s * 0.4, h * 0.08, INK, 3);
    p.poly([[-s * 0.3, -h * 0.2], [s * 0.3, -h * 0.2], [s * 0.18, -h * 0.44], [-s * 0.18, -h * 0.44]], o.variant ? o.c2 : '#ffe9a3');
    p.poly([[-s * 0.36, -h * 0.44], [0, -h / 2], [s * 0.36, -h * 0.44]], o.c);
    p.c(0, -h * 0.32, s * 0.09, o.c);
  },
  crate(p, o, s, h) {
    p.r(-s / 2, -h / 2, s, h, o.c, 3);
    p.line(-s / 2, -h / 2, s / 2, h / 2, INK, 3);
    p.line(s / 2, -h / 2, -s / 2, h / 2, INK, 3);
    p.r(-s * 0.34, -h * 0.16, s * 0.68, h * 0.32, '#fff8ec', 3);
    p.text(o.label, 0, 0, Math.min(14, s * 0.24), INK);
  },
  barrel(p, o, s, h) {
    p.e(0, 0, s * 0.42, h / 2, o.c);
    p.line(-s * 0.4, -h * 0.22, s * 0.4, -h * 0.22, o.c2, 6);
    p.line(-s * 0.42, h * 0.22, s * 0.42, h * 0.22, o.c2, 6);
    if (o.variant) p.c(0, 0, s * 0.1, o.c2);
  },
  sign(p, o, s, h) {
    p.line(0, h * 0.05, 0, h / 2, '#7a4a2b', 7);
    p.r(-s / 2, -h / 2, s, h * 0.58, o.c, 8);
    p.r(-s * 0.42, -h * 0.42, s * 0.84, h * 0.42, '#fff8ec', 6);
    p.text(o.label, 0, -h * 0.21, Math.min(20, (s * 0.78) / Math.max(1, (o.label ?? '').length * 0.66)), INK);
    if (o.variant) p.c(s * 0.34, -h * 0.4, s * 0.07, o.c2);
  },
  clock(p, o, s, h) {
    p.c(0, 0, s / 2, o.c);
    p.c(0, 0, s * 0.4, '#fff8ec');
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      p.c(Math.sin(a) * s * 0.33, -Math.cos(a) * s * 0.33, 2.4, INK);
    }
    const hour = (parseInt(o.label, 10) || 12) % 12;
    const a = (hour / 12) * Math.PI * 2;
    p.line(0, 0, Math.sin(a) * s * 0.24, -Math.cos(a) * s * 0.24, INK, 5);
    p.line(0, 0, s * 0.1, -s * 0.3, o.c2, 4);
    p.c(0, 0, 4, o.c2);
    if (o.variant) p.c(0, -s * 0.47, s * 0.06, o.c2);
  },
  books(p, o, s, h) {
    const n = Math.max(2, o.count + 2), w = s / n;
    for (let i = 0; i < n; i++) {
      const bh = h * (0.78 + ((i * 37) % 3) * 0.09);
      p.r(-s / 2 + i * w, h / 2 - bh, w * 0.88, bh, i % 2 ? o.c2 : o.c, 2);
      p.line(-s / 2 + i * w + 3, h / 2 - bh * 0.78, -s / 2 + (i + 1) * w - 5, h / 2 - bh * 0.78, '#fff8ec', 3);
    }
    if (o.variant) p.c(s * 0.3, -h * 0.42, s * 0.06, o.c);
  },
  jar(p, o, s, h) {
    p.r(-s * 0.36, -h * 0.3, s * 0.72, h * 0.8, o.c, 10);
    p.r(-s * 0.28, -h / 2, s * 0.56, h * 0.22, o.c2, 4);
    p.r(-s * 0.28, -h * 0.05, s * 0.56, h * 0.34, '#fff8ec', 4);
    p.text(o.label, 0, h * 0.12, Math.min(13, s * 0.3), INK);
    if (o.variant) p.c(0, -h * 0.2, s * 0.08, o.c2);
  },
  cake(p, o, s, h) {
    p.e(0, h * 0.48, s * 0.54, h * 0.09, '#fff8ec');
    p.r(-s * 0.46, h * 0.08, s * 0.92, h * 0.4, o.c, 6);
    p.r(-s * 0.34, -h * 0.22, s * 0.68, h * 0.32, o.c2, 6);
    for (let i = 0; i < o.count; i++) {
      const x = (i - (o.count - 1) / 2) * s * 0.24;
      p.line(x, -h * 0.22, x, -h * 0.4, '#fff8ec', 5);
      p.c(x, -h * 0.45, s * 0.045, '#f6d743');
    }
    for (let i = 0; i < 4; i++) p.c(-s * 0.3 + i * s * 0.2, h * 0.28, s * 0.05, '#fff8ec');
  },
  train(p, o, s, h) {
    p.r(-s / 2, -h * 0.28, s, h * 0.62, o.c, 14);
    p.r(-s / 2, h * 0.12, s, h * 0.22, o.c2, 6);
    for (let i = 0; i < 6; i++) p.r(-s * 0.44 + i * s * 0.15, -h * 0.16, s * 0.1, h * 0.24, o.variant && i === 2 ? o.c2 : '#dff3fb', 4);
    for (const x of [-0.38, -0.14, 0.14, 0.38]) p.c(x * s, h * 0.42, s * 0.055, INK);
    p.text(o.label, 0, h * 0.23, Math.min(18, s * 0.07));
  },
  telescope(p, o, s, h) {
    p.line(0, h * 0.05, -s * 0.34, h / 2, INK, 6);
    p.line(0, h * 0.05, s * 0.34, h / 2, INK, 6);
    p.line(0, h * 0.05, 0, h / 2, INK, 5);
    p.poly([[-s * 0.42, h * 0.18], [s * 0.3, -h * 0.34], [s * 0.42, -h * 0.2], [-s * 0.28, h * 0.3]], o.c);
    p.poly([[s * 0.3, -h * 0.34], [s * 0.48, -h * 0.42], [s * 0.42, -h * 0.2]], o.c2);
    p.c(-s * 0.36, h * 0.24, s * 0.06, o.c2);
    if (o.variant) p.c(s * 0.05, -h * 0.12, s * 0.06, '#ffe9a3');
  },
  plant(p, o, s, h) {
    p.poly([[-s * 0.3, h * 0.12], [s * 0.3, h * 0.12], [s * 0.22, h / 2], [-s * 0.22, h / 2]], o.c2);
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + (i - 2) * 0.5;
      p.e(Math.cos(a) * s * 0.26, h * 0.08 + Math.sin(a) * h * 0.3, s * 0.11, h * 0.2, o.c, a + Math.PI / 2);
    }
    if (o.variant) p.c(0, -h * 0.34, s * 0.08, o.c2);
  },
  pot(p, o, s, h) {
    p.poly([[-s * 0.42, -h * 0.18], [s * 0.42, -h * 0.18], [s * 0.3, h / 2], [-s * 0.3, h / 2]], o.c);
    p.r(-s * 0.48, -h * 0.34, s * 0.96, h * 0.18, o.c2, 4);
    p.c(0, -h * 0.44, s * 0.14, o.c2);
    p.line(-s * 0.3, h * 0.14, s * 0.3, h * 0.14, '#fff8ec', 4);
  },
  gear(p, o, s, h) {
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      p.r(Math.cos(a) * s * 0.4 - s * 0.09, Math.sin(a) * s * 0.4 - s * 0.09, s * 0.18, s * 0.18, o.c, 3);
    }
    p.c(0, 0, s * 0.42, o.c);
    p.c(0, 0, s * 0.2, '#fff8ec');
    p.text(o.label, 0, 0, s * 0.26, INK);
    if (o.variant) p.c(s * 0.3, -s * 0.3, s * 0.07, o.c2);
  },
  teapot(p, o, s, h) {
    p.e(0, h * 0.12, s * 0.36, h * 0.34, o.c);
    p.poly([[s * 0.3, h * 0.05], [s / 2, -h * 0.22], [s * 0.36, h * 0.3]], o.c);
    p.e(-s * 0.42, h * 0.08, s * 0.1, h * 0.2, null);
    p.c(0, -h * 0.3, s * 0.09, o.c2);
    p.r(-s * 0.2, -h * 0.28, s * 0.4, h * 0.1, o.c2, 4);
    if (o.variant) p.c(0, h * 0.12, s * 0.09, '#fff8ec');
  },
  fish(p, o, s, h) {
    p.e(0, 0, s * 0.38, h * 0.42, o.c);
    p.poly([[-s * 0.32, 0], [-s / 2, -h * 0.42], [-s / 2, h * 0.42]], o.c2);
    p.c(s * 0.2, -h * 0.12, s * 0.05, INK);
    p.line(s * 0.02, -h * 0.36, s * 0.02, h * 0.36, o.c2, 4);
    if (o.variant) p.c(-s * 0.12, h * 0.1, s * 0.06, '#fff8ec');
  },
  bird(p, o, s, h) {
    p.poly([[-s * 0.28, h * 0.02], [-s * 0.54, -h * 0.2], [-s * 0.5, h * 0.24]], o.c2); // tail
    p.e(0, h * 0.1, s * 0.36, h * 0.3, o.c, -0.25); // body
    p.c(s * 0.32, -h * 0.2, s * 0.19, o.c); // head
    p.poly([[s * 0.48, -h * 0.24], [s * 0.66, -h * 0.14], [s * 0.47, -h * 0.08]], '#f2a03d'); // beak
    p.c(s * 0.36, -h * 0.24, 3.4, INK);
    p.e(-s * 0.06, h * 0.06, s * 0.22, h * 0.17, o.c2, -0.55); // wing
    p.line(s * 0.05, h * 0.38, s * 0.05, h * 0.52, '#f2a03d', 3.5);
    p.line(s * 0.18, h * 0.36, s * 0.18, h * 0.52, '#f2a03d', 3.5);
    if (o.variant) p.c(s * 0.3, -h * 0.44, s * 0.08, o.c2);
  },
  cat(p, o, s, h) {
    p.e(0, h * 0.22, s * 0.34, h * 0.28, o.c);
    p.c(s * 0.18, -h * 0.18, s * 0.24, o.c);
    p.poly([[s * 0.02, -h * 0.36], [s * 0.06, -h * 0.54], [s * 0.18, -h * 0.4]], o.c);
    p.poly([[s * 0.24, -h * 0.4], [s * 0.38, -h * 0.54], [s * 0.4, -h * 0.34]], o.c);
    p.c(s * 0.1, -h * 0.2, 3.2, INK); p.c(s * 0.27, -h * 0.2, 3.2, INK);
    p.line(s * 0.14, -h * 0.1, s * 0.24, -h * 0.1, o.c2, 3);
    p.e(-s * 0.42, h * 0.05, s * 0.09, h * 0.26, o.c, 0.5);
    if (o.variant) p.c(s * 0.18, -h * 0.02, s * 0.07, o.c2);
  },
  chair(p, o, s, h) {
    p.r(-s * 0.34, -h / 2, s * 0.14, h * 0.62, o.c, 4);
    p.r(-s * 0.34, -h * 0.36, s * 0.62, h * 0.14, o.c2, 4);
    p.r(-s * 0.38, h * 0.08, s * 0.8, h * 0.13, o.c, 4);
    p.line(-s * 0.3, h * 0.2, -s * 0.3, h / 2, INK, 6);
    p.line(s * 0.34, h * 0.2, s * 0.34, h / 2, INK, 6);
    if (o.variant) p.c(0, -h * 0.29, s * 0.07, '#fff8ec');
  },
  umbrella(p, o, s, h) {
    p.poly([[-s / 2, -h * 0.05], [-s * 0.25, -h * 0.42], [0, -h / 2], [s * 0.25, -h * 0.42], [s / 2, -h * 0.05], [s * 0.25, -h * 0.16], [0, -h * 0.05], [-s * 0.25, -h * 0.16]], o.c);
    p.poly([[0, -h / 2], [s * 0.25, -h * 0.42], [s * 0.25, -h * 0.16], [0, -h * 0.05]], o.c2);
    p.line(0, -h * 0.05, 0, h * 0.38, INK, 5);
    p.e(s * 0.09, h * 0.4, s * 0.09, h * 0.1, null);
    if (o.variant) p.c(0, -h * 0.52, s * 0.06, o.c2);
  },
  flag(p, o, s, h) {
    p.line(-s * 0.34, -h / 2, -s * 0.34, h / 2, INK, 5);
    p.poly([[-s * 0.34, -h / 2], [s * 0.46, -h * 0.36], [-s * 0.34, -h * 0.14]], o.c);
    p.text(o.label, -s * 0.05, -h * 0.33, Math.min(16, s * 0.34));
    if (o.variant) p.c(-s * 0.34, -h * 0.54, s * 0.07, o.c2);
  },
  balloon(p, o, s, h) {
    p.e(0, -h * 0.18, s * 0.38, h * 0.32, o.c);
    p.poly([[-s * 0.08, h * 0.13], [s * 0.08, h * 0.13], [0, h * 0.24]], o.c2);
    p.line(0, h * 0.24, s * 0.08, h / 2, INK, 2.5);
    p.e(-s * 0.14, -h * 0.3, s * 0.09, h * 0.13, 'rgba(255,255,255,0.65)', 0.4);
    if (o.variant) p.c(s * 0.14, -h * 0.1, s * 0.08, o.c2);
  },
  bottle(p, o, s, h) {
    p.r(-s * 0.3, -h * 0.12, s * 0.6, h * 0.62, o.c, 8);
    p.r(-s * 0.13, -h / 2, s * 0.26, h * 0.4, o.c, 4);
    p.r(-s * 0.16, -h * 0.54, s * 0.32, h * 0.09, o.c2, 3);
    p.r(-s * 0.24, h * 0.08, s * 0.48, h * 0.26, '#fff8ec', 3);
    p.text(o.label, 0, h * 0.21, Math.min(11, s * 0.3), INK);
  },
  bread(p, o, s, h) {
    p.e(0, h * 0.05, s * 0.48, h * 0.42, o.c);
    for (let i = 0; i < 3; i++) p.line(-s * 0.24 + i * s * 0.24, -h * 0.28, -s * 0.12 + i * s * 0.24, -h * 0.05, o.c2, 5);
    if (o.variant) p.c(s * 0.3, h * 0.18, s * 0.06, o.c2);
  },
  mushroom(p, o, s, h) {
    p.r(-s * 0.14, h * 0.02, s * 0.28, h * 0.46, '#fff3e0', 6);
    p.poly([[-s / 2, h * 0.08], [-s * 0.3, -h * 0.42], [0, -h / 2], [s * 0.3, -h * 0.42], [s / 2, h * 0.08]], o.c);
    for (const [x, y] of [[-0.24, -0.18], [0.05, -0.3], [0.28, -0.12]]) p.c(x * s, y * h, s * 0.07, '#fff8ec');
    if (o.variant) p.c(-s * 0.05, -h * 0.05, s * 0.06, o.c2);
  },
  shell(p, o, s, h) {
    p.poly([[-s * 0.44, h * 0.3], [-s * 0.4, -h * 0.2], [0, -h / 2], [s * 0.4, -h * 0.2], [s * 0.44, h * 0.3], [0, h * 0.42]], o.c);
    for (let i = -2; i <= 2; i++) p.line(0, h * 0.38, i * s * 0.18, -h * 0.32, o.c2, 3.5);
    if (o.variant) p.c(0, h * 0.05, s * 0.08, '#fff8ec');
  },
  starfish(p, o, s, h) {
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i / 10) * Math.PI * 2, rad = i % 2 ? s * 0.22 : s / 2;
      pts.push([Math.cos(a) * rad, Math.sin(a) * rad]);
    }
    p.poly(pts, o.c);
    p.c(0, 0, s * 0.09, o.c2);
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + (i / 5) * Math.PI * 2;
      p.c(Math.cos(a) * s * 0.3, Math.sin(a) * s * 0.3, 3, '#fff8ec');
    }
  },
  crab(p, o, s, h) {
    p.e(0, h * 0.08, s * 0.34, h * 0.34, o.c);
    p.c(-s * 0.44, -h * 0.3, s * 0.15, o.c2);
    p.c(s * 0.44, -h * 0.3, s * 0.15, o.c2);
    for (const dir of [-1, 1]) for (let i = 0; i < 3; i++)
      p.line(dir * s * 0.3, h * (0.1 + i * 0.14), dir * s * 0.5, h * (0.3 + i * 0.16), o.c, 5);
    p.c(-s * 0.1, -h * 0.18, 3.5, INK); p.c(s * 0.1, -h * 0.18, 3.5, INK);
    if (o.variant) p.c(0, h * 0.1, s * 0.08, '#fff8ec');
  },
  anchor(p, o, s, h) {
    p.c(0, -h * 0.38, s * 0.13, null);
    p.line(0, -h * 0.25, 0, h * 0.36, o.c, 8);
    p.line(-s * 0.3, -h * 0.12, s * 0.3, -h * 0.12, o.c, 7);
    p.line(-s * 0.42, h * 0.02, -s * 0.42, h * 0.22, o.c, 7);
    p.line(s * 0.42, h * 0.02, s * 0.42, h * 0.22, o.c, 7);
    p.line(-s * 0.42, h * 0.22, 0, h * 0.44, o.c, 7);
    p.line(s * 0.42, h * 0.22, 0, h * 0.44, o.c, 7);
    p.poly([[-s * 0.42, -h * 0.06], [-s * 0.24, h * 0.06], [-s * 0.52, h * 0.14]], o.c2);
    p.poly([[s * 0.42, -h * 0.06], [s * 0.24, h * 0.06], [s * 0.52, h * 0.14]], o.c2);
  },
  wheel(p, o, s, h) {
    p.c(0, 0, s * 0.44, null);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      p.line(0, 0, Math.cos(a) * s * 0.52, Math.sin(a) * s * 0.52, o.c, 6);
      p.c(Math.cos(a) * s * 0.52, Math.sin(a) * s * 0.52, s * 0.05, o.c2);
    }
    p.c(0, 0, s * 0.16, o.c2);
    p.text(o.label, 0, 0, s * 0.2, '#fff8ec');
  },
  key(p, o, s, h) {
    p.c(-s * 0.3, 0, s * 0.19, null);
    p.line(-s * 0.12, 0, s * 0.46, 0, o.c, 9);
    p.line(s * 0.3, 0, s * 0.3, h * 0.34, o.c, 8);
    p.line(s * 0.46, 0, s * 0.46, h * 0.42, o.c, 8);
    p.c(-s * 0.3, 0, s * 0.07, o.c2);
    if (o.variant) p.c(s * 0.05, -h * 0.2, s * 0.06, o.c2);
  },
  hat(p, o, s, h) {
    p.e(0, h * 0.3, s / 2, h * 0.18, o.c);
    p.r(-s * 0.3, -h * 0.42, s * 0.6, h * 0.72, o.c, 8);
    p.r(-s * 0.3, h * 0.08, s * 0.6, h * 0.2, o.c2, 3);
    if (o.variant) p.c(s * 0.18, -h * 0.2, s * 0.07, '#ffe9a3');
  },
  globe(p, o, s, h) {
    p.c(0, -h * 0.08, s * 0.42, o.c);
    p.e(-s * 0.14, -h * 0.2, s * 0.18, h * 0.16, o.c2, 0.5);
    p.e(s * 0.18, h * 0.02, s * 0.14, h * 0.2, o.c2, -0.4);
    p.e(0, -h * 0.08, s * 0.2, s * 0.42, null);
    p.line(-s * 0.3, h * 0.42, s * 0.3, h * 0.42, INK, 7);
    p.line(0, h * 0.3, 0, h * 0.42, INK, 6);
    if (o.variant) p.c(s * 0.05, -h * 0.34, s * 0.06, '#ffe9a3');
  },
  candle(p, o, s, h) {
    p.r(-s * 0.2, -h * 0.12, s * 0.4, h * 0.62, o.c, 5);
    p.e(0, -h * 0.32, s * 0.11, h * 0.18, '#f6d743');
    p.e(0, -h * 0.28, s * 0.05, h * 0.1, '#f2a03d');
    p.line(-s * 0.2, h * 0.12, s * 0.2, h * 0.12, o.c2, 5);
    if (o.variant) p.c(0, h * 0.3, s * 0.07, o.c2);
  },
  pumpkin(p, o, s, h) {
    p.e(0, h * 0.06, s * 0.46, h * 0.42, o.c);
    p.e(0, h * 0.06, s * 0.24, h * 0.42, null);
    p.e(0, h * 0.06, s * 0.38, h * 0.42, null);
    p.r(-s * 0.06, -h * 0.52, s * 0.12, h * 0.2, o.c2, 3);
    if (o.variant) { p.c(-s * 0.16, 0, s * 0.06, INK); p.c(s * 0.16, 0, s * 0.06, INK); }
  },
  kite(p, o, s, h) {
    p.poly([[0, -h / 2], [s * 0.42, -h * 0.08], [0, h * 0.34], [-s * 0.42, -h * 0.08]], o.c);
    p.poly([[0, -h / 2], [s * 0.42, -h * 0.08], [0, -h * 0.08]], o.c2);
    p.poly([[0, h * 0.34], [-s * 0.42, -h * 0.08], [0, -h * 0.08]], '#fff8ec');
    p.line(0, -h / 2, 0, h * 0.34, INK, 2.5);
    p.line(0, h * 0.34, s * 0.18, h / 2, INK, 2.5);
    for (let i = 0; i < 3; i++) p.poly([[s * (0.05 + i * 0.05), h * (0.38 + i * 0.05)], [s * (0.2 + i * 0.05), h * (0.4 + i * 0.05)], [s * (0.1 + i * 0.05), h * (0.46 + i * 0.05)]], i % 2 ? o.c2 : o.c);
    p.text(o.label, 0, -h * 0.12, Math.min(15, s * 0.3));
    if (o.variant) p.c(0, h * 0.08, s * 0.07, o.c2);
  },
  snowman(p, o, s, h) {
    p.c(0, h * 0.28, s * 0.38, '#fff8ec');
    p.c(0, -h * 0.08, s * 0.29, '#fff8ec');
    p.c(0, -h * 0.38, s * 0.21, '#fff8ec');
    p.poly([[s * 0.08, -h * 0.38], [s * 0.44, -h * 0.32], [s * 0.08, -h * 0.3]], '#f2a03d');
    p.c(-s * 0.07, -h * 0.44, 3.2, INK); p.c(s * 0.05, -h * 0.44, 3.2, INK);
    p.r(-s * 0.2, -h * 0.58, s * 0.4, h * 0.07, o.c, 3);
    p.r(-s * 0.13, -h * 0.76, s * 0.26, h * 0.19, o.c, 4);
    p.line(-s * 0.24, -h * 0.12, -s * 0.52, -h * 0.34, '#7a4a2b', 5);
    p.line(s * 0.24, -h * 0.12, s * 0.52, -h * 0.3, '#7a4a2b', 5);
    p.r(-s * 0.2, -h * 0.22, s * 0.4, h * 0.09, o.c2, 4);
    for (let i = 0; i < Math.max(1, o.count); i++) p.c(0, h * (0.02 + i * 0.16), s * 0.045, INK);
    if (o.variant) p.c(s * 0.14, h * 0.3, s * 0.06, o.c2);
  },
  easel(p, o, s, h) {
    p.line(-s * 0.34, h / 2, -s * 0.1, -h / 2, '#7a4a2b', 7);
    p.line(s * 0.34, h / 2, s * 0.1, -h / 2, '#7a4a2b', 7);
    p.line(0, -h / 2, 0, h * 0.42, '#7a4a2b', 5);
    p.r(-s * 0.42, -h * 0.42, s * 0.84, h * 0.68, '#fff8ec', 4);
    p.c(-s * 0.2, -h * 0.24, s * 0.11, o.c);
    p.poly([[-s * 0.42, h * 0.26], [-s * 0.08, -h * 0.02], [s * 0.16, h * 0.26]], o.c2);
    p.poly([[s * 0.02, h * 0.26], [s * 0.26, h * 0.02], [s * 0.42, h * 0.26]], o.c);
    p.r(-s * 0.46, h * 0.26, s * 0.92, h * 0.07, '#7a4a2b', 3);
    p.text(o.label, 0, h * 0.4, Math.min(14, s * 0.2), INK);
    if (o.variant) p.c(s * 0.28, -h * 0.3, s * 0.06, o.c2);
  },
  beehive(p, o, s, h) {
    for (let i = 0; i < 4; i++) {
      const w = s * (0.44 - Math.abs(i - 1.6) * 0.09);
      p.e(0, h * (-0.32 + i * 0.21), w, h * 0.14, i % 2 ? o.c2 : o.c);
    }
    p.c(0, h * 0.22, s * 0.09, INK);
    for (let i = 0; i < Math.max(1, o.count); i++)
      p.e(s * (0.34 + (i % 2) * 0.14), -h * (0.3 - i * 0.18), s * 0.07, s * 0.05, '#f6d743');
    if (o.variant) p.c(-s * 0.2, -h * 0.1, s * 0.06, '#fff8ec');
  },
  guitar(p, o, s, h) {
    p.line(s * 0.12, -h * 0.12, s * 0.42, -h / 2, '#7a4a2b', 9);
    p.r(s * 0.34, -h * 0.56, s * 0.18, h * 0.14, o.c2, 4);
    p.c(-s * 0.08, h * 0.28, s * 0.34, o.c);
    p.c(s * 0.06, h * 0.02, s * 0.26, o.c);
    p.c(0, h * 0.14, s * 0.13, INK);
    p.line(-s * 0.2, h * 0.42, s * 0.3, -h * 0.42, '#fff8ec', 2);
    p.line(-s * 0.14, h * 0.46, s * 0.36, -h * 0.38, '#fff8ec', 2);
    if (o.variant) p.c(-s * 0.2, h * 0.34, s * 0.06, o.c2);
  },
  windmill(p, o, s, h) {
    p.poly([[-s * 0.3, h / 2], [-s * 0.16, -h * 0.18], [s * 0.16, -h * 0.18], [s * 0.3, h / 2]], '#fff8ec');
    p.poly([[-s * 0.24, -h * 0.18], [0, -h * 0.34], [s * 0.24, -h * 0.18]], o.c2);
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2 + 0.5;
      p.poly([[0, -h * 0.26], [Math.cos(a) * s * 0.52, -h * 0.26 + Math.sin(a) * s * 0.52],
        [Math.cos(a + 0.32) * s * 0.4, -h * 0.26 + Math.sin(a + 0.32) * s * 0.4]], o.c);
    }
    p.c(0, -h * 0.26, s * 0.08, o.c2);
    p.r(-s * 0.09, h * 0.24, s * 0.18, h * 0.26, INK, 6);
    p.r(-s * 0.24, h * 0.02, s * 0.15, h * 0.13, o.variant ? o.c2 : '#ffe9a3', 2);
    p.text(o.label, s * 0.16, h * 0.1, Math.min(15, s * 0.24), INK);
  },
  tent(p, o, s, h) {
    p.poly([[-s / 2, h / 2], [0, -h / 2], [s / 2, h / 2]], o.c);
    p.poly([[0, -h / 2], [s / 2, h / 2], [s * 0.14, h / 2]], o.c2);
    p.poly([[-s * 0.16, h / 2], [0, -h * 0.08], [s * 0.16, h / 2]], INK);
    p.line(0, -h / 2, 0, -h * 0.66, INK, 4);
    p.poly([[0, -h * 0.66], [s * 0.3, -h * 0.58], [0, -h * 0.5]], o.c2);
    p.text(o.label, -s * 0.26, h * 0.28, Math.min(14, s * 0.2));
    if (o.variant) p.c(s * 0.3, h * 0.18, s * 0.06, '#fff8ec');
  },
  campfire(p, o, s, h) {
    for (let i = 0; i < Math.max(2, o.count + 1); i++) {
      const a = (i / Math.max(2, o.count + 1)) * Math.PI;
      p.line(Math.cos(a) * s * 0.42, h * 0.42, -Math.cos(a) * s * 0.1, h * 0.18, '#7a4a2b', 8);
    }
    p.poly([[-s * 0.3, h * 0.3], [0, -h / 2], [s * 0.3, h * 0.3], [s * 0.12, h * 0.12], [0, h * 0.3], [-s * 0.12, h * 0.08]], o.c);
    p.poly([[-s * 0.16, h * 0.3], [0, -h * 0.18], [s * 0.16, h * 0.3]], '#f6d743');
    p.c(-s * 0.36, -h * 0.28, s * 0.05, o.c2); p.c(s * 0.3, -h * 0.4, s * 0.04, o.c2);
    if (o.variant) p.c(0, -h * 0.34, s * 0.06, '#fff8ec');
  },
};

function badge(p, o, s, h) {
  const x = s * 0.4, y = -h * 0.4, r = Math.max(11, s * 0.17);
  if (o.badge === 'star') {
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i / 10) * Math.PI * 2, rad = i % 2 ? r * 0.45 : r;
      pts.push([x + Math.cos(a) * rad, y + Math.sin(a) * rad]);
    }
    p.poly(pts, '#f6d743');
  } else if (o.badge === 'heart') {
    p.c(x - r * 0.42, y - r * 0.2, r * 0.52, '#ef476f');
    p.c(x + r * 0.42, y - r * 0.2, r * 0.52, '#ef476f');
    p.poly([[x - r * 0.88, y - r * 0.05], [x + r * 0.88, y - r * 0.05], [x, y + r]], '#ef476f');
  } else if (o.badge === 'ring') {
    p.c(x, y, r * 0.8, null);
    p.c(x, y, r * 0.42, '#f6d743');
  } else if (o.badge === 'cross') {
    p.r(x - r * 0.28, y - r, r * 0.56, r * 2, '#e4572e', 3);
    p.r(x - r, y - r * 0.28, r * 2, r * 0.56, '#e4572e', 3);
  }
}

function patternOverlay(ctx, o, s, h) {
  ctx.save();
  ctx.beginPath(); ctx.ellipse(0, 0, s * 0.46, h * 0.46, 0, 0, Math.PI * 2); ctx.clip();
  ctx.globalAlpha = 0.5; ctx.fillStyle = o.c2; ctx.strokeStyle = o.c2;
  if (o.pattern === 'stripes') {
    ctx.lineWidth = Math.max(5, s * 0.1);
    for (let x = -s; x < s; x += s * 0.26) {
      ctx.beginPath(); ctx.moveTo(x, h / 2); ctx.lineTo(x + h * 0.5, -h / 2); ctx.stroke();
    }
  } else if (o.pattern === 'spots') {
    for (const [x, y] of [[-0.26, -0.2], [0.1, -0.32], [0.3, 0.05], [-0.08, 0.14], [-0.34, 0.26], [0.22, 0.34]])
      { ctx.beginPath(); ctx.arc(x * s, y * h, s * 0.085, 0, Math.PI * 2); ctx.fill(); }
  } else if (o.pattern === 'checks') {
    const step = s * 0.24;
    for (let i = -3; i < 3; i++) for (let j = -3; j < 3; j++)
      if ((i + j) % 2 === 0) ctx.fillRect(i * step, j * step, step, step);
  }
  ctx.restore();
}

// Draw one object instance at its panel position. t = seconds, for gentle
// idle motion shared identically by both panels (bobbing boats, flicker).
export function drawObject(ctx, o, t = 0) {
  if (o.hidden) return;
  const s = o.s, h = s * (KINDS[o.kind]?.ratio ?? 1);
  const bob = (o.kind === 'boat' || o.kind === 'balloon' || o.kind === 'bird')
    ? Math.sin(t * 1.6 + o.x * 0.05) * 2.5 : 0;
  ctx.save();
  ctx.translate(o.x, o.y + bob);
  ctx.globalAlpha = o.alpha;
  if (o.glow) {
    const g = ctx.createRadialGradient(0, 0, 4, 0, 0, s * 0.85);
    g.addColorStop(0, 'rgba(255,233,163,0.85)'); g.addColorStop(1, 'rgba(255,233,163,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, s * 0.85, 0, Math.PI * 2); ctx.fill();
  }
  if (o.shadow !== 0) { // ground shadow; the forger can flip or erase it
    ctx.fillStyle = 'rgba(20,26,38,0.28)';
    ctx.beginPath();
    ctx.ellipse(o.shadow * s * 0.22, h * 0.52, s * 0.42, Math.max(5, h * 0.09), 0, 0, Math.PI * 2);
    ctx.fill();
  }
  const copies = o.twin ? [0, s * 0.72] : [0];
  for (const dx of copies) {
    ctx.save();
    ctx.translate(dx, 0);
    ctx.rotate(o.rot);
    if (o.flip) ctx.scale(-1, 1);
    const p = pen(ctx, o);
    if (GROUP.has(o.kind) && o.count > 1) {
      const unit = s * [0, 1, 0.66, 0.54, 0.46][Math.min(4, o.count)];
      for (let i = 0; i < o.count; i++) {
        ctx.save();
        ctx.translate((i - (o.count - 1) / 2) * unit * 0.92, (i % 2) * 4 - 2);
        DRAW[o.kind](p, { ...o, count: 1, label: i === Math.floor(o.count / 2) ? o.label : null }, unit, unit * (KINDS[o.kind].ratio));
        ctx.restore();
      }
    } else {
      DRAW[o.kind](p, o, s, h);
    }
    if (o.pattern) patternOverlay(ctx, o, s, h);
    if (o.frame) {
      ctx.setLineDash(o.frame === 'dashed' ? [9, 7] : []);
      ctx.lineWidth = 4; ctx.strokeStyle = o.c2;
      ctx.beginPath(); ctx.roundRect(-s * 0.58, -h * 0.58, s * 1.16, h * 1.16, 10); ctx.stroke();
      ctx.setLineDash([]);
    }
    if (o.underline) {
      ctx.fillStyle = o.c2;
      ctx.beginPath(); ctx.roundRect(-s * 0.5, h * 0.56, s, Math.max(6, s * 0.1), 4); ctx.fill();
    }
    if (o.badge) badge(p, o, s, h);
    ctx.restore();
  }
  ctx.restore();
}
