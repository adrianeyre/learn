import { createHash } from 'node:crypto';
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import * as ort from 'onnxruntime-web/wasm';
import { phonemize } from 'phonemizer';
import { isPiperConfig, normaliseLoudness, phonemeIds } from '../../src/lib/read-aloud/piper-phonemes.ts';
import type { PiperConfig } from '../../src/lib/read-aloud/piper-phonemes.ts';
import type { PiperFile, PiperModel } from '../../src/lib/read-aloud/piper-models.ts';

/**
 * Speaks narration in a pinned Piper voice on this computer, as Read Aloud does in the browser (`piper-worker.ts`,
 * ADR 0016). The voice is downloaded once and checked against its pin every time it's used. Each spoken sentence is
 * kept too: Piper never says a sentence the same way twice, so without that every render would be timed differently.
 */

const sha256 = (data: Uint8Array | string) => createHash('sha256').update(data).digest('hex');

async function pinnedFile(dir: string, file: PiperFile): Promise<Uint8Array> {
  const path = join(dir, file.sha256);
  const matches = (data: Uint8Array) => data.byteLength === file.bytes && sha256(data) === file.sha256;
  const kept = await readFile(path).catch(() => undefined);
  if (kept && matches(kept)) return kept;
  console.log(`Downloading ${file.url} (${(file.bytes / 1e6).toFixed(1)} MB)…`);
  const response = await fetch(file.url);
  if (!response.ok) throw new Error(`${file.url} answered ${response.status}`);
  const data = new Uint8Array(await response.arrayBuffer());
  if (!matches(data)) throw new Error(`${file.url} doesn't match its pinned size and SHA-256`);
  await writeWhole(path, data);
  return data;
}

/** Writes a file under another name first, so a run that's stopped part way never leaves half a file behind. */
async function writeWhole(path: string, data: Uint8Array): Promise<void> {
  const part = `${path}.${process.pid}.part`; // several renders can share the folder
  await writeFile(part, data);
  await rename(part, path);
}

export interface Voice {
  sampleRate: number;
  speak(text: string): Promise<Float32Array>;
}

/** Says nothing, at once: for checking a script without making its video. */
export const silentVoice: Voice = { sampleRate: 1000, speak: () => Promise.resolve(new Float32Array(100)) };

export async function loadVoice(model: PiperModel, cacheDir: string): Promise<Voice> {
  await mkdir(cacheDir, { recursive: true });
  const parsed: unknown = JSON.parse(new TextDecoder().decode(await pinnedFile(cacheDir, model.config)));
  if (!isPiperConfig(parsed)) throw new Error(`${model.name}: not a Piper voice's config`);
  const config: PiperConfig = parsed;
  if (config.num_speakers > 1) throw new Error(`${model.name} has many speakers; the video voice needs just one`);
  ort.env.wasm.numThreads = 1;
  const session = await ort.InferenceSession.create(await pinnedFile(cacheDir, model.model));

  const synthesise = async (text: string): Promise<Float32Array> => {
    const ids = await phonemeIds(text, config, phonemize);
    const { noise_scale, length_scale, noise_w } = config.inference;
    const output = await session.run({
      input: new ort.Tensor('int64', BigInt64Array.from(ids.map(BigInt)), [1, ids.length]),
      input_lengths: new ort.Tensor('int64', BigInt64Array.from([BigInt(ids.length)]), [1]),
      scales: new ort.Tensor('float32', Float32Array.from([noise_scale, length_scale, noise_w]), [3]),
    });
    const sound = output[session.outputNames[0]!]?.data;
    if (!(sound instanceof Float32Array)) throw new Error(`the voice made no sound for: ${text}`);
    return normaliseLoudness(sound);
  };

  return {
    sampleRate: config.audio.sample_rate,
    async speak(text) {
      const path = join(cacheDir, `${sha256(`${model.model.sha256}\n${text}`)}.f32`);
      const kept = await readFile(path).catch(() => undefined);
      // Copied, because a Float32Array must start on a multiple of 4 bytes and Node's file buffers needn't.
      if (kept) return new Float32Array(new Uint8Array(kept).buffer);
      const samples = await synthesise(text);
      await writeWhole(path, new Uint8Array(samples.buffer, samples.byteOffset, samples.byteLength));
      return samples;
    },
  };
}
