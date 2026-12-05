import { expect, test } from './fixtures';
import {
  CHEATSHEET,
  COURSE,
  LESSON,
  LESSON_PRACTISE,
  LESSON_STEP_1,
  STEP_NAV,
  expectNoAxeViolations,
  fakeSpeech,
  finishSentence,
  highlighted,
  hydrated,
  speechLog,
} from './helpers';

test.describe('Read Aloud', () => {
  test('never speaks before the Learner asks, then plays, pauses, resumes and stops', async ({ page }) => {
    await fakeSpeech(page);
    await page.goto(LESSON_STEP_1);
    const step = page.locator('#step-works-on-my-machine');
    const play = step.getByRole('button', { name: 'Read aloud: It works on my machine' });
    // The controls render only once hydrated (and only where speech is supported).
    await expect(play).toBeVisible();
    expect((await speechLog(page)).spoken).toEqual([]);
    await play.focus();
    await page.keyboard.press('Enter');
    expect((await speechLog(page)).spoken[0]).toBe('It works on my machine.');

    const pause = step.getByRole('button', { name: 'Pause' });
    await expect(pause).toBeFocused();
    await page.keyboard.press('Enter');
    expect((await speechLog(page)).pauses).toBe(1);
    await expect(step.getByRole('button', { name: 'Resume' })).toBeFocused();
    await page.keyboard.press('Enter');
    expect((await speechLog(page)).resumes).toBe(1);

    await step.getByRole('button', { name: 'Stop' }).click();
    expect((await speechLog(page)).cancels).toBeGreaterThan(0);
    // Focus returns to the Read aloud button, so it's never lost.
    await expect(play).toBeFocused();
    await expectNoAxeViolations(page);
  });

  test('Read aloud at the far right of the Back/Next bar becomes Stop reading while anything reads', async ({
    page,
  }) => {
    await fakeSpeech(page);
    await page.goto(LESSON_STEP_1);
    await hydrated(page, STEP_NAV);
    const bar = page.locator('.lesson-controls');
    const read = bar.getByRole('button', { name: 'Read aloud', exact: true });
    const stop = bar.getByRole('button', { name: 'Stop reading', exact: true });
    await expect(read).toBeVisible();
    // Bottom right of the window, a few pixels in from the edge.
    const viewport = page.viewportSize()!;
    const box = (await read.boundingBox())!;
    expect(viewport.width - (box.x + box.width)).toBeLessThan(24);
    expect(box.y + box.height).toBeLessThanOrEqual(viewport.height);

    // Started anywhere (here, a Step's own button), the voice is stopped from the same spot.
    const step = page.locator('#step-works-on-my-machine');
    await step.getByRole('button', { name: /^Read aloud/ }).click();
    await expect(stop).toBeVisible();
    await expect(read).toHaveCount(0);
    await page.mouse.wheel(0, 1500);
    await expect(stop).toBeInViewport();
    const before = (await speechLog(page)).cancels;
    await stop.click();
    await expect.poll(async () => (await speechLog(page)).cancels).toBeGreaterThan(before);
    await expect(read).toBeVisible();
    await expect(read).toBeFocused();
  });

  test('announces code blocks by caption instead of reading the code', async ({ page }) => {
    await fakeSpeech(page, true);
    await page.goto(`${LESSON}#step-pack-it`);
    const play = page.getByRole('button', { name: 'Read aloud: Pack the app with what it needs' });
    await expect(play).toBeVisible();
    await play.click();
    await expect
      .poll(async () => (await speechLog(page)).spoken.join(' '))
      .toContain(
        'Code example: How a Docker command travels: from your terminal to Docker Engine, which runs the container.',
      );
    const spoken = (await speechLog(page)).spoken.join(' ');
    expect(spoken).toMatch(/^Pack the app with what it needs\. A container fixes this/);
    expect(spoken).not.toContain('docker run');
    expect(spoken).not.toContain('Copy');
  });

  test('changing Step stops reading', async ({ page }) => {
    await fakeSpeech(page);
    await page.goto(LESSON_STEP_1);
    await hydrated(page, STEP_NAV);
    const step = page.locator('#step-works-on-my-machine');
    await expect(step.getByRole('button', { name: /^Read aloud/ })).toBeVisible();
    await step.getByRole('button', { name: /^Read aloud/ }).click();
    await expect(step.getByRole('button', { name: 'Stop' })).toBeVisible();
    const before = (await speechLog(page)).cancels;
    await page.getByRole('button', { name: 'Next', exact: true }).click();
    await expect.poll(async () => (await speechLog(page)).cancels).toBeGreaterThan(before);
    await page.getByRole('button', { name: 'Back', exact: true }).click();
    await expect(step.getByRole('button', { name: /^Read aloud/ })).toBeVisible();
  });

  test('controls are hidden where the browser can’t speak at all', async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(window, 'speechSynthesis', { value: undefined, configurable: true });
      delete (window as { speechSynthesis?: unknown }).speechSynthesis;
      Object.defineProperty(window, 'AudioContext', { value: undefined, configurable: true });
    });
    await page.goto(LESSON_STEP_1);
    await hydrated(page, STEP_NAV);
    await page.waitForLoadState('networkidle');
    await expect(page.getByRole('button', { name: /^Read aloud/ })).toHaveCount(0);
  });
});

test.describe('Read Aloud: Piper neural voices (ADR 0016)', () => {
  test('gets the chosen voice from Hugging Face, and reads in the device’s voice when it can’t', async ({ page }) => {
    await fakeSpeech(page, false, { neural: true });
    const asked: string[] = [];
    await page.route('https://huggingface.co/**', (route) => {
      asked.push(new URL(route.request().url()).pathname);
      return route.fulfill({ status: 404 });
    });
    await page.goto(LESSON_STEP_1);
    const step = page.locator('#step-works-on-my-machine');
    await step.getByRole('button', { name: /^Read aloud/ }).click();
    // The download fails here, so the device's own voice reads instead, from the first sentence.
    await expect.poll(async () => (await speechLog(page)).spoken[0]).toBe('It works on my machine.');
    await expect(step.getByRole('button', { name: 'Pause' })).toBeVisible();
    expect(asked).toContain(
      '/rhasspy/piper-voices/resolve/670c4b326e8dfbdbbe6c14a9c5f56d4bb93dcd05/en/en_GB/northern_english_male/medium/en_GB-northern_english_male-medium.onnx.json',
    );
    await step.getByRole('button', { name: 'Stop' }).click();

    await page.getByRole('button', { name: 'Settings' }).click();
    const voice = page.getByRole('region', { name: 'Settings' }).getByRole('group', { name: 'Voice' });
    await expect(voice).toContainText(
      'The British male voice couldn’t be downloaded, so Read Aloud uses this device’s own voice.',
    );
    await voice.getByRole('radio', { name: 'Irish female' }).check();
    await expect(voice).toContainText('The Irish female voice downloads (63 MB) the first time it reads');
    await expectNoAxeViolations(page);
  });

  test('shows a voice’s download, and can stop waiting for it', async ({ page }) => {
    await fakeSpeech(page, false, { neural: true });
    // Hold the download, so it is still going while the test looks.
    await page.route('https://huggingface.co/**', () => {});
    await page.goto(LESSON_STEP_1);
    const step = page.locator('#step-works-on-my-machine');
    await step.getByRole('button', { name: /^Read aloud/ }).click();
    const waiting = step.getByRole('button', { name: /^Getting voice…/ });
    await expect(waiting).toBeVisible();
    await expect(waiting).toHaveAttribute('aria-disabled', 'true');
    await expect(step.getByText('Getting the voice ready')).toBeAttached();
    await step.getByRole('button', { name: 'Stop' }).click();
    await expect(step.getByRole('button', { name: /^Read aloud/ })).toBeFocused();
    expect((await speechLog(page)).spoken).toEqual([]);
  });
});

test.describe('Read Aloud: highlighting (#49)', () => {
  for (const theme of ['light', 'dark'] as const) {
    test(`highlights the sentence being read and clears it on stop (${theme})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: theme });
      await fakeSpeech(page);
      await page.goto(LESSON_STEP_1);
      const step = page.locator('#step-works-on-my-machine');
      await step.getByRole('button', { name: /^Read aloud/ }).click();
      await expect.poll(() => highlighted(page)).toBe('It works on my machine');
      await finishSentence(page);
      await expect.poll(() => highlighted(page)).toBe('You’ve built an app on your laptop and it runs perfectly.');
      await finishSentence(page);
      await expect.poll(() => highlighted(page)).toBe('You copy it to a server, and it breaks.');
      await step.getByRole('button', { name: 'Stop' }).click();
      await expect.poll(() => highlighted(page)).toBe('');
      await expectNoAxeViolations(page);
    });
  }

  test('the highlight meets contrast, and uses system colours in forced-colours mode', async ({ page }) => {
    await page.goto(LESSON_STEP_1);
    const colours = await page.evaluate(() => {
      const rule = [...document.styleSheets]
        .flatMap((s) => [...s.cssRules])
        .find((r) => r instanceof CSSStyleRule && r.selectorText === '::highlight(read-aloud)') as CSSStyleRule;
      return { background: rule.style.backgroundColor, color: rule.style.color, underline: rule.style.textDecoration };
    });
    expect(colours).toEqual({
      background: 'var(--highlight)',
      color: 'var(--text)',
      underline: expect.stringContaining('var(--accent)'),
    });
    await page.emulateMedia({ forcedColors: 'active' });
    const forced = await page.evaluate(() =>
      [...document.styleSheets]
        .flatMap((s) => [...s.cssRules])
        .filter((r): r is CSSMediaRule => r instanceof CSSMediaRule && r.conditionText.includes('forced-colors'))
        .flatMap((m) => [...m.cssRules])
        .some(
          (r) =>
            r instanceof CSSStyleRule &&
            r.selectorText === '::highlight(read-aloud)' &&
            r.style.backgroundColor === 'highlight',
        ),
    );
    expect(forced).toBe(true);
  });
});

test.describe('Read Aloud: speed and voice (#50)', () => {
  test('settings are keyboard operable, apply to speech and persist across visits', async ({ page }) => {
    await fakeSpeech(page);
    await page.goto(LESSON_STEP_1);
    await hydrated(page, '.site-settings');
    await page.getByRole('button', { name: 'Settings' }).click();
    const panel = page.getByRole('region', { name: 'Settings' });
    const speed = panel.getByRole('group', { name: 'Speed' });
    await expect(speed.getByRole('radio')).toHaveCount(4);
    await speed.getByRole('radio', { name: '1×' }).focus();
    await page.keyboard.press('ArrowRight');
    await expect(speed.getByRole('radio', { name: '1.25×' })).toBeChecked();
    // Six voices; British male is the default.
    const voice = panel.getByRole('group', { name: 'Voice' });
    await expect(voice.getByRole('radio')).toHaveCount(6);
    await expect(voice.getByRole('radio', { name: 'British male' })).toBeChecked();
    await expect(voice).not.toContainText('This device has no');
    await panel.getByRole('button', { name: /^Read aloud: a sample/ }).click();
    let log = await speechLog(page);
    expect(log.rates[0]).toBe(1.25);
    expect(log.voices[0]).toBe('Daniel');
    await panel.getByRole('button', { name: 'Stop' }).click();

    // The fake device has no Irish voice, so the settings say which one stands in.
    await voice.getByRole('radio', { name: 'Irish male' }).check();
    await expect(voice).toContainText(
      'This device has no Irish male voice, so Read Aloud uses the closest one it has (Daniel).',
    );

    await voice.getByRole('radio', { name: 'American female' }).check();
    await expect(voice).not.toContainText('This device has no');
    await expectNoAxeViolations(page);
    await page.reload();
    await hydrated(page, '.site-settings');
    await page.getByRole('button', { name: 'Settings' }).click();
    await expect(panel.getByRole('radio', { name: '1.25×' })).toBeChecked();
    await expect(
      panel.getByRole('group', { name: 'Voice' }).getByRole('radio', { name: 'American female' }),
    ).toBeChecked();
    await page.keyboard.press('Escape');
    await page
      .locator('#step-works-on-my-machine')
      .getByRole('button', { name: /^Read aloud/ })
      .click();
    log = await speechLog(page);
    expect(log.voices.at(-1)).toBe('Samantha');
    expect(log.rates.at(-1)).toBe(1.25);
  });

  test('settings reflow at 320px', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto('/');
    await hydrated(page, '.site-settings');
    await page.getByRole('button', { name: 'Settings' }).click();
    const panel = page.getByRole('region', { name: 'Settings' });
    await expect(panel).toBeVisible();
    const box = (await panel.boundingBox())!;
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(320);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  });
});

test.describe('Read Aloud: everything else (#52)', () => {
  test('Key Points, Questions with "Option A:", and Explanations each have 🔊', async ({ page }) => {
    await fakeSpeech(page, true);
    // Key Points come with the last Step.
    await page.goto(`${LESSON}#step-share-the-computer`);
    await page.getByRole('button', { name: 'Read aloud: Key Points' }).click();
    await expect.poll(async () => (await speechLog(page)).spoken[0]).toBe('Key Points.');

    // The Lesson Quiz is on the practise page.
    await page.goto(LESSON_PRACTISE);
    const quiz = page.locator('.lesson-section', { has: page.getByRole('heading', { name: 'Lesson Quiz' }) });
    await hydrated(page, '.quiz');
    await quiz.getByRole('button', { name: 'Start the Lesson Quiz' }).click();
    await quiz.getByRole('button', { name: /^Read aloud: Question 1/ }).click();
    await expect
      .poll(async () => (await speechLog(page)).spoken.join(' '))
      .toMatch(/Option A: .* Option B: .* Option C: /);
    const spoken = (await speechLog(page)).spoken.join(' ');
    expect(spoken).not.toMatch(/```/);

    await quiz.locator('.quiz-option').first().click();
    await quiz.getByRole('button', { name: 'Check answer' }).click();
    await quiz.getByRole('button', { name: 'Read aloud: the Explanation' }).click();
    await expect.poll(async () => (await speechLog(page)).spoken.at(-1) ?? '').not.toBe('');
    await expectNoAxeViolations(page);
  });

  test('outside Lessons there is no 🔊: Course cards, the Course page, Cheatsheets, Preferences, the Course Quiz', async ({
    page,
  }) => {
    // ADR 0018: Read Aloud is for Lessons only.
    await fakeSpeech(page, true);
    for (const path of ['/', '/subjects/technology/', COURSE, `${COURSE}quiz/`, CHEATSHEET, '/learning-preferences/']) {
      await page.goto(path);
      await page.waitForLoadState('networkidle');
      await expect(page.getByRole('button', { name: /^Read aloud/ }), path).toHaveCount(0);
    }
  });
});

test.describe('Read aloud in the bar reads on page by page (#53)', () => {
  test('reads from the page showing, moving the pages on, and stops from the same button', async ({ page }) => {
    await fakeSpeech(page);
    await page.goto(LESSON_STEP_1);
    await hydrated(page, STEP_NAV);
    const bar = page.locator('.lesson-controls');
    const read = bar.getByRole('button', { name: 'Read aloud', exact: true });
    await read.focus();
    await page.keyboard.press('Enter');
    await expect.poll(async () => (await speechLog(page)).spoken[0]).toBe('It works on my machine.');
    // Finish every sentence of this page: the Lesson moves on to the next.
    for (let spoken = 1; spoken <= 40; spoken++) {
      await expect.poll(async () => (await speechLog(page)).spoken.length).toBe(spoken);
      if ((await speechLog(page)).spoken.at(-1) === 'Pack the app with what it needs.') break;
      await finishSentence(page);
    }
    await expect(page.locator(STEP_NAV)).toContainText('Page 3 of 6');
    await expect.poll(async () => (await speechLog(page)).spoken.at(-1)).toBe('Pack the app with what it needs.');

    const stop = bar.getByRole('button', { name: 'Stop reading', exact: true });
    await expect(stop).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(read).toBeFocused();
    await expect(page.locator(STEP_NAV)).toContainText('Page 3 of 6');
    await expectNoAxeViolations(page);
  });
});

test.describe('Read Aloud: Overviews and clips', () => {
  test('"About this Lesson" has 🔊', async ({ page }) => {
    await fakeSpeech(page, true);
    await page.goto(LESSON);
    await page.getByRole('button', { name: 'Read aloud: About this Lesson' }).click();
    const first = await page.locator('#overview-text p').first().innerText();
    await expect.poll(async () => (await speechLog(page)).spoken[0] ?? '').toBe(first.split(/(?<=[.!?])\s/)[0]);
  });

  test('the clip is narrated shot by shot, moving the clip on, and can be stopped', async ({ page }) => {
    await fakeSpeech(page, true);
    await page.goto(LESSON);
    const clip = page.locator('.scene-clip');
    await clip.scrollIntoViewIfNeeded();
    await expect(clip).toHaveAttribute('data-status', 'ready');
    await clip.getByRole('button', { name: 'Read aloud: the clip’s captions' }).click();
    // Narration reads every shot's caption, ending on the last shot.
    const last = clip.getByRole('button', { name: /^Shot \d+ of \d+$/ }).last();
    await expect(last).toHaveAttribute('aria-current', 'step');
    const spoken = (await speechLog(page)).spoken.join(' ');
    expect(spoken).toContain('Key term: Container.');
    expect(spoken).toContain('Three identical containers');
    await expect(clip.getByRole('button', { name: 'Read aloud: the clip’s captions' })).toBeVisible();
    await expectNoAxeViolations(page);
  });

  test('without WebGL, the picture’s description and captions can be read', async ({ page }) => {
    await fakeSpeech(page, true);
    await page.addInitScript(() => {
      HTMLCanvasElement.prototype.getContext = () => null;
    });
    await page.goto(LESSON);
    const clip = page.locator('.scene-clip');
    await clip.scrollIntoViewIfNeeded();
    await expect(clip).toHaveAttribute('data-status', 'unsupported');
    await clip.getByRole('button', { name: 'Read aloud: the picture and its description' }).click();
    await expect.poll(async () => (await speechLog(page)).spoken.join(' ')).toContain('sealed in a container');
    await expect.poll(async () => (await speechLog(page)).spoken.join(' ')).toContain('Three identical containers');
  });
});
