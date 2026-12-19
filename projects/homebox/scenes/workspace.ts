import type { Frame } from '@engine/scene';
import { C, withAlpha } from '@engine/palette';
import { ease, lerp, prog } from '@engine/util';
import { edge, Narrated, text } from '../kit';
import { chapter, indigo, keynote, line, medallion, plate, reveal, teal } from '../product-art';

const channels = [
  { icon: 'terminal', x: 1148, y: 483, label: 'Terminal', sub: 'Interactive shell', beat: 'workspace2', offset: 0.08 },
  { icon: 'folder', x: 1148, y: 649, label: 'Files', sub: 'File transfer over SFTP', beat: 'workspace2', offset: 0.38 },
  { icon: 'pulse', x: 1148, y: 815, label: 'Status & logs', sub: 'Resources, services and live logs', beat: 'workspace3', offset: 0.10 },
] as const;

export default class Workspace extends Narrated {
  protected readonly ids = ['workspace1', 'workspace2', 'editor', 'workspace3'];

  render(f: Frame) {
    const g = this.g;
    const appear = (id: string, fraction: number, duration = 0.8) => {
      const start = this.at(id, fraction);
      return prog(f.lt, start, start + duration);
    };

    chapter(g, f, 'The workspace', 'Two ways into the same workspace');
    reveal(g, appear('workspace1', 0.04), () => {
      plate(g, 120, 328, 490, 584, indigo);
      keynote(g, 'ON YOUR MACHINE', 164, 392, indigo);
      medallion(g, 'terminal', 219, 525, 53, indigo);
      text(g, 'box CLI', 309, 536, { px: 43, weight: 600 });
      line(g, [[164, 629], [566, 629]], withAlpha(indigo, 0.20));
      medallion(g, 'display', 219, 743, 53, indigo);
      text(g, 'Desktop app', 309, 736, { px: 39, weight: 600 });
      text(g, 'Wails + React', 309, 785, { px: 28, color: C.gray600 });
      reveal(g, appear('workspace1', 0.20), () => {
        text(g, 'Create, start and stop local VMs', 164, 867, { px: 27, color: indigo, weight: 600 });
      });
    });
    reveal(g, appear('workspace1', 0.35), () => {
      plate(g, 1058, 328, 742, 584, teal);
      keynote(g, 'INSIDE THE GUEST', 1110, 392, teal);
    });

    const link = appear('workspace1', 0.42, 1.05);
    const channelsIn = ease.inOutCubic(appear('workspace2', 0.02));
    edge(g, [[610, 620], [lerp(1058, 929, channelsIn), 620]], link, { color: teal, width: 4, head: false });
    reveal(g, link, () => {
      keynote(g, 'PINNED SSH', 769, 572, teal, 'center');
    });
    reveal(g, link * (1 - channelsIn), () => {
      medallion(g, 'box', 1429, 616, 76, teal);
      text(g, 'Ubuntu development VM', 1429, 756, { px: 39, weight: 600, align: 'center' });
    });

    reveal(g, appear('editor', 0.06), () => {
      text(g, 'xterm.js', 769, 475, { px: 30, weight: 600, color: indigo, align: 'center' });
    });
    reveal(g, appear('editor', 0.37), () => {
      text(g, 'Monaco editor', 769, 708, { px: 30, weight: 600, color: indigo, align: 'center' });
    });
    reveal(g, appear('editor', 0.68), () => {
      text(g, 'One transport, separate channels', 960, 987, { px: 32, color: teal, align: 'center' });
    });
    const flow = f.ambient - f.t + f.lt;
    channels.forEach(({ icon, x, y, label, sub, beat, offset }) => {
      const progress = appear(beat, offset);
      edge(g, [[929, 620], [967, 620], [967, y], [x - 58, y]], progress, {
        color: teal, width: 3, flow, packets: 1,
      });
      reveal(g, progress, () => {
        medallion(g, icon, x, y, 48, teal);
        text(g, label, 1232, y - 4, { px: 40, weight: 600 });
        text(g, sub, 1232, y + 39, { px: 29, color: C.gray600 });
      });
    });
  }
}
