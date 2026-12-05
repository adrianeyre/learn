/**
 * Camera orbit maths for the keyboard and on-screen orbit buttons. Kept free
 * of Three.js so it can be unit tested; vectors are `[x, y, z]`.
 */
export type Vec3 = readonly [number, number, number];

export interface OrbitLimits {
  minDistance: number;
  maxDistance: number;
  /** Smallest polar angle from straight up, in radians (avoid flipping over the top). */
  minPolar: number;
  maxPolar: number;
}

export const DEFAULT_LIMITS: OrbitLimits = {
  minDistance: 2,
  maxDistance: 30,
  minPolar: 0.1,
  maxPolar: Math.PI / 2 + 0.35,
};

interface Spherical {
  radius: number;
  /** Angle from the +Y axis. */
  polar: number;
  /** Angle around the Y axis, from +Z towards +X. */
  azimuth: number;
}

function toSpherical([x, y, z]: Vec3): Spherical {
  const radius = Math.hypot(x, y, z);
  if (radius === 0) return { radius: 0, polar: 0, azimuth: 0 };
  return { radius, polar: Math.acos(Math.min(1, Math.max(-1, y / radius))), azimuth: Math.atan2(x, z) };
}

function fromSpherical({ radius, polar, azimuth }: Spherical): Vec3 {
  const sinPolar = Math.sin(polar);
  return [radius * sinPolar * Math.sin(azimuth), radius * Math.cos(polar), radius * sinPolar * Math.cos(azimuth)];
}

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

/**
 * Moves the camera around `target`.
 * @param rotateLeft radians to turn around the vertical axis (positive turns the view left)
 * @param rotateUp radians to tilt (positive looks from higher up)
 * @param zoom factor applied to distance (< 1 zooms in, > 1 zooms out)
 */
export function orbit(
  position: Vec3,
  target: Vec3,
  { rotateLeft = 0, rotateUp = 0, zoom = 1 }: { rotateLeft?: number; rotateUp?: number; zoom?: number },
  limits: OrbitLimits = DEFAULT_LIMITS,
): Vec3 {
  const offset: Vec3 = [position[0] - target[0], position[1] - target[1], position[2] - target[2]];
  const s = toSpherical(offset);
  const next = fromSpherical({
    radius: clamp(s.radius * zoom, limits.minDistance, limits.maxDistance),
    polar: clamp(s.polar - rotateUp, limits.minPolar, limits.maxPolar),
    azimuth: s.azimuth - rotateLeft,
  });
  return [next[0] + target[0], next[1] + target[1], next[2] + target[2]];
}

/** Linear interpolation between two points, `t` in 0–1. */
export function lerp3(a: Vec3, b: Vec3, t: number): Vec3 {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}

export function distance3(a: Vec3, b: Vec3): number {
  return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
}
