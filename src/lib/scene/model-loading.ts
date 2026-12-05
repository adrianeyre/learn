/**
 * How many GLB models are still loading on this page, so the Scene can show
 * a loading state (PRD §5.4). GLB models load lazily inside a Scene.
 */
type Listener = () => void;

let loading = 0;
const listeners = new Set<Listener>();

export const modelLoading = {
  get: () => loading,
  start() {
    loading += 1;
    listeners.forEach((l) => l());
  },
  done() {
    loading = Math.max(0, loading - 1);
    listeners.forEach((l) => l());
  },
  subscribe(listener: Listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
};
