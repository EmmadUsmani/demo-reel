import { C } from '@engine/palette';
import type { Frame } from '@engine/scene';
import { AMBER, INDIGO, TEAL, appear, detail, introduction, label, marker, plate, route } from '../access-art';
import { Narrated, text } from '../kit';

export default class GitHub extends Narrated {
  protected readonly ids = ['github1', 'github2', 'github3', 'github4'];

  render(f: Frame) {
    const { g } = this;
    const t = f.lt;
    const optIn = this.T('github1');
    const policy = this.T('github2');
    const token = this.T('github3');
    const limits = this.T('github4');

    introduction(g, f, 'GitHub credential proxy', 'The token stays on the host');

    appear(g, t, optIn, () => {
      plate(g, 120, 493, 345, 201, TEAL);
      marker(g, 'branch', 174, 561, TEAL);
      label(g, 'Ubuntu guest', 224, 557, TEAL);
      detail(g, 'Git HTTPS + gh', 224, 598);
      detail(g, 'On the host, with the VM stopped', 120, 358, INDIGO);
      text(g, 'box github on NAME', 120, 409, { px: 30, family: 'mono', color: INDIGO });
      plate(g, 612, 304, 760, 510, INDIGO, false);
      label(g, 'Per-VM gateway on the host', 646, 362, INDIGO);
    });

    route(g, f, policy, [[465, 578], [674, 578]], TEAL);
    route(g, f, policy + 1.05, [[849, 661], [849, 754], [936, 754]], AMBER, { pulse: false });
    appear(g, t, policy + 0.38, () => {
      plate(g, 674, 507, 410, 154, INDIGO);
      marker(g, 'lock', 728, 578, INDIGO, 58);
      detail(g, 'Fast-forward push', 674, 461, TEAL);
      label(g, 'Request policy', 781, 567, INDIGO);
      detail(g, 'Default deny', 781, 606);
    });
    appear(g, t, policy + 1.4, () => {
      marker(g, 'cross', 963, 754, AMBER, 54);
      label(g, 'Blocked writes', 1004, 746, AMBER);
      detail(g, 'Deletion or history rewrite', 1004, 784);
    });

    route(g, f, token + 0.5, [[1178, 482], [1178, 578]], INDIGO, { pulse: false });
    route(g, f, token + 0.95, [[1084, 578], [1520, 578]], INDIGO);
    appear(g, t, token, () => {
      plate(g, 1017, 394, 322, 88, INDIGO);
      marker(g, 'key', 1062, 438, INDIGO, 54);
      label(g, 'Host token', 1100, 450, INDIGO);
    });
    appear(g, t, token + 0.77, () => {
      marker(g, 'check', 1178, 578, INDIGO, 60);
      detail(g, 'Approved request', 1225, 641, INDIGO, 'center');
      plate(g, 1520, 493, 276, 201, INDIGO);
      marker(g, 'globe', 1658, 552, INDIGO);
      label(g, 'GitHub', 1658, 635, C.ink, 'center');
    });

    appear(g, t, token + 1.5, () => {
      detail(g, 'Uses a placeholder', 151, 657, TEAL);
    });
    appear(g, t, limits, () => {
      plate(g, 120, 851, 1676, 114, AMBER, false);
      label(g, 'Agent logins', 154, 899, AMBER);
      detail(g, 'Claude Code and Codex logins live in the VM.', 154, 938);
      label(g, 'GitHub automation', 958, 899, AMBER);
      detail(g, 'Existing workflows can act on accepted changes.', 958, 938);
    });
  }
}
