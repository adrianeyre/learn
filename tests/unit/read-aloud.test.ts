import { describe, expect, it, vi } from 'vitest';
import { createReadAloud, sentenceSpans, splitSentences } from '../../src/lib/read-aloud/service';
import type { SpeechLike } from '../../src/lib/read-aloud/service';
import type { NeuralVoices, Sound, VoiceDownload } from '../../src/lib/read-aloud/piper';
import { DEFAULT_VOICE, resolveVoice, VOICE_CHOICES, voiceGender } from '../../src/lib/read-aloud/voices';

interface FakeUtterance {
  text: string;
  lang: string;
  rate: number;
  pitch: number;
  voice: unknown;
  onend: (() => void) | null;
  onerror: (() => void) | null;
}

function fakeSynth() {
  const spoken: FakeUtterance[] = [];
  const synth: SpeechLike & { spoken: FakeUtterance[] } = {
    spoken,
    speak: vi.fn((u) => void spoken.push(u as unknown as FakeUtterance)),
    cancel: vi.fn(),
    pause: vi.fn(),
    resume: vi.fn(),
    getVoices: () =>
      [
        { name: 'Daniel', lang: 'en-GB', localService: true },
        { name: 'Samantha', lang: 'en-US', localService: true },
      ] as SpeechSynthesisVoice[],
  };
  const make = (text: string) =>
    ({
      text,
      lang: '',
      rate: 1,
      pitch: 1,
      voice: null,
      onend: null,
      onerror: null,
    }) as unknown as SpeechSynthesisUtterance;
  return { synth, make };
}

describe('splitSentences', () => {
  it('splits on sentence endings and keeps punctuation', () => {
    expect(splitSentences('Hello there. How are you?  Fine!')).toEqual(['Hello there.', 'How are you?', 'Fine!']);
    expect(splitSentences('No full stop')).toEqual(['No full stop']);
    expect(splitSentences('   ')).toEqual([]);
  });
});

describe('Read Aloud service', () => {
  it('is unsupported, and does nothing, without speech synthesis', () => {
    const reader = createReadAloud(null);
    expect(reader.supported).toBe(false);
    reader.speak('a', 'Hello.');
    expect(reader.get().status).toBe('idle');
  });

  it('speaks sentence by sentence at the chosen rate and voice', () => {
    const { synth, make } = fakeSynth();
    const reader = createReadAloud(synth, make);
    reader.speak('step-a', 'One. Two.', { rate: 1.25, voice: 'us-female' });
    expect(reader.get()).toEqual({ status: 'playing', owner: 'step-a', sentence: 0 });
    expect(synth.spoken).toHaveLength(1);
    expect(synth.spoken[0]).toMatchObject({
      text: 'One.',
      lang: 'en-US',
      rate: 1.25,
      pitch: 1,
      voice: { name: 'Samantha' },
    });
    synth.spoken[0]!.onend?.();
    expect(synth.spoken[1]?.text).toBe('Two.');
    synth.spoken[1]!.onend?.();
    expect(reader.get().status).toBe('idle');
  });

  it('plays, pauses, resumes and stops', () => {
    const { synth, make } = fakeSynth();
    const reader = createReadAloud(synth, make);
    reader.speak('a', 'Hello.');
    reader.pause();
    expect(reader.get().status).toBe('paused');
    expect(synth.pause).toHaveBeenCalledOnce();
    reader.resume();
    expect(reader.get().status).toBe('playing');
    reader.stop();
    expect(reader.get()).toEqual({ status: 'idle', owner: null, sentence: -1 });
    expect(synth.cancel).toHaveBeenCalled();
  });

  it('starting another reading stops the current one', () => {
    const { synth, make } = fakeSynth();
    const reader = createReadAloud(synth, make);
    reader.speak('a', 'First. Still first.');
    const first = synth.spoken[0]!;
    reader.speak('b', 'Second.');
    expect(reader.get().owner).toBe('b');
    // A late "end" event from the old reading must not carry on reading it.
    first.onend?.();
    expect(synth.spoken.map((u) => u.text)).toEqual(['First.', 'Second.']);
  });

  it('notifies subscribers of every change', () => {
    const { synth, make } = fakeSynth();
    const reader = createReadAloud(synth, make);
    const listener = vi.fn();
    reader.subscribe(listener);
    reader.speak('a', 'Hi.');
    reader.stop();
    expect(listener).toHaveBeenCalledTimes(2);
  });
});

const voice = (name: string, lang: string, localService = true) =>
  ({ name, lang, localService }) as SpeechSynthesisVoice;

describe('sentenceSpans', () => {
  it('ends sentences only at punctuation followed by a space or the end', () => {
    const text = 'Docker 29.1 is out. Use e.g.this! Done';
    expect(sentenceSpans(text).map(([s, e]) => text.slice(s, e))).toEqual([
      'Docker 29.1 is out.',
      'Use e.g.this!',
      'Done',
    ]);
  });

  it('keeps closing quotes and brackets with their sentence', () => {
    expect(splitSentences('He said “hi.” Then (he left.) OK')).toEqual(['He said “hi.”', 'Then (he left.)', 'OK']);
  });
});

describe('the six voices', () => {
  const devices = [
    voice('Samantha', 'en-US'),
    voice('Thomas', 'fr-FR'),
    voice('Daniel', 'en_GB'),
    voice('Kate', 'en-GB', false),
    voice('Google UK English Male', 'en-GB', false),
    voice('Microsoft Guy Online (Natural) - English (United States)', 'en-US', false),
    voice('Moira', 'en-IE'),
    voice('Microsoft Connor Online (Natural) - English (Ireland)', 'en-IE', false),
  ];

  it('offers British, American and Irish, male and female, with British male the default', () => {
    expect(VOICE_CHOICES.map((c) => c.label)).toEqual([
      'British male',
      'British female',
      'American male',
      'American female',
      'Irish male',
      'Irish female',
    ]);
    expect(DEFAULT_VOICE).toBe('gb-male');
  });

  it('tells male and female voices apart by name', () => {
    expect(voiceGender(voice('Daniel', 'en-GB'))).toBe('male');
    expect(voiceGender(voice('Google UK English Female', 'en-GB'))).toBe('female');
    expect(voiceGender(voice('Google UK English Male', 'en-GB'))).toBe('male');
    expect(voiceGender(voice('Google US English', 'en-US'))).toBe('female');
    expect(voiceGender(voice('Microsoft Emily Online (Natural) - English (Ireland)', 'en-IE'))).toBe('female');
    expect(voiceGender(voice('Mystery', 'en-GB'))).toBeNull();
  });

  it('matches each choice to a device voice with that accent and gender, local voices first', () => {
    const name = (id: Parameters<typeof resolveVoice>[1]) => resolveVoice(devices, id).voice?.name;
    expect(name('gb-male')).toBe('Daniel');
    expect(name('gb-female')).toBe('Kate');
    expect(name('us-male')).toMatch(/^Microsoft Guy/);
    expect(name('us-female')).toBe('Samantha');
    expect(name('ie-male')).toMatch(/^Microsoft Connor/);
    expect(name('ie-female')).toBe('Moira');
    expect(resolveVoice(devices, null).voice?.name).toBe('Daniel');
    expect(resolveVoice(devices, 'ie-female')).toMatchObject({ exact: true, pitch: 1 });
  });

  it('uses the nearest voice when there is no exact match, adjusting pitch for the other gender', () => {
    const few = [voice('Samantha', 'en-US'), voice('Daniel', 'en-GB'), voice('Thomas', 'fr-FR')];
    // No Irish voices: Irish male falls back to a British male voice.
    expect(resolveVoice(few, 'ie-male')).toMatchObject({ voice: { name: 'Daniel' }, exact: false, pitch: 1 });
    // No American male: an English male voice before an American female one.
    expect(resolveVoice(few, 'us-male')).toMatchObject({ voice: { name: 'Daniel' }, exact: false });
    // No female British voice at all: an English female voice.
    expect(resolveVoice(few, 'gb-female')).toMatchObject({ voice: { name: 'Samantha' }, exact: false, pitch: 1 });
    // Only a male voice: it stands in for a female one at a higher pitch.
    const only = resolveVoice([voice('Daniel', 'en-GB')], 'gb-female');
    expect(only).toMatchObject({ voice: { name: 'Daniel' }, exact: false });
    expect(only.pitch).toBeGreaterThan(1);
  });

  it('leaves it to the browser when there is no English voice', () => {
    expect(resolveVoice([voice('Thomas', 'fr-FR')], 'gb-male').voice).toBeUndefined();
  });
});

describe('Read Aloud service: sentences, settings and finishing', () => {
  it('tracks the sentence being spoken, for the highlight (#49)', () => {
    const { synth, make } = fakeSynth();
    const reader = createReadAloud(synth, make);
    const ranges = [{} as Range];
    reader.speak('a', [{ text: 'One.', ranges }, { text: 'Two.' }]);
    expect(reader.get().sentence).toBe(0);
    expect(reader.current()?.ranges).toBe(ranges);
    synth.spoken[0]!.onend?.();
    expect(reader.get().sentence).toBe(1);
    expect(reader.current()?.text).toBe('Two.');
    reader.stop();
    expect(reader.current()).toBeNull();
  });

  it('reads speed and voice before every sentence, so changes apply mid-reading (#50)', () => {
    const { synth, make } = fakeSynth();
    const reader = createReadAloud(synth, make);
    let rate = 1;
    reader.speak('a', 'One. Two.', { settings: () => ({ rate, voice: null }) });
    expect(synth.spoken[0]!.rate).toBe(1);
    rate = 1.5;
    synth.spoken[0]!.onend?.();
    expect(synth.spoken[1]!.rate).toBe(1.5);
  });

  it('calls onDone only when a reading finishes by itself', () => {
    const { synth, make } = fakeSynth();
    const reader = createReadAloud(synth, make);
    const done = vi.fn();
    reader.speak('a', 'One.', { onDone: done });
    synth.spoken[0]!.onend?.();
    expect(done).toHaveBeenCalledOnce();
    reader.speak('a', 'Two.', { onDone: done });
    reader.stop();
    expect(done).toHaveBeenCalledOnce();
  });

  it('stays paused when paused between sentences', () => {
    const { synth, make } = fakeSynth();
    const reader = createReadAloud(synth, make);
    reader.speak('a', 'One. Two.');
    reader.pause();
    synth.spoken[0]!.onend?.();
    expect(reader.get()).toMatchObject({ status: 'paused', sentence: 1 });
  });

  it('ignores empty readings', () => {
    const { synth, make } = fakeSynth();
    const reader = createReadAloud(synth, make);
    reader.speak('a', [{ text: '  ' }]);
    expect(reader.get().status).toBe('idle');
    expect(synth.spoken).toHaveLength(0);
  });
});

/** A fake of the Piper voices: downloads and sentences are settled by the test. */
function fakeNeural(downloaded = false) {
  type Deferred<T> = { resolve: (v: T) => void; reject: (e: Error) => void };
  let download: VoiceDownload = downloaded ? { state: 'downloaded' } : { state: 'not-downloaded' };
  const listeners = new Set<() => void>();
  const downloads: Deferred<void>[] = [];
  const made: (Deferred<Sound> & { voice: string; text: string; rate: number })[] = [];
  const played: { sound: Sound; onEnded: () => void }[] = [];
  const calls = { pause: 0, resume: 0, stop: 0, unlock: 0 };
  const neural: NeuralVoices = {
    status: () => download,
    subscribe: (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    download: () =>
      download.state === 'downloaded'
        ? Promise.resolve()
        : new Promise((resolve, reject) => downloads.push({ resolve, reject })),
    synthesize: (voice, text, rate) =>
      new Promise((resolve, reject) => made.push({ resolve, reject, voice, text, rate })),
    play: (sound, onEnded) => void played.push({ sound, onEnded }),
    pause: () => void (calls.pause += 1),
    resume: () => void (calls.resume += 1),
    stop: () => void (calls.stop += 1),
    unlock: () => void (calls.unlock += 1),
  };
  const progress = (share: number) => {
    download = { state: 'downloading', share };
    listeners.forEach((l) => l());
  };
  const sound = (text: string): Sound => ({ samples: new Float32Array([text.length]), sampleRate: 22050 });
  return { neural, downloads, made, played, calls, progress, sound };
}

const settle = () => new Promise((resolve) => setTimeout(resolve, 0));

describe('Read Aloud service: Piper neural voices (ADR 0016)', () => {
  it('waits for a voice the first time, showing its download, then reads in it sentence by sentence', async () => {
    const fake = fakeNeural();
    const { synth, make } = fakeSynth();
    const reader = createReadAloud(synth, make, fake.neural);
    const done = vi.fn();
    reader.speak('a', 'One. Two.', { rate: 1.25, voice: 'ie-male', onDone: done });
    expect(fake.calls.unlock).toBe(1);
    expect(reader.get()).toEqual({ status: 'loading', owner: 'a', sentence: -1, progress: undefined });
    fake.progress(0.5);
    expect(reader.get()).toMatchObject({ status: 'loading', progress: 0.5 });
    fake.downloads[0]!.resolve();
    await settle();
    expect(fake.made).toHaveLength(1);
    expect(fake.made[0]).toMatchObject({ voice: 'ie-male', text: 'One.', rate: 1.25 });
    fake.made[0]!.resolve(fake.sound('One.'));
    await settle();
    // The first sentence plays while the next is made.
    expect(reader.get()).toEqual({ status: 'playing', owner: 'a', sentence: 0 });
    expect(fake.played).toHaveLength(1);
    expect(fake.made[1]).toMatchObject({ text: 'Two.' });
    fake.made[1]!.resolve(fake.sound('Two.'));
    fake.played[0]!.onEnded();
    await settle();
    expect(reader.get().sentence).toBe(1);
    fake.played[1]!.onEnded();
    expect(reader.get().status).toBe('idle');
    expect(done).toHaveBeenCalledOnce();
    // Nothing was said in the device's voice.
    expect(synth.spoken).toHaveLength(0);
  });

  it('reads straight away in a voice the device already has, with the default voice when none is chosen', async () => {
    const fake = fakeNeural(true);
    const reader = createReadAloud(null, undefined, fake.neural);
    expect(reader.supported).toBe(true);
    reader.speak('a', 'Hello.');
    await settle();
    expect(fake.made[0]).toMatchObject({ voice: 'gb-male', rate: 1 });
  });

  it('reads in the device’s own voice when the Piper voice can’t be downloaded', async () => {
    const fake = fakeNeural();
    const { synth, make } = fakeSynth();
    const reader = createReadAloud(synth, make, fake.neural);
    reader.speak('a', 'One. Two.', { voice: 'us-female' });
    fake.downloads[0]!.reject(new Error('offline'));
    await settle();
    expect(synth.spoken.map((u) => u.text)).toEqual(['One.']);
    expect(synth.spoken[0]!.voice).toMatchObject({ name: 'Samantha' });
    expect(reader.get()).toMatchObject({ status: 'playing', sentence: 0 });
  });

  it('carries on in the device’s voice from the sentence Piper couldn’t make', async () => {
    const fake = fakeNeural(true);
    const { synth, make } = fakeSynth();
    const reader = createReadAloud(synth, make, fake.neural);
    reader.speak('a', 'One. Two.');
    await settle();
    fake.made[0]!.resolve(fake.sound('One.'));
    await settle();
    fake.made[1]!.reject(new Error('model failed'));
    fake.played[0]!.onEnded();
    await settle();
    expect(synth.spoken.map((u) => u.text)).toEqual(['Two.']);
  });

  it('stops quietly, with nothing to fall back to, on a device without speech synthesis', async () => {
    const fake = fakeNeural();
    const reader = createReadAloud(null, undefined, fake.neural);
    reader.speak('a', 'One.');
    fake.downloads[0]!.reject(new Error('offline'));
    await settle();
    expect(reader.get().status).toBe('idle');
  });

  it('pauses and resumes the Piper voice, and stopping drops a stale sentence', async () => {
    const fake = fakeNeural(true);
    const { synth, make } = fakeSynth();
    const reader = createReadAloud(synth, make, fake.neural);
    reader.speak('a', 'One. Two.');
    reader.pause(); // Nothing is playing yet.
    expect(fake.calls.pause).toBe(0);
    await settle();
    fake.made[0]!.resolve(fake.sound('One.'));
    await settle();
    reader.pause();
    expect(fake.calls.pause).toBe(1);
    expect(synth.pause).not.toHaveBeenCalled();
    reader.resume();
    expect(fake.calls.resume).toBe(1);
    reader.stop();
    expect(fake.calls.stop).toBeGreaterThan(0);
    fake.made[1]!.resolve(fake.sound('Two.'));
    fake.played[0]!.onEnded();
    await settle();
    expect(fake.played).toHaveLength(1);
    expect(reader.get().status).toBe('idle');
  });

  it('a new reading while a voice downloads replaces the old one', async () => {
    const fake = fakeNeural();
    const reader = createReadAloud(null, undefined, fake.neural);
    reader.speak('a', 'First.');
    reader.speak('b', 'Second.');
    fake.downloads.forEach((d) => d.resolve());
    await settle();
    expect(fake.made.map((m) => m.text)).toEqual(['Second.']);
    expect(reader.get().owner).toBe('b');
  });
});
