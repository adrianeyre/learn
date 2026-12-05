import { useSyncExternalStore } from 'react';
import { Stage } from '../../stageshow/kit/stage';
import { Window, Prompt, Caret } from '../../stageshow/kit/window';
import { Collapse } from '../../stageshow/kit/motion/Collapse';
import type { Act } from '../../stageshow/kit/act';
import './learn-look.css';
import './NotFoundScene.css';

/*
 * The 404 page's picture: the missing address tried as a folder in a Terminal Lab, and the shell's own answer.
 * One beat (type, Enter, the error), then the way back. Gold copied: ruled-bento's terminal, pinned bottom bleed.
 */

interface S {
  typed: string;
  ran: boolean;
  back: string;
  home: boolean;
}

const initial: S = { typed: '', ran: false, back: '', home: false };
const BACK = 'cd /courses/';

function Scene({ path }: { path: string }) {
  const command = `cd ${path}`;
  const poster: S = { typed: command, ran: true, back: BACK, home: true };
  const script = async (a: Act<S>) => {
    await a.wait(600);
    await a.type('typed', command, { interval: 50 });
    await a.wait(200);
    await a.key('enter');
    await a.set({ ran: true });
    await a.wait(1100);
    await a.type('back', BACK, { interval: 55 });
    await a.wait(200);
    await a.key('enter');
    await a.set({ home: true });
    await a.wait(2000);
  };
  return (
    <Stage
      width={560}
      height={232}
      compact={{ below: 480, width: 358, height: 256 }}
      initial={initial}
      poster={poster}
      script={script}
      play="once"
      keys="bottom-right"
      className="learn-stage nf"
    >
      {(s) => (
        <Window chrome="terminal" lights="grey" title="Terminal Lab" className="nf-term">
          <Prompt path="~">
            {s.typed}
            {s.ran ? null : <Caret still={s.typed.length > 0 && s.typed.length < command.length} />}
          </Prompt>
          <Collapse open={s.ran}>
            <div className="err">cd: no such file or directory: {path}</div>
            <Prompt path="~">
              {s.back}
              {s.home ? null : <Caret still={s.back.length > 0 && s.back.length < BACK.length} />}
            </Prompt>
          </Collapse>
          <Collapse open={s.home}>
            <div className="ok">✓ Every Course starts here.</div>
            <Prompt path="/courses">
              <Caret />
            </Prompt>
          </Collapse>
        </Window>
      )}
    </Stage>
  );
}

const noChanges = () => () => {};

/** The 404 picture. Decorative (aria-hidden); the page says the same in words. */
export default function NotFoundScene() {
  // The missing address is only known in the browser: the 404 page is built once for every path, so the server
  // renders nothing here and the browser fills it in.
  const here = useSyncExternalStore(
    noChanges,
    () => window.location.pathname,
    () => null,
  );
  const path = here === null ? null : here.length > 1 && here.length <= 32 ? here : '/that-page/';
  return <div aria-hidden="true">{path ? <Scene path={path} /> : null}</div>;
}
