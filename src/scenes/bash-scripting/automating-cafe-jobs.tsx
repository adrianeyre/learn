import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './automating-cafe-jobs.meta';

/**
 * Bash Scripting · Automating Café Jobs — two platforms, the home folder on the
 * left and the café's folder on the right, with cron as a clock between them.
 * The script runs by hand and makes three teal jobs; five crontab fields float
 * over the clock; under cron the run starts in the home folder with a short PATH
 * and fails pink; a cd bridge and a longer PATH fix it; a log stack and a lock
 * appear (a second run waits outside); a real run lands on the log; and a teal
 * systemd timer stands by the clock.
 */

const HOME_X = -2.4;
const CAFE_X = 2.4;
const CLOCK_X = 0;

const ORDER = [
  'nightly-jobs',
  'crontab-syntax',
  'cron-environment',
  'fix-for-cron',
  'log-and-lock',
  'real-cron-run',
  'systemd-timers',
];

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const at = stepId === null ? -1 : ORDER.indexOf(stepId);
  const failing = stepId === 'cron-environment';
  const fixed = at >= 3;
  const jobsDone = stepId === 'nightly-jobs' || at >= 5;
  const hasLog = at >= 4;
  const logEntries = at >= 5 ? 4 : 3;

  return (
    <>
      <Lights />
      <Floor />

      {/* The two folders */}
      <Block
        position={[HOME_X, 0.1, 0]}
        size={[2.2, 0.2, 2]}
        color={palette.slate}
        highlighted={highlight.has('home')}
        reducedMotion={reducedMotion}
      />
      <Block position={[CAFE_X, 0.1, 0]} size={[2.2, 0.2, 2]} color={palette.slate} reducedMotion={reducedMotion} />

      {/* scripts/nightly.sh on the café's folder */}
      <Block
        position={[CAFE_X - 0.5, 0.65, 0]}
        size={[0.6, 0.9, 0.6]}
        color={palette.violet}
        opacity={failing ? 0.35 : 1}
        highlighted={highlight.has('script')}
        reducedMotion={reducedMotion}
      />

      {/* The three jobs: check, report, backup */}
      {jobsDone
        ? [0, 1, 2].map((i) => (
            <Block
              key={`job-${i}`}
              position={[CAFE_X + 0.4, 0.35 + i * 0.32, 0.5]}
              size={[0.4, 0.26, 0.4]}
              color={palette.teal}
              highlighted={highlight.has('outputs')}
              reducedMotion={reducedMotion}
            />
          ))
        : null}

      {/* cron: the clock between the folders */}
      <Block
        position={[CLOCK_X, 0.6, 0]}
        size={[0.9, 1.2, 0.3]}
        color={palette.yellow}
        highlighted={highlight.has('clock')}
        reducedMotion={reducedMotion}
      />

      {/* The five crontab fields */}
      {stepId === 'crontab-syntax'
        ? [0, 1, 2, 3, 4].map((i) => (
            <Block
              key={`field-${i}`}
              position={[CLOCK_X - 1 + i * 0.5, 1.75, 0]}
              size={[0.36, 0.36, 0.36]}
              color={palette.orange}
              highlighted={highlight.has('fields')}
              reducedMotion={reducedMotion}
            />
          ))
        : null}

      {/* Under cron: a run in the home folder with a short PATH */}
      {at >= 2 && at <= 3 ? (
        <Block
          position={[HOME_X, 0.25, 1.3]}
          size={fixed ? [3.2, 0.1, 0.2] : [1, 0.1, 0.2]}
          color={palette.slate}
          highlighted={highlight.has(fixed ? 'long-path' : 'short-path')}
          reducedMotion={reducedMotion}
        />
      ) : null}
      {failing ? (
        <Block
          position={[HOME_X, 0.45, 0]}
          size={[0.5, 0.5, 0.5]}
          color={palette.pink}
          highlighted={highlight.has('failed')}
          reducedMotion={reducedMotion}
        />
      ) : null}

      {/* cd "$(dirname "$0")/..": a bridge from the home folder to the café's */}
      {fixed && stepId !== 'systemd-timers' ? (
        <Block
          position={[0, 0.12, 0.85]}
          size={[2.6, 0.1, 0.3]}
          color={palette.teal}
          opacity={0.7}
          highlighted={highlight.has('bridge')}
          reducedMotion={reducedMotion}
        />
      ) : null}

      {/* logs/nightly.log, one slab per entry, and the lock */}
      {hasLog
        ? Array.from({ length: logEntries }, (_, i) => (
            <Block
              key={`log-${i}`}
              position={[CAFE_X + 0.6, 0.27 + i * 0.14, -0.55]}
              size={[0.8, 0.1, 0.5]}
              color={palette.slate}
              highlighted={highlight.has('log') && i === logEntries - 1}
              reducedMotion={reducedMotion}
            />
          ))
        : null}
      {stepId === 'log-and-lock' ? (
        <>
          <Block
            position={[CAFE_X - 0.5, 1.25, 0]}
            size={[0.34, 0.3, 0.2]}
            color={palette.violet}
            highlighted={highlight.has('lock')}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[CAFE_X - 0.5, 0.45, 1.5]}
            size={[0.4, 0.5, 0.4]}
            color={palette.pink}
            opacity={0.6}
            reducedMotion={reducedMotion}
          />
        </>
      ) : null}

      {/* A systemd timer, beside cron */}
      {stepId === 'systemd-timers' ? (
        <Block
          position={[CLOCK_X, 0.45, 1.3]}
          size={[0.8, 0.9, 0.3]}
          color={palette.teal}
          highlighted={highlight.has('timer')}
          reducedMotion={reducedMotion}
        />
      ) : null}
    </>
  );
}

export default defineScene({ ...meta, Model });
