import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { describe, expect, it } from 'vitest';
import Video from '../../src/components/video/Video.astro';
import { parseMdx, parseYamlFile } from '../../src/lib/content/parse';
import { loadContent } from '../../src/lib/content/load';
import {
  courseVideoScriptSchema,
  labFileSchema,
  lessonSchema,
  pronunciationSchema,
  videoScriptSchema,
} from '../../src/lib/content/schemas';
import type { ContentInput } from '../../src/lib/content/validate';
import {
  captionsFor,
  describeVideo,
  longEnoughChapters,
  pronounce,
  sentences,
  spellCode,
  toSrt,
} from '../../src/lib/video/narration';
import { VIDEO_VOICE, VOICE_CREDIT, thumbnailHref } from '../../src/lib/video/settings';
import { courseTranscriptOf, transcriptOf } from '../../src/lib/video/transcript';
import { checkVideos } from '../../src/lib/video/validate';

const read = (path: string) => readFile(new URL(`../../${path}`, import.meta.url), 'utf8');

const SCRIPT = {
  opening: 'Welcome.',
  scenes: [
    { page: 'overview', cues: [{ say: 'What it is about.' }] },
    { page: 'one', cues: [{ say: 'The first idea.', show: 'Hello' }] },
    {
      lab: 'lab-one',
      intro: 'Let’s try it.',
      steps: [
        { before: 'Print something.', after: 'It printed hi.' },
        { before: 'Again.', after: 'The same.' },
        { before: 'Once more.', after: 'Done.' },
      ],
    },
    { clip: true },
    { page: 'key-points', cues: [{ say: 'To sum up.' }] },
    { challenge: 'match', say: 'Your turn.' },
  ],
  closing: 'Goodbye.',
};
const LAB_STEP = { guide: 'G', task: 'T', hint: 'H', accept: ['echo hi'], output: 'hi', explain: 'E' };
const LABS = { labs: [{ id: 'lab-one', title: 'Say hi', intro: 'I', steps: [LAB_STEP, LAB_STEP, LAB_STEP] }] };

const COURSE_SCRIPT = {
  opening: 'Welcome.',
  cues: [{ say: 'What you’ll learn.', show: 'About' }],
  closing: 'Start now.',
};
const CHALLENGES = {
  challenges: [{ id: 'match', type: 'order', title: 'Match them', instructions: 'I', items: ['a', 'b', 'c'] }],
};

describe('narration', () => {
  it('splits sentences, but not file names, versions or addresses', () => {
    expect(sentences('Open menu.txt now.  Git 2.54 is\nout! See learn.adrianeyre.co.uk. Bye.')).toEqual([
      'Open menu.txt now.',
      'Git 2.54 is out!',
      'See learn.adrianeyre.co.uk.',
      'Bye.',
    ]);
  });

  it('says whole terms as respelled, matching capitals and preferring the longest', () => {
    const say = { HEAD: 'hed', git: 'ghit', 'git log': 'ghit log', 'C++': 'C plus plus' };
    expect(pronounce('HEAD heads ahead; git log, digit, git. C++!', say)).toBe(
      'hed heads ahead; ghit log, digit, ghit. C plus plus!',
    );
    expect(pronounce('HEAD', {})).toBe('HEAD');
  });

  it('spells out code, but leaves words, prices and times alone', () => {
    expect(spellCode('Run set -euo in /usr/bin, with $1 (or “sort -nr”). Tea is 2.50 at 9:30.')).toBe(
      'Run set dash e u o in slash usr slash bin, with dollar 1 (or “sort dash n r”). Tea is 2.50 at 9:30.',
    );
    expect(spellCode('Ask 172.30.80.53 for cafe.sh.')).toBe('Ask 172 dot 30 dot 80 dot 53 for cafe dot sh.');
  });

  it('shares a long sentence between captions of at most two short lines, with no gaps', () => {
    const sentence = 'word '.repeat(40).trim();
    const captions = captionsFor(sentence, 10, 20);
    expect(captions.length).toBeGreaterThan(1);
    expect(captions[0]!.start).toBe(10);
    expect(captions.at(-1)!.end).toBe(20);
    captions.forEach((c, i) => {
      expect(c.text.split('\n').length).toBeLessThanOrEqual(2);
      for (const line of c.text.split('\n')) expect(line.length).toBeLessThanOrEqual(42);
      if (i > 0) expect(c.start).toBe(captions[i - 1]!.end);
    });
    expect(captions.map((c) => c.text.replace('\n', ' ')).join(' ')).toBe(sentence);
  });

  it('writes SubRip subtitles', () => {
    expect(
      toSrt([
        { start: 0, end: 1.5, text: 'Hi.' },
        { start: 3661.0005, end: 3662, text: 'Bye.' },
      ]),
    ).toBe('1\n00:00:00,000 --> 00:00:01,500\nHi.\n\n2\n01:01:01,001 --> 01:01:02,000\nBye.\n');
  });

  it('merges chapters YouTube would reject for being under 10 seconds', () => {
    const chapters = [0, 8, 30, 39, 100, 108].map((start) => ({ start, title: `at ${start}` }));
    // 8 is too soon after the start; 30 lasts 9 seconds, 100 lasts 8 and 108 only 4.
    expect(longEnoughChapters(chapters, 112).map((c) => c.start)).toEqual([0, 39]);
  });

  it('puts the chapters and credits in the YouTube description', () => {
    const text = describeVideo({
      summary: 'S',
      url: 'https://example.com/',
      chapters: [
        { start: 0, title: 'A' },
        { start: 3725, title: 'B' },
      ],
      length: 4000,
      credits: ['Credit'],
    });
    expect(text).toContain('0:00 A\n1:02:05 B');
    expect(text).toContain('Credits\nCredit');
  });
});

describe('the narrator', () => {
  it('is a pinned voice, credited as its licence requires', () => {
    expect(VIDEO_VOICE.model.sha256).toMatch(/^[0-9a-f]{64}$/);
    // Changing the voice means changing its credit too.
    expect(VIDEO_VOICE.licence).toBe('cc-by-sa-4');
    expect(VOICE_CREDIT.text).toContain('Northern English male');
    expect(VOICE_CREDIT.source).toBe(VIDEO_VOICE.dataset.url);
  });

  it('has a valid pronunciation list', async () => {
    pronunciationSchema.parse(parseYamlFile(await read('src/content/videos/_pronunciation.yaml')));
  });
});

const BODY = '<Step id="one" title="One">\nHello\n\n<TerminalLab id="lab-one" />\n</Step>';
const META = { title: 'T', description: 'D', estimatedMinutes: 5, lastVerified: { date: '2026-12-02' } };
const COURSE = { subject: 's', title: 'C', order: 1, summary: 'S', topicTags: ['T'], lessons: ['l'] };

function content({
  script = SCRIPT as unknown,
  lesson = {},
  course = {},
  thumbnails = [] as string[],
  courseScript = undefined as unknown,
  clips = ['c-l'],
} = {}): ContentInput {
  return {
    subjects: [],
    cheatsheets: [],
    questionPools: [],
    challenges: [{ file: 'challenges.yaml', id: 'l', course: 'c', data: CHALLENGES }],
    courses: [{ file: 'c.yaml', id: 'c', data: { ...COURSE, ...course } }],
    lessons: [{ file: 'l.mdx', id: 'l', course: 'c', data: { ...META, ...lesson }, tree: parseMdx(BODY).tree }],
    labs: [{ file: 'labs.yaml', id: 'l', course: 'c', data: LABS }],
    videos: script === undefined ? [] : [{ file: 'v.yaml', id: 'l', course: 'c', data: script }],
    courseVideos: courseScript === undefined ? [] : [{ file: 'cv.yaml', id: 'c', data: courseScript }],
    clips,
    thumbnails,
  };
}
const problems = (input: ContentInput) => checkVideos(input).map((e) => e.message);

describe('checkVideos', () => {
  it('accepts a script that matches its Lesson, and the template', async () => {
    expect(problems(content())).toEqual([]);
    const template = parseYamlFile(await read('docs/templates/video.yaml'));
    expect(videoScriptSchema.safeParse(template).error).toBeUndefined();
    expect(problems(content({ script: template }))).toEqual([]);
  });

  it('finds whatever a script leaves out of its Lesson', () => {
    const scenes = [{ page: 'overview', cues: [{ say: 'Hi.' }] }];
    expect(problems(content({ script: { ...SCRIPT, scenes } }))).toEqual([
      'The script leaves out: page "key-points", page "one", lab "lab-one", challenge "match", the 3D clip',
    ]);
  });

  it('accepts every script in the repository', async () => {
    const input = await loadContent(fileURLToPath(new URL('../../', import.meta.url)));
    expect(input.videos?.length).toBeGreaterThan(0);
    expect(checkVideos(input)).toEqual([]);
  }, 60_000); // it reads every content file

  it('checks Course overview scripts', () => {
    expect(problems(content({ courseScript: COURSE_SCRIPT }))).toEqual([]);
    expect(problems(content({ courseScript: { ...COURSE_SCRIPT, cues: [] } }))[0]).toMatch(/^cues: /);
    const elsewhere = { ...content(), courseVideos: [{ file: 'x.yaml', id: 'x', data: COURSE_SCRIPT }] };
    expect(problems(elsewhere)).toEqual(['there is no Course src/content/courses/x.yaml']);
  });

  it('finds Steps, Labs, clips and Challenges that do not exist, and Lab Steps left out', () => {
    const lab = SCRIPT.scenes[2]!;
    const scenes = [
      { page: 'two', cues: [{ say: 'Hi.' }] },
      { ...lab, lab: 'lab-two' },
      { ...lab, steps: lab.steps!.slice(1) },
      { clip: true },
      { challenge: 'other', say: 'Hi.' },
    ];
    expect(problems(content({ script: { ...SCRIPT, scenes }, clips: [] })).slice(1)).toEqual([
      'Scene 1: the Lesson has no Step "two"',
      'Scene 2: the Lesson has no Terminal Lab "lab-two"',
      'Scene 3: Lab "lab-one" has 3 Steps, but the script narrates 2',
      'Scene 4: the Lesson has no 3D clip',
      'Scene 5: the Lesson has no Challenge "other"',
    ]);
  });

  it('wants a Scenario, and nothing else, walked through along its best path', () => {
    const option = (grade: string, next: string) => ({ text: `${grade} ${next}`, grade, feedback: 'F', next });
    const node = (id: string, rest: object) => ({ id, speaker: 'S', text: 'T', ...rest });
    const ending = (outcome: string) => ({ ending: { outcome, text: 'E' } });
    const scenario = {
      ...{ id: 'talk', type: 'scenario', title: 'Talk it over', instructions: 'I' },
      nodes: [
        node('start', { options: [option('best', 'middle'), option('poor', 'bad')] }),
        node('middle', { options: [option('poor', 'bad'), option('best', 'good')] }),
        node('good', ending('good')),
        node('bad', ending('poor')),
      ],
    };
    const choice = { before: 'What to say?', after: 'Why it works.' };
    const check = (challenge: string, choices?: object[]) => {
      const walkthrough = choices && { choices, ending: 'It went well.' };
      const others = SCRIPT.scenes.filter((s) => !('challenge' in s));
      const scenes = [{ challenge: 'match', say: 'Hi.' }, ...others, { challenge, say: 'Hi.', walkthrough }];
      const input = content({ script: { ...SCRIPT, scenes } });
      const challenges = [...CHALLENGES.challenges, scenario];
      return problems({ ...input, challenges: [{ ...input.challenges[0]!, data: { challenges } }] });
    };
    expect(check('talk', [choice, choice])).toEqual([]);
    expect(check('talk')).toEqual(['Scene 7: Scenario "talk" needs a walkthrough of its best path']);
    expect(check('talk', [choice])).toEqual(['Scene 7: Scenario "talk" has 2 decisions, but the script narrates 1']);
    expect(check('match', [choice])).toContain(
      'Scene 7: Challenge "match" isn\'t a Scenario, so it has no walkthrough',
    );
  });

  it('shows a video only with an approved script and a thumbnail', () => {
    const youtubeId = 'abcdefghijk';
    const approved = { ...SCRIPT, approved: '2026-12-27' };
    expect(problems(content({ lesson: { youtubeId }, script: null }))).toEqual([
      'youtubeId needs a transcript: add the narration script src/content/videos/c/l.yaml',
      'youtubeId needs a thumbnail: add public/videos/c/l.jpg',
    ]);
    expect(problems(content({ lesson: { youtubeId }, thumbnails: [thumbnailHref('c/l')] }))).toEqual([
      "youtubeId is set, but src/content/videos/c/l.yaml isn't approved yet",
    ]);
    expect(problems(content({ lesson: { youtubeId }, script: approved, thumbnails: ['/videos/c/l.jpg'] }))).toEqual([]);
    const courseScript = { ...COURSE_SCRIPT, approved: '2026-12-27' };
    expect(problems(content({ course: { youtubeId }, courseScript: COURSE_SCRIPT }))[0]).toBe(
      "youtubeId is set, but src/content/videos/c.yaml isn't approved yet",
    );
    expect(problems(content({ course: { youtubeId }, courseScript }))).toEqual([
      'youtubeId needs a thumbnail: add public/videos/c.jpg',
    ]);
    expect(problems(content({ course: { youtubeId }, courseScript, thumbnails: ['/videos/c.jpg'] }))).toEqual([]);
  });

  it('takes a YouTube id, not an address, and narration without backticks', () => {
    expect(lessonSchema.safeParse({ ...META, youtubeId: 'https://youtu.be/abcdefghijk' }).success).toBe(false);
    expect(videoScriptSchema.safeParse({ ...SCRIPT, opening: 'Run `ls`.' }).success).toBe(false);
  });
});

const transcript = transcriptOf(videoScriptSchema.parse(SCRIPT), {
  title: 'Branches',
  steps: [{ id: 'one', title: 'The first Step' }],
  labs: labFileSchema.parse(LABS).labs,
  challenges: [{ id: 'match', title: 'Match them' }],
  clip: ['The first shot.', 'The second shot.'],
});

describe('the transcript', () => {
  it('has everything said, under the page it is said on, with the commands typed', () => {
    expect(transcript.map((s) => s.heading)).toEqual([
      'Branches',
      'About this Lesson',
      'The first Step',
      'Terminal Lab: Say hi',
      'How it fits together',
      'Key Points',
      'Challenge: Match them',
      'To finish',
    ]);
    expect(transcript[3]!.parts.slice(0, 4)).toEqual([
      { say: 'Let’s try it.' },
      { say: 'Print something.' },
      { command: 'echo hi' },
      { say: 'It printed hi.' },
    ]);
    expect(transcript[4]!.parts).toEqual([{ say: 'The first shot.' }, { say: 'The second shot.' }]);
  });

  it('has a Scenario’s walkthrough', () => {
    const walkthrough = { choices: [{ before: 'What to say?', after: 'Why it works.' }], ending: 'It went well.' };
    const scenes = [{ challenge: 'match', say: 'Your turn.', walkthrough }];
    const lesson = { title: 'T', steps: [], labs: [], challenges: [], clip: [] };
    expect(transcriptOf(videoScriptSchema.parse({ ...SCRIPT, scenes }), lesson)[1]!.parts).toEqual([
      { say: 'Your turn.' },
      { say: 'What to say?' },
      { say: 'Why it works.' },
      { say: 'It went well.' },
    ]);
  });

  it('has everything said in a Course overview', () => {
    const course = courseTranscriptOf(courseVideoScriptSchema.parse(COURSE_SCRIPT), 'Git');
    expect(course.map((s) => s.heading)).toEqual(['Git', 'About this Course', 'To finish']);
  });
});

describe('the Video component', () => {
  it('renders the fixture used by the E2E test, asking nothing of YouTube', async () => {
    const container = await AstroContainer.create();
    const props = { youtubeId: 'abcdefghijk', title: 'Branches', thumbnail: '/og/git.png', kind: 'Lesson', transcript };
    const html = await container.renderToString(Video, { props });
    expect(html).not.toMatch(/<(?:iframe|link|script[^>]*src)/);
    expect(html).not.toMatch(/src="(?!\/)/);
    await expect(`${html}\n`).toMatchFileSnapshot('../e2e/fixtures/video.html');
  });
});
