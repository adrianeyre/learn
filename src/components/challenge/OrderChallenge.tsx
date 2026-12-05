import { useEffect, useRef, useState } from 'react';
import type { OrderChallengeData } from '../../lib/content/schemas';
import { checkOrder, hashString, moveItem, startingOrder } from '../../lib/challenge/logic';
import { seededRandom } from '../../lib/quiz/shuffle';
import ChallengeFrame, { useChallenge } from './ChallengeFrame';
import { usePointerDrag } from './usePointerDrag';

/**
 * Put-in-order Challenge (PRD §5.5): reorder by dragging, or with Move up /
 * Move down buttons (keyboard and single-pointer alternative, 2.5.7). Every
 * move is announced.
 */
export default function OrderChallenge({ challenge, lessonId }: { challenge: OrderChallengeData; lessonId: string }) {
  // The first order is seeded by the Challenge id, so the server and browser agree
  // and the answer never appears in the page's HTML; Start over reshuffles at random.
  const [order, setOrder] = useState<string[]>(() =>
    startingOrder(challenge.items, seededRandom(hashString(challenge.id))),
  );
  const [checked, setChecked] = useState<boolean[] | null>(null);
  const state = useChallenge(challenge, lessonId);
  const buttons = useRef(new Map<string, HTMLButtonElement>());
  const pendingFocus = useRef<string | null>(null);

  useEffect(() => {
    if (!pendingFocus.current) return;
    buttons.current.get(pendingFocus.current)?.focus();
    pendingFocus.current = null;
  });

  const move = (from: number, to: number, focus?: 'up' | 'down') => {
    if (to < 0 || to >= order.length || from === to) return;
    const item = order[from]!;
    const next = moveItem(order, from, to);
    setOrder(next);
    setChecked(null);
    state.touch(`“${item}” moved to position ${to + 1} of ${next.length}.`);
    if (focus) {
      // Keep focus on the button pressed, or its partner if that is now disabled.
      const atEdge = (focus === 'up' && to === 0) || (focus === 'down' && to === next.length - 1);
      pendingFocus.current = `${item}|${atEdge ? (focus === 'up' ? 'down' : 'up') : focus}`;
    }
  };

  const drag = usePointerDrag((dragId, dropId) => {
    move(order.indexOf(dragId), order.indexOf(dropId));
  });

  const check = () => {
    const result = checkOrder(order, challenge.items);
    setChecked(result.inPlace);
    state.submit({
      solved: result.solved,
      message: result.solved
        ? 'Everything is in the right order.'
        : `${result.correctCount} of ${order.length} are in the right place. Move the others and check again.`,
    });
  };

  const retry = () => {
    setOrder(startingOrder(challenge.items));
    setChecked(null);
    state.touch('Started over with a new order.');
  };

  return (
    <ChallengeFrame
      challenge={challenge}
      lessonId={lessonId}
      state={state}
      onCheck={check}
      onRetry={retry}
      help="Drag the items, or use the Move up and Move down buttons."
    >
      <ol className="order-list" aria-label={`${challenge.title}: items in your order`}>
        {order.map((item, i) => {
          const mark = checked?.[i];
          return (
            <li
              key={item}
              className="order-item"
              data-drop-id={item}
              data-over={drag.over === item && drag.dragging !== item ? '' : undefined}
              data-state={mark === undefined ? undefined : mark ? 'correct' : 'incorrect'}
              {...drag.dragProps(item)}
            >
              <span className="order-item__handle" aria-hidden="true">
                ⠿
              </span>
              <span className="order-item__position" aria-hidden="true">
                {i + 1}
              </span>
              <span className="order-item__text">{item}</span>
              {mark === undefined ? null : (
                <span className="order-item__mark">
                  <span aria-hidden="true">{mark ? '✓ ' : '✗ '}</span>
                  {mark ? 'Right place' : 'Wrong place'}
                </span>
              )}
              <span className="order-item__buttons">
                <button
                  type="button"
                  className="icon-button"
                  aria-label={`Move “${item}” up`}
                  disabled={i === 0}
                  onClick={() => move(i, i - 1, 'up')}
                  ref={(el) => {
                    if (el) buttons.current.set(`${item}|up`, el);
                  }}
                >
                  <span aria-hidden="true">↑</span>
                </button>
                <button
                  type="button"
                  className="icon-button"
                  aria-label={`Move “${item}” down`}
                  disabled={i === order.length - 1}
                  onClick={() => move(i, i + 1, 'down')}
                  ref={(el) => {
                    if (el) buttons.current.set(`${item}|down`, el);
                  }}
                >
                  <span aria-hidden="true">↓</span>
                </button>
              </span>
            </li>
          );
        })}
      </ol>
    </ChallengeFrame>
  );
}
