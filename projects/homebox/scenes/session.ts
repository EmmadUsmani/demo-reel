import { loadFootage, type Footage } from '@engine/assets';
import { ClipPlayer } from '@engine/clip';
import type { Frame } from '@engine/scene';
import { capture, closeup, heading, shot, type Crop } from '../footage-art';
import { Narrated } from '../kit';

const createCrop: Crop = [0, 0, 870, 402];
const statusCrop: Crop = [0, 0, 1125, 480];
const browserCrop: Crop = [295, 28, 850, 405];

export default class Session extends Narrated {
  protected readonly ids = ['session1', 'session2', 'session3', 'session4'];
  private footage!: Footage;
  private player!: ClipPlayer;

  protected async setup() {
    this.footage = await loadFootage('homebox');
    const player = this.player = new ClipPlayer(this.footage, 'cli-workflow');
    const play = (segment: string) => player.play(segment, segment + '-end');
    const holdUntil = (beat: string) => {
      const start = this.T(beat);
      if (player.duration > start) throw new Error(`The CLI capture overruns ${beat}`);
      player.until(start);
    };
    play('cli-create-start');
    play('cli-create-progress');
    play('cli-create-ready');
    holdUntil('session2');
    play('cli-ssh');
    holdUntil('session3');
    play('cli-status');
    holdUntil('session4');
    play('cli-open');
  }

  private get browserAt() { return this.player.timeOf('cli-open-end'); }

  duration() { return Math.max(super.duration(), this.browserAt + 3.4); }

  async prepare({ lt: t }: Frame) {
    if (t < this.browserAt) await this.player.prepare(t);
  }

  render(f: Frame) {
    const t = f.lt;
    const g = this.g;
    const player = this.player;
    const section = 'COMMAND LINE  /  UBUNTU x86-64';
    if (t >= this.browserAt) {
      heading(g, f, section, 'The published preview', 'Live response from demo-preview');
      shot(g, this.footage, 'cli-browser', browserCrop);
      return;
    }

    let crop: Crop = createCrop;
    if (t < this.T('session2')) {
      heading(g, f, section, 'Create demo-preview', 'Provisioning wait omitted · Output excerpt');
    } else if (t < this.T('session3')) {
      heading(g, f, section, 'Run a command in the guest', 'Pinned SSH · Linux x86-64');
      const command = player.boxes('cli-ssh-end').command!;
      // Keep the ready line, SSH call and result. The shell clear below them is outside the crop.
      const focus: Crop = [0, command.y - 54, 635, 107];
      crop = closeup([0, 0, 870, 392], focus, t, this.T('session2'), this.T('session2') + 1.1);
    } else if (t < this.T('session4')) {
      heading(g, f, section, 'Find the guest listener', 'Guest 8000 → Host 16300 · Addresses hidden');
      crop = statusCrop;
    } else {
      heading(g, f, section, 'Open the published page', 'Launching the host browser');
      const command = player.boxes('cli-open-end').command!;
      crop = closeup(statusCrop, [0, command.y - 104, 1125, 172], t, this.T('session4'), this.T('session4') + 1.25);
    }

    const bitmap = player.bitmap(t);
    if (bitmap) capture(g, bitmap, this.footage.dpr, crop, true);
  }
}
