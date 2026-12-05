import { useLayoutEffect, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import type { ConnectChallengeData } from '../../lib/content/schemas';
import { checkConnections, hasConnection, toggleConnection } from '../../lib/challenge/logic';
import type { Connection } from '../../lib/challenge/logic';
import ChallengeFrame, { useChallenge } from './ChallengeFrame';
import { usePointerDrag } from './usePointerDrag';

/**
 * Connect Challenge (PRD §5.5): join each item on the left to items on the
 * right by dragging between them, or — without dragging (2.5.7) — select an
 * item on the left, then an item on the right. Choosing a pair again removes
 * it, and every connection has its own Remove button. Changes are announced.
 */

interface Line {
  key: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export default function ConnectChallenge({
  challenge,
  lessonId,
}: {
  challenge: ConnectChallengeData;
  lessonId: string;
}) {
  const [connections, setConnections] = useState<Connection[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);
  const [lines, setLines] = useState<Line[]>([]);
  const state = useChallenge(challenge, lessonId);
  const board = useRef<HTMLDivElement>(null);
  const fromLabel = (id: string) => challenge.from.find((f) => f.id === id)?.label ?? id;
  const toLabel = (id: string) => challenge.to.find((t) => t.id === id)?.label ?? id;
  const expected = challenge.connections;

  const toggle = (from: string, to: string) => {
    const pair: Connection = [from, to];
    const removing = hasConnection(connections, pair);
    setConnections(toggleConnection(connections, pair));
    setSelected(null);
    setChecked(false);
    state.touch(
      removing
        ? `Removed the connection from “${fromLabel(from)}” to “${toLabel(to)}”.`
        : `Connected “${fromLabel(from)}” to “${toLabel(to)}”.`,
    );
  };

  const drag = usePointerDrag((from, to) => {
    if (challenge.to.some((t) => t.id === to)) toggle(from, to);
  });

  // Draw a line for each connection between the two items' edges.
  useLayoutEffect(() => {
    const root = board.current;
    if (!root) return;
    const draw = () => {
      const box = root.getBoundingClientRect();
      const find = (side: string, id: string) =>
        root.querySelector<HTMLElement>(`[data-connect-side="${side}"][data-connect-id="${id}"]`);
      setLines(
        connections.flatMap(([a, b]) => {
          const from = find('from', a)?.getBoundingClientRect();
          const to = find('to', b)?.getBoundingClientRect();
          if (!from || !to) return [];
          return [
            {
              key: `${a}>${b}`,
              x1: from.right - box.left,
              y1: from.top + from.height / 2 - box.top,
              x2: to.left - box.left,
              y2: to.top + to.height / 2 - box.top,
            },
          ];
        }),
      );
    };
    draw();
    const observer = new ResizeObserver(draw);
    observer.observe(root);
    return () => observer.disconnect();
  }, [connections]);

  const selectFrom = (id: string) => {
    if (selected === id) {
      setSelected(null);
      state.touch(`“${fromLabel(id)}” deselected.`);
    } else {
      setSelected(id);
      state.touch(`“${fromLabel(id)}” selected. Now choose what to connect it to.`);
    }
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape' && selected) {
      event.preventDefault();
      state.touch(`“${fromLabel(selected)}” deselected.`);
      setSelected(null);
    }
  };

  const check = () => {
    const result = checkConnections(connections, expected);
    setChecked(true);
    const parts = [
      `${result.correct} of ${expected.length} correct connections`,
      result.wrong > 0 ? `${result.wrong} wrong` : '',
    ].filter(Boolean);
    state.submit({
      solved: result.solved,
      message: result.solved ? 'Every connection is right.' : `${parts.join(', ')}. Change them and check again.`,
    });
  };

  const retry = () => {
    setConnections([]);
    setSelected(null);
    setChecked(false);
    state.touch('Started over. All connections removed.');
  };

  const correctPair = (pair: Connection) => hasConnection(expected, pair);

  return (
    <ChallengeFrame
      challenge={challenge}
      lessonId={lessonId}
      state={state}
      onCheck={check}
      onRetry={retry}
      help="Drag from an item on the left to an item on the right, or select one on each side. Choose a pair again, or use Remove, to undo it."
    >
      {/* Escape here only cancels a selection; every action is a real button. */}
      {/* eslint-disable-next-line jsx-a11y/no-static-element-interactions */}
      <div className="connect-board" ref={board} onKeyDown={onKeyDown}>
        <svg className="connect-lines" aria-hidden="true" focusable="false">
          {lines.map((l) => (
            <line key={l.key} x1={l.x1} y1={l.y1} x2={l.x2} y2={l.y2} />
          ))}
        </svg>
        <div className="connect-column" role="group" aria-label="Connect from">
          <ul className="connect-list">
            {challenge.from.map((f) => (
              <li key={f.id}>
                <button
                  type="button"
                  className="connect-item"
                  data-connect-side="from"
                  data-connect-id={f.id}
                  aria-pressed={selected === f.id}
                  onClick={() => selectFrom(f.id)}
                  {...drag.dragProps(f.id)}
                >
                  {f.label}
                </button>
              </li>
            ))}
          </ul>
        </div>
        <div className="connect-column" role="group" aria-label="Connect to">
          <ul className="connect-list">
            {challenge.to.map((t) => {
              const linked = selected !== null && hasConnection(connections, [selected, t.id]);
              return (
                <li key={t.id}>
                  <button
                    type="button"
                    className="connect-item"
                    data-connect-side="to"
                    data-connect-id={t.id}
                    data-drop-id={t.id}
                    data-over={drag.over === t.id ? '' : undefined}
                    aria-disabled={!selected}
                    onClick={() =>
                      selected ? toggle(selected, t.id) : state.touch('Choose an item on the left first.')
                    }
                  >
                    {t.label}
                    {selected ? (
                      <span className="visually-hidden">
                        {linked
                          ? `: remove connection from “${fromLabel(selected)}”`
                          : `: connect to “${fromLabel(selected)}”`}
                      </span>
                    ) : null}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
      <h4 className="connect-summary__title">Your connections</h4>
      {connections.length === 0 ? (
        <p className="connect-summary__empty">None yet.</p>
      ) : (
        <ul className="connect-summary">
          {connections.map(([a, b]) => {
            const mark = checked ? correctPair([a, b]) : undefined;
            return (
              <li key={`${a}>${b}`} data-state={mark === undefined ? undefined : mark ? 'correct' : 'incorrect'}>
                {mark === undefined ? null : (
                  <span className="connect-summary__mark">
                    <span aria-hidden="true">{mark ? '✓ ' : '✗ '}</span>
                    <span className="visually-hidden">{mark ? 'Correct: ' : 'Wrong: '}</span>
                  </span>
                )}
                {fromLabel(a)} <span aria-hidden="true">→</span>
                <span className="visually-hidden"> to </span> {toLabel(b)}
                <button
                  type="button"
                  className="button button--secondary button--small"
                  onClick={() => toggle(a, b)}
                  aria-label={`Remove the connection from “${fromLabel(a)}” to “${toLabel(b)}”`}
                >
                  Remove
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </ChallengeFrame>
  );
}
