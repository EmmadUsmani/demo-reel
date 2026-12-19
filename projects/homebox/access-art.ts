import { backdrop, roundRect } from '@engine/draw';
import { C, withAlpha } from '@engine/palette';
import type { Frame } from '@engine/scene';
import { ease, prog } from '@engine/util';
import { along, text, type G, type Pt } from './kit';

export const TEAL = '#087769';
export const INDIGO = '#4B45A7';
export const AMBER = '#9A5A14';

export function introduction(g: G, f: Frame, chapter: string, title: string) {
  backdrop(g, f.ambient);
  appear(g, f.lt, 0, () => {
    text(g, chapter.toUpperCase(), 120, 100, { px: 28, weight: 700, color: TEAL, spacing: 3 });
    text(g, title, 120, 210, { px: 82, family: 'display', color: C.ink });
  });
}

export function appear(g: G, time: number, start: number, draw: () => void, opacity = 1) {
  const reveal = prog(time, start, start + 0.65, ease.outCubic);
  if (reveal <= 0 || opacity <= 0) return;
  g.save();
  g.globalAlpha *= reveal * opacity;
  g.translate(0, 14 * (1 - reveal));
  draw();
  g.restore();
}

export function plate(g: G, x: number, y: number, w: number, h: number, color: string, filled = true) {
  g.save();
  roundRect(g, x, y, w, h, 24);
  g.fillStyle = filled ? '#FFFFFF' : withAlpha(color, 0.045);
  g.fill();
  g.strokeStyle = withAlpha(color, filled ? 0.28 : 0.37);
  g.lineWidth = 2;
  g.stroke();
  g.restore();
}

export function stroke(g: G, points: Pt[], color: string, width = 3) {
  g.save();
  g.strokeStyle = color;
  g.lineWidth = width;
  g.lineJoin = 'round';
  g.lineCap = 'round';
  g.beginPath();
  points.forEach(([x, y], index) => index === 0 ? g.moveTo(x, y) : g.lineTo(x, y));
  g.stroke();
  g.restore();
}

export function dot(g: G, x: number, y: number, radius: number, color: string) {
  g.beginPath();
  g.arc(x, y, radius, 0, 2 * Math.PI);
  g.fillStyle = color;
  g.fill();
}

export function route(
  g: G, f: Frame, start: number, points: Pt[], color: string,
  { pulse = true, opacity = 1, arrow = true }: { pulse?: boolean; opacity?: number; arrow?: boolean } = {},
) {
  const reveal = prog(f.lt, start, start + 0.8, ease.inOutCubic);
  if (reveal <= 0 || opacity <= 0) return;
  const distances = [0];
  for (let index = 1; index < points.length; index++) {
    const [x, y] = points[index]!;
    const [lastX, lastY] = points[index - 1]!;
    distances.push(distances[index - 1]! + Math.hypot(x - lastX, y - lastY));
  }
  const length = distances.at(-1)!;
  const [x, y, direction] = along(points, length * reveal);
  const visible = points.filter((_, index) => distances[index]! < length * reveal);
  g.save();
  g.globalAlpha *= opacity;
  stroke(g, [...visible, [x, y]], withAlpha(color, 0.42), 4);
  if (arrow) {
    const arrowSize = Math.min(14, reveal * length / 3);
    const wing = (angle: number): Pt => [x - arrowSize * Math.cos(direction + angle), y - arrowSize * Math.sin(direction + angle)];
    stroke(g, [wing(-0.55), [x, y], wing(0.55)], color, 3);
  }
  if (pulse && reveal === 1) {
    const elapsed = f.ambient - (f.t - f.lt) - start - 0.8;
    const cycle = Math.max(2.3, length / 315 + 0.55);
    const fraction = Math.max(0, elapsed) % cycle / (cycle - 0.4);
    const alpha = Math.min(1, fraction * 8, (1 - fraction) * 8);
    if (alpha > 0) {
      const [packetX, packetY] = along(points, length * fraction);
      dot(g, packetX, packetY, 15, withAlpha(color, alpha * 0.13));
      dot(g, packetX, packetY, 6, withAlpha(color, alpha));
    }
  }
  g.restore();
}

type Symbol = 'laptop' | 'server' | 'key' | 'check' | 'cross' | 'display' | 'branch' | 'lock' | 'globe';

export function symbol(g: G, name: Symbol, x: number, y: number, size: number, color: string) {
  g.save();
  g.translate(x, y);
  g.scale(size / 64, size / 64);
  g.strokeStyle = color;
  g.lineWidth = 3;
  g.lineCap = 'round';
  const box = (x: number, y: number, w: number, h: number) => {
    roundRect(g, x, y, w, h, 4);
    g.stroke();
  };
  const line = (...points: Pt[]) => stroke(g, points, color);
  const circle = (x: number, y: number, radius: number) => {
    g.beginPath();
    g.arc(x, y, radius, 0, 2 * Math.PI);
    g.stroke();
  };
  switch (name) {
    case 'laptop':
      box(-24, -20, 48, 33);
      line([-31, 20], [31, 20]);
      break;
    case 'server':
      box(-23, -21, 46, 18);
      box(-23, 3, 46, 18);
      dot(g, -13, -12, 2.7, color);
      dot(g, -13, 12, 2.7, color);
      line([2, -12], [13, -12]);
      line([2, 12], [13, 12]);
      break;
    case 'key':
      circle(-13, -1, 11);
      line([-2, -1], [24, -1], [24, 8]);
      line([13, -1], [13, 6]);
      break;
    case 'check':
      line([-17, 0], [-5, 13], [19, -13]);
      break;
    case 'cross':
      line([-13, -13], [13, 13]);
      line([13, -13], [-13, 13]);
      break;
    case 'display':
      box(-25, -21, 50, 33);
      line([0, 12], [0, 22]);
      line([-12, 23], [12, 23]);
      break;
    case 'branch':
      line([-14, -12], [-14, 12]);
      line([15, -12], [15, -3], [6, 4], [-14, 4]);
      circle(-14, -19, 6);
      circle(-14, 19, 6);
      circle(15, -19, 6);
      break;
    case 'lock':
      box(-18, -1, 36, 25);
      g.beginPath();
      g.arc(0, -1, 11, Math.PI, 0);
      g.stroke();
      line([0, 10], [0, 15]);
      break;
    case 'globe':
      circle(0, 0, 23);
      g.beginPath();
      g.ellipse(0, 0, 10, 23, 0, 0, 2 * Math.PI);
      g.stroke();
      line([-22, 0], [22, 0]);
      break;
  }
  g.restore();
}

export function marker(g: G, name: Symbol, x: number, y: number, color: string, size = 68) {
  dot(g, x, y, size / 2, withAlpha(color, 0.1));
  symbol(g, name, x, y, size * 0.65, color);
}

export function label(g: G, value: string, x: number, y: number, color = C.ink, align: CanvasTextAlign = 'left') {
  text(g, value, x, y, { px: 31, weight: 600, color, align });
}

export function detail(g: G, value: string, x: number, y: number, color = C.gray600, align: CanvasTextAlign = 'left') {
  text(g, value, x, y, { px: 26, color, align });
}
