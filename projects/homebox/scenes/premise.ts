import type { Frame } from '@engine/scene';
import { ease, prog } from '@engine/util';
import { C, withAlpha } from '@engine/palette';
import { edge, Narrated, text } from '../kit';
import { chapter, icon, indigo, keynote, line, medallion, plate, reveal, teal } from '../product-art';

const tools = [
  { icon: 'server', label: 'Docker' },
  { icon: 'display', label: 'Playwright' },
  { icon: 'code', label: 'Claude Code, Codex' },
] as const;

export default class Premise extends Narrated {
  protected readonly ids = ['premise1', 'premise2', 'premise3'];

  render(f: Frame) {
    const g = this.g;
    const appear = (id: string, fraction: number, duration = 0.8) => {
      const start = this.at(id, fraction);
      return prog(f.lt, start, start + duration);
    };

    chapter(g, f, 'The premise', 'Give the agent a machine of its own');

    const zoomOut = ease.inOutCubic(appear('premise2', 0.03, 1.15));
    const hostOutline = withAlpha(indigo, 0.25);
    const guestX = 960 + 415 * zoomOut;
    const hostX = guestX - 425;
    reveal(g, appear('premise1', 0.08), () => {
      g.save();
      g.globalAlpha *= zoomOut;
      plate(g, hostX, 305, 850, 620, indigo);
      keynote(g, 'YOUR HARDWARE', hostX + 43, 369, indigo);
      line(g, [[hostX + 43, 394], [hostX + 807, 394]], hostOutline);
      g.restore();

      plate(g, guestX - 350, 435, 700, 428, teal);
      keynote(g, 'ISOLATED UBUNTU VM', guestX, 496, teal, 'center');
      const toolReveal = ease.inOutCubic(appear('premise3', 0.02));
      const agentY = 632 - 28 * toolReveal;
      medallion(g, 'agent', guestX, agentY, 76 - 22 * toolReveal, teal);
      text(g, 'Coding agent', guestX, agentY + 117 - 24 * toolReveal, {
        px: 40 - 6 * toolReveal, weight: 600, color: C.ink, align: 'center',
      });
      reveal(g, 1 - toolReveal, () => {
        text(g, 'Room to install, build and test', guestX, 799, { px: 29, color: C.gray600, align: 'center' });
      });
    });

    reveal(g, appear('premise2', 0.07), () => {
      plate(g, 120, 485, 332, 313, indigo);
      icon(g, 'laptop', 286, 608, 116, indigo);
      text(g, 'Your laptop', 286, 728, { px: 36, weight: 600, align: 'center' });
    });
    const connection = appear('premise2', 0.22, 1.25);
    const flow = f.ambient - f.t + f.lt;
    edge(g, [[453, 657], [guestX - 350, 657]], connection, { color: teal, width: 4, flow, packets: 2 });
    reveal(g, appear('premise2', 0.24), () => {
      keynote(g, 'SSH', 686, 613, teal, 'center');
    });

    tools.forEach(({ icon: symbol, label }, index) => {
      reveal(g, appear('premise3', 0.10 + index * 0.16), () => {
        const x = guestX + [-265, -99, 161][index]!;
        medallion(g, symbol, x, 751, 35, teal);
        text(g, label, x, 825, { px: 26, weight: 600, align: 'center' });
      });
    });
  }
}
