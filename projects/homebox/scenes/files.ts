import { backdrop } from '@engine/draw';
import type { Frame } from '@engine/scene';
import { prog } from '@engine/util';
import { Narrated, text } from '../kit';
import { caution, chapter, guest, host, ink, mark, muted, reveal, rule, surface, trace } from '../systems-art';

export default class Files extends Narrated {
  protected readonly ids = ['files1', 'files2', 'files3'];

  render(f: Frame) {
    const { g } = this;
    const t = f.lt;
    const show = (at: number) => prog(t, at, at + 0.72);
    const flow = f.ambient - (f.t - t);
    const root = this.T('files1');
    const boundary = this.T('files2');
    const helpers = this.T('files3');

    backdrop(g, f.ambient);
    chapter(g, 'FILESYSTEM ISOLATION', 'Assume root inside the guest', t);

    reveal(g, show(root), () => {
      surface(g, 120, 290, 774, 487, guest.wash, guest.line, 30);
      text(g, 'GUEST VM', 156, 345, { px: 27, weight: 700, color: guest.ink, spacing: 2.3 });
      surface(g, 159, 381, 695, 144, '#FFFFFF', '#BCDCD3', 20);
      mark(g, 'terminal', 195, 422, guest.ink, 48);
      text(g, 'Agent and downloaded code', 266, 444, { px: 36, weight: 650, color: ink });
      text(g, 'Assume full guest permissions', 266, 490, { px: 27, color: muted });
    });
    reveal(g, show(boundary), () => {
      surface(g, 159, 550, 695, 184, '#D4EDE5', '#ACD5C7', 20);
      mark(g, 'disk', 197, 615, guest.ink, 56);
      text(g, 'Guest kernel and disk', 277, 633, { px: 39, weight: 650, color: ink });
      text(g, 'Its own operating system and storage', 277, 681, { px: 27, color: muted });

      surface(g, 1106, 290, 694, 487, host.wash, '#A5B5DB', 30);
      text(g, 'HOST RESOURCES', 1141, 345, { px: 27, weight: 700, color: host.ink, spacing: 2.3 });
      rule(g, 1141, 370, 1763);
    });

    const resources = [
      { y: 448, title: 'Host folders', policy: 'No host folder mounts', mark: 'folder', start: this.at('files2', 0.32) },
      { y: 636, title: 'Host SSH agent', policy: 'No SSH agent forwarding by default', mark: 'key', start: this.at('files2', 0.63) },
    ] as const;
    for (const item of resources) {
      const p = show(item.start);
      trace(g, [[894, item.y], [986, item.y]], caution.line, p, flow, false);
      reveal(g, show(item.start + 0.27), () => {
        surface(g, 983, item.y - 27, 9, 54, caution.line, caution.line, 4);
        mark(g, item.mark, 1143, item.y - 19, host.ink, 48);
        text(g, item.title, 1210, item.y + 12, { px: 38, weight: 650, color: ink });
        text(g, item.policy, 1210, item.y + 62, { px: 28, weight: 600, color: caution.ink });
      });
    }

    reveal(g, show(helpers), () => {
      surface(g, 120, 821, 1680, 137, '#FFFFFF', '#BFCBE5');
      mark(g, 'gate', 156, 864, host.ink, 50);
      text(g, 'Host process confinement', 230, 878, { px: 35, weight: 650, color: host.ink });
      text(g, 'File allowlists for VM helpers', 230, 924, { px: 28, color: muted });
    });
    reveal(g, show(this.at('files3', 0.38)), () => {
      g.fillStyle = '#D2DCEE';
      g.fillRect(952, 847, 2, 85);
      text(g, 'On Linux', 995, 876, { px: 32, weight: 650, color: host.ink });
      text(g, 'Landlock limits files · seccomp filters syscalls', 995, 924, { px: 28, color: muted });
    });
  }
}
