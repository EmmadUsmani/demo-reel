#!/usr/bin/env bun
// Build the Homebox CLI with `go build -o /path/to/demo-reel/out/cli/box ./cmd/box`.
// Run `bun projects/homebox/capture.ts` from the demo-reel worktree.
// HOMEBOX_SOURCE can point to another checkout with the desktop dependencies installed.
// --live only reads the separately provisioned demo-reel VM in HOMEBOX_DEMO_HOME/b.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, realpathSync, rmSync } from 'node:fs';
import { homedir } from 'node:os';
import path from 'node:path';
import { Footage, launch, VIEWPORT } from '../../capture/lib';

const engine = path.resolve(import.meta.dir, '../..');
const source = process.env.HOMEBOX_SOURCE ?? path.join(homedir(), 'projects/homebox');
const xterm = path.join(source, 'desktop/frontend/node_modules/@xterm/xterm');
const font = readFileSync(path.join(engine, 'node_modules/@fontsource/jetbrains-mono/files/jetbrains-mono-latin-400-normal.woff2'));
const box = path.join(engine, 'out/cli/box');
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
const scratch = live ? realpathSync(process.env.HOMEBOX_DEMO_HOME ?? '') : mkdtempSync(path.join(engine, 'out/hb-'));
if (live && !/^v[a-zA-Z0-9_]+$/.test(path.basename(scratch))) throw new Error('Specify the disposable demo home');
if (path.dirname(scratch) !== realpathSync(path.join(engine, 'out'))) throw new Error('Capture requires an isolated home under out/');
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
