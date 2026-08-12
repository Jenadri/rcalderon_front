type Listener = () => void;

let pendingOperations = 0;
const listeners = new Set<Listener>();

function notify(): void {
  listeners.forEach((listener) => listener());
}

function begin(): void {
  pendingOperations += 1;
  notify();
}

function end(): void {
  pendingOperations = Math.max(0, pendingOperations - 1);
  notify();
}

function reset(): void {
  pendingOperations = 0;
  notify();
}

function subscribe(listener: Listener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot(): boolean {
  return pendingOperations > 0;
}

export const globalLoadingStore = {
  begin,
  end,
  reset,
  subscribe,
  getSnapshot,
};
