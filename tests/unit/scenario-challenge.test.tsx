// @vitest-environment jsdom
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import ScenarioChallenge from '../../src/components/challenge/ScenarioChallenge';
import { scenarioChallengeSchema } from '../../src/lib/content/schemas';

const scenario = scenarioChallengeSchema.parse({
  id: 'first-week',
  type: 'scenario',
  title: 'Your first week',
  instructions: 'Kwame asks you to fix a bug yourself.',
  points: 30,
  nodes: [
    {
      id: 'start',
      speaker: 'Kwame (app developer)',
      text: 'Can you just fix it?',
      options: [
        { text: 'Pair with him', grade: 'best', feedback: 'He learns the fix.', next: 'middle' },
        { text: 'Fix it yourself', grade: 'poor', feedback: 'You become the bottleneck.', next: 'bad' },
      ],
    },
    {
      id: 'middle',
      speaker: 'Kwame (app developer)',
      text: 'Thanks. What next?',
      options: [
        { text: 'Agree a check-in', grade: 'best', feedback: 'Clear and supportive.', next: 'good' },
        { text: 'Leave him to it', grade: 'okay', feedback: 'Fine, but no safety net.', next: 'good' },
      ],
    },
    {
      id: 'good',
      speaker: 'What happens',
      text: 'The fix ships on Friday.',
      ending: { outcome: 'good', text: 'Kwame now owns the fix.' },
    },
    {
      id: 'bad',
      speaker: 'What happens',
      text: 'You stay late again.',
      ending: { outcome: 'poor', text: 'Nobody else learnt the fix.' },
    },
  ],
});

const LESSON = 'becoming-a-manager/from-doer-to-manager';

function choose(text: string) {
  fireEvent.click(screen.getByRole('radio', { name: text }));
  fireEvent.click(screen.getByRole('button', { name: 'Confirm' }));
}

const live = () => document.querySelector('[aria-live="polite"]')!;

describe('Scenario Challenge component', () => {
  beforeEach(() => localStorage.clear());

  it('shows the opening line in a transcript, and Options as a radio group with Confirm', () => {
    render(<ScenarioChallenge challenge={scenario} lessonId={LESSON} />);
    expect(screen.getByRole('region', { name: 'Your first week' })).toBeTruthy();
    const line = screen.getByRole('group', { name: 'Kwame (app developer)' });
    expect(line.textContent).toContain('Can you just fix it?');
    const group = screen.getByRole('group', { name: 'What do you say?' });
    expect(within(group).getAllByRole('radio')).toHaveLength(2);
    expect(screen.getByRole('button', { name: 'Confirm' })).toBeTruthy();
  });

  it('commits nothing until Confirm, and asks for a choice if none is made', () => {
    render(<ScenarioChallenge challenge={scenario} lessonId={LESSON} />);
    fireEvent.click(screen.getByRole('radio', { name: 'Pair with him' }));
    expect(screen.queryByText(/Best choice/)).toBeNull();
    fireEvent.click(screen.getByRole('radio', { name: 'Fix it yourself' }));
    expect(screen.queryByText(/choice\./)).toBeNull();
    // Nothing selected after a reset: Confirm explains rather than committing.
    render(<ScenarioChallenge challenge={{ ...scenario, id: 'other' }} lessonId={LESSON} />);
    fireEvent.click(screen.getAllByRole('button', { name: 'Confirm' })[1]!);
    expect(screen.getByRole('alert').textContent).toBe('Choose what to say first, then press Confirm.');
  });

  it('after Confirm shows the grade in text and the feedback, announces it, focuses it, then Continue reveals the reply', () => {
    render(<ScenarioChallenge challenge={scenario} lessonId={LESSON} />);
    choose('Pair with him');
    const feedback = document.querySelector('.scenario__feedback') as HTMLElement;
    expect(feedback.textContent).toContain('Best choice.');
    expect(feedback.textContent).toContain('He learns the fix.');
    expect(document.activeElement).toBe(feedback);
    expect(live().textContent).toBe('Best choice. He learns the fix.');
    expect(screen.queryByText('Thanks. What next?')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Confirm' })).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'Continue' }));
    const reply = screen.getAllByRole('group', { name: 'Kwame (app developer)' }).at(-1)!;
    expect(reply.textContent).toContain('Thanks. What next?');
    expect(document.activeElement).toBe(reply);
    expect(live().textContent).toBe('Kwame (app developer): Thanks. What next?');
    // The transcript keeps the Learner's own choice in order.
    const items = [...document.querySelectorAll('.scenario__transcript > li')].map((li) =>
      li.getAttribute('data-kind'),
    );
    expect(items).toEqual(['line', 'choice', 'line']);
  });

  it('ends with the outcome, Star Rating and points, records the best score, and Try again restarts', () => {
    render(<ScenarioChallenge challenge={scenario} lessonId={LESSON} />);
    choose('Pair with him');
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }));
    choose('Leave him to it');
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }));

    const ending = document.querySelector('.scenario__ending') as HTMLElement;
    expect(ending.textContent).toContain('A good ending');
    expect(ending.textContent).toContain('Kwame now owns the fix.');
    expect(ending.textContent).toContain('2 out of 3 stars');
    expect(ending.textContent).toContain('You scored 75%');
    expect(document.activeElement?.textContent).toBe('A good ending');
    const stored = JSON.parse(localStorage.getItem('learn:progress') ?? '{}');
    expect(stored.challengePoints).toEqual({ [`${LESSON}/first-week`]: 23 });

    act(() => {
      fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
    });
    expect(document.querySelectorAll('.scenario__transcript > li')).toHaveLength(1);
    expect(screen.getByRole('button', { name: 'Confirm' })).toBeTruthy();
    expect(document.activeElement?.textContent).toContain('Can you just fix it?');

    // A worse run never lowers the best score.
    choose('Fix it yourself');
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }));
    expect(document.querySelector('.scenario__ending')?.textContent).toContain('A poor ending');
    expect(JSON.parse(localStorage.getItem('learn:progress') ?? '{}').challengePoints).toEqual({
      [`${LESSON}/first-week`]: 23,
    });
  });
});
