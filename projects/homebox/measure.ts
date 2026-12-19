#!/usr/bin/env node
// Run with Node 22.14+ using node --experimental-strip-types projects/homebox/measure.ts.
import { KokoroTTS } from 'kokoro-js';
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { SCRIPT } from './script.ts';
import { readWav, speechSeconds, takeKey, writeWav } from '../news-digest/vo.ts';

const VOICE = 'af_heart';
const SPEED = 1;
const voDir = path.resolve(import.meta.dirname, '../../out/audio-homebox/vo');
const lengthsFile = path.join(import.meta.dirname, 'vo-lengths.json');
await mkdir(voDir, { recursive: true });

let tts: Awaited<ReturnType<typeof KokoroTTS.from_pretrained>> | undefined;
const lengths: Record<string, number> = {};

for (const [id, text] of Object.entries(SCRIPT)) {
  const key = takeKey(VOICE, SPEED, text);
  const file = path.join(voDir, `${id}-${key}.wav`);
  if (!existsSync(file)) {
    tts ??= await KokoroTTS.from_pretrained('onnx-community/Kokoro-82M-v1.0-ONNX', {
      dtype: 'fp32',
      device: 'cpu',
    });
    const audio = await tts.generate(text, { voice: VOICE, speed: SPEED });
    await writeFile(file, new Uint8Array(writeWav(audio.audio, audio.sampling_rate)));
  }
  const wav = Uint8Array.from(await readFile(file));
  const { samples, rate } = readWav(wav.buffer);
  const seconds = speechSeconds(samples, rate);
  lengths[id] = seconds;
  console.log(`${seconds.toFixed(2).padStart(6)}s  ${id}: ${text}`);
}

await writeFile(lengthsFile, JSON.stringify(lengths, null, 2) + '\n');
const total = Object.values(lengths).reduce((sum, seconds) => sum + seconds, 0);
console.log(`Measured ${Object.keys(lengths).length} lines, ${total.toFixed(1)} seconds of speech`);
