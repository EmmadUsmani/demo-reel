#!/usr/bin/env bun
// Build the Homebox CLI with `go build -o /path/to/demo-reel/out/cli/box ./cmd/box`.
// Run `bun projects/homebox/capture.ts` from the demo-reel worktree.
// HOMEBOX_SOURCE can point to another checkout with the desktop dependencies installed.
// --live only reads the separately provisioned demo-reel VM in HOMEBOX_DEMO_HOME/b.
// Ubuntu native capture from the production bundle built by desktop/scripts/build.js:
//   bun projects/homebox/capture.ts --native   # or --creation-only for the desktop creation plates
// Review and redact the plates in the printed evidence directory before copying them into the edit:
//   bun projects/homebox/capture.ts --publish-native RUN_DIR SHOT [SHOT ...]
//   bun projects/homebox/capture.ts --publish-cli RUN_DIR CLIP SEGMENT [SEGMENT ...]
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync, rmSync, copyFileSync, renameSync } from 'node:fs';
import { homedir } from 'node:os';
import path from 'node:path';
import { DPR, Footage, launch, VIEWPORT, type Shot } from '../../capture/lib';
import type { Clip } from '../../capture/record';

const engine = path.resolve(import.meta.dir, '../..');
const source = process.env.HOMEBOX_SOURCE ?? path.join(homedir(), 'projects/homebox');
const evidenceRoot = path.join(homedir(), 'projects/sandbox/tickets/homebox-demo-reel/capture');
function evidenceDirectory() {
  const output = realpathSync(process.argv[3] ?? '');
  if (path.dirname(output) !== realpathSync(evidenceRoot)) throw new Error('Pass a capture run directory');
  return output;
}
const mode = process.argv[2];
if (mode === '--native' || mode === '--creation-only' || mode === '--terminal-only') {
  mkdirSync(evidenceRoot, { recursive: true, mode: 0o700 });
  const output = mkdtempSync(path.join(evidenceRoot, 'take-'));
  console.log(`Capture evidence: ${output}`);
  execFileSync('bash', [path.join(import.meta.dir, 'capture-linux.sh'), source, output, mode], { stdio: 'inherit' });
  process.exit(0);
}
if (mode === '--publish-cli') {
  const output = evidenceDirectory();
  const [id, ...segments] = process.argv.slice(4);
  const safeName = (value: string) => /^[a-z][a-z0-9-]+$/.test(value);
  if (!id || !safeName(id) || !segments.length || new Set(segments).size !== segments.length ||
      segments.some((name) => !safeName(name) || !existsSync(path.join(output, `${name}.mp4`)))) {
    throw new Error('Pass a clip ID and the names of its reviewed MP4 segments without extensions');
  }
  const footage = new Footage('homebox');
  const staging = mkdtempSync(path.join(output, 'frames-'));
  const dir = path.join(footage.dir, id);
  const clip: Clip = { dir: id, fps: 12, scrollY: 0, frames: [], marks: {} };
  const boxes = { screen: { x: 0, y: 0, w: VIEWPORT.width, h: VIEWPORT.height } };
  const terminalIndex = path.join(output, 'terminal-shots.json');
  const terminalShots: Record<string, Shot> = existsSync(terminalIndex)
    ? JSON.parse(readFileSync(terminalIndex, 'utf8')) : {};
  const shotForSegment: Record<string, string> = { 'cli-create-progress': 'cli-create-start', 'cli-ssh': 'guest' };
  for (const segment of segments) {
    const frame = clip.frames.length;
    execFileSync('ffmpeg', ['-nostdin', '-v', 'error', '-i', path.join(output, `${segment}.mp4`),
      '-an', '-vf', `fps=${clip.fps},scale=${VIEWPORT.width * DPR}:${VIEWPORT.height * DPR}`,
      '-threads', '2', '-q:v', '4', '-start_number', String(frame), path.join(staging, '%06d.jpg')]);
    const frames = readdirSync(staging).sort().slice(frame);
    if (!frames.length) throw new Error(`Empty clip segment: ${segment}`);
    clip.marks[segment] = { frame, scrollY: 0, boxes };
    clip.frames.push(...frames.map((file) => ({ file, x: -100, y: -100, down: false })));
    const shot = terminalShots[shotForSegment[segment] ?? segment];
    clip.marks[`${segment}-end`] = { frame: clip.frames.length - 1, scrollY: 0, boxes: shot?.boxes ?? boxes };
  }
  mkdirSync(dir, { recursive: true });
  for (const frame of clip.frames) copyFileSync(path.join(staging, frame.file), path.join(dir, frame.file));
  footage.clips[id] = clip;
  footage.save();
  process.exit(0);
}
if (mode === '--publish-native') {
  const output = evidenceDirectory();
  const ids = [...new Set(process.argv.slice(4))];
  if (!ids.length) throw new Error('List the shot IDs reviewed for publication');
  const available: Record<string, Shot> = {};
  for (const index of ['native-shots.json', 'terminal-shots.json']) {
    const file = path.join(output, index);
    if (existsSync(file)) Object.assign(available, JSON.parse(readFileSync(file, 'utf8')));
  }
  for (const id of ids) {
    const shot = available[id];
    if (!/^[a-z][a-z0-9-]+$/.test(id) || !shot || shot.file !== `${id}.png`) {
      throw new Error(`Unknown capture shot: ${id}`);
    }
    const pixels = readFileSync(path.join(output, shot.file));
    if (pixels.subarray(1, 4).toString() !== 'PNG' || pixels.readUInt32BE(16) !== shot.w * DPR ||
        pixels.readUInt32BE(20) !== shot.h * DPR || shot.w > VIEWPORT.width || shot.h > VIEWPORT.height) {
      throw new Error(`Unexpected framebuffer geometry: ${id}`);
    }
  }
  const footage = new Footage('homebox');
  for (const id of ids) {
    const shot = available[id]!;
    const destination = path.join(footage.dir, shot.file);
    const staging = `${destination}.${process.pid}.png`;
    copyFileSync(path.join(output, shot.file), staging);
    try {
      renameSync(staging, destination);
    } finally {
      rmSync(staging, { force: true });
    }
    footage.shots[id] = shot;
  }
  footage.save();
  process.exit(0);
}

const xterm = path.join(source, 'desktop/frontend/node_modules/@xterm/xterm');
const font = readFileSync(path.join(engine, 'node_modules/@fontsource/jetbrains-mono/files/jetbrains-mono-latin-400-normal.woff2'));
const linuxBox = path.join(source, 'desktop/dist/homebox-linux/box');
const box = existsSync(linuxBox) ? linuxBox : path.join(engine, 'out/cli/box');
type Take = { id: string; args: string[]; expect: string; anchor: string; anchors?: Record<string, string> };
const helpTakes: Take[] = [
  {
    id: 'commands', args: ['--help'], expect: 'Manage home development VMs', anchor: 'Available Commands:',
    anchors: {
      create: 'Create and provision a VM', connect: 'Open an SSH session', observe: 'Show VM health and activity',
      images: 'Manage saved VM disks', doctor: 'Check VM isolation',
    },
  },
  { id: 'new', args: ['new', '--help'], expect: 'Create and provision a VM', anchor: '--image string', anchors: { profile: '--profile string' } },
  { id: 'status', args: ['status', '--help'], expect: 'Show VM health and activity', anchor: '--json' },
  { id: 'ssh', args: ['ssh', '--help'], expect: 'Open an SSH session', anchor: 'box ssh NAME' },
  { id: 'open', args: ['open', '--help'], expect: 'Open a published dev server', anchor: 'box open NAME' },
];
const liveTake: Take = {
  id: 'guest', args: ['ssh', 'demo-reel', '--', 'uname', '-sm'], expect: 'Linux ', anchor: 'Linux ',
};
const live = process.argv.includes('--live');
const takes = live ? [liveTake] : helpTakes;

// The plate is a real xterm.js session displaying verbatim stdout from the CLI.
// The dollar prompt and displayed argv are presentation, with no host or user name.
if (process.argv.includes('--headed')) throw new Error('Capture runs headlessly only');
mkdirSync(evidenceRoot, { recursive: true, mode: 0o700 });
const scratch = live ? realpathSync(process.env.HOMEBOX_DEMO_HOME ?? '') : mkdtempSync(path.join(evidenceRoot, 'help-'));
if (live && !/^v[a-zA-Z0-9_]+$/.test(path.basename(scratch))) throw new Error('Specify the disposable demo home');
if (live && path.dirname(scratch) !== realpathSync(path.join(engine, 'out'))) throw new Error('Legacy SSH capture requires an isolated home under out/');
try {
  const footage = new Footage('homebox');
  const { browser, page } = await launch({ colorScheme: 'dark' });
  try {
    const env = {
      PATH: process.env.PATH ?? '/usr/bin:/bin', LANG: 'C', TERM: 'xterm-256color',
      HOME: scratch, HOMEBOX_HOME: path.join(scratch, 'b'), LIMA_HOME: path.join(scratch, 'b/lima'), XDG_CACHE_HOME: path.join(scratch, 'cache'),
    };
    for (const { id, args, expect, anchor, anchors = {} } of takes) {
      const output = execFileSync(box, args, { cwd: scratch, env, encoding: 'utf8', timeout: 10_000 });
      if (live ? !/^Linux aarch64\s*$/.test(output) : !output.includes(expect)) throw new Error(`Unexpected CLI output for ${id}`);
      await page.goto('about:blank');
      await page.setContent('<main id="terminal"></main>');
      await page.addStyleTag({ path: path.join(xterm, 'css/xterm.css') });
      await page.addStyleTag({ content: `
        @font-face { font-family: "JetBrains Mono"; src: url(data:font/woff2;base64,${font.toString('base64')}) format("woff2"); }
        html, body { background: #0b0d11; margin: 0; overflow: hidden; }
        #terminal { margin: 38px 64px; }
      ` });
      await page.addScriptTag({ path: path.join(xterm, 'lib/xterm.js') });
      await page.evaluate(async ({ command, output }) => {
        const { Terminal } = window as typeof window & {
          Terminal: new (options: object) => {
            open(element: HTMLElement): void;
            write(text: string, callback: () => void): void;
          };
        };
        await document.fonts.load('18px "JetBrains Mono"');
        const terminal = new Terminal({
          cols: 120, rows: 36, fontFamily: '"JetBrains Mono", monospace', fontSize: 18,
          lineHeight: 1, convertEol: true, disableStdin: true,
          theme: { background: '#0b0d11', foreground: '#e6e8ee', green: '#7ad8b0' },
        });
        terminal.open(document.querySelector<HTMLElement>('#terminal')!);
        await new Promise<void>((done) => terminal.write(`\x1b[?25l\x1b[32m$\x1b[0m ${command}\n\n${output.trimEnd()}`, done));
      }, { command: ['box', ...args].join(' '), output });

      const rows = page.locator('.xterm-rows > div');
      await rows.filter({ hasText: expect }).first().waitFor();

      const commandRow = rows.filter({ hasText: ['$ box', ...args].join(' ') });
      const textRows = Object.fromEntries(Object.entries({ output: expect, focus: anchor, ...anchors })
        .map(([key, text]) => [key, rows.filter({ hasText: text })]));
      const measuredRows = { command: commandRow, ...textRows };
      for (const [key, row] of Object.entries(measuredRows)) {
        if (await row.count() !== 1) throw new Error(`Missing or ambiguous terminal row ${id}/${key}`);
      }
      await footage.shot(page, id, { screen: page.locator('.xterm-screen'), ...measuredRows });

      // xterm rows occupy the terminal width. Callouts anchor to the visible glyphs.
      for (const [key, row] of Object.entries(measuredRows)) {
        footage.shots[id]!.boxes[key] = await row.evaluate((element) => {
          const range = document.createRange();
          range.selectNodeContents(element);
          const { x, y, width, height } = range.getBoundingClientRect();
          return { x, y, w: width, h: height };
        });
      }
      const { screen } = footage.shots[id]!.boxes;
      if (!screen || screen.x + screen.w > VIEWPORT.width || screen.y + screen.h > VIEWPORT.height) {
        throw new Error(`Terminal extends beyond the capture viewport for ${id}: ${JSON.stringify(screen)}`);
      }
    }
    footage.save();
  } finally {
    await browser.close();
  }
} finally {
  if (!live) rmSync(scratch, { recursive: true });
}
