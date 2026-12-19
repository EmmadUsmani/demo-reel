import { loadFootage, type Footage } from '@engine/assets';
import { backdrop, roundRect } from '@engine/draw';
import { C, font, shadow } from '@engine/palette';
import { type Frame } from '@engine/scene';
import { ease, prog } from '@engine/util';
import { mono, Narrated } from '../kit';

const steps = [
  ['new', 'Create a guest', 'box new demo-reel'],
  ['guest', 'Connect to it', 'box ssh demo-reel'],
  ['open', 'Visit the server', 'box open demo-reel 8000'],
] as const;

export default class Session extends Narrated {
  protected readonly ids = ['session1', 'session2', 'session3'];
  private footage!: Footage;
  protected async setup() { this.footage = await loadFootage('homebox'); }

  render({ ambient, lt }: Frame) {
    const g = this.g;
    backdrop(g, ambient);
    g.fillStyle = C.accent700;
    g.font = font('text', 28, 700);
    g.fillText('THE COMMAND LINE', 120, 100);
    g.font = font('display', 82);
    g.fillStyle = C.ink;
    g.fillText('From a fresh VM to a running app', 120, 210);

    steps.forEach(([shot, label, command], i) => {
      const id = this.ids[i]!;
      const enter = prog(lt, this.T(id) - 0.32, this.T(id) + 0.32, ease.inOutQuart);
      const exit = i === steps.length - 1 ? 0 : prog(lt, this.E(id) - 0.32, this.E(id) + 0.32, ease.inOutQuart);
      const active = enter - exit;
      const y = 390 + i * 200;
      g.save();
      g.globalAlpha = 0.43 + 0.57 * active;
      g.fillStyle = C.accent700;
      g.font = font('text', 32, 600);
      g.fillText(label, 120, y);
      g.font = mono(36, 500);
      g.fillStyle = C.ink;
      g.fillText(command, 120, y + 64);
      g.restore();

      if (active <= 0) return;
      // Crop from the measured command row, keeping the live output or usage lines.
      const plate = this.footage.shots[shot]!;
      const origin = plate.boxes.command!;
      const scale = this.footage.dpr;
      g.save();
      g.globalAlpha = active;
      g.translate(782, 418 + (1 - active) * 16);
      g.fillStyle = C.gray600;
      g.font = font('text', 28, 500);
      g.fillText(shot === 'guest' ? 'Ubuntu guest  /  SSH response' : 'CLI help  /  excerpt', 0, -34);
      g.save();
      g.shadowColor = shadow(0.14); g.shadowBlur = 38; g.shadowOffsetY = 14;
      roundRect(g, 0, 0, 1018, 371, 26);
      g.fillStyle = C.ink;
      g.fill();
      g.restore();
      roundRect(g, 0, 0, 1018, 371, 26);
      g.clip();
      const zoom = 1.94 + 0.055 * prog(lt, this.T(id), this.E(id), ease.inOutQuart);
      g.drawImage(plate.image, (origin.x - 30) * scale, (origin.y - 30) * scale,
        1018 * scale / zoom, 371 * scale / zoom, 0, 0, 1018, 371);
      g.restore();
    });
  }
}
