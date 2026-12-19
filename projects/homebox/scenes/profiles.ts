import type { Frame } from '@engine/scene';
import { C, withAlpha } from '@engine/palette';
import { prog } from '@engine/util';
import { edge, Narrated, text } from '../kit';
import { amber, chapter, indigo, keynote, line, medallion, plate, reveal, teal } from '../product-art';

const runtimeRows = [
  { y: 404, icon: 'chip', name: 'macOS', status: 'APPLE SILICON', detail: 'macOS 27 · New identity on first boot', beat: 'profiles3' },
  { y: 635, icon: 'box', name: 'Ubuntu', status: 'DEFAULT', detail: 'mise · Node.js and Python · Playwright with Chromium', beat: 'profiles2' },
  { y: 866, icon: 'tiles', name: 'Windows Server', status: 'UBUNTU HOST', detail: '2025 evaluation · Secure Boot, virtual TPM and SSH', beat: 'profiles5' },
] as const;

export default class Profiles extends Narrated {
  protected readonly ids = ['profiles1', 'profiles2', 'profiles3', 'profiles4', 'profiles5'];

  render(f: Frame) {
    const g = this.g;
    const appear = (id: string, fraction: number, duration = 0.8) => {
      const start = this.at(id, fraction);
      return prog(f.lt, start, start + duration);
    };

    chapter(g, f, 'Guest profiles', 'Match the guest to the work');

    const matrix = appear('profiles1', 0.04);
    reveal(g, matrix, () => {
      keynote(g, 'HOST', 120, 304, indigo);
      keynote(g, 'GUEST', 872, 304, teal);
      plate(g, 120, 432, 440, 159, indigo);
      medallion(g, 'laptop', 199, 511, 44, indigo);
      text(g, 'Mac', 270, 508, { px: 43, weight: 600 });
      text(g, 'Apple silicon · VZ', 270, 550, { px: 26, color: C.gray600 });

      plate(g, 120, 680, 440, 159, indigo);
      medallion(g, 'server', 199, 759, 44, indigo);
      text(g, 'Ubuntu Linux', 270, 756, { px: 39, weight: 600 });
      text(g, 'x86-64 · QEMU/KVM', 270, 798, { px: 26, color: C.gray600 });
    });

    const routes = appear('profiles1', 0.25, 1.4);
    edge(g, [[560, 490], [645, 490], [645, 404], [871, 404]], routes, { color: indigo });
    edge(g, [[560, 537], [687, 537], [687, 622], [871, 622]], routes, { color: indigo });
    edge(g, [[560, 733], [768, 733], [768, 648], [871, 648]], routes, { color: teal });
    edge(g, [[560, 785], [669, 785], [669, 866], [871, 866]], routes, { color: teal });

    runtimeRows.forEach(({ y, icon, name, status, detail, beat }, index) => {
      const earned = appear(beat, 0.13);
      reveal(g, appear('profiles1', 0.18 + index * 0.11), () => {
        plate(g, 872, y - 82, 928, 192, teal);
        medallion(g, icon, 956, y, 48, teal);
        text(g, name, 1030, y - 3, { px: 41, weight: 600 });
        keynote(g, status, 1752, y - 8, teal, 'right');
        reveal(g, earned, () => {
          text(g, detail, 1030, y + 43, { px: 28, color: C.gray600 });
        });
      });
    });

    reveal(g, appear('profiles4', 0.12), () => {
      line(g, [[1030, 464], [1752, 464]], withAlpha(teal, 0.22));
      text(g, 'Optional read-only Xcode + iOS Simulator runtime', 1030, 495, { px: 27, weight: 600, color: teal });
    });

    reveal(g, appear('profiles1', 0.58), () => {
      text(g, 'Windows hosting is planned.', 120, 952, { px: 28, weight: 600, color: amber });
    });
  }
}
