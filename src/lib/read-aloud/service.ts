import { followReading } from './highlight';
import { createNeuralVoices, neuralVoicesOffered } from './piper';
import type { NeuralVoices } from './piper';
import { DEFAULT_VOICE, resolveVoice, voiceChoice } from './voices';
import type { VoiceId } from './voices';

/**
 * Read Aloud (PRD §7). One reader for the whole page: starting a new reading
 * stops the current one. It never starts by itself; every reading begins from
 * a Learner's interaction.
 *
 * It speaks in the chosen Piper neural voice, on the device (ADR 0016). The
 * first time a voice reads, it is downloaded and kept, and the reader waits
 * for it, showing its progress. Where a device can't run Piper, or the voice
 * can't be downloaded or made, the browser's own Web Speech API reads instead
 * (ADR 0010).
 *
 * Text is spoken a sentence at a time, so the sentence being spoken can be
 * highlighted (see `highlight.ts`), and the next sentence is made while one
 * plays. Speed and voice are read before every sentence, so changing them in
 * the settings takes effect within a sentence or so.
 */

/** `loading`: getting the voice ready (downloading it the first time), before the first sentence plays. */
export type ReadAloudStatus = 'idle' | 'loading' | 'playing' | 'paused';

export interface ReadAloudState {
  status: ReadAloudStatus;
  /** Who is reading, e.g. `step-pack-it`; null when idle. */
  owner: string | null;
  /** Index of the sentence being spoken; -1 when idle or loading. */
  sentence: number;
  /** While a voice downloads, how much of it has arrived, from 0 to 1. */
  progress?: number | undefined;
}

/** One sentence to speak, with the parts of the page it came from (for highlighting). */
export interface Sentence {
  text: string;
  /** DOM ranges covering the sentence on the page; absent for text that isn't on screen. */
  ranges?: readonly Range[];
}

/** The parts of `speechSynthesis` the service uses, so tests can provide a fake. */
export interface SpeechLike {
  speak(utterance: SpeechSynthesisUtterance): void;
  cancel(): void;
  pause(): void;
  resume(): void;
  getVoices(): SpeechSynthesisVoice[];
}

export interface VoiceSettings {
  rate?: number;
  /** One of the six voice choices (see `voices.ts`); null means the default, British male. */
  voice?: VoiceId | null;
}

export interface SpeakOptions extends VoiceSettings {
  /** Read before each sentence, so speed and voice changes apply mid-reading. Overrides `rate`/`voice`. */
  settings?: () => VoiceSettings;
  /** Called when the reading finishes by itself (not when stopped). */
  onDone?: () => void;
}

export interface ReadAloud {
  supported: boolean;
  /** The neural voices, where the device can run them; null otherwise. */
  neural: NeuralVoices | null;
  get(): ReadAloudState;
  /** The sentence being spoken, or null. */
  current(): Sentence | null;
  subscribe(listener: () => void): () => void;
  speak(owner: string, content: string | readonly Sentence[], options?: SpeakOptions): void;
  pause(): void;
  resume(): void;
  stop(): void;
  voices(): SpeechSynthesisVoice[];
}

/** The speeds offered in the settings (PRD §7). */
export const READ_ALOUD_RATES = [0.75, 1, 1.25, 1.5] as const;

const SENTENCE_END = /[.!?…]+["'”’)\]]*(?=\s|$)/g;

/**
 * Where each sentence starts and ends in `text`, ignoring surrounding spaces.
 * A sentence ends at `.`, `!`, `?` or `…` followed by a space or the end, so
 * `v1.2` and `e.g.x` don't split a sentence.
 */
export function sentenceSpans(text: string): [number, number][] {
  const spans: [number, number][] = [];
  let start = 0;
  const push = (from: number, to: number) => {
    let s = from;
    let e = to;
    while (s < e && /\s/.test(text[s]!)) s += 1;
    while (e > s && /\s/.test(text[e - 1]!)) e -= 1;
    if (e > s) spans.push([s, e]);
  };
  for (const match of text.matchAll(SENTENCE_END)) {
    const end = match.index + match[0].length;
    push(start, end);
    start = end;
  }
  push(start, text.length);
  return spans;
}

/** Splits text into sentences, keeping their punctuation. */
export function splitSentences(text: string): string[] {
  return sentenceSpans(text).map(([s, e]) => text.slice(s, e).replace(/\s+/g, ' '));
}

type UtteranceFactory = (text: string) => SpeechSynthesisUtterance;

const IDLE: ReadAloudState = { status: 'idle', owner: null, sentence: -1 };

export function createReadAloud(
  synth: SpeechLike | null,
  makeUtterance: UtteranceFactory = (text) => new SpeechSynthesisUtterance(text),
  neural: NeuralVoices | null = null,
): ReadAloud {
  let state: ReadAloudState = IDLE;
  let sentences: readonly Sentence[] = [];
  /** Which engine is reading now, so pause and resume reach it. */
  let engine: 'neural' | 'device' = 'device';
  const listeners = new Set<() => void>();
  /** Bumped on every new reading or stop, so stale events are ignored. */
  let generation = 0;

  const set = (next: ReadAloudState) => {
    state = next;
    listeners.forEach((l) => l());
  };

  const stop = () => {
    generation += 1;
    synth?.cancel();
    neural?.stop();
    sentences = [];
    if (state.status !== 'idle') set(IDLE);
  };

  return {
    supported: synth !== null || neural !== null,
    neural,
    get: () => state,
    current: () => (state.sentence >= 0 ? (sentences[state.sentence] ?? null) : null),
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    speak(owner, content, options = {}) {
      if (!synth && !neural) return;
      stop();
      const list: readonly Sentence[] =
        typeof content === 'string' ? splitSentences(content).map((text) => ({ text })) : content;
      const spoken = list.filter((s) => s.text.trim() !== '');
      if (spoken.length === 0) return;
      sentences = spoken;
      const mine = generation;
      const current = () => options.settings?.() ?? options;
      const finish = () => {
        sentences = [];
        set(IDLE);
        options.onDone?.();
      };
      const fail = () => {
        sentences = [];
        set(IDLE);
      };
      // Keep the paused state if the Learner paused between sentences.
      const playingSentence = (index: number) =>
        set({ status: state.status === 'paused' ? 'paused' : 'playing', owner, sentence: index });

      /** The device's own speech voice reads from sentence `from`. */
      const speakWithDevice = (from: number) => {
        if (!synth) return fail();
        engine = 'device';
        const sayNext = (index: number) => {
          if (mine !== generation) return;
          if (index >= spoken.length) return finish();
          const settings = current();
          const utterance = makeUtterance(spoken[index]!.text);
          utterance.rate = settings.rate ?? 1;
          const { voice, pitch } = resolveVoice(synth.getVoices(), settings.voice);
          utterance.pitch = pitch;
          utterance.lang = voice?.lang || voiceChoice(settings.voice).accent;
          if (voice) utterance.voice = voice;
          utterance.onend = () => sayNext(index + 1);
          utterance.onerror = () => {
            if (mine === generation) fail();
          };
          playingSentence(index);
          synth.speak(utterance);
        };
        sayNext(from);
      };

      if (!neural) return speakWithDevice(0);

      /** The chosen Piper voice reads, making each next sentence while one plays. */
      const make = (index: number) => {
        const settings = current();
        const sound = neural.synthesize(settings.voice ?? DEFAULT_VOICE, spoken[index]!.text, settings.rate ?? 1);
        sound.catch(() => {}); // Handled where it's awaited; stops an unhandled rejection if the reading stops first.
        return sound;
      };
      const speakWithNeural = (index: number, made: ReturnType<typeof make>) => {
        made.then(
          (sound) => {
            if (mine !== generation) return;
            const next = index + 1 < spoken.length ? make(index + 1) : null;
            playingSentence(index);
            neural.play(sound, () => {
              if (mine !== generation) return;
              if (next) speakWithNeural(index + 1, next);
              else finish();
            });
          },
          () => {
            if (mine === generation) speakWithDevice(index);
          },
        );
      };

      engine = 'neural';
      neural.unlock();
      const voice = current().voice ?? DEFAULT_VOICE;
      const progress = () => {
        const download = neural.status(voice);
        return download.state === 'downloading' ? download.share : undefined;
      };
      set({ status: 'loading', owner, sentence: -1, progress: progress() });
      const unsubscribe = neural.subscribe(() => {
        if (mine === generation && state.status === 'loading') set({ ...state, progress: progress() });
      });
      neural.download(voice).then(
        () => {
          unsubscribe();
          if (mine === generation) speakWithNeural(0, make(0));
        },
        () => {
          unsubscribe();
          if (mine === generation) speakWithDevice(0);
        },
      );
    },
    pause() {
      if (state.status !== 'playing') return;
      if (engine === 'neural') neural?.pause();
      else synth?.pause();
      set({ ...state, status: 'paused' });
    },
    resume() {
      if (state.status !== 'paused') return;
      if (engine === 'neural') neural?.resume();
      else synth?.resume();
      set({ ...state, status: 'playing' });
    },
    stop,
    voices: () => synth?.getVoices() ?? [],
  };
}

let shared: ReadAloud | undefined;

/** The page-wide reader. Unsupported (and never speaks) where there is no `speechSynthesis`. */
export function readAloud(): ReadAloud {
  if (!shared) {
    const synth =
      typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined'
        ? window.speechSynthesis
        : null;
    shared = createReadAloud(synth, undefined, neuralVoicesOffered() ? createNeuralVoices() : null);
    if (typeof window !== 'undefined') {
      followReading(shared);
      // Leaving the page always stops reading (some browsers otherwise keep going).
      window.addEventListener('pagehide', () => shared?.stop());
    }
  }
  return shared;
}

/** Whether the Learner has interacted with the page yet: speech never starts before that (PRD §7, 1.4.2). */
let interacted = false;
if (typeof window !== 'undefined') {
  const mark = () => {
    interacted = true;
  };
  window.addEventListener('pointerdown', mark, { capture: true, once: true });
  window.addEventListener('keydown', mark, { capture: true, once: true });
}

export function hasInteracted(): boolean {
  if (interacted) return true;
  const activation = typeof navigator !== 'undefined' ? navigator.userActivation : undefined;
  return activation?.hasBeenActive === true;
}
