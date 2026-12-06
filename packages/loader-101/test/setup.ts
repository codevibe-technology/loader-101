// jsdom has no canvas, IntersectionObserver or matchMedia; give the tests small stand-ins.
import { vi } from 'vitest';

if (!('matchMedia' in window)) {
  Object.defineProperty(window, 'matchMedia', {
    value: (query: string) => ({
      matches: false,
      media: query,
      addEventListener() {},
      removeEventListener() {},
    }),
  });
}

class FakeIntersectionObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}
vi.stubGlobal('IntersectionObserver', FakeIntersectionObserver);

const ctx = new Proxy(
  {},
  { get: (_t, prop) => (prop === 'canvas' ? undefined : () => undefined), set: () => true },
);
HTMLCanvasElement.prototype.getContext = (() => ctx) as unknown as HTMLCanvasElement['getContext'];
