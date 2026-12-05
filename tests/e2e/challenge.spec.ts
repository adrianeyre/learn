import { expect, test } from './fixtures';
import type { Locator, Page } from '@playwright/test';
import { LESSON_PRACTISE, chooseChallenge, expectNoAxeViolations, hydrated } from './helpers';
import { expectVisibleFocus, tabTo } from './keyboard';

const ORDER = [
  'Write and test the app on your laptop',
  'Pack the app and what it needs into a container',
  'Copy the container to the server',
  'Run the container on the server',
];

async function openChallenge(page: Page, title: string): Promise<Locator> {
  await page.goto(LESSON_PRACTISE);
  await hydrated(page, '.challenge');
  return chooseChallenge(page, title);
}

const currentOrder = (challenge: Locator) => challenge.locator('.order-item__text').allTextContents();
const live = (challenge: Locator) => challenge.locator('[aria-live="polite"]').last();

async function points(page: Page): Promise<Record<string, number>> {
  return page.evaluate(() => JSON.parse(localStorage.getItem('learn:progress') ?? '{}').challengePoints ?? {});
}

test('Challenges show one at a time, named in a picker, and switching keeps an answer in progress', async ({
  page,
}) => {
  const first = await openChallenge(page, 'Ship the app');
  const picker = page.getByRole('group', { name: 'Choose a Challenge' });
  await expect(picker.getByRole('button')).toHaveCount(3);
  await expect(picker.getByRole('button', { name: /Ship the app/ })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('region', { name: 'What goes in the container?' })).toBeHidden();

  const before = await currentOrder(first);
  await first.getByRole('button', { name: `Move “${before[1]}” up` }).click();
  const moved = await currentOrder(first);

  await picker.getByRole('button', { name: /What goes in the container\?/ }).click();
  await expect(first).toBeHidden();
  await expect(page.getByRole('region', { name: 'What goes in the container?' })).toBeVisible();
  await picker.getByRole('button', { name: /Ship the app/ }).click();
  expect(await currentOrder(first)).toEqual(moved);
  await expectNoAxeViolations(page);
});

test.describe('Put-in-order Challenge', () => {
  test('is solved by keyboard alone, announcing every move, and records points', async ({ page }) => {
    const challenge = await openChallenge(page, 'Ship the app');
    expect(await currentOrder(challenge)).not.toEqual(ORDER);

    // Selection sort using only "Move up" buttons, reached with Tab and pressed with the keyboard (#64).
    for (let target = 0; target < ORDER.length; target++) {
      let from = (await currentOrder(challenge)).indexOf(ORDER[target]!);
      while (from > target) {
        const moveUp = challenge.getByRole('button', { name: `Move “${ORDER[target]}” up` });
        if (!(await moveUp.evaluate((el) => el === document.activeElement))) {
          await tabTo(page, moveUp, { max: 200 });
          await expectVisibleFocus(page);
        }
        await page.keyboard.press('Enter');
        from -= 1;
        await expect(live(challenge)).toHaveText(`“${ORDER[target]}” moved to position ${from + 1} of 4.`);
      }
    }
    expect(await currentOrder(challenge)).toEqual(ORDER);

    await tabTo(page, challenge.getByRole('button', { name: 'Check' }));
    await expectVisibleFocus(page);
    await page.keyboard.press('Enter');
    await expect(challenge.getByRole('status')).toContainText('✓ Solved!');
    await expect(challenge.getByRole('status')).toContainText('You earned 20 points.');
    expect(await points(page)).toEqual({ 'docker/why-containers/ship-the-app': 20 });
    await expectNoAxeViolations(page);

    // Retry is supported and never loses points.
    await challenge.getByRole('button', { name: 'Play again' }).click();
    await expect(challenge.locator('.challenge__result')).toBeEmpty();
    expect(await points(page)).toEqual({ 'docker/why-containers/ship-the-app': 20 });
  });

  test('a wrong order says how many are right, by text and icon', async ({ page }) => {
    const challenge = await openChallenge(page, 'Ship the app');
    await challenge.getByRole('button', { name: 'Check' }).click();
    await expect(challenge.getByRole('status')).toContainText('✗ Not quite.');
    await expect(challenge.getByRole('status')).toContainText(/of 4 are in the right place/);
    await expect(challenge.locator('.order-item__mark').first()).toContainText(/Right place|Wrong place/);
    expect(await points(page)).toEqual({});
  });

  test('items can be reordered by dragging', async ({ page }) => {
    const challenge = await openChallenge(page, 'Ship the app');
    const before = await currentOrder(challenge);
    const first = challenge.locator('.order-item').first();
    const last = challenge.locator('.order-item').last();
    // Bring the whole list into view, so the last item is under the pointer when it's let go (fonts, and so the list's
    // height, differ between computers).
    await first.evaluate((el) => el.parentElement!.scrollIntoView({ block: 'center', behavior: 'instant' }));
    const a = (await first.boundingBox())!;
    const b = (await last.boundingBox())!;
    await page.mouse.move(a.x + 20, a.y + a.height / 2);
    await page.mouse.down();
    await page.mouse.move(b.x + 20, b.y + b.height / 2, { steps: 8 });
    await page.mouse.up();
    await expect.poll(() => currentOrder(challenge)).toEqual([...before.slice(1), before[0]]);
  });
});

test.describe('Drag-to-place Challenge', () => {
  const placements: [string, string][] = [
    ["Your app's code", 'Inside the container'],
    ['The Python runtime', 'Inside the container'],
    ['Libraries the app imports', 'Inside the container'],
    ['CPU and memory', 'Provided by the computer'],
    ['The container runtime (Docker Engine)', 'Provided by the computer'],
    ["The operating system's kernel", 'Provided by the computer'],
  ];

  test('works by keyboard: pick up with Enter, choose a target, drop, with announcements', async ({ page }) => {
    const challenge = await openChallenge(page, 'What goes in the container?');
    for (const [item, target] of placements) {
      const button = challenge.getByRole('button', { name: item, exact: true });
      await button.focus();
      await page.keyboard.press('Enter');
      await expect(button).toHaveAttribute('aria-pressed', 'true');
      await expect(live(challenge)).toHaveText(`“${item}” picked up. Now choose where to place it.`);
      const drop = challenge.getByRole('group', { name: target }).getByRole('button', { name: /^Place “.*” here/ });
      await drop.focus();
      await page.keyboard.press('Enter');
      await expect(live(challenge)).toHaveText(`“${item}” placed on ${target}.`);
    }
    await challenge.getByRole('button', { name: 'Check' }).click();
    await expect(challenge.getByRole('status')).toContainText('✓ Solved!');
    await expectNoAxeViolations(page);
  });

  test('Escape puts a picked-up item back down', async ({ page }) => {
    const challenge = await openChallenge(page, 'What goes in the container?');
    const button = challenge.getByRole('button', { name: 'CPU and memory' });
    await button.focus();
    await page.keyboard.press('Enter');
    await page.keyboard.press('Escape');
    await expect(button).toHaveAttribute('aria-pressed', 'false');
    await expect(live(challenge)).toHaveText('“CPU and memory” put down.');
  });

  test('works with a mouse drag, and checks correctness', async ({ page }) => {
    const challenge = await openChallenge(page, 'What goes in the container?');
    for (const [item, target] of placements) {
      const wrongTarget = item === 'CPU and memory' ? 'Inside the container' : target;
      await challenge
        .getByRole('button', { name: item, exact: true })
        .dragTo(challenge.getByRole('group', { name: wrongTarget }));
      await expect(live(challenge)).toHaveText(`“${item}” placed on ${wrongTarget}.`);
    }
    await challenge.getByRole('button', { name: 'Check' }).click();
    await expect(challenge.getByRole('status')).toContainText('✗ Not quite. 5 of 6 are in the right place.');
    await expect(challenge.getByRole('button', { name: /CPU and memory \(wrong place\)/ })).toBeVisible();
  });

  test.describe('on a touch screen', () => {
    test.use({ hasTouch: true });
    test('works by tapping an item then a target, without dragging (2.5.7)', async ({ page }) => {
      const challenge = await openChallenge(page, 'What goes in the container?');
      for (const [item, target] of placements) {
        await challenge.getByRole('button', { name: item, exact: true }).tap();
        await challenge
          .getByRole('group', { name: target })
          .getByRole('button', { name: /^Place “.*” here/ })
          .tap();
      }
      await challenge.getByRole('button', { name: 'Check' }).tap();
      await expect(challenge.getByRole('status')).toContainText('✓ Solved!');
    });
  });
});

test.describe('Connect Challenge', () => {
  test('connects by selecting then targeting, removes connections, and announces them', async ({ page }) => {
    const challenge = await openChallenge(page, 'Problems and fixes');
    const from = challenge.getByRole('group', { name: 'Connect from' });
    const to = challenge.getByRole('group', { name: 'Connect to' });

    await from.getByRole('button', { name: 'A library is missing on the server' }).focus();
    await page.keyboard.press('Enter');
    await to.getByRole('button', { name: /^Buy a bigger server/ }).focus();
    await page.keyboard.press('Enter');
    await expect(live(challenge)).toHaveText(
      'Connected “A library is missing on the server” to “Buy a bigger server”.',
    );

    // Connections are removable.
    await challenge
      .getByRole('button', {
        name: 'Remove the connection from “A library is missing on the server” to “Buy a bigger server”',
      })
      .click();
    await expect(live(challenge)).toHaveText(
      'Removed the connection from “A library is missing on the server” to “Buy a bigger server”.',
    );
    await expect(challenge.getByText('None yet.')).toBeVisible();

    await from.getByRole('button', { name: 'A library is missing on the server' }).click();
    await to.getByRole('button', { name: /^The container brings its own libraries/ }).click();
    await from.getByRole('button', { name: 'Two apps need different versions of a library' }).click();
    await to.getByRole('button', { name: /^Each container has its own copy/ }).click();
    await expect(challenge.locator('.connect-lines line')).toHaveCount(2);
    await challenge.getByRole('button', { name: 'Check' }).click();
    await expect(challenge.getByRole('status')).toContainText('✓ Solved!');
    await expectNoAxeViolations(page);
  });

  test('connects by dragging, and a wrong connection is reported', async ({ page }) => {
    const challenge = await openChallenge(page, 'Problems and fixes');
    await challenge
      .getByRole('button', { name: 'A library is missing on the server' })
      .dragTo(challenge.getByRole('button', { name: /^Buy a bigger server/ }));
    await expect(live(challenge)).toHaveText(
      'Connected “A library is missing on the server” to “Buy a bigger server”.',
    );
    await challenge.getByRole('button', { name: 'Check' }).click();
    await expect(challenge.getByRole('status')).toContainText('0 of 2 correct connections, 1 wrong');
  });
});

test('Challenges never change Lesson completion or Quiz scores', async ({ page }) => {
  const challenge = await openChallenge(page, 'Problems and fixes');
  await challenge.getByRole('button', { name: 'A library is missing on the server' }).click();
  await challenge.getByRole('button', { name: /^The container brings its own libraries/ }).click();
  await challenge.getByRole('button', { name: 'Two apps need different versions of a library' }).click();
  await challenge.getByRole('button', { name: /^Each container has its own copy/ }).click();
  await challenge.getByRole('button', { name: 'Check' }).click();
  await expect(challenge.getByRole('status')).toContainText('✓ Solved!');
  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('learn:progress') ?? '{}'));
  expect(stored.completedLessons).toEqual([]);
  expect(stored.bestScores).toEqual({});
  expect(stored.badges).toEqual(['hands-on']);
});

test('Drag-to-place works with touch dragging (touch pointer events)', async ({ page }) => {
  const challenge = await openChallenge(page, 'What goes in the container?');
  const item = challenge.getByRole('button', { name: 'CPU and memory', exact: true });
  const target = challenge.getByRole('group', { name: 'Provided by the computer' });
  await item.scrollIntoViewIfNeeded();
  const from = (await item.boundingBox())!;
  const to = (await target.boundingBox())!;
  const start = { x: from.x + from.width / 2, y: from.y + from.height / 2 };
  const end = { x: to.x + to.width / 2, y: to.y + to.height / 2 };
  const touch = { pointerId: 7, pointerType: 'touch', isPrimary: true, button: 0, bubbles: true };
  await item.dispatchEvent('pointerdown', { ...touch, clientX: start.x, clientY: start.y });
  for (let i = 1; i <= 5; i++) {
    const p = { clientX: start.x + ((end.x - start.x) * i) / 5, clientY: start.y + ((end.y - start.y) * i) / 5 };
    await page.evaluate(
      ([init]) => window.dispatchEvent(new PointerEvent('pointermove', init)),
      [{ ...touch, button: -1, ...p }],
    );
  }
  await page.evaluate(
    ([init]) => window.dispatchEvent(new PointerEvent('pointerup', init)),
    [{ ...touch, clientX: end.x, clientY: end.y }],
  );
  await expect(live(challenge)).toHaveText('“CPU and memory” placed on Provided by the computer.');
});
