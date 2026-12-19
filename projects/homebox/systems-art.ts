import { roundRect } from '@engine/draw';
import { clamp, ease, prog } from '@engine/util';
import { along, text, type G, type Pt } from './kit';

export const ink = '#101828';
export const muted = '#475569';
export const host = { ink: '#384982', line: '#6075B2', wash: '#EDF1FC' };
export const guest = { ink: '#087769', line: '#3D9B8A', wash: '#E8F6F1' };
export const caution = { ink: '#87510E', line: '#BC791F', wash: '#FFF3DF' };

export function chapter(g: G, eyebrow: string, title: string, t: number) {
  reveal(g, prog(t, 0, 0.62), () => {
    text(g, eyebrow, 120, 100, { px: 28, weight: 700, color: guest.ink, spacing: 2.8 });
    text(g, title, 120, 210, { px: 82, family: 'display', color: ink });
  });
}

export function reveal(g: G, p: number, paint: () => void, rise = 14) {
  if (p <= 0) return;
  const k = ease.outCubic(clamp(p));
  g.save();
  g.globalAlpha *= k;
  g.translate(0, (1 - k) * rise);
  paint();
  g.restore();
}

export function surface(g: G, x: number, y: number, w: number, h: number, fill: string, line: string, r = 24) {
  roundRect(g, x, y, w, h, r);
  g.fillStyle = fill;
  g.fill();
  g.lineWidth = 2;
  g.strokeStyle = line;
  g.stroke();
}

export function rule(g: G, x: number, y: number, end: number, color = '#CBD5E4') {
  g.fillStyle = color;
  g.fillRect(x, y, end - x, 2);
}

export function trace(g: G, points: Pt[], color: string, p: number, time: number, arrow = true) {
  if (p <= 0) return;
  let length = 0;
  for (let index = 1; index < points.length; index++) {
    const start = points[index - 1]!;
    const end = points[index]!;
    length += Math.hypot(end[0] - start[0], end[1] - start[1]);
  }
  const shown = length * ease.inOutCubic(clamp(p));
  const [x, y, angle] = along(points, shown);
  g.save();
  g.globalAlpha *= clamp(p * 3);
  g.strokeStyle = color;
  g.lineWidth = 3;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  g.beginPath();
  g.moveTo(...points[0]!);
  let left = shown;
  for (let index = 1; index < points.length; index++) {
    const from = points[index - 1]!;
    const to = points[index]!;
    left -= Math.hypot(to[0] - from[0], to[1] - from[1]);
    if (left <= 0) break;
    g.lineTo(...to);
  }
  g.lineTo(x, y);
  g.stroke();
  if (arrow) {
    g.save();
    g.translate(x, y);
    g.rotate(angle);
    g.beginPath();
    g.moveTo(-11, -7);
    g.lineTo(0, 0);
    g.lineTo(-11, 7);
    g.stroke();
    g.restore();
  }
  const distance = ((time * 155) % length + length) % length;
  if (distance < shown) {
    const [px, py] = along(points, distance);
    g.globalAlpha *= clamp(Math.min(distance, shown - distance) / 28);
    g.fillStyle = color;
    g.shadowColor = color;
    g.shadowBlur = 16;
    g.beginPath();
    g.arc(px, py, 6, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
}

export const marks = {
  terminal: [[5, 9, 15, 17, 5, 25], [19, 27, 31, 27]],
  window: [[3, 6, 33, 6, 33, 30, 3, 30, 3, 6], [3, 13, 33, 13], [9, 10, 11, 10]],
  chip: [[8, 8, 28, 8, 28, 28, 8, 28, 8, 8], [14, 8, 14, 2], [22, 8, 22, 2], [14, 28, 14, 34], [22, 28, 22, 34], [8, 14, 2, 14], [8, 22, 2, 22], [28, 14, 34, 14], [28, 22, 34, 22]],
  folder: [[3, 31, 3, 7, 13, 7, 18, 12, 33, 12, 33, 31, 3, 31]],
  disk: [[3, 5, 33, 5, 33, 31, 3, 31, 3, 5], [3, 22, 33, 22], [8, 27, 10, 27], [14, 27, 16, 27]],
  key: [[15, 9, 9, 9, 5, 13, 5, 19, 9, 23, 15, 23, 19, 19, 19, 13, 15, 9], [19, 16, 33, 16, 33, 21], [27, 16, 27, 21]],
  gate: [[4, 6, 4, 30], [12, 10, 12, 26], [24, 10, 24, 26], [32, 6, 32, 30], [12, 18, 24, 18]],
  network: [[3, 4, 33, 4, 33, 32, 3, 32, 3, 4], [3, 14, 33, 14], [3, 22, 33, 22], [12, 4, 12, 32], [24, 4, 24, 32]],
};

export function mark(g: G, name: keyof typeof marks, x: number, y: number, color: string, size = 36) {
  g.save();
  g.translate(x, y);
  g.scale(size / 36, size / 36);
  g.strokeStyle = color;
  g.lineWidth = 2;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  for (const path of marks[name]) {
    g.beginPath();
    g.moveTo(path[0]!, path[1]!);
    for (let index = 2; index < path.length; index += 2) g.lineTo(path[index]!, path[index + 1]!);
    g.stroke();
  }
  g.restore();
}
