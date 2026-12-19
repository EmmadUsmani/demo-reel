import type { Frame } from '@engine/scene';
import { C } from '@engine/palette';
import { prog } from '@engine/util';
import { edge, Narrated, text } from '../kit';
import { amber, chapter, indigo, keynote, medallion, plate, reveal, teal } from '../product-art';

const factorySteps = [
  { x: 462, icon: 'agent', label: 'Bounded Codex turn' },
  { x: 959, icon: 'pulse', label: 'Project health check' },
  { x: 1458, icon: 'package', label: 'Publish changes' },
] as const;

export default class Nested extends Narrated {
  protected readonly ids = ['nested1', 'nested2', 'nested3'];

  render(f: Frame) {
    const g = this.g;
    const appear = (id: string, fraction: number, duration = 0.8) => {
      const start = this.at(id, fraction);
      return prog(f.lt, start, start + duration);
    };

    chapter(g, f, 'Guest workloads', 'What can run inside Ubuntu?');
    const factory = appear('nested3', 0.04, 1.1);
    const flow = f.ambient - f.t + f.lt;

    reveal(g, Math.max(0, 1 - 2 * factory), () => {
      reveal(g, appear('nested1', 0.05), () => {
        plate(g, 120, 327, 1680, 650, indigo);
        keynote(g, 'SUPPORTED LINUX HOST', 170, 393, indigo);
        plate(g, 170, 432, 1580, 488, teal);
        keynote(g, 'UBUNTU GUEST', 220, 497, teal);
        medallion(g, 'chip', 534, 641, 62, teal);
        text(g, 'Nested KVM', 534, 762, { px: 36, weight: 600, align: 'center' });
        text(g, 'Opt in on Linux', 534, 806, { px: 28, color: C.gray600, align: 'center' });
      });

      const android = appear('nested1', 0.33);
      edge(g, [[622, 641], [758, 641]], android, { color: teal, width: 4, flow, packets: 1 });
      reveal(g, android, () => {
        medallion(g, 'phone', 870, 641, 62, teal);
        text(g, 'Android emulator', 870, 762, { px: 36, weight: 600, align: 'center' });
        text(g, 'Hardware accelerated', 870, 806, { px: 28, color: C.gray600, align: 'center' });
      });

      const spike = appear('nested2', 0.09);
      edge(g, [[622, 641], [685, 641], [685, 547], [1190, 547]], spike, { color: amber, dash: true, width: 3 });
      reveal(g, spike, () => {
        plate(g, 1190, 517, 510, 351, amber, true);
        keynote(g, 'BOX-IN-BOX EXPERIMENT', 1223, 572, amber);
        medallion(g, 'box', 1269, 664, 40, amber);
        text(g, 'Inner Ubuntu VM', 1331, 674, { px: 34, weight: 600 });
        text(g, 'Address overlap affected two', 1223, 764, { px: 28, color: amber });
        text(g, 'inner network checks.', 1223, 808, { px: 28, color: amber });
      });
    });

    reveal(g, Math.max(0, 2 * factory - 1), () => {
      plate(g, 120, 330, 1680, 625, teal);
      keynote(g, 'OPTIONAL UBUNTU GUEST WORKFLOW', 182, 402, teal);
      text(g, 'Agent factory  ·  Node.js supervisor', 182, 510, { px: 69, family: 'display' });
      factorySteps.forEach(({ x, icon, label }, index) => {
        const progress = appear('nested3', 0.09 + 0.19 * index);
        reveal(g, progress, () => {
          medallion(g, icon, x, 692, 73, teal);
          text(g, label, x, 829, { px: 36, weight: 600, align: 'center' });
        });
        if (index < factorySteps.length - 1) {
          const next = factorySteps[index + 1]!;
          edge(g, [[x + 98, 692], [next.x - 98, 692]], appear('nested3', 0.19 + 0.19 * index), {
            color: teal, width: 4, flow, packets: 2,
          });
        }
      });
    });
  }
}
