import { C, withAlpha } from '@engine/palette';
import type { Frame } from '@engine/scene';
import { AMBER, INDIGO, TEAL, appear, detail, introduction, label, marker, plate, route, stroke } from '../access-art';
import { Narrated, text } from '../kit';

const probes = [
  { label: 'Public egress', result: 'Probe access', color: TEAL, symbol: 'check' },
  { label: 'Host and router', result: 'Probe denials', color: INDIGO, symbol: 'lock' },
  { label: 'Host confinement', result: 'Check policy', color: INDIGO, symbol: 'check' },
] as const;

export default class Limits extends Narrated {
  protected readonly ids = ['limits1', 'limits2'];

  render(f: Frame) {
    const { g } = this;
    const t = f.lt;
    const risk = this.T('limits1');
    const doctor = this.T('limits2');

    introduction(g, f, 'Threat model', 'What the boundary still trusts');

    appear(g, t, risk, () => {
      plate(g, 120, 315, 734, 528, INDIGO, false);
      plate(g, 189, 383, 596, 246, TEAL, false);
      marker(g, 'server', 267, 500, TEAL, 82);
      label(g, 'Guest VM', 340, 491, TEAL);
      detail(g, 'Agents can send guest files out.', 340, 533);
      stroke(g, [[189, 663], [785, 663]], withAlpha(INDIGO, 0.25), 2);
      marker(g, 'lock', 267, 742, AMBER, 82);
      label(g, 'Hypervisor and gateway', 340, 732, AMBER);
      detail(g, 'Isolation depends on both.', 340, 775);
    });
    route(g, f, risk + 0.63, [[785, 492], [928, 492]], TEAL);
    appear(g, t, risk + 0.75, () => {
      marker(g, 'globe', 975, 492, TEAL, 72);
      label(g, 'Public', 975, 566, TEAL, 'center');
      detail(g, 'internet', 975, 603, C.gray600, 'center');
    });

    appear(g, t, doctor, () => {
      plate(g, 1102, 315, 694, 528, INDIGO);
      text(g, 'box doctor NAME', 1143, 388, { px: 36, family: 'mono', color: INDIGO });
      detail(g, 'Checks for a running VM', 1143, 441);
      stroke(g, [[1143, 476], [1755, 476]], withAlpha(INDIGO, 0.24), 2);
    });
    probes.forEach((probe, index) => {
      const y = 536 + index * 99;
      appear(g, t, doctor + 0.35 + 0.27 * index, () => {
        marker(g, probe.symbol, 1173, y, probe.color, 55);
        label(g, probe.label, 1220, y + 10);
        detail(g, probe.result, 1755, y + 9, probe.color, 'right');
      });
    });

    appear(g, t, doctor + 0.7, () => {
      detail(g, 'Run after host or network changes. Guest-side checks depend on guest-reported results.', 120, 917);
    });
  }
}
