import { renderLoader } from './render';
import type { AnyLoader, LoaderOptions } from './types';

// One <style> per class name in the document head, shared by every instance that uses it.
const styles = new Map<string, { el: HTMLStyleElement; count: number }>();

function useStyle(className: string, css: string): () => void {
  let entry = styles.get(className);
  if (!entry) {
    const el = document.createElement('style');
    el.dataset.loader101 = className;
    el.textContent = css;
    document.head.append(el);
    entry = { el, count: 0 };
    styles.set(className, entry);
  }
  entry.count++;
  const held = entry;
  return () => {
    held.count--;
    if (held.count === 0) {
      held.el.remove();
      styles.delete(className);
    }
  };
}

export interface MountedLoader<L extends AnyLoader> {
  /** The loader's root element inside the target. */
  readonly element: HTMLElement | null;
  /** Re-render with new options (merged over the current ones). */
  update(options: LoaderOptions<L>): void;
  /** Stop animation, remove the markup and release the stylesheet. */
  destroy(): void;
}

/**
 * Render a loader into `target` in the browser, add its CSS to the document once, and start
 * the canvas for canvas loaders. Returns controls to update or remove it.
 */
export function mountLoader<L extends AnyLoader>(
  target: HTMLElement,
  loader: L,
  options: LoaderOptions<L> = {},
): MountedLoader<L> {
  let current = { ...options };
  let releaseStyle: (() => void) | null = null;
  let stopCanvas: (() => void) | null = null;
  let element: HTMLElement | null = null;

  const teardown = () => {
    stopCanvas?.();
    releaseStyle?.();
    stopCanvas = releaseStyle = null;
  };

  const render = () => {
    teardown();
    const out = renderLoader(loader, current);
    releaseStyle = useStyle(out.className, out.css);
    target.innerHTML = out.html;
    element = target.firstElementChild as HTMLElement | null;
    if (loader.mount && element)
      stopCanvas = loader.mount(element, { ...out.values, reduce: out.reduce });
  };

  render();
  return {
    get element() {
      return element;
    },
    update(next) {
      current = { ...current, ...next };
      render();
    },
    destroy() {
      teardown();
      target.innerHTML = '';
      element = null;
    },
  };
}
