import { Stage } from '../../stageshow/kit/stage';
import { Window, Bar, Text } from '../../stageshow/kit/window';
import { Roll } from '../../stageshow/kit/motion/Roll';
import { Swap } from '../../stageshow/kit/motion/Swap';
import { Collapse } from '../../stageshow/kit/motion/Collapse';
import { Check } from '../../stageshow/kit/parts/Check';
import { Icon } from '../../stageshow/kit/parts/Icon';
import { Badge } from '../../stageshow/kit/controls/Badge';
import { Button } from '../../stageshow/kit/controls/Button';
import type { Act } from '../../stageshow/kit/act';
import './learn-look.css';
import './LessonFeatureScenes.css';

/*
 * The pictures in the home page's "How every Lesson teaches" bento (src/pages/index.astro). Each tile is its own
 * Stage at the tile's width, plays one small thing once as it scrolls into view and holds the result. The copy is
 * page HTML beside each picture, so every Stage is decorative (aria-hidden). Gold copied: bento, static-card,
 * reorder and form-error. Each real string appears once across the set.
 */

// ---------------------------------------------------------------------------------------------------------------
// Bite-size Lessons (the hero tile): a Lesson page, its menu and Next. Pinned, bottom bleed.

const MENU = [
  { n: 1, label: null, w: 104 },
  { n: 2, label: 'It works on my machine', w: 0 },
  { n: 3, label: 'Pack the app with what it needs', w: 0 },
  { n: 4, label: null, w: 120 },
  { n: 5, label: null, w: 96 },
  { n: 6, label: null, w: 112 },
] as const;

interface PageState {
  page: number;
}

async function pageScript(a: Act<PageState>) {
  await a.wait(900);
  await a.move('next');
  await a.wait(250);
  await a.click();
  await a.set({ page: 3 });
  await a.wait(900);
  await a.move('rest');
  await a.wait(1600);
}

export function LessonPagesScene() {
  return (
    <div aria-hidden="true">
      <Stage
        width={820}
        height={330}
        compact={{ below: 600, width: 358, height: 330 }}
        initial={{ page: 2 }}
        poster={{ page: 3 }}
        script={pageScript}
        play="once"
        fill
        cursor={{ at: { wide: { x: 760, y: 300 }, compact: { x: 330, y: 300 } } }}
        className="learn-stage lf-pages"
      >
        {(s, _rect, layout) => (
          <>
            <Window
              url="learn.adrianeyre.co.uk/courses/docker/why-containers"
              urlShape="pill"
              className="lf-pages__win"
            >
              <div className="lf-pages__body">
                {layout === 'wide' ? (
                  <nav className="lf-menu">
                    <div className="lf-menu__head">In this Lesson</div>
                    {MENU.map((item) => (
                      <div key={item.n} className="lf-menu__item" data-current={s.page === item.n || undefined}>
                        <span className="lf-menu__n">{item.n}</span>
                        {item.label ? <Text>{item.label}</Text> : <Bar w={item.w} h={7} tone={3} />}
                      </div>
                    ))}
                  </nav>
                ) : null}
                <div className="lf-page">
                  <div className="lf-page__nav">
                    <div className="lf-page__pos">
                      Page <Roll>{String(s.page)}</Roll> of 6
                    </div>
                    <div className="lf-page__segments">
                      {MENU.map((item) => (
                        <span
                          key={item.n}
                          className="lf-page__segment"
                          data-done={item.n < s.page || undefined}
                          data-current={item.n === s.page || undefined}
                        />
                      ))}
                    </div>
                    <Button
                      variant="primary"
                      size="large"
                      data-target="next"
                      trailingIcon={<Icon name="arrow" size={16} />}
                    >
                      Next
                    </Button>
                  </div>
                  <Swap id={s.page} className="lf-page__title">
                    {s.page === 2 ? MENU[1].label : MENU[2].label}
                  </Swap>
                  <div className="lf-page__lines">
                    <Bar w={460} h={8} tone={2} />
                    <Bar w={420} h={8} tone={2} />
                    <Bar w={300} h={8} tone={2} />
                    <Bar w={440} h={8} tone={2} style={{ marginTop: 14 }} />
                    <Bar w={380} h={8} tone={2} />
                  </div>
                </div>
              </div>
            </Window>
            <span data-target="rest" className="lf-rest" />
          </>
        )}
      </Stage>
    </div>
  );
}

// ---------------------------------------------------------------------------------------------------------------
// Short 3D clips: the clip's own player, with the Docker clip's still behind it and its shot dots advancing.

const SHOTS = ['The same container on a laptop and a server', 'And the same again in the cloud'];

async function clipScript(a: Act<{ shot: number }>) {
  await a.wait(1400);
  await a.set({ shot: 1 });
  await a.wait(2000);
}

export function ClipScene() {
  return (
    <div aria-hidden="true">
      <Stage
        width={400}
        height={260}
        compact={{ below: 340, width: 320, height: 250 }}
        initial={{ shot: 0 }}
        poster={{ shot: 1 }}
        script={clipScript}
        play="once"
        fill
        className="learn-stage lf-clip"
      >
        {(s) => (
          <div className="lf-clip__panel">
            <div className="lf-clip__canvas" data-shot={s.shot} />
            <div className="lf-clip__bar">
              <Swap id={s.shot} className="lf-clip__caption">
                {SHOTS[s.shot]}
              </Swap>
              <div className="lf-clip__controls">
                <span className="lf-clip__btn">
                  <Icon name="pause" size={14} />
                </span>
                {[0, 1, 2, 3, 4].map((i) => (
                  <span key={i} className="lf-clip__dot" data-on={i <= s.shot + 1 || undefined} />
                ))}
              </div>
            </div>
          </div>
        )}
      </Stage>
    </div>
  );
}

// ---------------------------------------------------------------------------------------------------------------
// Hands-on Challenges: an Order Challenge. One step is lifted by its grip into first place, then it's marked correct.

const H = 52;
const ROWS = [
  { id: 'build', label: 'Build the image' },
  { id: 'write', label: 'Write a Dockerfile' },
  { id: 'run', label: null, w: 120 },
  { id: 'push', label: null, w: 96 },
] as const;

interface OrderState {
  order: string[];
  lifted: string | null;
  dy: number;
  checked: boolean;
}

const orderInitial: OrderState = { order: ['build', 'write', 'run', 'push'], lifted: null, dy: 0, checked: false };
const orderPoster: OrderState = { order: ['write', 'build', 'run', 'push'], lifted: null, dy: 0, checked: true };

async function orderScript(a: Act<OrderState>) {
  await a.wait(800);
  const grip = a.rect('grip-write');
  const from = { x: grip.x + grip.width / 2, y: grip.y + grip.height / 2 };
  await a.move(from);
  await a.wait(200);
  let order = orderInitial.order;
  await a.drag(
    { x: from.x + 4, y: from.y - H },
    (at) => {
      const dy = at.y - from.y;
      const slot = Math.max(0, Math.min(3, Math.round((H + dy) / H)));
      const rest = orderInitial.order.filter((id) => id !== 'write');
      order = [...rest.slice(0, slot), 'write', ...rest.slice(slot)];
      a.put({ lifted: 'write', dy, order });
    },
    { duration: 800 },
  );
  a.put({ lifted: null, dy: 0, order });
  await a.wait(500);
  await a.move({ x: from.x + 40, y: from.y + 150 });
  await a.set({ checked: true });
  await a.wait(2000);
}

export function ChallengeScene() {
  return (
    <div aria-hidden="true">
      <Stage
        width={400}
        height={260}
        compact={{ below: 340, width: 320, height: 260 }}
        initial={orderInitial}
        poster={orderPoster}
        script={orderScript}
        play="once"
        fill
        cursor={{ at: { wide: { x: 370, y: 236 }, compact: { x: 296, y: 236 } } }}
        className="learn-stage lf-order"
      >
        {(s) => (
          <div className="lf-order__card">
            <div className="lf-order__list" style={{ height: ROWS.length * H }}>
              {ROWS.map((row) => {
                const slot = s.order.indexOf(row.id);
                const lifted = s.lifted === row.id;
                const y = lifted ? orderInitial.order.indexOf(row.id) * H + s.dy : slot * H;
                return (
                  <div
                    key={row.id}
                    className="lf-order__slot"
                    data-lifted={lifted || undefined}
                    style={{ transform: `translateY(${y}px)` }}
                  >
                    <div className="lf-order__row" data-correct={(s.checked && row.label !== null) || undefined}>
                      <span className="lf-order__n">{slot + 1}</span>
                      {row.label ? (
                        <Text className="lf-order__label">{row.label}</Text>
                      ) : (
                        <Bar w={row.w} h={8} tone={3} />
                      )}
                      <span className="lf-order__grip" data-target={`grip-${row.id}`} data-cursor="grab">
                        <Icon name="grip" size={16} />
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
            <Collapse open={s.checked} reveal="drop">
              <div className="lf-order__result">
                <Badge tone="success" icon={<Icon name="check" size={12} />}>
                  Right order
                </Badge>
              </div>
            </Collapse>
          </div>
        )}
      </Stage>
    </div>
  );
}

// ---------------------------------------------------------------------------------------------------------------
// Quizzes that explain: a Question answered, and the explanation that comes with the result.

interface QuizState {
  picked: boolean;
  shown: boolean;
}

async function quizScript(a: Act<QuizState>) {
  await a.wait(800);
  await a.move({ at: 'option-ps', x: 0.85, y: 0.5 });
  await a.wait(200);
  await a.click();
  await a.set({ picked: true });
  await a.wait(350);
  await a.set({ shown: true });
  await a.move('rest');
  await a.wait(2000);
}

export function QuizScene() {
  return (
    <div aria-hidden="true">
      <Stage
        width={400}
        height={260}
        compact={{ below: 340, width: 320, height: 280 }}
        initial={{ picked: false, shown: false }}
        poster={{ picked: true, shown: true }}
        script={quizScript}
        play="once"
        fill
        cursor={{ at: { wide: { x: 370, y: 236 }, compact: { x: 296, y: 256 } } }}
        className="learn-stage lf-quiz"
      >
        {(s) => (
          <>
            <div className="lf-quiz__card">
              <div className="lf-quiz__prompt">Which command lists running containers?</div>
              <div className="lf-quiz__option" data-target="option-ps" data-picked={s.picked || undefined}>
                <span className="lf-quiz__radio" />
                <code>docker ps</code>
              </div>
              <div className="lf-quiz__option">
                <span className="lf-quiz__radio" />
                <code>docker images</code>
              </div>
              <Collapse open={s.shown} reveal="drop">
                <div className="lf-quiz__feedback">
                  <Check on={s.shown} size={16} />
                  <span>
                    <strong>Correct.</strong> Add <code>-a</code> to see stopped ones too.
                  </span>
                </div>
              </Collapse>
            </div>
            <span data-target="rest" className="lf-rest" />
          </>
        )}
      </Stage>
    </div>
  );
}
