import { afterAll, beforeAll, expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import { installBrowser, project } from '../testing/browser';
import { SCRIPT, written } from './script';
import { markers, subtitles } from './tracks';
import lengths from './vo-lengths.json';

let restore: () => void;
let edit: Awaited<ReturnType<typeof project>>;
beforeAll(async () => {
  restore = installBrowser();
  edit = await project('homebox');
});
afterAll(() => restore());

test('each line has a source, a measured take and room in the edit', () => {
  const facts = readFileSync(new URL('./facts.md', import.meta.url), 'utf8');
  const ids = Object.keys(SCRIPT);
  expect([...facts.matchAll(/^- `([\w-]+)`/gm)].map(m => m[1])).toEqual(ids);
  expect(Object.keys(lengths)).toEqual(ids);
  const lines = edit.engine.narration();
  expect(lines.map(line => line.id)).toEqual(ids);
  for (const line of lines) {
    expect(line.text).toBe(SCRIPT[line.id]!);
    expect(line.caption).toBe(written(line.text));
    const seconds = lengths[line.id as keyof typeof lengths];
    expect(line.until - line.at, line.id).toBeGreaterThanOrEqual(seconds);
  }
});

test('the subtitle track preserves the script and the chapters span the edit', () => {
  const { engine } = edit;
  const lines = engine.narration().map(({ id, at, caption }) => ({
    id, at, text: caption!, end: at + lengths[id as keyof typeof lengths],
  }));
  const srt = subtitles(lines);
  const cues = srt.trim().split('\n\n').map(cue => cue.split('\n').slice(2));
  expect(cues.flat().join(' ')).toBe(lines.map(line => line.text).join(' '));
  for (const cue of cues) {
    expect(cue.length).toBeLessThanOrEqual(2);
    for (const row of cue) expect(row.length).toBeLessThanOrEqual(42);
  }
  const meta = markers(engine.timeline);
  expect(meta.match(/^START=/gm)).toHaveLength(6);
  expect(meta).toContain('START=0\n');
  expect(meta).toContain('END=' + Math.round(engine.duration * 1000) + '\n');
});
