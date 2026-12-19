import { backdrop } from '@engine/draw';
import type { Frame } from '@engine/scene';
import { prog } from '@engine/util';
import { Narrated, text } from '../kit';
import { caution, chapter, guest, host, ink, mark, muted, reveal, rule, surface, trace } from '../systems-art';

export default class Egress extends Narrated {
  protected readonly ids = ['egress1', 'netstack', 'egress2', 'egress3', 'egress4', 'egress5'];

  render(f: Frame) {
    const { g } = this;
    const t = f.lt;
    const show = (at: number) => prog(t, at, at + 0.72);
    const flow = f.ambient - (f.t - t);
    const gateway = this.T('egress1');
    const allow = this.T('egress2');
    const refuse = this.T('egress3');
    const dns = this.T('egress4');
    const ssh = this.T('egress5');

    backdrop(g, f.ambient);
    chapter(g, 'NETWORK ISOLATION', 'The host decides what gets out', t);

    reveal(g, show(gateway), () => {
      surface(g, 120, 322, 375, 444, guest.wash, guest.line, 30);
      mark(g, 'chip', 158, 366, guest.ink, 45);
      text(g, 'Guest VM', 220, 405, { px: 40, weight: 650, color: ink });
      rule(g, 156, 436, 459, '#ACD5C7');
      surface(g, 153, 466, 309, 109, '#FFFFFF', '#BDDCD3', 17);
      text(g, 'Egress NIC', 180, 509, { px: 32, weight: 650, color: guest.ink });
      text(g, 'Outbound traffic', 180, 550, { px: 26, color: muted });
    });

    trace(g, [[495, 519], [650, 519]], guest.line, show(this.at('egress1', 0.38)), flow);
    reveal(g, show(this.at('netstack', 0.02)), () => {
      text(g, 'Unix socket', 572, 492, { px: 26, weight: 600, align: 'center', color: guest.ink });
    });
    reveal(g, show(this.at('egress1', 0.28)), () => {
      surface(g, 650, 322, 445, 444, host.wash, host.line, 30);
      mark(g, 'gate', 686, 360, host.ink, 53);
      text(g, 'Host gateway', 755, 406, { px: 42, weight: 650, color: ink });
      rule(g, 686, 436, 1059);
      text(g, 'Per-VM policy', 687, 503, { px: 35, weight: 650, color: host.ink });
      text(g, 'Checks new destinations', 687, 549, { px: 28, color: muted });
    });

    reveal(g, show(this.at('netstack', 0.28)), () => {
      text(g, 'gVisor netstack', 687, 702, { px: 33, weight: 650, color: host.ink });
      text(g, 'TCP and UDP in user space', 687, 740, { px: 26, color: muted });
    });

    trace(g, [[1095, 496], [1156, 496], [1156, 394], [1244, 394]], guest.line, show(allow), flow + 0.5);
    reveal(g, show(allow + 0.18), () => {
      surface(g, 1244, 322, 556, 144, guest.wash, guest.line);
      text(g, 'Public IPv4', 1279, 378, { px: 40, weight: 650, color: guest.ink });
      text(g, 'TCP, UDP and ICMP echo', 1279, 427, { px: 28, color: muted });
    });

    reveal(g, show(this.at('egress2', 0.57)), () => {
      surface(g, 684, 581, 376, 56, '#FFF6E7', '#E2C28D', 12);
      text(g, 'IPv6 dropped', 707, 618, { px: 27, weight: 650, color: caution.ink });
    });

    trace(g, [[1095, 547], [1174, 547]], caution.line, show(refuse), flow, false);
    reveal(g, show(refuse + 0.27), () => {
      surface(g, 1171, 521, 9, 52, caution.line, caution.line, 4);
      surface(g, 1244, 490, 556, 144, caution.wash, '#E2C28D');
      text(g, 'Refused destinations', 1279, 546, { px: 37, weight: 650, color: caution.ink });
      text(g, 'Private, loopback and host networks', 1279, 595, { px: 27, color: muted });
    });

    trace(g, [[1095, 707], [1244, 707]], guest.line, show(dns), flow + 0.24);
    reveal(g, show(dns + 0.16), () => {
      surface(g, 1244, 658, 556, 108, '#FFFFFF', '#BDDCD3', 20);
      text(g, 'Public DNS resolvers', 1279, 706, { px: 32, weight: 650, color: guest.ink });
      text(g, 'Policy checks the resulting IP', 1279, 743, { px: 26, color: muted });
    });

    reveal(g, show(ssh), () => {
      surface(g, 153, 622, 309, 109, '#FFFFFF', '#BDDCD3', 17);
      text(g, 'Ingress NIC', 180, 665, { px: 32, weight: 650, color: guest.ink });
      text(g, 'Inbound SSH', 180, 706, { px: 26, color: muted });

      surface(g, 1244, 821, 556, 116, '#FFFFFF', '#C9D4EA', 20);
      text(g, 'Incoming SSH', 1279, 872, { px: 35, weight: 650, color: host.ink });
      text(g, 'Via the published relay', 1279, 911, { px: 27, color: muted });

      surface(g, 650, 821, 445, 116, host.wash, host.line, 20);
      text(g, 'Restricted SLIRP', 686, 872, { px: 35, weight: 650, color: host.ink });
      text(g, 'Linux ingress path', 686, 911, { px: 27, color: muted });
    });
    trace(g, [[1244, 879], [1095, 879]], host.line, show(ssh + 0.22), flow);
    trace(g, [[650, 879], [572, 879], [572, 676], [495, 676]], host.line, show(ssh + 0.42), flow + 0.32);
  }
}
