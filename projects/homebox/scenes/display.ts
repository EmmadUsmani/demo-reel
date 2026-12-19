import { C } from '@engine/palette';
import type { Frame } from '@engine/scene';
import { AMBER, INDIGO, TEAL, appear, detail, introduction, label, marker, plate, route } from '../access-art';
import { Narrated, text } from '../kit';

const displays = [
  { y: 409, name: 'Ubuntu', service: 'Xfce + KasmVNC', viewer: 'KasmVNC viewer' },
  { y: 767, name: 'macOS prototype', service: 'Screen Sharing', viewer: 'Black screen' },
  { y: 588, name: 'Windows', service: 'TightVNC', viewer: 'noVNC' },
];

export default class Display extends Narrated {
  protected readonly ids = ['display1', 'display2', 'display3'];

  render(f: Frame) {
    const { g } = this;
    const t = f.lt;
    const ubuntu = this.T('display1');
    const tunnel = this.T('display2');
    const otherGuests = this.T('display3');

    introduction(g, f, 'Remote desktop', 'A display inside the SSH tunnel');

    appear(g, t, ubuntu, () => {
      plate(g, 1290, 307, 506, 571, TEAL, false);
      label(g, 'Inside the guest VM', 1324, 361, TEAL);
    });
    appear(g, t, tunnel, () => {
      plate(g, 654, 307, 510, 571, INDIGO, false);
      plate(g, 120, 307, 420, 571, INDIGO, false);
      label(g, 'Pinned SSH tunnel', 696, 361, INDIGO);
      label(g, 'Browser or app', 154, 361, INDIGO);
    });

    displays.forEach(({ y, name, service, viewer }, index) => {
      const guestStart = index === 0 ? ubuntu + 0.3 : otherGuests + (index === 1 ? 3.4 : 0);
      const transferStart = index === 0 ? tunnel + 0.45 : guestStart + 0.46;
      appear(g, t, guestStart, () => {
        plate(g, 1324, y, 438, 93, TEAL);
        marker(g, 'display', 1378, y + 46, TEAL, 60);
        label(g, name, 1428, y + 39, TEAL);
        detail(g, service, 1428, y + 74);
      });
      route(g, f, transferStart, [[1324, y + 46], [506, y + 46]], index === 1 ? AMBER : TEAL, { pulse: index !== 1 });
      appear(g, t, transferStart + 0.65, () => {
        plate(g, 154, y, 352, 93, INDIGO);
        label(g, viewer, 176, y + 57, index === 1 ? AMBER : INDIGO);
      });
    });

    appear(g, t, tunnel + 0.6, () => {
      text(g, 'box desktop NAME', 120, 940, { family: 'mono', px: 27, color: INDIGO });
      detail(g, 'A one-time link opens the viewer. A local proxy tunnels WebSocket traffic.', 432, 940, C.gray700);
    });
    appear(g, t, otherGuests + 3.55, () => {
      detail(g, 'The macOS prototype authenticated but did not show a usable desktop.', 432, 981, C.gray700);
    });
  }
}
