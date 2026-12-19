import type { Frame } from '@engine/scene';
import { C, withAlpha } from '@engine/palette';
import { prog } from '@engine/util';
import { edge, Narrated, text, type G } from '../kit';
import { amber, chapter, icon, indigo, keynote, line, medallion, plate, reveal, teal } from '../product-art';

const columns = [330, 960, 1588] as const;

function diskStep(g: G, x: number, y: number, title: string, sub: string, color: string, progress: number) {
  reveal(g, progress, () => {
    medallion(g, 'disk', x, y, 60, color);
    text(g, title, x, y + 111, { px: 36, weight: 600, align: 'center' });
    text(g, sub, x, y + 153, { px: 26, color: C.gray600, align: 'center' });
  });
}

export default class Images extends Narrated {
  protected readonly ids = ['images1', 'images2', 'images3', 'images4'];

  render(f: Frame) {
    const g = this.g;
    const appear = (id: string, fraction: number, duration = 0.8) => {
      const start = this.at(id, fraction);
      return prog(f.lt, start, start + duration);
    };

    chapter(g, f, 'Images and lifecycle', 'What survives a fresh boot?');

    const restart = appear('images4', 0.04, 1.14);
    reveal(g, 1 - restart, () => {
      const base = appear('images1', 0.06);
      const saved = appear('images2', 0.06);
      const warning = appear('images3', 0.1);
      const flow = f.ambient - f.t + f.lt;
      reveal(g, base, () => {
        keynote(g, 'MANAGED BASE', 120, 318, indigo);
        line(g, [[390, 310], [1800, 310]], withAlpha(indigo, 0.2));
      });
      diskStep(g, columns[0], 433, 'Ubuntu scripts', 'Provision once', indigo, base);
      diskStep(g, columns[1], 433, 'Local base image', 'Provisioned disk', indigo, appear('images1', 0.23));
      diskStep(g, columns[2], 433, 'New Ubuntu VM', 'Clone disk and update tools', teal, appear('images1', 0.47));
      edge(g, [[425, 433], [865, 433]], appear('images1', 0.20, 1.1), { color: indigo, flow, packets: 2 });
      edge(g, [[1055, 433], [1493, 433]], appear('images1', 0.44, 1.1), { color: teal, flow, packets: 2 });

      reveal(g, saved, () => {
        keynote(g, 'SAVED IMAGE', 120, 648, indigo);
        line(g, [[360, 640], [1800, 640]], withAlpha(indigo, 0.2));
      });
      diskStep(g, columns[0], 749, 'Stopped Ubuntu VM', 'Includes your changes', teal, saved);
      diskStep(g, columns[1], 749, 'Saved disk', 'A reusable local copy', indigo, appear('images2', 0.20));
      diskStep(g, columns[2], 749, 'Fresh guest identity', 'New machine ID, ports and SSH keys', teal, appear('images2', 0.43));
      edge(g, [[425, 749], [865, 749]], appear('images2', 0.17, 1.1), { color: indigo, flow, packets: 2 });
      edge(g, [[1055, 749], [1493, 749]], appear('images2', 0.38, 1.1), { color: teal, flow, packets: 2 });

      reveal(g, warning, () => {
        plate(g, 120, 936, 1680, 72, amber);
        icon(g, 'key', 165, 971, 35, amber);
        text(g, 'A saved disk also copies any agent logins and tokens left on it.', 207, 983, {
          px: 28, weight: 600, color: amber,
        });
      });
    });

    reveal(g, restart, () => {
      plate(g, 120, 352, 795, 537, indigo);
      keynote(g, 'AVAILABLE TODAY', 180, 424, indigo);
      medallion(g, 'server', 318, 572, 71, indigo);
      medallion(g, 'disk', 720, 572, 71, teal);
      edge(g, [[413, 572], [625, 572]], restart, { color: teal, width: 4 });
      text(g, 'Autostart', 180, 760, { px: 62, family: 'display' });
      text(g, 'macOS uses launchd. Linux uses systemd.', 180, 817, { px: 27, color: C.gray600 });
    });

    reveal(g, appear('images4', 0.61), () => {
      plate(g, 1005, 352, 795, 537, amber, true);
      keynote(g, 'FUTURE WORK', 1065, 424, amber);
      medallion(g, 'memory', 1203, 572, 71, amber);
      medallion(g, 'pulse', 1605, 572, 71, amber);
      edge(g, [[1298, 572], [1510, 572]], appear('images4', 0.47), { color: amber, width: 4, dash: true });
      text(g, 'Sleep and resume', 1065, 760, { px: 62, family: 'display' });
      text(g, 'Restore memory and continue live processes.', 1065, 817, { px: 27, color: C.gray600 });
    });
  }
}
