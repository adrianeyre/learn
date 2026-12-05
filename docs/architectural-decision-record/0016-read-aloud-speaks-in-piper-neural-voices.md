# 16. Read Aloud speaks in Piper neural voices, on the device

Date: 2026-12-03

## Status

Accepted. Amends [ADR 0010](0010-read-aloud-uses-web-speech-api.md): the Web Speech API is now the fallback, not the
voice.

## Context

The site owner found Read Aloud's voices "rubbish". The six voices of ADR 0010 were matched to whatever voices the
device had. On many devices those are robotic, on others an Irish or male voice doesn't exist, and the same choice
sounded different on every device.

The owner's Wizzaroo project already reads in [Piper](https://github.com/rhasspy/piper) neural voices, made on the device
in the browser, and asked for this site to take its lead.

## Decision

- **Each of the six voices is a Piper model**, pinned in `src/lib/read-aloud/piper-models.ts` from Piper's own voices on
  Hugging Face ([`rhasspy/piper-voices`](https://huggingface.co/rhasspy/piper-voices)) at one revision:

  | Voice           | Model                                     | Licence of its recordings       |
  | --------------- | ----------------------------------------- | ------------------------------- |
  | British male    | `en_GB-northern_english_male-medium`      | CC BY-SA 4.0                    |
  | British female  | `en_GB-cori-medium`                       | CC BY 4.0                       |
  | American male   | `en_US-joe-medium`                        | CC0 (public domain)             |
  | American female | `en_US-kristin-medium`                    | Public domain                   |
  | Irish male      | `en_GB-vctk-medium`, reader p245 (Dublin) | CC BY 4.0                       |
  | Irish female    | `en_GB-jenny_dioco-medium`                | The Jenny dataset's own licence |

  The voice ids (`gb-male` and so on) are unchanged, so no Progress migration is needed.

  American male was first `en_US-john-medium`. The owner asked for a different voice, so it is now `en_US-joe-medium`
  (CC0, single speaker, made for Piper 1.5). `en_US-ryan` was passed over because its recordings are CC BY-NC-SA.

- **The voice is made on the device**, as in Wizzaroo. A module Web Worker (`piper-worker.ts`) turns each sentence into
  phonemes with eSpeak NG compiled to WebAssembly (the `phonemizer` package), joining the vowel pairs Piper 1.5 voices
  list as one phoneme (`piper-phonemes.ts`), and runs the model with ONNX Runtime Web's WebAssembly on one thread. The
  page (`piper.ts`) plays each sentence with Web Audio, and asks for the next sentence while one plays, so the sentence
  highlight, speed (Piper's `length_scale`) and voice still change sentence by sentence.
- **A voice is downloaded the first time it reads**, or when the Learner presses "Download it now" in Settings, never
  just because it was selected (arrowing through the radios would fetch every voice). The reader waits for it, and the
  button shows "Getting voice… 42%". Each file is checked against its pinned size and SHA-256 before it is used, then
  kept in the `learn-voices` cache, so it reads offline afterwards. Files no voice uses any more are deleted.
- **The device's own speech voice is the fallback**, as ADR 0010 describes: where a device can't run Piper (no Worker,
  WebAssembly, Cache Storage, Web Audio or Web Crypto), when the download fails, or when a sentence can't be made.
  Settings says when that happens and offers Try again. Read Aloud is hidden only where neither works.

## Considered options

- **Serve the models from this site**, as Wizzaroo serves them from its own server. GitHub Pages can't proxy, so the
  build would have to copy about 390 MB of models into every deploy. Rejected for now. It remains possible without
  changing anything but the URLs in `piper-models.ts`.
- **Pre-generated audio at build time** (ADR 0010's considered option): would drift from the text, and can't follow the
  Learner's speed.

## Consequences

- **A runtime request to a third party.** Hugging Face is asked for a voice only when a Learner uses Read Aloud (or
  downloads a voice in Settings), with no cookies and no referrer. The PRD's privacy rule and the Privacy page say so.
  Hugging Face sends CORS headers on the file and its CDN redirect, which this depends on.
- **The first reading in a voice waits for its download**: 63 MB (77 MB for Irish male, VCTK's many speakers).
- **The engine is loaded only when a voice is used**: the worker (about 1.4 MB, most of it eSpeak NG's data) and ONNX
  Runtime's WebAssembly (about 15 MB). Pages that don't read aloud load none of it.
- **eSpeak NG is GPL-3.0-or-later**, inside the Apache-2.0 `phonemizer` package, and is shipped to the browser as a
  separate worker file. The voices' datasets need attribution (CC BY, CC BY-SA, Jenny), given on the Accessibility page.
- E2E tests never download a voice: the shared fixture aborts every request to Hugging Face, and `fakeSpeech` gives the
  fake device no Web Audio unless a test asks for the Piper path.
