#!/usr/bin/env bun
// Make switchable English subtitles and MP4 chapters from the same edit as the picture.
import path from 'node:path';
import { openApp, parseArgs } from '../../scripts/lib';
import { SCRIPT, written } from './script';

type Caption = { id: string; at: number; end: number; text: string };
type Scene = { id: string; start: number; end: number };

// Break on the pauses in the af_heart takes. Seconds are relative to each line's
// start, so moving a whole scene leaves the phrase breaks alone.
const breaks: Record<string, [seconds: number, nextWords: string][]> = {
  premise1: [[3.06, 'It needs'], [5.18, 'Should']],
  premise2: [[3.04, 'Connect']],
  premise3: [[3.52, 'and test'], [5.38, 'Claude']],
  session1: [[3.79, 'Here we'], [5.56, '4 GiB']],
  session2: [[2.96, 'The reply']],
  session3: [[3.49, 'box status']],
  workspace1: [[2.83, 'Open New'], [5.16, 'processor count']],
  workspaceCreated: [[2.65, 'After the wait'], [4.12, 'confirms']],
  workspace2: [[2.96, 'Terminal opens']],
  editor: [[3.09, 'Terminal and'], [6.50, 'with separate']],
  workspace3: [[2.87, 'In Logs']],
  otherHosts: [[1.25, 'demo-lab']],
  images1: [[1.91, 'box new']],
  images2: [[2.90, 'A clone']],
  images3: [[2.65, 'If you'], [5.54, 'its login']],
  images4: [[3.98, 'boots'], [6.17, 'Resuming']],
  profiles1: [[4.07, 'Ubuntu can'], [6.35, 'Windows hosting']],
  profiles2: [[4.50, 'Playwright']],
  profiles3: [[3.18, 'installer'], [6.28, 'Each copy']],
  profiles4: [[5.66, 'and register']],
  profiles5: [[4.83, 'The guest']],
  nested1: [[3.47, 'to give'], [6.32, 'for the Android']],
  nested2: [[3.00, 'The inner'], [4.46, 'but overlapping']],
  nested3: [[5.36, 'then checks']],
  core1: [[1.68, 'In the command'], [4.59, 'On the desktop']],
  core2: [[1.94, 'It allocates'], [4.46, 'and starts']],
  core3: [[2.31, 'and calls'], [4.69, 'The guest']],
  hosts1: [[4.71, 'Separate']],
  hosts2: [[4.63, 'KVM']],
  hosts3: [[2.77, 'For the first']],
  files1: [[1.50, 'Assume']],
  files2: [[2.08, 'Ubuntu'], [5.90, 'or SSH']],
  files3: [[2.50, 'On Linux'], [5.63, 'and seccomp']],
  egress1: [[2.02, 'The guest'], [5.66, 'to its own']],
  netstack: [[1.92, 'The gateway'], [6.08, 'before opening']],
  egress2: [[3.33, 'for things'], [6.34, 'and drops']],
  egress3: [[2.28, 'and the gateway'], [4.14, 'Changing']],
  egress4: [[2.67, 'The gateway'], [6.42, 'after name']],
  egress5: [[4.64, 'The host']],
  ssh1: [[2.49, 'For laptop'], [6.18, 'and install']],
  ssh2: [[1.52, 'the relay'], [5.50, 'If it']],
  ssh3: [[2.08, 'Does the'], [4.42, 'have the guest']],
  ssh4: [[2.27, 'After'], [4.77, 'review']],
  ssh5: [[2.10, 'By default'], [4.95, 'host port']],
  display1: [[4.71, 'KasmVNC']],
  display2: [[2.36, 'confirms']],
  displayPath: [[2.79, 'The proxy'], [5.50, 'to the guest']],
  display3: [[5.15, 'The Mac']],
  github1: [[2.10, 'On the host']],
  github2: [[1.33, 'a confined'], [5.54, 'Deletions']],
  github3: [[1.75, 'Only after'], [3.76, 'does the gateway']],
  github4: [[2.97, 'And logins']],
  limits1: [[3.74, 'Choose']],
  limits2: [[2.75, 'denied'], [5.18, 'and confinement']],
  end: [[3.24, 'and you keep']],
};

const chapters = new Map([
  ['title', 'A machine of its own'],
  ['guests', 'Choosing a guest'],
  ['architecture', 'Inside Homebox'],
  ['isolation', 'The isolation boundary'],
  ['access', 'Getting in'],
  ['credentials', 'Delegating access'],
]);

const ms = (seconds: number) => Math.round(seconds * 1000);
const stamp = (seconds: number) => new Date(ms(seconds)).toISOString().slice(11, 23).replace('.', ',');

function wrapped(text: string) {
  if (text.length <= 42) return text;
  const spaces = [...text.matchAll(/ /g)].map(m => m.index);
  // Prefer a break before a clause. Keep articles and prepositions with their objects.
  function distance(i: number) {
    const before = text.slice(0, i), after = text.slice(i + 1);
    if (Math.max(before.length, after.length) > 42) return Infinity;
    const penalty = /\b(a|an|of|the|to|and|on|its|that|over|your|in|for|or|as|it|with|host|virtual|coding|numeric|Ubuntu|processor|provisioned|matching|GitHub|first|own|gVisor’s|host’s)$/i.test(before) ? 12 : 0;
    const bonus = /[,.]$/.test(before) || /^(and|or|but|to|on|over|before|with|in|for|from|as) /.test(after) ? 6 : 0;
    return Math.abs(i - text.length / 2) + penalty - bonus;
  }
  const mid = spaces.sort((a, b) => distance(a) - distance(b))[0]!;
  if (Math.max(mid, text.length - mid - 1) > 42) throw new Error('Split caption: ' + text);
  return text.slice(0, mid) + '\n' + text.slice(mid + 1);
}

export function subtitles(lines: Caption[]) {
  const cues: string[] = [];
  for (const { id, at, end, text } of lines) {
    if (text !== written(SCRIPT[id]!)) throw new Error('Mix again for ' + id);
    let start = at, index = 0;
    function cue(until: number, next: number) {
      if (until - start < 1 || next <= index) throw new Error('Check caption timing for ' + id);
      cues.push(`${cues.length + 1}\n${stamp(start)} --> ${stamp(until)}\n${wrapped(text.slice(index, next).trim())}\n`);
      start = until;
      index = next;
    }
    for (const [offset, phrase] of breaks[id] ?? []) cue(at + offset, text.indexOf(phrase, index));
    cue(end + 0.2, text.length);
  }
  return cues.join('\n');
}

export function markers(timeline: Scene[]) {
  const cards = timeline.filter(scene => chapters.has(scene.id));
  if (cards.length !== chapters.size) throw new Error('Check Homebox chapter list');
  return [';FFMETADATA1', 'title=Homebox • A machine of its own', ...cards.map(({ id, start }, i) => {
    const end = cards[i + 1]?.start ?? timeline.at(-1)!.end;
    return `[CHAPTER]\nTIMEBASE=1/1000\nSTART=${ms(start)}\nEND=${ms(end)}\ntitle=${chapters.get(id)}`;
  })].join('\n') + '\n';
}

// The MOV muxer can enable the only subtitle even with -disposition:s:0 0.
// Clear track_enabled for the subtitle handler only, leaving the chapter track alone.
function optionalCaptions(mp4: Buffer) {
  function boxes(start: number, end: number, type: string) {
    const matches: number[] = [];
    for (let pos = start; pos < end;) {
      const size = mp4.readUInt32BE(pos);
      if (size < 8 || pos + size > end) throw new Error('Unexpected MP4 box size');
      if (mp4.toString('ascii', pos + 4, pos + 8) === type) matches.push(pos);
      pos += size;
    }
    return matches;
  }
  const children = (box: number, type: string) => boxes(box + 8, box + mp4.readUInt32BE(box), type);
  const movie = boxes(0, mp4.length, 'moov')[0]!;
  for (const track of children(movie, 'trak')) {
    const media = children(track, 'mdia')[0]!;
    const handler = children(media, 'hdlr')[0]!;
    if (mp4.toString('ascii', handler + 16, handler + 20) !== 'sbtl') continue;
    const flags = children(track, 'tkhd')[0]! + 11;
    mp4[flags] = mp4[flags]! & ~1;
    return mp4;
  }
  throw new Error('No subtitle track in Homebox MP4');
}

if (import.meta.main) {
  const { opt, flag } = parseArgs(process.argv.slice(2));
  if (flag('optional-captions')) {
    const input = await Bun.file(opt('input', 'out/homebox-tracks.mp4')!).arrayBuffer();
    await Bun.write(opt('out', 'out/homebox.mp4')!, optionalCaptions(Buffer.from(input)));
    process.exit(0);
  }
  const out = path.resolve(opt('out', 'out/audio-homebox')!);
  const captions: Caption[] = await Bun.file(out + '/captions.json').json();
  await Bun.write(out + '/en.srt', subtitles(captions));
  const { page, browser, stop } = await openApp({ edit: 'homebox' });
  try {
    const timeline: Scene[] = await page.evaluate(() => (window as any).__video.timeline);
    await Bun.write(out + '/chapters.ffmeta', markers(timeline));
  } finally {
    await browser.close();
    stop();
  }
}
