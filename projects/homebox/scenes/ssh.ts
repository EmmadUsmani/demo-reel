import { C } from '@engine/palette';
import type { Frame } from '@engine/scene';
import { ease, prog } from '@engine/util';
import { AMBER, INDIGO, TEAL, appear, detail, introduction, label, marker, plate, route, symbol } from '../access-art';
import { Narrated, text, type Pt } from '../kit';

const laptopToRelay: Pt[] = [[436, 493], [735, 493]];
const relayToGuest: Pt[] = [[1061, 493], [1280, 493]];
const guestToPin: Pt[] = [[1280, 565], [1120, 565], [1120, 654], [277, 654], [277, 601]];

export default class Ssh extends Narrated {
  protected readonly ids = ['ssh1', 'ssh2', 'ssh3', 'ssh4', 'ssh5'];

  render(f: Frame) {
    const { g } = this;
    const t = f.lt;
    const lan = this.T('ssh1');
    const relay = this.T('ssh2');
    const pin = this.T('ssh3');
    const mismatch = this.T('ssh4');
    const ports = this.T('ssh5');
    const mismatchVisible = prog(t, mismatch, mismatch + 0.65, ease.outCubic);
    const portsVisible = prog(t, ports, ports + 0.65, ease.outCubic);
    const sshVisible = 1 - portsVisible;

    introduction(g, f, 'Secure access', 'How SSH reaches the guest');

    appear(g, t, lan, () => {
      plate(g, 650, 311, 1146, 364, INDIGO, false);
      label(g, 'Homebox host', 682, 363, INDIGO);
      plate(g, 120, 405, 316, 196, INDIGO);
      marker(g, 'laptop', 278, 460, INDIGO);
      label(g, 'Your laptop', 278, 532, C.ink, 'center');
      appear(g, t, lan, () => detail(g, 'OpenSSH client', 278, 571, C.gray600, 'center'), sshVisible);
      appear(g, t, ports, () => detail(g, 'Web browser', 278, 571, C.gray600, 'center'));
      label(g, 'LAN opt-in', 537, 449, INDIGO, 'center');
      detail(g, 'Loopback by default', 450, 734);
      text(g, 'box host init --lan', 120, 734, { family: 'mono', px: 26, color: INDIGO });
    });
    route(g, f, lan + 0.45, laptopToRelay, INDIGO, { pulse: false, opacity: sshVisible * (1 - mismatchVisible) });

    appear(g, t, relay, () => {
      plate(g, 735, 402, 326, 199, INDIGO);
      marker(g, 'lock', 898, 460, INDIGO);
      label(g, 'SSH relay', 898, 532, C.ink, 'center');
      detail(g, 'Verifies the process', 898, 571, C.gray600, 'center');
      detail(g, 'Lima forward', 1170, 458, INDIGO, 'center');
    }, sshVisible);
    appear(g, t, relay, () => {
      plate(g, 1280, 402, 471, 199, TEAL);
      marker(g, 'server', 1516, 460, TEAL);
      label(g, 'Guest VM', 1516, 532, TEAL, 'center');
    });
    appear(g, t, relay, () => {
      detail(g, 'sshd answers here', 1516, 571, C.gray600, 'center');
    }, sshVisible);
    route(g, f, relay + 0.34, relayToGuest, INDIGO, { opacity: sshVisible * (1 - mismatchVisible) });

    route(g, f, pin + 0.23, guestToPin, TEAL, { opacity: sshVisible * (1 - mismatchVisible) });
    appear(g, t, pin + 0.33, () => {
      label(g, 'Guest host key', 732, 629, TEAL);
      plate(g, 120, 770, 1676, 132, TEAL, false);
      marker(g, 'key', 196, 836, TEAL);
      label(g, 'Pin each VM’s host key', 259, 826, TEAL);
      detail(g, 'Install the alias and trusted keys with the installer from box ssh-config --installer.', 259, 866);
    }, 1 - mismatchVisible);

    route(g, f, mismatch, [[436, 493], [534, 493]], AMBER, { pulse: false, opacity: sshVisible });
    appear(g, t, mismatch, () => {
      marker(g, 'cross', 570, 493, AMBER);
      plate(g, 120, 770, 1676, 132, AMBER, false);
      marker(g, 'cross', 196, 836, AMBER);
      label(g, 'Host key changed. Connection refused.', 259, 826, AMBER);
      detail(g, 'For an intentional change, review the fingerprints on the host with box repin NAME.', 259, 866);
    }, 1 - portsVisible);

    appear(g, t, ports, () => {
      plate(g, 735, 402, 326, 199, INDIGO);
      marker(g, 'server', 898, 460, INDIGO);
      label(g, 'Static TCP forward', 898, 532, INDIGO, 'center');
      detail(g, 'Default host port 10100', 898, 571, C.gray600, 'center');
      detail(g, 'Web server on port 8000', 1516, 571, TEAL, 'center');
    });
    route(g, f, ports + 0.22, laptopToRelay, INDIGO, { pulse: false });
    route(g, f, ports + 0.66, relayToGuest, TEAL);
    appear(g, t, ports, () => {
      plate(g, 120, 770, 1676, 132, INDIGO, false);
      symbol(g, 'server', 196, 836, 54, INDIGO);
      label(g, 'Development ports are separate static forwards', 259, 826, INDIGO);
      detail(g, 'Map a host port to a chosen guest service with box ports while the VM is stopped.', 259, 866);
    });
  }
}
