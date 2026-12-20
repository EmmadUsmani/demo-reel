import type { Footage } from '@engine/assets';
import { backdrop, roundRect } from '@engine/draw';
import { C, shadow } from '@engine/palette';
import type { Frame } from '@engine/scene';
import { ease, lerp, prog } from '@engine/util';
import { text, type G } from './kit';

export type Crop = readonly [x: number, y: number, width: number, height: number];

export function closeup(from: Crop, to: Crop, t: number, start: number, end: number): Crop {
  const k = prog(t, start, end, ease.inOutQuart);
  return [lerp(from[0], to[0], k), lerp(from[1], to[1], k), lerp(from[2], to[2], k), lerp(from[3], to[3], k)];
}

export function heading(g: G, f: Frame, section: string, title: string, note = '') {
  backdrop(g, f.ambient);
  text(g, section, 96, 66, { px: 28, weight: 700, color: C.accent700 });
  text(g, title, 96, 149, { family: 'display', px: 72 });
  if (note) text(g, note, 1824, 1038, { px: 28, weight: 600, color: C.gray700, align: 'right' });
}

export function capture(g: G, image: ImageBitmap, dpr: number, crop: Crop, terminal = false) {
  const [sx, sy, w, h] = crop;
  const inset = terminal ? 38 : 0;
  const scale = Math.min((1728 - 2 * inset) / w, (826 - 2 * inset) / h);
  const width = w * scale + 2 * inset;
  const height = h * scale + 2 * inset;
  const x = (1920 - width) / 2;
  const y = 171 + (826 - height) / 2;
  g.save();
  g.shadowColor = shadow(0.19);
  g.shadowBlur = 44;
  g.shadowOffsetY = 12;
  roundRect(g, x, y, width, height, 20);
  g.fillStyle = terminal ? '#0d1014' : '#14171f';
  g.fill();
  g.restore();

  g.save();
  roundRect(g, x, y, width, height, 20);
  g.clip();
  g.drawImage(image, sx * dpr, sy * dpr, w * dpr, h * dpr, x + inset, y + inset, w * scale, h * scale);
  g.restore();
}

export function shot(g: G, footage: Footage, id: string, crop: Crop) {
  capture(g, footage.shots[id]!.image, footage.dpr, crop);
}
