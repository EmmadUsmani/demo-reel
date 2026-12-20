import { loadFootage, type Footage } from '@engine/assets';
import type { Frame } from '@engine/scene';
import { closeup, heading, shot, type Crop } from '../footage-art';
import { Narrated } from '../kit';

type View = {
  id: string;
  fraction?: number;
  plate: string;
  title: string;
  note: string;
  crop: Crop;
  focus?: Crop;
};

const creationCrop: Crop = [276, 76, 450, 266];

const views: View[] = [
  { id: 'workspace1', plate: 'list', title: 'Machines on this host', note: 'Linux desktop app', crop: [0, 54, 1085, 505] },
  { id: 'workspace1', fraction: 0.34, plate: 'create-form', title: 'Configure a new VM', note: 'Ubuntu guest · demo-studio', crop: [419, 223, 442, 380], focus: [429, 232, 422, 359] },
  { id: 'workspaceCreated', plate: 'creating', title: 'Creating demo-studio', note: 'Provisioning wait omitted', crop: creationCrop },
  { id: 'workspaceCreated', fraction: 0.34, plate: 'created', title: 'demo-studio is ready', note: 'Provisioning wait omitted', crop: creationCrop },
  { id: 'workspace2', plate: 'terminal', title: 'Back in demo-preview', note: 'CLI-created guest · Terminal over pinned SSH', crop: [260, 76, 760, 355], focus: [270, 80, 640, 299] },
  { id: 'editor', plate: 'files', title: 'Open release notes in Files', note: 'Monaco editor · Files over SFTP', crop: [275, 123, 920, 432], focus: [279, 129, 790, 375] },
  { id: 'workspace3', plate: 'status', title: 'Check the running guest', note: 'Overview · Resources and published listener', crop: [277, 135, 984, 465], focus: [277, 135, 491, 460] },
  { id: 'workspace3', fraction: 0.49, plate: 'logs', title: 'Follow the guest journal', note: 'Logs · demo-preview.service', crop: [275, 134, 970, 455], focus: [279, 139, 843, 399] },
  { id: 'otherHosts', plate: 'other-hosts', title: 'Connect through Other hosts', note: 'demo-lab · Pinned alias for the same guest', crop: [0, 63, 765, 454], focus: [0, 74, 765, 400] },
];

export default class Desktop extends Narrated {
  protected readonly ids = ['workspace1', 'workspaceCreated', 'workspace2', 'editor', 'workspace3', 'otherHosts'];
  private footage!: Footage;
  protected async setup() { this.footage = await loadFootage('homebox'); }

  render(f: Frame) {
    const start = (view: View) => view === views[0] ? 0 : this.at(view.id, view.fraction ?? 0);
    const view = views.findLast(item => f.lt >= start(item))!;
    const t = start(view);
    const crop = view.focus ? closeup(view.crop, view.focus, f.lt, t + 0.27, t + 1.65) : view.crop;
    heading(this.g, f, 'HOMEBOX DESKTOP  /  UBUNTU x86-64', view.title, view.note);
    shot(this.g, this.footage, 'desktop-' + view.plate, crop);
  }
}
