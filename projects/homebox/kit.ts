import { Scene, type Cue, type Line } from '@engine/scene';
import { lerp } from '@engine/util';
import { SCRIPT, written } from './script';
import lengths from './vo-lengths.json';

export { along, edge, mono, text, type G, type Pt } from '../news-digest/kit';

/** Picture and sound share one clock. Every beat has room for a breath after its take. */
export abstract class Narrated extends Scene {
  protected abstract readonly ids: string[];
  private readonly starts = new Map<string, number>();
  private readonly ends = new Map<string, number>();
  private total = 0;

  async init() {
    let t = 0.55;
    for (const id of this.ids) {
      const duration = (lengths as Record<string, number>)[id];
      if (!duration || !SCRIPT[id]) throw new Error('Missing measured take for ' + id);
      this.starts.set(id, t);
      t += duration + 0.46;
      this.ends.set(id, t);
    }
    this.total = t + 0.6;
    await this.setup();
  }

  protected async setup() {}
  protected T(id: string) { return this.starts.get(id)!; }
  protected E(id: string) { return this.ends.get(id)!; }
  protected at(id: string, k: number) { return lerp(this.T(id), this.E(id), k); }
  duration() { return this.total; }
  stops() { return this.ids.map(id => this.E(id) - 0.7); }
  narration(): Line[] {
    return this.ids.map(id => ({
      id, at: this.T(id), until: this.E(id), text: SCRIPT[id]!, caption: written(SCRIPT[id]!),
    }));
  }
  cues(): Cue[] {
    return this.ids.map(id => ({ kind: 'tick', t: this.T(id), gain: 0.38 }));
  }
}
