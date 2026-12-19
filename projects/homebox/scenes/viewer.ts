import { loadFootage, type Footage } from '@engine/assets';
import type { Frame } from '@engine/scene';
import { closeup, heading, shot } from '../footage-art';
import { Narrated } from '../kit';

export default class Viewer extends Narrated {
  protected readonly ids = ['display1', 'display2'];
  private footage!: Footage;
  protected async setup() { this.footage = await loadFootage('homebox'); }

  render(f: Frame) {
    const { g } = this;
    const guestAt = this.at('display1', 0.54);
    if (f.lt < guestAt) {
      heading(g, f, 'HOMEBOX DESKTOP  /  DEMO-PREVIEW', 'Install the desktop layer', 'Installation wait omitted');
      shot(g, this.footage, 'desktop-installing', [244, 72, 1015, 470]);
    } else {
      heading(g, f, 'HOMEBOX DESKTOP  /  DEMO-PREVIEW', 'The Ubuntu guest desktop', 'Xfce · KasmVNC over pinned SSH');
      const crop = closeup([252, 174, 1028, 626], [254, 178, 675, 320], f.lt, this.T('display2'), this.T('display2') + 1.65);
      shot(g, this.footage, 'desktop-viewer', crop);
    }
  }
}
