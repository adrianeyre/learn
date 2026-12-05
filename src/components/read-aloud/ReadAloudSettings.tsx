import { useEffect, useState, useSyncExternalStore } from 'react';
import { READ_ALOUD_RATES, readAloud } from '../../lib/read-aloud/service';
import { resolveVoice, VOICE_CHOICES, voiceChoice } from '../../lib/read-aloud/voices';
import type { VoiceId } from '../../lib/read-aloud/voices';
import { voiceMegabytes } from '../../lib/read-aloud/piper';
import type { NeuralVoices, VoiceDownload } from '../../lib/read-aloud/piper';
import { progressStore } from '../../lib/progress/store';
import { useProgress } from '../../lib/progress/useProgress';
import { effectsFor } from '../../lib/preferences/effects';
import { setAutoRead } from '../../lib/preferences/usePreferences';
import ReadAloudControls from './ReadAloudControls';

/**
 * Read Aloud settings (PRD §7): speed, voice and auto-read, saved in Progress
 * so they last across visits. Changes apply from the next sentence, even
 * mid-reading. There are six voices (British, American and Irish, male or
 * female); the default is British male. Each is a Piper neural voice (ADR
 * 0016), downloaded the first time it reads; the settings show whether the
 * chosen one is on this device, and its progress while it downloads.
 */

function useVoices(): SpeechSynthesisVoice[] {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  useEffect(() => {
    if (!readAloud().supported) return;
    const update = () => setVoices(readAloud().voices());
    update();
    // Most browsers load voices after the page; they arrive with this event.
    window.speechSynthesis.addEventListener?.('voiceschanged', update);
    return () => window.speechSynthesis.removeEventListener?.('voiceschanged', update);
  }, []);
  return voices;
}

const noop = () => () => {};
const NO_DOWNLOAD: VoiceDownload = { state: 'not-downloaded' };

/** How far the device has got with a voice's download; null where it can't run neural voices. */
function useVoiceDownload(voice: VoiceId): { neural: NeuralVoices | null; download: VoiceDownload } {
  const neural = useSyncExternalStore(
    noop,
    () => readAloud().neural,
    () => null,
  );
  const download = useSyncExternalStore(
    (l) => neural?.subscribe(l) ?? (() => {}),
    () => neural?.status(voice) ?? NO_DOWNLOAD,
    () => NO_DOWNLOAD,
  );
  return { neural, download };
}

const update = (change: Partial<{ rate: number; voice: VoiceId }>) =>
  progressStore().update((p) => ({
    ...p,
    preferences: { ...p.preferences, readAloud: { ...p.preferences.readAloud, ...change } },
  }));

const rateLabel = (rate: number) => `${rate}×`;

export default function ReadAloudSettings({ idPrefix }: { idPrefix: string }) {
  const supported = useSyncExternalStore(
    noop,
    () => readAloud().supported,
    () => false,
  );
  const { preferences } = useProgress();
  const voices = useVoices();
  const { rate, voice } = preferences.readAloud;
  const { neural, download } = useVoiceDownload(voice);
  const autoRead = effectsFor(preferences).autoRead;

  if (!supported) {
    return <p className="settings__note">This browser can’t speak, so Read Aloud and its settings are hidden.</p>;
  }

  const sampleId = `${idPrefix}-sample`;
  const voiceNote = `${idPrefix}-voice-note`;
  const downloadNote = `${idPrefix}-voice-download`;
  const autoReadHint = `${idPrefix}-auto-read-hint`;
  const chosen = voiceChoice(voice);
  const resolved = resolveVoice(voices, voice);
  // The device's own voice reads only where neural voices can't: no Piper here, or the voice failed to download.
  const usesDeviceVoice = !neural || download.state === 'failed';
  // Only once the device's voices have loaded, so the note doesn't flash up.
  const missingVoice = usesDeviceVoice && voices.length > 0 && !resolved.exact;
  const size = `${voiceMegabytes(voice)} MB`;

  return (
    <fieldset className="settings-group">
      <legend className="settings-group__legend">Read Aloud</legend>

      <fieldset className="segmented">
        <legend className="settings__label">Speed</legend>
        <div className="segmented__options">
          {READ_ALOUD_RATES.map((r) => (
            <label key={r} className="segmented__option">
              <input
                type="radio"
                name={`${idPrefix}-rate`}
                value={r}
                checked={rate === r}
                onChange={() => update({ rate: r })}
              />
              <span>{rateLabel(r)}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset
        className="segmented settings__field"
        aria-describedby={
          [neural ? downloadNote : '', missingVoice ? voiceNote : ''].filter(Boolean).join(' ') || undefined
        }
      >
        <legend className="settings__label">Voice</legend>
        <div className="segmented__options segmented__options--voices">
          {VOICE_CHOICES.map((c) => (
            <label key={c.id} className="segmented__option">
              <input
                type="radio"
                name={`${idPrefix}-voice`}
                value={c.id}
                checked={voice === c.id}
                onChange={() => update({ voice: c.id })}
              />
              <span>{c.label}</span>
            </label>
          ))}
        </div>
        {neural ? (
          <div id={downloadNote} className="settings__note voice-download">
            {download.state === 'downloaded' ? (
              <p>The {chosen.label} voice is on this device, so it reads straight away, even offline.</p>
            ) : download.state === 'downloading' ? (
              <>
                <p>
                  Downloading the {chosen.label} voice ({size}): {Math.floor(download.share * 100)}%
                </p>
                <progress
                  className="voice-download__bar"
                  value={download.share}
                  max={1}
                  aria-label={`Downloading the ${chosen.label} voice`}
                />
              </>
            ) : download.state === 'failed' ? (
              <p>
                The {chosen.label} voice couldn’t be downloaded, so Read Aloud uses this device’s own voice.{' '}
                <button
                  type="button"
                  className="link-button"
                  onClick={() => void neural.download(voice).catch(() => {})}
                >
                  Try again
                </button>
              </p>
            ) : (
              <p>
                The {chosen.label} voice downloads ({size}) the first time it reads, then stays on this device.{' '}
                <button
                  type="button"
                  className="link-button"
                  onClick={() => void neural.download(voice).catch(() => {})}
                >
                  Download it now
                </button>
              </p>
            )}
          </div>
        ) : null}
        {missingVoice ? (
          <p id={voiceNote} className="settings__note">
            This device has no {chosen.label} voice, so Read Aloud uses the closest one it has
            {resolved.voice ? ` (${resolved.voice.name})` : ''}
            {resolved.pitch === 1 ? '.' : ', with its pitch adjusted to suit.'}
          </p>
        ) : null}
      </fieldset>

      <div className="settings__field settings__check">
        <input
          id={`${idPrefix}-auto-read`}
          type="checkbox"
          checked={autoRead}
          aria-describedby={autoReadHint}
          onChange={(e) => setAutoRead(e.target.checked)}
        />
        <label htmlFor={`${idPrefix}-auto-read`}>Auto-read each Step and Quiz Question</label>
        <p id={autoReadHint} className="settings__note">
          On by default for Listening. It only starts after you click or press a key, and you can always stop it.
        </p>
      </div>

      <div className="settings__sample">
        <p id={sampleId}>This is how Read Aloud sounds. The sentence being read is highlighted.</p>
        <ReadAloudControls target={sampleId} label="a sample with these settings" />
      </div>
    </fieldset>
  );
}
