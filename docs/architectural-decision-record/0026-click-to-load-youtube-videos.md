# 26. YouTube videos load only when the Learner presses play

Date: 2026-12-27

## Status

Accepted. Changes the privacy rule in the PRD (§12), which allowed no third-party request but Read Aloud's voices
([ADR 0016](0016-read-aloud-speaks-in-piper-neural-voices.md)).

## Context

Videos ([ADR 0025](0025-videos-built-from-narration-scripts.md)) are too big for GitHub Pages, so they go on YouTube. A
normal YouTube embed contacts Google as soon as the page opens, and can store data in the browser, whether or not
anyone watches. The site promised "no cookies, no tracking".

## Decision

- **The page shows a thumbnail from this site and a play button.** Pressing it swaps them for YouTube's player on
  `youtube-nocookie.com`. Before that there is no iframe, script, image or preconnect to YouTube or Google; an
  end-to-end test checks.
- **Text beside the button says** that playing sends data to YouTube, which may store data in the browser, and links to
  the Privacy page. It is the button's accessible description too.
- **The choice isn't remembered**: every page asks again, so there is nothing to withdraw and nothing more to store.
- **`youtubeId` in the Course or Lesson file** turns a video on. The build then needs an approved narration script and a
  thumbnail in `public/videos/`. Without an id the page shows nothing extra.
- **The transcript is on the page**, made from the narration script, with every command typed. Without JavaScript the
  transcript and a link to YouTube remain.
- **The player is sent this site's address but not the page's** (`referrerpolicy="strict-origin"`). YouTube refuses to
  play with no referrer at all.
- **The site says what is true with videos**: it sets no cookies and doesn't track anyone itself, and YouTube videos
  load only if played.

## The rules checked

Checked on 27 December 2026 against the ICO's guidance and YouTube's help. This is the project's own reading, not legal
advice.

| Rule                                                                          | How it is met                                                                                                                                                                                      |
| ----------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **PECR**, storing or reading data on a device ([ICO: exceptions][exceptions]) | The ICO's own example is a YouTube video: nothing stored when the page opens, a notice that pressing play will, and privacy mode where offered. It says consent isn't then needed. We do all three |
| **PECR**, clear information ([ICO: complying][comply])                        | The notice names YouTube and Google. The Cookies page says what for, how to delete it, and that YouTube decides how long it's kept                                                                 |
| **UK GDPR**, transparency                                                     | The Privacy page says who receives what, why, that it may leave the UK, and links to Google's policy                                                                                               |
| **UK GDPR**, lawful basis for sending an IP address to YouTube                | Legitimate interests: showing the video the Learner just asked for, after being told. The site itself receives and keeps nothing                                                                   |
| **UK GDPR**, data protection by default                                       | Nothing is sent by default, the address of the page isn't sent, and the transcript means nobody has to play the video                                                                              |
| **YouTube's terms** ([embedding help][youtube])                               | The player isn't changed or covered, and gets the referrer YouTube requires                                                                                                                        |

One limit: the exception covers only what playing the video needs. YouTube says privacy-enhanced mode doesn't
personalise, but the site can't check what the player does. Check these rules again if the ICO's guidance or YouTube's
player changes, and before the first video is released ([Videos](../videos.md#5-put-it-on-the-site)).

[exceptions]: https://ico.org.uk/for-organisations/direct-marketing-and-privacy-and-electronic-communications/guidance-on-the-use-of-storage-and-access-technologies/what-are-the-exceptions/
[comply]: https://ico.org.uk/for-organisations/direct-marketing-and-privacy-and-electronic-communications/guidance-on-the-use-of-storage-and-access-technologies/how-do-we-comply-with-the-pecr-rules/
[youtube]: https://support.google.com/youtube/answer/171780

## Considered options

- **A normal embed with a cookie banner**: asks every visitor about something most won't use.
- **Only a link to YouTube**: the simplest, and the ICO suggests it, but takes the Learner away from the Lesson. The
  link is there as well.
- **Hosting the videos ourselves**: no third party, but GitHub Pages limits a site's size and traffic.
