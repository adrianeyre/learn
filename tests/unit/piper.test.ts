import { describe, expect, it } from 'vitest';
import { phonemize } from 'phonemizer';
import {
  lengthScale,
  normaliseLoudness,
  phonemeIds,
  speakerId,
  splitPhonemes,
} from '../../src/lib/read-aloud/piper-phonemes';
import type { PiperConfig } from '../../src/lib/read-aloud/piper-phonemes';
import { PIPER_MODELS, PIPER_VOICES_REVISION } from '../../src/lib/read-aloud/piper-models';
import { VOICE_CHOICES } from '../../src/lib/read-aloud/voices';
import { announcement, primaryButton } from '../../src/components/read-aloud/button-state';

const config = (overrides: Partial<PiperConfig> = {}): PiperConfig => ({
  audio: { sample_rate: 22050 },
  espeak: { voice: 'en-gb-x-rp' },
  inference: { noise_scale: 0.667, length_scale: 1, noise_w: 0.8 },
  num_speakers: 1,
  phoneme_id_map: {
    _: [0],
    '^': [1],
    $: [2],
    ' ': [3],
    h: [10],
    ə: [11],
    l: [12],
    aɪ: [13],
    a: [14],
    ɪ: [15],
    ',': [16],
    '.': [17],
  },
  ...overrides,
});

describe('splitPhonemes', () => {
  it('splits into code points after Unicode NFD', () => {
    expect(splitPhonemes('hé')).toEqual(['h', 'e', '́']);
  });

  it('joins the vowel pairs a Piper 1.5 voice lists as one phoneme', () => {
    expect(splitPhonemes('haɪ', [['a', 'ɪ']])).toEqual(['h', 'aɪ']);
    expect(splitPhonemes('haɪ')).toEqual(['h', 'a', 'ɪ']);
  });
});

describe('phonemeIds', () => {
  it('starts, pads every phoneme, keeps clause punctuation and ends, leaving out unknown symbols', async () => {
    const fake = async (text: string) => [text === 'Hello' ? 'həl' : 'haɪ'];
    expect(await phonemeIds('Hello, hi.', config({ vowel_clusters: [['a', 'ɪ']] }), fake)).toEqual([
      1, // ^
      10,
      0,
      11,
      0,
      12,
      0,
      3,
      0, // h ə l space
      16,
      0, // ,
      10,
      0,
      13,
      0,
      3,
      0, // h aɪ space
      17,
      0, // .
      2, // $
    ]);
  });

  it('works with the real eSpeak NG phonemizer', async () => {
    const [phonemes] = await phonemize('Hello', 'en-gb-x-rp');
    expect(phonemes).toMatch(/h.*l/);
    const ids = await phonemeIds('Hello.', config(), phonemize);
    expect(ids[0]).toBe(1);
    expect(ids.at(-1)).toBe(2);
    expect(ids.length).toBeGreaterThan(4);
  });
});

describe('voice settings for Piper', () => {
  it('reads faster with a shorter length', () => {
    expect(lengthScale(config(), 1.25)).toBeCloseTo(0.8);
    expect(lengthScale(config(), 0)).toBe(1);
  });

  it('finds a many-speaker model’s speaker by name', () => {
    const vctk = config({ num_speakers: 109, speaker_id_map: { p245: 97 } });
    expect(speakerId(vctk, 'p245')).toBe(97);
    expect(speakerId(vctk, undefined)).toBe(0);
    expect(speakerId(config(), 'p245')).toBe(0);
  });

  it('evens out loudness, never turning a voice up more than three times', () => {
    expect([...normaliseLoudness(Float32Array.from([0.45, -0.3]))]).toEqual([
      expect.closeTo(0.9),
      expect.closeTo(-0.6),
    ]);
    expect([...normaliseLoudness(Float32Array.from([0.1]))]).toEqual([expect.closeTo(0.3)]);
    expect([...normaliseLoudness(Float32Array.from([0, 0]))]).toEqual([0, 0]);
  });
});

describe('the pinned Piper models', () => {
  it('gives every voice choice a pinned model, and VCTK’s Irish reader by name', () => {
    for (const choice of VOICE_CHOICES) {
      expect(PIPER_MODELS.some((m) => m.id === choice.model)).toBe(true);
    }
    expect(VOICE_CHOICES.find((c) => c.id === 'ie-male')).toMatchObject({ model: 'vctk', speaker: 'p245' });
  });

  it('pins every file at one Hugging Face revision, by size and SHA-256', () => {
    for (const model of PIPER_MODELS) {
      for (const file of [model.model, model.config]) {
        expect(file.url).toContain(`/rhasspy/piper-voices/resolve/${PIPER_VOICES_REVISION}/en/`);
        expect(file.url).toContain(model.name);
        expect(file.sha256).toMatch(/^[0-9a-f]{64}$/);
        expect(file.bytes).toBeGreaterThan(0);
      }
      expect(model.config.url).toBe(`${model.model.url}.json`);
    }
  });
});

describe('the Read Aloud button', () => {
  const idle = { status: 'idle', owner: null, sentence: -1 } as const;

  it('offers to read, shows a voice download’s progress, then pauses and resumes', () => {
    expect(primaryButton(idle, false, 'Read aloud')).toEqual({ icon: '🔊', text: 'Read aloud', action: 'play' });
    expect(primaryButton({ status: 'loading', owner: 'a', sentence: -1 }, true, 'Read aloud').text).toBe(
      'Getting voice…',
    );
    const downloading = { status: 'loading', owner: 'a', sentence: -1, progress: 0.426 } as const;
    expect(primaryButton(downloading, true, 'Read aloud')).toEqual({
      icon: '⏳',
      text: 'Getting voice… 42%',
      action: 'wait',
    });
    expect(primaryButton({ status: 'playing', owner: 'a', sentence: 0 }, true, 'x').action).toBe('pause');
    expect(primaryButton({ status: 'paused', owner: 'a', sentence: 0 }, true, 'x').action).toBe('resume');
  });

  it('announces each change once', () => {
    expect(announcement(idle, false, 'Reading aloud')).toBe('');
    expect(announcement({ status: 'loading', owner: 'a', sentence: -1, progress: 0.5 }, true, 'x')).toBe(
      'Getting the voice ready',
    );
    expect(announcement({ status: 'playing', owner: 'a', sentence: 0 }, true, 'Reading aloud')).toBe('Reading aloud');
  });
});
