import { useSyncExternalStore } from 'react';

let message = '';
let timer = 0;
const listeners = new Set<() => void>();
const emit = () => {
  for (const listener of listeners) listener();
};

/** Shows a short status line at the bottom of the screen. */
export function toast(text: string) {
  message = text;
  emit();
  clearTimeout(timer);
  timer = window.setTimeout(() => {
    message = '';
    emit();
  }, 2600);
}

export function Toaster() {
  const text = useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => message,
  );
  return (
    <div className="toast" role="status" hidden={!text}>
      {text}
    </div>
  );
}
