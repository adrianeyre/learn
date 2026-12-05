import type { PreferenceInfo } from '../../lib/preferences/info';
import PreferencePreview from './PreferencePreview';

/**
 * The explanation of one Learning Preference (PRD §8.3): examples, what
 * changes on the site and a preview. "What it means" is shown with the card
 * or section heading, so it isn't repeated here.
 */
export default function PreferenceDetails({
  preference,
  headingLevel,
}: {
  preference: PreferenceInfo;
  headingLevel: 3 | 4;
}) {
  const Heading = headingLevel === 3 ? 'h3' : 'h4';
  return (
    <div className="preference-details">
      <Heading className="preference-details__heading">This might be you if…</Heading>
      <ul>
        {preference.examples.map((e) => (
          <li key={e}>{e}</li>
        ))}
      </ul>
      <Heading className="preference-details__heading">What changes on this site</Heading>
      <ul>
        {preference.changes.map((c) => (
          <li key={c}>{c}</li>
        ))}
      </ul>
      <Heading className="preference-details__heading">Preview</Heading>
      <PreferencePreview preference={preference.id} description={preference.preview} />
    </div>
  );
}
