import { useState } from 'react';
import type { KeyboardEvent } from 'react';
import type { PlaceChallengeData } from '../../lib/content/schemas';
import { checkPlacements } from '../../lib/challenge/logic';
import type { Placements } from '../../lib/challenge/logic';
import ChallengeFrame, { useChallenge } from './ChallengeFrame';
import { usePointerDrag } from './usePointerDrag';

/**
 * Drag-to-place Challenge (PRD §5.5): drag items onto targets with a mouse or
 * touch, or — without dragging (2.5.7) — select an item, then choose a target.
 * By keyboard: Enter or Space picks an item up, Tab to a target's "Place
 * here" button, Enter drops it; Escape puts it back down. Placements are
 * announced, e.g. "Pod 2 placed on Node A".
 */

const TRAY = '__tray';

export default function PlaceChallenge({ challenge, lessonId }: { challenge: PlaceChallengeData; lessonId: string }) {
  const [placements, setPlacements] = useState<Placements>({});
  const [selected, setSelected] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);
  const state = useChallenge(challenge, lessonId);
  const label = (id: string) => challenge.items.find((i) => i.id === id)?.label ?? id;
  const targetLabel = (id: string) => challenge.targets.find((t) => t.id === id)?.label ?? id;

  const place = (itemId: string, targetId: string) => {
    setSelected(null);
    setChecked(false);
    if (targetId === TRAY) {
      setPlacements(Object.fromEntries(Object.entries(placements).filter(([item]) => item !== itemId)));
      state.touch(`“${label(itemId)}” put back with the items to place.`);
      return;
    }
    setPlacements({ ...placements, [itemId]: targetId });
    state.touch(`“${label(itemId)}” placed on ${targetLabel(targetId)}.`);
  };

  const drag = usePointerDrag(place);

  const select = (itemId: string) => {
    if (selected === itemId) {
      setSelected(null);
      state.touch(`“${label(itemId)}” put down.`);
      return;
    }
    setSelected(itemId);
    state.touch(`“${label(itemId)}” picked up. Now choose where to place it.`);
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape' && selected) {
      event.preventDefault();
      setSelected(null);
      state.touch(`“${label(selected)}” put down.`);
    }
  };

  const check = () => {
    const result = checkPlacements(challenge.items, placements);
    if (!result.allPlaced) {
      state.submit({
        solved: false,
        message: `Place every item first: ${result.placed} of ${challenge.items.length} placed.`,
      });
      return;
    }
    setChecked(true);
    state.submit({
      solved: result.solved,
      message: result.solved
        ? 'Every item is in the right place.'
        : `${result.correctCount} of ${challenge.items.length} are in the right place. Move the others and check again.`,
    });
  };

  const retry = () => {
    setPlacements({});
    setSelected(null);
    setChecked(false);
    state.touch('Started over. Every item is back with the items to place.');
  };

  const itemButton = (itemId: string) => {
    const item = challenge.items.find((i) => i.id === itemId)!;
    const where = placements[itemId];
    const mark = checked && where ? where === item.target : undefined;
    return (
      <li key={itemId}>
        <button
          type="button"
          className="place-item"
          aria-pressed={selected === itemId}
          data-state={mark === undefined ? undefined : mark ? 'correct' : 'incorrect'}
          onClick={() => select(itemId)}
          {...drag.dragProps(itemId)}
        >
          <span aria-hidden="true" className="place-item__grip">
            ⠿{' '}
          </span>
          {item.label}
          {mark === undefined ? null : (
            <span className="place-item__mark">
              <span aria-hidden="true">{mark ? ' ✓' : ' ✗'}</span>
              <span className="visually-hidden">{mark ? ' (right place)' : ' (wrong place)'}</span>
            </span>
          )}
        </button>
      </li>
    );
  };

  const unplaced = challenge.items.filter((i) => placements[i.id] === undefined).map((i) => i.id);
  const selectedLabel = selected ? label(selected) : null;

  return (
    <ChallengeFrame
      challenge={challenge}
      lessonId={lessonId}
      state={state}
      onCheck={check}
      onRetry={retry}
      help="Drag each item onto a target, or select an item and then choose “Place here”. Press Escape to put an item back down."
    >
      {/* Escape here only cancels a selection; every action is a real button. */}
      {/* eslint-disable-next-line jsx-a11y/no-static-element-interactions */}
      <div className="place-board" onKeyDown={onKeyDown}>
        <div
          className="place-tray"
          data-drop-id={TRAY}
          data-over={drag.over === TRAY ? '' : undefined}
          role="group"
          aria-labelledby={`place-${challenge.id}-tray`}
        >
          <h4 id={`place-${challenge.id}-tray`} className="place-zone__title">
            Items to place
          </h4>
          {unplaced.length > 0 ? (
            <ul className="place-list">{unplaced.map(itemButton)}</ul>
          ) : (
            <p className="place-zone__empty">All placed.</p>
          )}
          {selected && placements[selected] !== undefined ? (
            <button
              type="button"
              className="button button--secondary button--small"
              onClick={() => place(selected, TRAY)}
            >
              Put “{selectedLabel}” back here
            </button>
          ) : null}
        </div>
        <div className="place-targets">
          {challenge.targets.map((target) => {
            const here = challenge.items.filter((i) => placements[i.id] === target.id).map((i) => i.id);
            return (
              <div
                key={target.id}
                className="place-target"
                data-drop-id={target.id}
                data-over={drag.over === target.id ? '' : undefined}
                role="group"
                aria-labelledby={`place-${challenge.id}-${target.id}`}
              >
                <h4 id={`place-${challenge.id}-${target.id}`} className="place-zone__title">
                  {target.label}
                </h4>
                {here.length > 0 ? (
                  <ul className="place-list">{here.map(itemButton)}</ul>
                ) : (
                  <p className="place-zone__empty">Nothing here yet.</p>
                )}
                <button
                  type="button"
                  className="button button--small place-target__drop"
                  aria-disabled={!selected}
                  onClick={() =>
                    selected ? place(selected, target.id) : state.touch('Choose an item first, then a target.')
                  }
                >
                  {selected ? `Place “${selectedLabel}” here` : 'Place here'}
                  <span className="visually-hidden">: {target.label}</span>
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </ChallengeFrame>
  );
}
