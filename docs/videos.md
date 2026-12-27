# Videos

[← Back to the README](../README.md)

A Course or Lesson can have a narrated video. It's made by a script, from a file in this repository: Playwright shows
the site and types into its practice terminal, Piper reads the narration, and ffmpeg joins them. Why it works this way
is in [ADR 0025](architectural-decision-record/0025-videos-built-from-narration-scripts.md).

```sh
pnpm video git/branches     # one Lesson
pnpm video git              # every Lesson of the Course that has a script, and all of them joined into one video
```

The steps are: write the script, render it, get it approved, upload it, then put it on the site. **The pilot is Git ›
Branches. No other video is rendered until the site owner has approved it**, and the command enforces that.

## What you need

- The site's own [set-up](development.md), including `pnpm exec playwright install chromium`.
- **ffmpeg**, with ffprobe: `brew install ffmpeg` on macOS, or `sudo apt install ffmpeg` on Ubuntu, Debian and WSL.
- An internet connection the first time, to download the narrator's voice (63 MB, checked against its pin).

## 1. Write the script

Copy [`docs/templates/video.yaml`](templates/video.yaml) to `src/content/videos/<course>/<lesson>.yaml`.

| Field           | What it's for                                                              |
| --------------- | -------------------------------------------------------------------------- |
| `opening`       | Said over the title card                                                   |
| `scenes`        | What's shown and said, in order: a `page` or a `lab`                       |
| `closing`       | Said over the closing card, which shows the credits                        |
| `pronunciation` | Optional: how to say terms in this video                                   |
| `approved`      | The date the site owner approved the video. Leave it out: only they add it |

A **`page`** scene shows one of the Lesson's pages: `overview`, a Step's id, or `key-points`. Each of its `cues` has
something to `say` and, optionally, some text to `show`: the paragraph, list item or code block holding that text is
brought into view and marked. Without `show`, the picture stays as it is.

A **`lab`** scene plays one of the Lesson's Terminal Labs. It has an `intro`, then one entry in `steps` for every Lab
Step. `before` is said while the command is typed, with Enter pressed as it ends, and `after` while its output is on
screen. The commands come from the Lab itself, so you never write them again.

The script is also the subtitles and the transcript, so:

- write for the ear, in plain text and short sentences;
- say what matters on screen, for people who can't see it. "The star is next to main", not "as you can see here";
- teach nothing that isn't in the Lesson.

`pnpm build` checks that each script names real Steps and Labs, and narrates every Lab Step.

### Pronunciation

When the voice gets a term wrong, respell it. Add it to
[`src/content/videos/_pronunciation.yaml`](../src/content/videos/_pronunciation.yaml) for every video, or to the script's
own `pronunciation` for just one, which wins:

```yaml
kubectl: cube control
YAML: yammel
```

Terms match as whole words, exactly as written, capitals included, and the longest match wins. Subtitles and the
transcript still show the real term.

## 2. Render it

`pnpm video <course>/<lesson>` builds the site, then writes four files to the git-ignored `video-output/<course>/`:

| File           | What it is                                                  |
| -------------- | ----------------------------------------------------------- |
| `<lesson>.mp4` | The video, 1920 × 1080                                      |
| `<lesson>.srt` | Its subtitles                                               |
| `<lesson>.jpg` | Its thumbnail, 1280 × 720                                   |
| `<lesson>.txt` | The description to paste into YouTube: chapters and credits |

For a whole Course, the joined video is `video-output/<course>.mp4`, with the same four files. Lessons with no script are
left out, and listed.

`--no-build` records the site already in `dist/`, which is quicker while you work on a script. Each sentence is spoken
once and kept in `video-output/.cache/`, so rendering again changes only what you changed. Delete that folder to hear
fresh readings.

## 3. Get it approved

1. Open a pull request with the script, so its words can be reviewed.
2. The site owner renders the video and watches **all** of it with sound, checking that:
   - every term is said properly;
   - the words match what's on screen, and every command and its output can be read;
   - the subtitles are right, and the closing card shows the credits.
3. If it's right, the site owner adds `approved: <today's date>` to the script. If not, change the script and go back to
   step 2.

Approving the pilot, in `src/content/videos/git/branches.yaml`, is what lets other videos be rendered. If you change
an approved script, remove its `approved` date.

## 4. Upload it to YouTube

In [YouTube Studio](https://studio.youtube.com), choose **Create → Upload videos** and pick the `.mp4`. Then:

1. **Title**: the Lesson and the Course, such as "Branches · Git · Learn".
2. **Description**: paste the whole `.txt` file. **Keep the credits**: the voice's licence, CC BY-SA 4.0, requires them.
3. **Thumbnail**: the `.jpg`.
4. **Audience**: not made for kids.
5. **Subtitles**: English (United Kingdom), uploading the `.srt` **with timing**.
6. **Show more**: keep **Allow embedding** on, and turn paid promotion off.
7. **Visibility**: Unlisted at first. Make it Public once it works on the site.

The id is the 11 characters after `v=` in the video's address.

## 5. Put it on the site

1. Copy the thumbnail to `public/videos/<course>/<lesson>.jpg` (or `public/videos/<course>.jpg` for a Course).
2. Add `youtubeId: <id>` to the Lesson's frontmatter or the Course's YAML file.
3. Run `pnpm build`. It fails unless the thumbnail is there and the script is approved. A Course's video needs an
   approved script for every one of its Lessons, because they make its transcript.
4. Before the **first** video is released, and whenever YouTube or the law changes, check the rules in
   [ADR 0026](architectural-decision-record/0026-click-to-load-youtube-videos.md#the-rules-checked) still hold:
   - with the browser's developer tools open, nothing is asked of YouTube or Google before you press play;
   - after you press play, the player comes from `youtube-nocookie.com`, and what it stores matches the
     [Cookies page](https://learn.adrianeyre.co.uk/cookies/);
   - the [ICO's guidance](https://ico.org.uk/for-organisations/direct-marketing-and-privacy-and-electronic-communications/guidance-on-the-use-of-storage-and-access-technologies/)
     still says the same.

YouTube can't replace a video's file, so a new version gets a new id. Change `youtubeId`, then delete the old video.

## The narrator's voice

The voice is British male, Read Aloud's default: Piper's `en_GB-northern_english_male-medium`, made from recordings in
[Google's crowdsourced UK and Ireland English dialect dataset](https://www.openslr.org/83/). It is pinned in
[`piper-models.ts`](../src/lib/read-aloud/piper-models.ts). The recordings are
[CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/), so **every video must credit them**. The render puts the
credit on the closing card and in the description, and it's on the site's Licences page. To change the voice, change
`VIDEO_VOICE` and `VOICE_CREDIT` together in [`settings.ts`](../src/lib/video/settings.ts), then update ADR 0025, render again and ask for approval again.
