import { useState } from 'react';
import { Stage } from '../../stageshow/kit/stage';
import { Window, Prompt, Caret } from '../../stageshow/kit/window';
import { Collapse } from '../../stageshow/kit/motion/Collapse';
import { Roll } from '../../stageshow/kit/motion/Roll';
import { Check } from '../../stageshow/kit/parts/Check';
import { Meter } from '../../stageshow/kit/parts/Meter';
import { useReducedMotion } from '../../stageshow/kit/reduced-motion';
import type { Act } from '../../stageshow/kit/act';
import type { LabScene } from '../../lib/stageshow/lab-scene';
import './learn-look.css';
import './TerminalLabScene.css';

/*
 * A Terminal Lab in miniature, on the home page hero and each Course page. One beat, told the way a Lab teaches: the
 * Step before has run, the Learner types this Step's command, the terminal answers with what the Lab really prints,
 * the Step is ticked and the next one comes up. The data is a real Lab Step (src/lib/stageshow/lab-scene.ts).
 * Gold copied: hero-demo (corner bleed, a satellite straddling the hero's edge) and ruled-bento (the terminal).
 */

interface S {
  typed: string;
  ran: boolean;
  noted: boolean;
  done: boolean;
}

const initial: S = { typed: '', ran: false, noted: false, done: false };

/** In the narrow design only the last folder of a path is shown, as many shells do: `~/learn/sample-app` → `sample-app`. */
function shortPath(path: string): string {
  const [dir = path, ...rest] = path.split(' ');
  const base = dir === '~' ? '~' : (dir.split('/').filter(Boolean).pop() ?? dir);
  return [base, ...rest].join(' ');
}

function Scene({ scene }: { scene: LabScene }) {
  const poster: S = { typed: scene.current.command, ran: true, noted: true, done: true };
  const script = async (a: Act<S>) => {
    await a.wait(700);
    await a.type('typed', scene.current.command, { interval: Math.min(45, 2400 / scene.current.command.length) });
    await a.wait(250);
    await a.key('enter');
    await a.set({ ran: true });
    await a.wait(650);
    await a.set({ noted: true });
    await a.wait(700);
    await a.set({ done: true });
    await a.wait(2400);
  };

  return (
    <Stage
      width={640}
      height={372}
      compact={{ below: 480, width: 358, height: 380 }}
      initial={initial}
      poster={poster}
      script={script}
      play="once"
      keys="bottom-right"
      className="learn-stage tl"
    >
      {(s, _rect, layout) => {
        const path = (p: string) => (layout === 'compact' ? shortPath(p) : p);
        const typing = s.typed.length > 0 && s.typed.length < scene.current.command.length;
        return (
          <>
            <Window chrome="terminal" lights="grey" title="Terminal Lab" className="tl-term">
              <Prompt path={path(scene.before.path)}>{scene.before.command}</Prompt>
              {scene.before.output.map((line, i) => (
                <div key={i} className="dim">
                  {line}
                </div>
              ))}
              <Prompt path={path(scene.current.path)}>
                {s.typed}
                {s.ran ? null : <Caret still={typing} />}
              </Prompt>
              <Collapse open={s.ran}>
                {scene.current.output.map((line, i) => (
                  <div key={i} className="tl-out">
                    {line}
                  </div>
                ))}
              </Collapse>
              <Collapse open={s.noted}>
                <div className="ok tl-note">✓ {scene.note}</div>
              </Collapse>
              <Collapse open={s.done}>
                <Prompt path={path(scene.nextPath)}>
                  <Caret />
                </Prompt>
              </Collapse>
            </Window>

            <div className="tl-task" data-done={s.done || undefined}>
              <div className="tl-task__head">
                <Check on={s.done} size={18} />
                <span className="tl-task__step">
                  Step <Roll>{String(s.done && scene.step < scene.steps ? scene.step + 1 : scene.step)}</Roll> of{' '}
                  {scene.steps}
                </span>
              </div>
              <div className="tl-task__text">{scene.title}</div>
              <Meter value={(s.done ? scene.step : scene.step - 1) / scene.steps} className="tl-task__meter" />
            </div>
          </>
        );
      }}
    </Stage>
  );
}

/** A Terminal Lab picture. Decorative: the page describes it in text beside it. It plays once as it comes into view;
 * Replay plays it again. Under reduced motion it shows its finished still, with no Replay. */
export default function TerminalLabScene({ scene }: { scene: LabScene }) {
  const [run, setRun] = useState(0);
  const reduced = useReducedMotion();
  return (
    <div className="tl-host">
      <div aria-hidden="true">
        <Scene key={run} scene={scene} />
      </div>
      {reduced ? null : (
        <button type="button" className="tl-replay" onClick={() => setRun((n) => n + 1)}>
          Replay<span className="visually-hidden"> the Terminal Lab picture</span>
        </button>
      )}
    </div>
  );
}
