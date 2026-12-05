import type { LearningPreference } from '../../lib/progress/schema';

/**
 * A small, static mock-up of a Lesson Step laid out for one Learning
 * Preference (PRD §8.3). Drawn with CSS, exposed as one image with a text
 * alternative.
 */
export default function PreferencePreview({
  preference,
  description,
}: {
  preference: LearningPreference;
  description: string;
}) {
  return (
    <figure className="preference-preview">
      <div
        className={`preview preview--${preference}`}
        role="img"
        aria-label={`Preview: ${description}`}
        data-read-aloud="skip"
      >
        <div className="preview__scene">
          <span className="preview__cube" />
          {preference === 'visual' ? <span className="preview__term">Key term</span> : null}
        </div>
        <div className="preview__text">
          {preference === 'listening' ? <span className="preview__speaker">🔊</span> : null}
          <span className="preview__line preview__line--title" />
          <span className="preview__line preview__line--highlight" />
          <span className="preview__line" />
          <span className="preview__line preview__line--short" />
          {preference === 'hands-on' ? <span className="preview__terminal">$ docker ps_</span> : null}
          {preference === 'reading-writing' ? <span className="preview__notes">Notes</span> : null}
        </div>
      </div>
      <figcaption>{description}</figcaption>
    </figure>
  );
}
