import { backdrop } from '@engine/draw';
import type { Frame } from '@engine/scene';
import { prog } from '@engine/util';
import { Narrated, text } from '../kit';
import { chapter, guest, host, ink, mark, muted, reveal, rule, surface, trace } from '../systems-art';

export default class Core extends Narrated {
  protected readonly ids = ['core1', 'core2', 'core3'];

  render(f: Frame) {
    const { g } = this;
    const t = f.lt;
    const show = (at: number) => prog(t, at, at + 0.72);
    const flow = f.ambient - (f.t - t);
    const entry = this.T('core1');
    const service = this.T('core2');
    const contracts = this.T('core3');

    backdrop(g, f.ambient);
    chapter(g, 'ARCHITECTURE', 'One service runs the lifecycle', t);

    const inputs = [
      { x: 274, title: 'box CLI', sub: 'Cobra parses flags', icon: 'terminal', at: entry },
      { x: 1106, title: 'Wails desktop', sub: 'React · TypeScript · Vite', icon: 'window', at: this.at('core1', 0.25) },
    ] as const;
    for (const { x, title, sub, icon, at } of inputs) {
      reveal(g, show(at), () => {
        surface(g, x, 292, 540, 124, '#FFFFFF', '#C9D4EA');
        surface(g, x + 25, 319, 68, 68, host.wash, '#DCE4F9', 16);
        mark(g, icon, x + 41, 335, host.ink);
        text(g, title, x + 119, 347, { px: 34, weight: 650, color: ink });
        text(g, sub, x + 119, 387, { px: 26, color: muted });
      });
    }

    trace(g, [[544, 416], [544, 460], [863, 460], [863, 500]], host.line, show(service), flow);
    trace(g, [[1376, 416], [1376, 460], [1057, 460], [1057, 500]], host.line, show(service + 0.14), flow + 0.38);
    reveal(g, show(service + 0.12), () => {
      surface(g, 553, 500, 814, 198, '#303D73', '#303D73', 28);
      mark(g, 'chip', 601, 534, '#C7D5FC', 47);
      text(g, 'Go host service', 674, 578, { px: 51, weight: 650, color: '#FFFFFF' });
      text(g, 'internal/app', 1314, 572, { px: 26, family: 'mono', align: 'right', color: '#D8E3FF' });
      rule(g, 606, 607, 1314, '#6474A6');
      text(g, 'Machine state  ·  provisioning  ·  isolation', 606, 664, { px: 32, color: '#F0F3FF' });
    });

    const branches = [
      { x: 180, cx: 535, from: 840, tag: 'VM DRIVER', title: 'Lima', sub: 'Writes YAML and calls limactl', tone: host, at: contracts },
      { x: 1030, cx: 1385, from: 1080, tag: 'GUEST PROFILE', title: 'Boot image + scripts', sub: 'Defines the OS and what gets installed', tone: guest, at: this.at('core3', 0.42) },
    ];
    for (const { x, cx, from, tag, title, sub, tone, at } of branches) {
      trace(g, [[from, 698], [from, 741], [cx, 741], [cx, 784]], tone.line, show(at), flow);
      reveal(g, show(at + 0.2), () => {
        surface(g, x, 784, 710, 172, tone.wash, tone.line);
        text(g, tag, x + 34, 827, { px: 26, weight: 700, color: tone.ink, spacing: 2.2 });
        text(g, title, x + 34, 879, { px: 42, weight: 650, color: ink });
        text(g, sub, x + 34, 926, { px: 27, color: muted });
      });
    }
  }
}
