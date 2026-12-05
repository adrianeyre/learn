import { useId, useRef } from 'react';
import type { CSSProperties, PointerEvent, ReactNode } from 'react';
import type { BadgeEmblem, BadgeShape, BadgeTier } from '../../lib/progress/badges';

/**
 * A Badge drawn as a 3D medal in SVG, so it is sharp at any size and on any
 * screen: a metal rim (bronze, silver, gold or platinum) with an extruded edge,
 * an enamel face, an embossed emblem or monogram, and a gloss. It tilts towards
 * the pointer, with a sheen that follows it (not under reduced motion).
 *
 * Purely decorative: the Badge's title and status are always given in text
 * beside it. A locked Badge is drawn in greyscale and dulled by CSS.
 */

export interface Badge3DProps {
  tier: BadgeTier;
  shape: BadgeShape;
  hue: number;
  emblem?: BadgeEmblem | undefined;
  monogram?: string | undefined;
  /** Course Badges hang from a ribbon and wear a laurel wreath. */
  ribbon?: boolean | undefined;
  earned: boolean;
  /** Spins in once, for a newly earned Badge. */
  reveal?: boolean | undefined;
  className?: string | undefined;
}

const METALS: Record<BadgeTier, { hi: string; mid: string; lo: string; edge: string }> = {
  bronze: { hi: '#ffd9b0', mid: '#cd8a4b', lo: '#7c4519', edge: '#55290b' },
  silver: { hi: '#ffffff', mid: '#c4cad6', lo: '#78808f', edge: '#4b525e' },
  gold: { hi: '#fff6c9', mid: '#f0bd3f', lo: '#a2650a', edge: '#6b3f02' },
  platinum: { hi: '#ffffff', mid: '#d9e4f7', lo: '#8597bd', edge: '#4f5d7e' },
};

const C = 100; // Centre of the 200 × 200 medal.

function shapePath(shape: BadgeShape): string {
  switch (shape) {
    case 'hexagon': {
      const points = Array.from({ length: 6 }, (_, i) => {
        const a = ((-90 + 60 * i) * Math.PI) / 180;
        return `${(C + 88 * Math.cos(a)).toFixed(2)} ${(C + 88 * Math.sin(a)).toFixed(2)}`;
      });
      return `M${points.join(' L')} Z`;
    }
    case 'shield':
      return 'M100 10 L178 36 V98 C178 146 146 176 100 194 C54 176 22 146 22 98 V36 Z';
    default:
      return 'M100 14 A86 86 0 1 1 99.99 14 Z';
  }
}

/** Emblems are drawn in a 48 × 48 box. */
function emblemShapes(emblem: BadgeEmblem): ReactNode {
  switch (emblem) {
    case 'cap':
      return (
        <>
          <path d="M24 7 L47 18 L24 29 L1 18 Z" />
          <path d="M10 23 L24 30 L38 23 V33 C38 38 10 38 10 33 Z" />
          <rect x="41" y="18" width="2.6" height="13" rx="1.3" />
          <circle cx="42.3" cy="33" r="3" />
        </>
      );
    case 'hundred':
      return (
        <text
          x="24"
          y="33"
          textAnchor="middle"
          fontSize="26"
          fontWeight="900"
          letterSpacing="-1.5"
          fontFamily="ui-rounded, 'SF Pro Rounded', system-ui, sans-serif"
        >
          100
        </text>
      );
    case 'flame':
      return (
        <path
          fillRule="evenodd"
          d="M25 2 C27 12 38 17 38 30 C38 40 31 47 24 47 C16 47 10 40 10 31 C10 23 16 19 17 11 C21 15 22 19 22 23 C27 19 28 10 25 2 Z M24 44 C29 44 32 40 32 35 C32 29 27 27 26 21 C23 26 18 29 18 35 C18 40 20 44 24 44 Z"
        />
      );
    case 'puzzle':
      return (
        <path d="M6 13 H17 C16 4 31 4 30 13 H41 V24 C50 23 50 37 41 36 V46 H30 C31 38 16 38 17 46 H6 V35 C14 36 14 22 6 23 Z" />
      );
    case 'books':
      return (
        <>
          <rect x="5" y="34" width="38" height="9" rx="2" />
          <rect x="9" y="23" width="32" height="9" rx="2" />
          <rect x="3" y="12" width="36" height="9" rx="2" />
          <rect x="12" y="3" width="26" height="7" rx="2" transform="rotate(-6 25 6)" />
        </>
      );
    case 'summit':
      return (
        <>
          <path d="M1 45 L18 17 L26 29 L32 21 L47 45 Z" />
          <rect x="17" y="2" width="2.4" height="16" rx="1" />
          <path d="M19 3 L31 7 L19 11 Z" />
        </>
      );
    case 'bolt':
      return <path d="M29 1 L7 28 H22 L17 47 L41 18 H26 Z" />;
    case 'crown':
      return (
        <>
          <path d="M3 36 L7 11 L17 23 L24 5 L31 23 L41 11 L45 36 Z" />
          <rect x="4" y="38" width="40" height="6" rx="2" />
          <circle cx="7" cy="9" r="3" />
          <circle cx="24" cy="4" r="3" />
          <circle cx="41" cy="9" r="3" />
        </>
      );
    default: {
      const points = Array.from({ length: 10 }, (_, i) => {
        const r = i % 2 === 0 ? 23 : 10;
        const a = ((-90 + 36 * i) * Math.PI) / 180;
        return `${(24 + r * Math.cos(a)).toFixed(2)} ${(25 + r * Math.sin(a)).toFixed(2)}`;
      });
      return <path d={`M${points.join(' L')} Z`} />;
    }
  }
}

/** A laurel wreath of leaves around the lower face, for Course Badges. */
function Laurel({ fill }: { fill: string }) {
  const leaves: ReactNode[] = [];
  for (const side of [-1, 1]) {
    for (let i = 0; i < 7; i++) {
      const angle = 105 + i * 17; // Degrees from the top, going down each side.
      const rad = (angle * Math.PI) / 180;
      const x = C + side * 74 * Math.sin(rad);
      const y = C - 74 * Math.cos(rad);
      const rotate = side * angle + (side === 1 ? 50 : -50);
      leaves.push(
        <ellipse
          key={`${side}-${i}`}
          cx={x.toFixed(2)}
          cy={y.toFixed(2)}
          rx="4.2"
          ry="9"
          fill={fill}
          transform={`rotate(${rotate.toFixed(1)} ${x.toFixed(2)} ${y.toFixed(2)})`}
        />,
      );
    }
  }
  return <g>{leaves}</g>;
}

const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true;

export default function Badge3D({
  tier,
  shape,
  hue,
  emblem = 'star',
  monogram,
  ribbon = false,
  earned,
  reveal = false,
  className = '',
}: Badge3DProps) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const ref = useRef<HTMLSpanElement>(null);
  const metal = METALS[tier];
  const path = shapePath(shape);
  const face = `translate(${C} ${C}) scale(0.76) translate(-${C} -${C})`;
  const bevel = `translate(${C} ${C}) scale(0.82) translate(-${C} -${C})`;
  const enamel = { light: `hsl(${hue} 85% 66%)`, base: `hsl(${hue} 72% 44%)`, deep: `hsl(${hue} 78% 22%)` };
  const url = (name: string) => `url(#${id}-${name})`;

  const onMove = (event: PointerEvent<HTMLSpanElement>) => {
    const el = ref.current;
    if (!el || reducedMotion()) return;
    const box = el.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width - 0.5;
    const y = (event.clientY - box.top) / box.height - 0.5;
    el.style.setProperty('--badge-ry', `${(x * 28).toFixed(1)}deg`);
    el.style.setProperty('--badge-rx', `${(-y * 28).toFixed(1)}deg`);
    el.style.setProperty('--badge-sheen', `${(x * 160).toFixed(0)}px`);
  };
  const onLeave = () => {
    const el = ref.current;
    if (!el) return;
    el.style.removeProperty('--badge-ry');
    el.style.removeProperty('--badge-rx');
    el.style.removeProperty('--badge-sheen');
  };

  const classes = [
    'badge3d',
    earned ? 'badge3d--earned' : 'badge3d--locked',
    reveal ? 'badge3d--reveal' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <span ref={ref} className={classes} aria-hidden="true" onPointerMove={onMove} onPointerLeave={onLeave}>
      <span className="badge3d__body">
        <svg
          className="badge3d__art"
          viewBox={ribbon ? '0 0 200 240' : '0 0 200 214'}
          focusable="false"
          style={{ '--badge-hue': hue } as CSSProperties}
        >
          <defs>
            <linearGradient id={`${id}-rim`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor={metal.hi} />
              <stop offset="0.28" stopColor={metal.mid} />
              <stop offset="0.5" stopColor={metal.lo} />
              <stop offset="0.72" stopColor={metal.mid} />
              <stop offset="1" stopColor={metal.hi} />
            </linearGradient>
            <linearGradient id={`${id}-bevel`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={metal.lo} />
              <stop offset="0.5" stopColor={metal.mid} />
              <stop offset="1" stopColor={metal.hi} />
            </linearGradient>
            <radialGradient id={`${id}-enamel`} cx="0.36" cy="0.3" r="0.85">
              <stop offset="0" stopColor={enamel.light} />
              <stop offset="0.55" stopColor={enamel.base} />
              <stop offset="1" stopColor={enamel.deep} />
            </radialGradient>
            <linearGradient id={`${id}-emblem`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#ffffff" />
              <stop offset="1" stopColor={metal.mid} />
            </linearGradient>
            <linearGradient id={`${id}-gloss`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#ffffff" stopOpacity="0.7" />
              <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
            </linearGradient>
            <linearGradient id={`${id}-sheen`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#ffffff" stopOpacity="0" />
              <stop offset="0.5" stopColor="#ffffff" stopOpacity="0.55" />
              <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
            </linearGradient>
            <linearGradient id={`${id}-ribbon`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor={enamel.deep} />
              <stop offset="0.5" stopColor={enamel.base} />
              <stop offset="1" stopColor={enamel.deep} />
            </linearGradient>
            <clipPath id={`${id}-clip`}>
              <path d={path} />
            </clipPath>
            <filter id={`${id}-emboss`} x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="2.5" stdDeviation="1.6" floodColor="#000" floodOpacity="0.45" />
            </filter>
            <filter id={`${id}-shadow`} x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="6" />
            </filter>
          </defs>

          {/* Shadow on the ground beneath the medal. */}
          <ellipse cx={C} cy={ribbon ? 230 : 205} rx="62" ry="7" fill="#000" opacity="0.22" filter={url('shadow')} />

          {ribbon ? (
            <g>
              <path d="M62 150 L44 226 L62 214 L76 232 L92 168 Z" fill={url('ribbon')} />
              <path d="M138 150 L156 226 L138 214 L124 232 L108 168 Z" fill={url('ribbon')} />
            </g>
          ) : null}

          {/* The extruded edge, then the rim on top of it. */}
          <path d={path} fill={metal.edge} transform="translate(0 7)" />
          <path d={path} fill={metal.lo} transform="translate(0 4)" />
          <path d={path} fill={url('rim')} />
          <path d={path} fill="none" stroke="#ffffff" strokeOpacity="0.55" strokeWidth="1.5" />

          {/* Bevelled inner ring and enamel face. */}
          <path d={path} fill={url('bevel')} transform={bevel} />
          <path d={path} fill={url('enamel')} transform={face} />
          <path d={path} fill="none" stroke={enamel.deep} strokeOpacity="0.6" strokeWidth="2" transform={face} />

          {ribbon ? <Laurel fill={url('emblem')} /> : null}

          <g filter={url('emboss')} fill={url('emblem')}>
            {monogram ? (
              <text
                x={C}
                y={C}
                dy="0.35em"
                textAnchor="middle"
                fontSize={monogram.length >= 3 ? 40 : monogram.length === 2 ? 50 : 62}
                fontWeight="900"
                letterSpacing="-1"
                fontFamily="ui-rounded, 'SF Pro Rounded', system-ui, sans-serif"
              >
                {monogram}
              </text>
            ) : (
              <g transform={`translate(${C - 38} ${C - 38}) scale(1.6)`}>{emblemShapes(emblem)}</g>
            )}
          </g>

          {/* Gloss across the top half, and a sheen that follows the pointer. */}
          <g clipPath={url('clip')}>
            <ellipse cx={C} cy="52" rx="92" ry="56" fill={url('gloss')} opacity="0.55" />
            <rect
              className="badge3d__sheen"
              x="-60"
              y="0"
              width="80"
              height="220"
              fill={url('sheen')}
              transform="skewX(-18)"
            />
          </g>

          {earned ? (
            <g className="badge3d__sparkles" fill="#ffffff">
              <path d="M160 34 l3 9 9 3 -9 3 -3 9 -3 -9 -9 -3 9 -3 Z" />
              <path d="M40 150 l2 6 6 2 -6 2 -2 6 -2 -6 -6 -2 6 -2 Z" opacity="0.8" />
            </g>
          ) : null}
        </svg>
        {earned ? null : (
          <span className="badge3d__lock">
            <svg viewBox="0 0 24 24" focusable="false">
              <path
                fill="currentColor"
                d="M7 10V7a5 5 0 0 1 10 0v3h1a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h1Zm2 0h6V7a3 3 0 0 0-6 0v3Z"
              />
            </svg>
          </span>
        )}
      </span>
    </span>
  );
}
