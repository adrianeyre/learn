import { useEffect } from 'react';
import { progressStore } from '../progress/store';
import { useProgress } from '../progress/useProgress';
import type { LayoutChoice, LearningPreference } from '../progress/schema';
import { effectsFor } from './effects';
import type { Effects } from './effects';
import { applyPreferences } from './scripts';

let watching = false;

/** Keeps `<html data-learning/data-layout>` and the Lesson arrangement in step with Progress. Idempotent. */
export function watchPreferences(): void {
  if (watching || typeof window === 'undefined') return;
  watching = true;
  const store = progressStore();
  applyPreferences(store.get().preferences);
  store.subscribe(() => applyPreferences(store.get().preferences));
}

/** The current Learning Preference effects, for islands that change behaviour (PRD §8.4). */
export function useEffects(): Effects {
  const { preferences } = useProgress();
  useEffect(watchPreferences, []);
  return effectsFor(preferences);
}

export function setLearningPreferences(learning: LearningPreference[]): void {
  progressStore().update((p) => ({ ...p, preferences: { ...p.preferences, learning, welcomeSeen: true } }));
}

export function setLayout(layout: LayoutChoice | null): void {
  progressStore().update((p) => ({ ...p, preferences: { ...p.preferences, layout } }));
}

export function setAutoRead(autoRead: boolean): void {
  progressStore().update((p) => ({
    ...p,
    preferences: { ...p.preferences, readAloud: { ...p.preferences.readAloud, autoRead } },
  }));
}
