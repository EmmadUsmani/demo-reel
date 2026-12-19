import { backdrop } from '@engine/draw';
import type { Frame } from '@engine/scene';
import { prog } from '@engine/util';
import { Narrated, text } from '../kit';
import { chapter, host, ink, mark, muted, reveal, rule, surface, trace } from '../systems-art';

export default class Hosts extends Narrated {
  protected readonly ids = ['hosts1', 'hosts2', 'hosts3'];

  render(f: Frame) {
    const { g } = this;
    const t = f.lt;
    const show = (at: number) => prog(t, at, at + 0.72);
    const flow = f.ambient - (f.t - t);
    const state = this.T('hosts3');

    backdrop(g, f.ambient);
    chapter(g, 'HOST RUNTIMES', 'Lima adapts to the host', t);

    const platforms = [
      { x: 120, name: 'Apple silicon Mac', runtime: 'Lima VZ', detail: 'Apple Virtualization framework', policy: 'Seatbelt', sub: 'Separate profiles for Lima and the gateway', id: 'hosts1' },
      { x: 998, name: 'Ubuntu Linux host', runtime: 'Lima QEMU / KVM', detail: 'QEMU devices · KVM acceleration', policy: 'Landlock + seccomp', sub: 'Launcher, QEMU and gateway', id: 'hosts2' },
    ];
    for (const { x, name, runtime, detail, policy, sub, id } of platforms) {
      reveal(g, show(this.T(id)), () => {
        surface(g, x, 290, 802, 491, '#F9FAFE', '#B6C3E0', 29);
        mark(g, 'chip', x + 32, 326, host.ink, 42);
        text(g, name, x + 94, 363, { px: 42, weight: 650, color: ink });
        rule(g, x + 34, 387, x + 768);
      });
      reveal(g, show(this.at(id, 0.18)), () => {
        surface(g, x + 34, 413, 734, 128, '#FFFFFF', '#A5B5DB', 19);
        text(g, runtime, x + 63, 465, { px: 36, weight: 650, color: host.ink });
        text(g, detail, x + 63, 510, { px: 27, color: muted });
      });
      trace(g, [[x + 401, 541], [x + 401, 594]], host.line, show(this.at(id, 0.48)), flow);
      reveal(g, show(this.at(id, 0.49)), () => {
        surface(g, x + 34, 594, 734, 143, host.wash, host.line, 19);
        mark(g, 'gate', x + 65, 645, host.ink, 42);
        text(g, policy, x + 132, 652, { px: 36, weight: 650, color: host.ink });
        text(g, sub, x + 132, 699, { px: 27, color: muted });
      });
    }

    reveal(g, show(state), () => {
      surface(g, 120, 821, 1680, 137, '#FFFFFF', '#C9D4EA');
      mark(g, 'folder', 154, 869, host.ink, 43);
      text(g, '~/.homebox', 220, 877, { px: 34, weight: 650, family: 'mono', color: host.ink });
      text(g, 'Per-VM records and runtime files', 220, 922, { px: 28, color: muted });
    });
    reveal(g, show(this.at('hosts3', 0.43)), () => {
      g.fillStyle = '#D2DCEE';
      g.fillRect(952, 847, 2, 85);
      mark(g, 'network', 996, 869, host.ink, 43);
      text(g, 'Stable host ports', 1062, 877, { px: 34, weight: 650, color: host.ink });
      text(g, 'Index 1 defaults  ·  SSH 2201  ·  Web 10100–10199', 1062, 922, { px: 28, color: muted });
    });
  }
}
