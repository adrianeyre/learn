import { spawn } from 'node:child_process';
import { mkdir, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { Page, PageScreenshotOptions } from '@playwright/test';
import { captionsFor, pronounce, sentences, spellCode } from '../../src/lib/video/narration.ts';
import type { Caption, Chapter } from '../../src/lib/video/narration.ts';
import type { Voice } from './voice.ts';

/** 25 frames a second: ffmpeg's concat reader times still pictures in 25ths, so every picture's length is exact. */
export const FPS = 25;
const SENTENCE_GAP = 0.25;
const CUE_GAP = 0.45;

/** Runs a program, failing with what it said if it fails. */
export function run(command: string, args: readonly string[]): Promise<string> {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { stdio: ['ignore', 'pipe', 'pipe'] });
    let out = '';
    let err = '';
    child.stdout.on('data', (d: Buffer) => (out += d.toString()));
    child.stderr.on('data', (d: Buffer) => (err += d.toString()));
    child.on('error', (e) => reject(new Error(`${command} could not start: ${e.message}`)));
    child.on('close', (code) =>
      code === 0 ? resolve(out) : reject(new Error(`${command} failed (${code}):\n${err.slice(-2000)}`)),
    );
  });
}

/** Takes a picture of a page. Chromium sometimes can't when the computer is busy, so it gets a few tries. */
export async function picture(page: Page, options: PageScreenshotOptions): Promise<void> {
  for (let tries = 5; ; tries--) {
    try {
      await page.screenshot(options);
      return;
    } catch (error) {
      if (tries <= 1) throw error;
      await page.waitForTimeout(1000);
    }
  }
}

/**
 * A video being made. Its clock isn't the real one: each picture of the page is given a length, and each sentence a
 * place on the same clock, so the sound and picture stay in step however fast or slow this computer is.
 */
export class Film {
  readonly captions: Caption[] = [];
  readonly chapters: Chapter[] = [];
  private readonly pictures: { file: string; frames: number }[] = [];
  private readonly sounds: { at: number; samples: Float32Array }[] = [];
  private frames = 0;
  private readonly page: Page;
  private readonly voice: Voice;
  private readonly pronunciation: Readonly<Record<string, string>>;
  /** Where pictures are kept; without it none are taken, for checking a script. */
  private readonly dir: string | undefined;

  private constructor(page: Page, voice: Voice, pronunciation: Readonly<Record<string, string>>, dir?: string) {
    this.page = page;
    this.voice = voice;
    this.pronunciation = pronunciation;
    this.dir = dir;
  }

  static async start(page: Page, voice: Voice, pronunciation: Readonly<Record<string, string>>, dir?: string) {
    if (dir) {
      await rm(dir, { recursive: true, force: true });
      await mkdir(dir, { recursive: true });
    }
    return new Film(page, voice, pronunciation, dir);
  }

  /** Whether pictures are being taken, not just a script checked. */
  get taking(): boolean {
    return this.dir !== undefined;
  }

  get time(): number {
    return this.frames / FPS;
  }

  chapter(title: string): void {
    this.chapters.push({ start: this.time, title });
  }

  /** Takes a picture of the page as it is now, to show for this many frames. */
  async shoot(frames = 1): Promise<void> {
    this.frames += frames;
    if (!this.dir) return;
    const file = `${String(this.pictures.length).padStart(5, '0')}.png`;
    await picture(this.page, { path: join(this.dir, file), scale: 'device' });
    this.pictures.push({ file, frames });
  }

  /** Shows the page as it is now until this time. */
  async holdUntil(time: number): Promise<void> {
    const frames = Math.ceil(time * FPS) - this.frames;
    if (frames > 0) await this.shoot(frames);
  }

  /** Says some narration while `action` happens on the page, which is told when the speaking ends. */
  async say(text: string, action?: (end: number) => Promise<void>): Promise<void> {
    let at = this.time;
    for (const sentence of sentences(text)) {
      const samples = await this.voice.speak(spellCode(pronounce(sentence, this.pronunciation)));
      const end = at + samples.length / this.voice.sampleRate;
      this.sounds.push({ at, samples });
      this.captions.push(...captionsFor(sentence, at, end));
      at = end + SENTENCE_GAP;
    }
    const end = at - SENTENCE_GAP;
    await action?.(end);
    await this.holdUntil(end + CUE_GAP);
  }

  /** Joins the pictures and sound into an MP4. */
  async save(output: string): Promise<void> {
    if (!this.dir) throw new Error('No pictures were taken, so there is no video to save');
    const { sampleRate } = this.voice;
    const track = new Int16Array(Math.ceil(this.time * sampleRate));
    for (const { at, samples } of this.sounds) {
      const from = Math.round(at * sampleRate);
      samples.forEach((s, i) => (track[from + i] = Math.round(Math.max(-1, Math.min(1, s)) * 32767)));
    }
    const sound = join(this.dir, 'narration.pcm');
    await writeFile(sound, new Uint8Array(track.buffer));
    const list = this.pictures.map((p) => `file '${p.file}'\nduration ${(p.frames / FPS).toFixed(2)}`);
    // The concat reader ignores the last picture's length unless the picture is listed once more.
    const listFile = join(this.dir, 'pictures.txt');
    await writeFile(listFile, `${list.join('\n')}\nfile '${this.pictures.at(-1)!.file}'\n`);
    await run('ffmpeg', [
      ...['-y', '-hide_banner', '-loglevel', 'error'],
      ...['-f', 'concat', '-i', listFile],
      ...['-f', 's16le', '-ar', String(sampleRate), '-ac', '1', '-i', sound],
      ...['-vf', 'scale=1920:1080:out_color_matrix=bt709:out_range=tv,format=yuv420p', '-r', String(FPS)],
      ...['-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-tune', 'stillimage', '-g', String(FPS * 5)],
      ...['-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709'],
      ...['-af', 'loudnorm=I=-16:TP=-1.5:LRA=11', '-c:a', 'aac', '-b:a', '160k', '-ar', '48000'],
      ...['-t', this.time.toFixed(2), '-movflags', '+faststart', output],
    ]);
  }
}
