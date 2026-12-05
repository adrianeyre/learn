import { useState } from 'react';
import type { LearningPreference } from '../../lib/progress/schema';
import type { PreferenceInfo } from '../../lib/preferences/info';
import { togglePreference } from '../../lib/preferences/effects';
import PreferenceDetails from './PreferenceDetails';

/**
 * The four Learning Preference cards (PRD §8.2) as a real checkbox group:
 * any number may be chosen, and none means Balanced. Each card can have a
 * 🔊 Read Aloud control and a "What's this?" disclosure with the explanation.
 */
export interface PreferenceChooserProps {
  preferences: PreferenceInfo[];
  value: LearningPreference[];
  onChange(next: LearningPreference[]): void;
  /** Unique per page, for element ids. */
  idPrefix: string;
  legend: string;
  /** Show "What's this?" expanders with each preference's explanation. */
  details?: boolean;
}

export default function PreferenceChooser({
  preferences,
  value,
  onChange,
  idPrefix,
  legend,
  details = false,
}: PreferenceChooserProps) {
  const [open, setOpen] = useState<Set<LearningPreference>>(new Set());
  const toggleOpen = (id: LearningPreference) =>
    setOpen((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  return (
    <fieldset className="preference-cards">
      <legend className="preference-cards__legend">{legend}</legend>
      <div className="preference-cards__grid">
        <ul className="preference-cards__list">
          {preferences.map((p) => {
            const cardId = `${idPrefix}-${p.id}`;
            const inputId = `${cardId}-input`;
            const panelId = `${cardId}-details`;
            const checked = value.includes(p.id);
            const expanded = open.has(p.id);
            return (
              <li key={p.id} id={cardId} className="preference-card" data-checked={checked || undefined}>
                <div className="preference-card__choice">
                  <input
                    id={inputId}
                    type="checkbox"
                    className="preference-card__input"
                    checked={checked}
                    aria-describedby={`${cardId}-means`}
                    onChange={(e) => onChange(togglePreference(value, p.id, e.target.checked))}
                  />
                  <label htmlFor={inputId} className="preference-card__label">
                    <span className="preference-card__icon" aria-hidden="true">
                      {p.icon}
                    </span>
                    <span className="preference-card__name">{p.name}</span>
                  </label>
                </div>
                <p id={`${cardId}-means`} className="preference-card__means">
                  {p.means}
                </p>
                {details ? (
                  <div className="preference-card__tools">
                    <button
                      type="button"
                      className="disclosure-button"
                      aria-expanded={expanded}
                      aria-controls={panelId}
                      onClick={() => toggleOpen(p.id)}
                    >
                      What’s this?<span aria-hidden="true">{expanded ? ' ▾' : ' ▸'}</span>
                      <span className="visually-hidden"> {p.name}</span>
                    </button>
                  </div>
                ) : null}
                {details ? (
                  <div id={panelId} className="preference-card__details" hidden={!expanded}>
                    <PreferenceDetails preference={p} headingLevel={3} />
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>
      </div>
    </fieldset>
  );
}
