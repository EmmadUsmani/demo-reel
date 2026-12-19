import { backdrop, roundRect } from '@engine/draw';
import { C, withAlpha } from '@engine/palette';
import type { Frame } from '@engine/scene';
import { ease, prog } from '@engine/util';
import { text, type G, type Pt } from './kit';

export const teal = '#087769';
export const indigo = '#4B4E9D';
export const amber = '#925410';

export function reveal(g: G, progress: number, paint: () => void) {
  if (progress <= 0) return;
  const settled = ease.outCubic(progress);
  g.save();
  g.globalAlpha *= settled;
  g.translate(0, (1 - settled) * 22);
  paint();
  g.restore();
}

export function chapter(g: G, frame: Frame, eyebrow: string, title: string) {
  backdrop(g, frame.ambient);
  reveal(g, prog(frame.lt, 0.05, 0.8), () => {
    text(g, eyebrow.toUpperCase(), 120, 100, { px: 28, weight: 700, spacing: 3, color: teal });
    text(g, title, 120, 210, { px: 82, family: 'display', color: C.ink });
  });
}

export function keynote(g: G, label: string, x: number, y: number, color: string, align: CanvasTextAlign = 'left') {
  text(g, label, x, y, { px: 26, weight: 700, spacing: 2, color, align });
}

export function plate(g: G, x: number, y: number, w: number, h: number, color: string, dashed = false) {
  g.save();
  roundRect(g, x, y, w, h, 28);
  g.fillStyle = C.paper;
  g.fill();
  g.fillStyle = withAlpha(color, 0.055);
  g.fill();
  g.strokeStyle = withAlpha(color, 0.43);
  g.lineWidth = 2;
  if (dashed) g.setLineDash([9, 8]);
  g.stroke();
  g.restore();
}

export function line(g: G, points: Pt[], color: string, width = 2) {
  const [first, ...rest] = points;
  if (!first) return;
  g.save();
  g.beginPath();
  g.moveTo(...first);
  rest.forEach(point => g.lineTo(...point));
  g.strokeStyle = color;
  g.lineWidth = width;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  g.stroke();
  g.restore();
}

export function dot(g: G, x: number, y: number, radius: number, color: string) {
  g.beginPath();
  g.arc(x, y, radius, 0, Math.PI * 2);
  g.fillStyle = color;
  g.fill();
}

type Icon = 'laptop' | 'terminal' | 'folder' | 'pulse' | 'code' | 'server' | 'agent' | 'disk' | 'key' | 'memory' | 'chip' | 'phone' | 'box' | 'tiles' | 'display' | 'package';

const paths: Record<Icon, (g: G, c: string) => void> = {
  laptop(g, c) {
    g.strokeRect(11, 10, 42, 33);
    line(g, [[11, 43], [4, 54], [60, 54], [53, 43]], c, 3);
    line(g, [[25, 48], [39, 48]], c, 3);
  },
  terminal(g, c) {
    line(g, [[13, 18], [27, 32], [13, 46]], c, 4);
    line(g, [[33, 46], [53, 46]], c, 4);
  },
  folder(g, c) {
    line(g, [[7, 50], [7, 16], [26, 16], [34, 23], [57, 23], [57, 50], [7, 50]], c, 3);
    line(g, [[7, 29], [57, 29]], c, 3);
  },
  pulse(g, c) {
    line(g, [[4, 35], [17, 35], [25, 17], [35, 49], [43, 29], [48, 35], [60, 35]], c, 4);
  },
  code(g, c) {
    line(g, [[21, 19], [7, 32], [21, 45]], c, 3);
    line(g, [[43, 19], [57, 32], [43, 45]], c, 3);
    line(g, [[36, 13], [28, 51]], c, 3);
  },
  server(g, c) {
    [12, 36].forEach(y => {
      roundRect(g, 6, y, 52, 17, 4);
      g.stroke();
      dot(g, 15, y + 8.5, 2.6, c);
      line(g, [[26, y + 8.5], [49, y + 8.5]], c, 2);
    });
  },
  agent(g, c) {
    line(g, [[32, 5], [37, 24], [56, 32], [37, 38], [32, 57], [26, 38], [7, 32], [26, 24], [32, 5]], c, 3);
    dot(g, 52, 13, 3, c);
  },
  disk(g) {
    g.beginPath();
    g.ellipse(32, 15, 24, 9, 0, 0, Math.PI * 2);
    g.moveTo(8, 15);
    g.lineTo(8, 48);
    g.ellipse(32, 48, 24, 9, 0, Math.PI, 0, true);
    g.lineTo(56, 15);
    g.moveTo(8, 32);
    g.ellipse(32, 32, 24, 9, 0, Math.PI, 0, true);
    g.stroke();
  },
  key(g, c) {
    g.beginPath();
    g.arc(20, 23, 11, 0, Math.PI * 2);
    g.stroke();
    line(g, [[28, 31], [51, 54], [58, 47]], c, 3);
    line(g, [[43, 46], [50, 39]], c, 3);
  },
  memory(g, c) {
    g.strokeRect(5, 20, 54, 24);
    [12, 23, 34, 45].forEach(x => g.fillRect(x, 26, 7, 10));
    line(g, [[11, 49], [53, 49]], c, 3);
  },
  chip(g, c) {
    g.strokeRect(12, 12, 40, 40);
    g.strokeRect(22, 22, 20, 20);
    [20, 32, 44].forEach(o => {
      line(g, [[o, 5], [o, 12]], c);
      line(g, [[o, 52], [o, 59]], c);
      line(g, [[5, o], [12, o]], c);
      line(g, [[52, o], [59, o]], c);
    });
  },
  phone(g, c) {
    roundRect(g, 17, 4, 30, 56, 6);
    g.stroke();
    line(g, [[28, 52], [36, 52]], c, 3);
    line(g, [[26, 21], [32, 27], [26, 33]], c, 2);
    line(g, [[34, 33], [39, 33]], c, 2);
  },
  box(g, c) {
    line(g, [[32, 4], [57, 18], [57, 46], [32, 60], [7, 46], [7, 18], [32, 4]], c, 3);
    line(g, [[7, 18], [32, 32], [57, 18]], c, 3);
    line(g, [[32, 32], [32, 60]], c, 3);
  },
  tiles(g) {
    [9, 35].forEach(x => [9, 35].forEach(y => g.strokeRect(x, y, 20, 20)));
  },
  display(g, c) {
    g.strokeRect(7, 9, 50, 35);
    line(g, [[32, 44], [32, 55]], c, 3);
    line(g, [[20, 55], [44, 55]], c, 3);
  },
  package(g, c) {
    g.strokeRect(8, 13, 48, 39);
    line(g, [[8, 23], [56, 23]], c, 3);
    line(g, [[27, 32], [37, 32]], c, 3);
  },
};

export function icon(g: G, name: Icon, x: number, y: number, size: number, color: string) {
  g.save();
  g.translate(x - size / 2, y - size / 2);
  g.scale(size / 64, size / 64);
  g.lineWidth = 3;
  g.strokeStyle = color;
  g.fillStyle = color;
  g.lineJoin = 'round';
  paths[name](g, color);
  g.restore();
}

export function medallion(g: G, name: Icon, x: number, y: number, radius: number, color: string) {
  dot(g, x, y, radius, withAlpha(color, 0.09));
  g.strokeStyle = withAlpha(color, 0.27);
  g.lineWidth = 2;
  g.stroke();
  icon(g, name, x, y, radius * 1.03, color);
}
