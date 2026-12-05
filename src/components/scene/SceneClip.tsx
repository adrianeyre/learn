import { useCallback, useEffect, useId, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import type { ComponentType } from 'react';
import type { SceneDefinition, SceneStepState } from '../../lib/scene/types';
import { canvasLock } from '../../lib/scene/canvas-lock';
import { hasWebGL, prefersReducedMotion } from '../../lib/scene/environment';
import { clipFrames, frameDuration } from '../../lib/scene/clip';
import { sceneLoaders } from '../../scenes/registry';
import { sceneManifest } from '../../scenes/manifest';
import type { SceneId } from '../../scenes/manifest';
import type { SceneApi, SceneCanvasProps } from './SceneCanvas';
import { readAloud } from '../../lib/read-aloud/service';
import { readingFor } from '../../lib/read-aloud/reading';
import { voiceSettings } from '../../lib/read-aloud/lesson';
import ReadAloudControls from '../read-aloud/ReadAloudControls';
import { announcement, primaryButton } from '../read-aloud/button-state';

/**
 * "How it fits together": a short clip of a Lesson's 3D model. It plays
 * through the model's states like a video, with a caption for each shot, and
 * has Play/Pause, Back, Next and Replay controls (WCAG 2.2.2). It never plays
 * by itself for Learners who prefer reduced motion, and pauses when scrolled
 * out of view. Without WebGL it shows the still picture and every caption.
 *
 * Read aloud narrates the clip: it reads each shot's key term and caption,
 * moving to the next shot as each one finishes, like a voice-over. Without
 * WebGL it reads the picture's description and every caption.
 */

type Status = 'waiting' | 'loading' | 'ready' | 'unsupported' | 'error';

const subscribeSpeech = (l: () => void) => readAloud().subscribe(l);
const idleSpeech = { status: 'idle', owner: null, sentence: -1 } as const;
const noop = () => () => {};

function useReducedMotion(): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const query = window.matchMedia?.('(prefers-reduced-motion: reduce)');
      query?.addEventListener('change', onChange);
      return () => query?.removeEventListener('change', onChange);
    },
    prefersReducedMotion,
    () => false,
  );
}

export interface SceneClipProps {
  sceneId: SceneId;
}

export default function SceneClip({ sceneId }: SceneClipProps) {
  const owner = useId();
  const meta = sceneManifest[sceneId];
  const frames = useMemo(() => clipFrames(meta), [meta]);
  const container = useRef<HTMLElement>(null);
  const apiRef = useRef<SceneApi | null>(null);
  const hotspotRefs = useRef(new Map<string, HTMLElement>());
  const reducedMotion = useReducedMotion();
  const [status, setStatus] = useState<Status>('waiting');
  const [loaded, setLoaded] = useState<{ Canvas: ComponentType<SceneCanvasProps>; scene: SceneDefinition } | null>(
    null,
  );
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [inView, setInView] = useState(false);
  const [announce, setAnnounce] = useState('');
  const touched = useRef(false);
  const loadedRef = useRef(false);
  const narrator = `${owner}-narration`;
  const speechSupported = useSyncExternalStore(
    noop,
    () => readAloud().supported,
    () => false,
  );
  const speech = useSyncExternalStore(
    subscribeSpeech,
    () => readAloud().get(),
    () => idleSpeech,
  );
  const [narrating, setNarrating] = useState(false);
  const narrationStarted = useRef(false);
  const keyTermRef = useRef<HTMLParagraphElement>(null);
  const captionRef = useRef<HTMLParagraphElement>(null);
  const narrateButton = useRef<HTMLButtonElement>(null);

  const last = frames.length - 1;
  const frame = frames[Math.min(index, last)]!;

  // Load when the clip comes near the viewport, and track visibility to pause off-screen.
  useEffect(() => {
    const el = container.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.some((e) => e.isIntersecting);
        setInView(visible);
        if (visible) {
          setStatus((s) => {
            if (s !== 'waiting') return s;
            if (!hasWebGL()) return 'unsupported';
            canvasLock.claim(owner, () => setStatus('waiting'));
            return loadedRef.current ? 'ready' : 'loading';
          });
        }
      },
      { threshold: 0.35 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [owner]);

  useEffect(() => {
    if (status !== 'loading' || loaded) return;
    let cancelled = false;
    Promise.all([import('./SceneCanvas'), sceneLoaders[sceneId]()])
      .then(([canvasModule, sceneModule]) => {
        if (cancelled) return;
        // A clip is watched, not explored: no Hotspots.
        loadedRef.current = true;
        setLoaded({ Canvas: canvasModule.default, scene: { ...sceneModule.default, hotspots: [] } });
        setStatus('ready');
      })
      .catch(() => !cancelled && setStatus('error'));
    return () => {
      cancelled = true;
    };
  }, [status, loaded, sceneId]);

  useEffect(() => () => canvasLock.release(owner), [owner]);

  // Start playing the first time it is ready and in view, unless the Learner prefers reduced motion.
  useEffect(() => {
    if (status === 'ready' && inView && !touched.current && !reducedMotion) {
      touched.current = true;
      setPlaying(true);
    }
  }, [status, inView, reducedMotion]);

  // Advance shot by shot while playing and visible; stop at the end.
  useEffect(() => {
    if (!playing || !inView || status !== 'ready' || index >= last) return;
    const timer = window.setTimeout(() => {
      const next = Math.min(index + 1, last);
      setIndex(next);
      if (next >= last) setPlaying(false);
    }, frameDuration(frame.state));
    return () => window.clearTimeout(timer);
  }, [playing, inView, status, index, last, frame.state]);

  // Narrating: read this shot's key term and caption, then move on to the next shot.
  useEffect(() => {
    if (!narrating) return;
    const sentences = [keyTermRef.current, captionRef.current]
      .filter((el): el is HTMLParagraphElement => el !== null)
      .flatMap((el) => readingFor(el));
    readAloud().speak(narrator, sentences, {
      settings: voiceSettings,
      onDone: () => (index < last ? setIndex(index + 1) : setNarrating(false)),
    });
  }, [narrating, index, last, narrator]);

  // Stop narrating once something else takes over the voice or the Learner presses Stop.
  // Reads the live owner: between shots the voice is briefly idle before the next shot is read.
  useEffect(() => {
    const live = readAloud().get().owner;
    if (live === narrator) {
      narrationStarted.current = true;
    } else if (narrating && narrationStarted.current) {
      narrationStarted.current = false;
      setNarrating(false);
    }
  }, [speech.owner, narrating, narrator]);

  useEffect(
    () => () => {
      if (readAloud().get().owner === narrator) readAloud().stop();
    },
    [narrator],
  );

  const narrate = () => {
    touched.current = true;
    setPlaying(false);
    if (index >= last) setIndex(0);
    narrationStarted.current = false;
    setNarrating(true);
  };

  const stopNarrating = () => {
    readAloud().stop();
    setNarrating(false);
    narrateButton.current?.focus();
  };

  const goTo = useCallback(
    (next: number) => {
      touched.current = true;
      const target = Math.max(0, Math.min(next, last));
      setIndex(target);
      setAnnounce(`Shot ${target + 1} of ${frames.length}: ${frames[target]?.state.description ?? ''}`);
    },
    [last, frames],
  );

  const togglePlay = () => {
    touched.current = true;
    if (narrating) stopNarrating();
    if (index >= last && !playing) {
      setIndex(0);
      setPlaying(true);
      return;
    }
    setPlaying((p) => !p);
  };

  const state: SceneStepState = frame.state;
  const captionId = `${owner}-caption`;
  const ended = index >= last && !playing;
  const narrationMine = narrating && speech.owner === narrator;
  const narrationButton = primaryButton(speech, narrationMine, 'Read aloud');
  const fallbackId = `${owner}-fallback`;

  return (
    <figure className="scene-clip" ref={container} data-scene data-status={status} aria-labelledby={`${owner}-title`}>
      <figcaption className="scene-clip__header">
        <p className="scene-clip__eyebrow">
          <span aria-hidden="true">🎬 </span>How it fits together
        </p>
        <div className="scene-clip__title-row">
          <p className="scene-clip__title" id={`${owner}-title`}>
            {meta.title}
          </p>
          {status === 'unsupported' || status === 'error' ? (
            <ReadAloudControls target={fallbackId} label="the picture and its description" />
          ) : speechSupported ? (
            <div className="read-aloud" role="group" aria-label="Read the clip aloud" data-read-aloud="skip">
              <button
                ref={narrateButton}
                type="button"
                className="read-aloud__button"
                onClick={
                  narrationButton.action === 'play'
                    ? narrate
                    : narrationButton.action === 'pause'
                      ? () => readAloud().pause()
                      : narrationButton.action === 'resume'
                        ? () => readAloud().resume()
                        : undefined
                }
                aria-disabled={narrationButton.action === 'wait' ? true : undefined}
                aria-label={!narrationMine ? 'Read aloud: the clip’s captions' : undefined}
              >
                <span aria-hidden="true">{narrationButton.icon} </span>
                {narrationButton.text}
              </button>
              {narrationMine ? (
                <button type="button" className="read-aloud__button" onClick={stopNarrating}>
                  <span aria-hidden="true">⏹ </span>Stop
                </button>
              ) : null}
              <span className="visually-hidden" aria-live="polite">
                {announcement(speech, narrationMine, 'Reading the clip aloud')}
              </span>
            </div>
          ) : null}
        </div>
      </figcaption>

      {status === 'unsupported' || status === 'error' ? (
        <div className="scene-clip__fallback" data-scene-fallback id={fallbackId}>
          <img
            src={meta.fallback.image}
            alt={meta.fallback.alt}
            data-say={meta.fallback.alt}
            width={800}
            height={600}
            decoding="async"
          />
          <p className="scene-clip__note">
            {status === 'unsupported'
              ? 'Your browser can’t play 3D clips, so here’s a picture and what the clip shows.'
              : 'The clip couldn’t load, so here’s a picture and what the clip shows.'}
          </p>
          <ol className="scene-clip__shots">
            {frames.map((f) => (
              <li key={f.id ?? 'start'}>{f.state.description}</li>
            ))}
          </ol>
        </div>
      ) : (
        <>
          <div className="scene-clip__screen" aria-describedby={captionId}>
            {status === 'ready' && loaded ? (
              <loaded.Canvas
                scene={loaded.scene}
                stepId={frame.id}
                state={state}
                reducedMotion={reducedMotion}
                apiRef={apiRef}
                hotspotRefs={hotspotRefs}
                onHotspotActivate={() => undefined}
                label={`${meta.title}. ${state.description}`}
              />
            ) : (
              <div className="scene-clip__poster">
                <img src={meta.fallback.image} alt="" width={800} height={600} decoding="async" />
                <p className="scene-clip__loading">Loading clip…</p>
              </div>
            )}
            {state.keyTerm ? (
              <p className="scene-clip__key-term" ref={keyTermRef}>
                <span className="scene-clip__key-term-label">Key term:</span> <strong>{state.keyTerm}</strong>
              </p>
            ) : null}
          </div>

          <p className="scene-clip__caption" id={captionId} ref={captionRef}>
            {state.description}
          </p>

          <div className="scene-clip__controls" role="group" aria-label="Clip controls">
            <button
              type="button"
              className="icon-button"
              onClick={() => goTo(index - 1)}
              disabled={index === 0}
              aria-label="Previous shot"
            >
              <span aria-hidden="true">⏮</span>
            </button>
            <button
              type="button"
              className="button button--small scene-clip__play"
              onClick={togglePlay}
              disabled={status !== 'ready'}
            >
              <span aria-hidden="true">{playing ? '⏸ ' : ended ? '↻ ' : '▶ '}</span>
              {playing ? 'Pause' : ended ? 'Replay' : 'Play'}
            </button>
            <button
              type="button"
              className="icon-button"
              onClick={() => goTo(index + 1)}
              disabled={index >= last}
              aria-label="Next shot"
            >
              <span aria-hidden="true">⏭</span>
            </button>
            <ol className="scene-clip__progress" aria-label="Shots">
              {frames.map((f, i) => (
                <li key={f.id ?? 'start'}>
                  <button
                    type="button"
                    className="scene-clip__dot"
                    aria-label={`Shot ${i + 1} of ${frames.length}`}
                    aria-current={i === index ? 'step' : undefined}
                    data-done={i < index || undefined}
                    onClick={() => goTo(i)}
                  />
                </li>
              ))}
            </ol>
          </div>
        </>
      )}
      <p className="visually-hidden" aria-live="polite" aria-atomic="true">
        {announce}
      </p>
    </figure>
  );
}
