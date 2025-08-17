import '@testing-library/jest-dom';
import 'whatwg-fetch';

// Polyfill crypto.randomUUID for jsdom if missing
if (!(globalThis as any).crypto?.randomUUID) {
  (globalThis as any).crypto = {
    ...(globalThis as any).crypto,
    randomUUID: () => `test-${Math.random().toString(16).slice(2)}-${Date.now()}`,
  } as Crypto;
}

// Mock localStorage for tests running in Node
if (typeof window === 'undefined') {
  const store: Record<string, string> = {};
  (globalThis as any).localStorage = {
    getItem: (k: string) => (k in store ? store[k] : null),
    setItem: (k: string, v: string) => { store[k] = v; },
    removeItem: (k: string) => { delete store[k]; },
    clear: () => { for (const k of Object.keys(store)) delete store[k]; },
    key: (i: number) => Object.keys(store)[i] ?? null,
    get length() { return Object.keys(store).length; },
  } as Storage;
}

// Polyfill ResizeObserver for recharts ResponsiveContainer in jsdom
if (typeof (globalThis as any).ResizeObserver === 'undefined') {
  (globalThis as any).ResizeObserver = class ResizeObserver {
    callback: ResizeObserverCallback;
    constructor(cb: ResizeObserverCallback) { this.callback = cb; }
    observe() { /* no-op */ }
    unobserve() { /* no-op */ }
    disconnect() { /* no-op */ }
  } as unknown as typeof ResizeObserver;
}

// Polyfill DragEvent for jsdom
if (typeof (globalThis as any).DragEvent === 'undefined') {
  class PolyfillDragEvent extends Event {
    dataTransfer: DataTransfer | null = null;
    constructor(type: string, eventInitDict?: EventInit & { dataTransfer?: DataTransfer }) {
      super(type, eventInitDict);
      this.dataTransfer = eventInitDict?.dataTransfer ?? null;
    }
  }
  (globalThis as any).DragEvent = PolyfillDragEvent as unknown as typeof DragEvent;
}
