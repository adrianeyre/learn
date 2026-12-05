import { useCallback, useEffect, useId, useRef, useState } from 'react';
import type { FormEvent, KeyboardEvent } from 'react';
import type { LabData } from '../../lib/content/schemas';
import { initialState, isFinished, respond } from '../../lib/terminal/lab';
import type { LabState, TranscriptEntry } from '../../lib/terminal/lab';
import { challengeKey, recordChallenge } from '../../lib/quiz/scoring';
import { progressStore } from '../../lib/progress/store';
import { useProgress } from '../../lib/progress/useProgress';
import { badgeFor } from '../../lib/progress/badges';
import { playSound } from '../../lib/fun/sound';
import { Confetti } from '../fun/Celebration';
import { CodeHighlightsContext, RichText } from '../quiz/RichText';
import type { CodeHighlights } from '../../lib/code/tokens';

/**
 * A Terminal Lab: a pretend terminal that walks the Learner through a task
 * step by step. They type real commands; accepted ones print what the real
 * tool would print, followed by a short explanation. All the decisions are in
 * `src/lib/terminal/lab.ts`; this component keeps the state and renders it.
 * Finishing the Lab records its points like a Challenge (best kept).
 */

export interface TerminalProps {
  lab: LabData;
  lessonId: string;
  /** The Lab's code blocks, coloured at build time (`highlightRichText`). */
  highlights?: CodeHighlights;
}

const NOTE_LABEL: Record<'success' | 'hint' | 'error' | 'info', string> = {
  success: '✓',
  hint: '💡',
  error: '✗',
  info: 'ℹ',
};

const labKey = (lessonId: string, labId: string) => challengeKey(lessonId, `lab-${labId}`);

export default function Terminal({ highlights = {}, ...props }: TerminalProps) {
  return (
    <CodeHighlightsContext.Provider value={highlights}>
      <TerminalBody {...props} />
    </CodeHighlightsContext.Provider>
  );
}

function TerminalBody({ lab, lessonId }: Omit<TerminalProps, 'highlights'>) {
  const uid = useId();
  const [state, setState] = useState<LabState>(() => initialState(lab));
  const [entries, setEntries] = useState<TranscriptEntry[]>([]);
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState<number | null>(null);
  const [burst, setBurst] = useState(0);
  const [status, setStatus] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const screenRef = useRef<HTMLDivElement>(null);
  const progress = useProgress();
  const best = progress.challengePoints[labKey(lessonId, lab.id)];

  const finished = isFinished(lab, state);
  const current = lab.steps[state.step];
  const total = lab.steps.length;

  // Keep the newest output in view inside the terminal (never scrolls the page).
  useEffect(() => {
    const screen = screenRef.current;
    if (screen) screen.scrollTop = screen.scrollHeight;
  }, [entries]);

  const complete = useCallback(() => {
    const recorded = recordChallenge(progressStore().get(), labKey(lessonId, lab.id), lab.points);
    progressStore().replace(recorded.progress);
    let message = `Lab complete: ${lab.title}.`;
    if (recorded.pointsAdded > 0) message += ` You earned ${recorded.pointsAdded} points.`;
    if (recorded.newBadges.length > 0) {
      message += ` New Badge: ${recorded.newBadges.map((b) => badgeFor(b).title).join(', ')}.`;
      playSound('badge');
    } else {
      playSound('correct');
    }
    setBurst((n) => n + 1);
    return message;
  }, [lab, lessonId]);

  const run = (command: string) => {
    const result = respond(lab, state, command);
    setState(result.state);
    setEntries((previous) => {
      const clearAt = result.entries.findIndex((e) => e.kind === 'clear');
      if (clearAt >= 0) return result.entries.slice(clearAt + 1);
      return [...previous, ...result.entries];
    });
    if (command.trim()) setHistory((h) => [...h, command.trim()]);
    setHistoryIndex(null);
    setInput('');

    // A short status for screen readers; the full transcript is in the log.
    const notes = result.entries.filter((e) => e.kind === 'note');
    let say = notes.map((n) => n.text).join(' ');
    if (result.state.step > state.step && !result.completed) {
      const next = lab.steps[result.state.step];
      say += ` Step ${result.state.step + 1} of ${total}. ${next?.guide ?? ''} ${next?.task ?? ''}`;
    }
    if (result.completed) say += ` ${complete()}`;
    else if (notes.some((n) => n.kind === 'note' && n.tone === 'error')) playSound('wrong');
    setStatus(say.trim());
  };

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    run(input);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowUp' && history.length > 0) {
      event.preventDefault();
      const next = historyIndex === null ? history.length - 1 : Math.max(0, historyIndex - 1);
      setHistoryIndex(next);
      setInput(history[next] ?? '');
    } else if (event.key === 'ArrowDown' && historyIndex !== null) {
      event.preventDefault();
      const next = historyIndex + 1;
      if (next >= history.length) {
        setHistoryIndex(null);
        setInput('');
      } else {
        setHistoryIndex(next);
        setInput(history[next] ?? '');
      }
    } else if (event.key === 'l' && event.ctrlKey) {
      event.preventDefault();
      setEntries([]);
    }
  };

  const showMe = () => {
    if (!current) return;
    setInput(current.accept[0] ?? '');
    setStatus(`Filled in: ${current.accept[0] ?? ''}. Press Enter to run it.`);
    inputRef.current?.focus();
  };

  const hint = () => {
    if (!current) return;
    setEntries((e) => [...e, { kind: 'note', tone: 'hint', text: `Hint: ${current.hint}` }]);
    setStatus(`Hint: ${current.hint}`);
  };

  const restart = () => {
    setState(initialState(lab));
    setEntries([]);
    setInput('');
    setHistoryIndex(null);
    setStatus(`Started again. Step 1 of ${total}: ${lab.steps[0]?.task ?? ''}`);
    inputRef.current?.focus();
  };

  const titleId = `${uid}-title`;
  const inputId = `${uid}-input`;
  const taskId = `${uid}-task`;

  return (
    <section className="terminal-lab" aria-label={`Terminal Lab: ${lab.title}`} data-terminal-lab={lab.id}>
      <Confetti burst={burst} />
      <header className="terminal-lab__header">
        <p className="terminal-lab__eyebrow">
          <span aria-hidden="true">⌨️ </span>Terminal Lab · {lab.points} points
          {best !== undefined ? (
            <span className="terminal-lab__done">
              {' · '}
              <span aria-hidden="true">✓ </span>Done before
            </span>
          ) : null}
        </p>
        <h3 id={titleId} className="terminal-lab__title">
          {lab.title}
        </h3>
        <p className="terminal-lab__intro">
          <RichText text={lab.intro} phrasing />
        </p>
      </header>

      <div className="terminal-lab__task" id={taskId} data-finished={finished || undefined}>
        {finished ? (
          <p>
            <strong>
              <span aria-hidden="true">🎉 </span>Lab complete!
            </strong>{' '}
            You ran every command. Try other commands from the Lesson, or start again.
          </p>
        ) : (
          <>
            <p className="terminal-lab__step">
              Step {state.step + 1} of {total}
            </p>
            <div className="terminal-lab__guide">
              <RichText text={current?.guide ?? ''} />
            </div>
            <p className="terminal-lab__task-text">
              <RichText text={current?.task ?? ''} phrasing />
            </p>
          </>
        )}
        <div
          className="terminal-lab__meter"
          role="progressbar"
          aria-label="Lab progress"
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={state.step}
          aria-valuetext={`${state.step} of ${total} Steps done`}
        >
          <span style={{ width: `${(state.step / total) * 100}%` }} />
        </div>
      </div>

      <div className="terminal" data-theme-fixed>
        <div className="terminal__bar" aria-hidden="true">
          <span className="terminal__light" />
          <span className="terminal__light" />
          <span className="terminal__light" />
          <span className="terminal__bar-title">Terminal</span>
        </div>
        {/* Clicking anywhere on the screen puts the cursor in the command line, like a real terminal. */}
        {/* eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions */}
        <div className="terminal__screen" ref={screenRef} onClick={() => inputRef.current?.focus()}>
          <div className="terminal__log" role="log" aria-label={`${lab.title}: terminal output`}>
            {entries.length === 0 ? (
              <p className="terminal__note terminal__note--info">
                Read the guide above, type the command it shows here, then press Enter.
              </p>
            ) : null}
            {entries.map((entry, i) => {
              switch (entry.kind) {
                case 'command':
                  return (
                    <p key={i} className="terminal__line">
                      <span className="terminal__prompt">{entry.prompt}</span> <span>{entry.text}</span>
                    </p>
                  );
                case 'output':
                  return (
                    <pre key={i} className="terminal__output">
                      {entry.text}
                    </pre>
                  );
                case 'note':
                  return (
                    <p key={i} className={`terminal__note terminal__note--${entry.tone}`}>
                      <span aria-hidden="true">{NOTE_LABEL[entry.tone]} </span>
                      <RichText text={entry.text} phrasing />
                    </p>
                  );
                default:
                  return null;
              }
            })}
          </div>
          <form className="terminal__form" onSubmit={onSubmit}>
            <label htmlFor={inputId} className="terminal__prompt">
              {state.prompt}
              <span className="visually-hidden"> Type a command</span>
            </label>
            <input
              ref={inputRef}
              id={inputId}
              className="terminal__input"
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={onKeyDown}
              aria-describedby={taskId}
              autoComplete="off"
              autoCapitalize="off"
              autoCorrect="off"
              spellCheck={false}
              enterKeyHint="send"
            />
          </form>
        </div>
      </div>

      <div className="terminal-lab__actions">
        <button type="button" className="button button--secondary button--small" onClick={hint} disabled={finished}>
          <span aria-hidden="true">💡 </span>Hint
        </button>
        <button type="button" className="button button--secondary button--small" onClick={showMe} disabled={finished}>
          Show me
        </button>
        <button type="button" className="button button--secondary button--small" onClick={restart}>
          Start again
        </button>
        <p className="terminal-lab__keys">Tip: ↑ and ↓ bring back earlier commands.</p>
      </div>
      <p className="visually-hidden" role="status" aria-atomic="true">
        {status}
      </p>
    </section>
  );
}
