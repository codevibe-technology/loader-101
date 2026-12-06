import { renderLoader } from '../core/render';
import type { AnyLoader, LoaderOptions, ParamDef } from '../core/types';

const HOST_CSS = `:host { display: inline-grid; place-items: center; }`;

const kebab = (s: string) => s.replace(/[A-Z]/g, (m) => '-' + m.toLowerCase());

/**
 * Registers a custom element for one loader, by default `<l101-truchet>`. Attributes map to the
 * loader's params (`size`, `speed`, `color`, `seed`, ...) plus `label` and `reduced-motion`.
 * The loader renders in a shadow root, so its CSS never meets the page's CSS.
 * Safe to call on the server (does nothing) and more than once (registers once).
 *
 * ```html
 * <script type="module">
 *   import { defineLoaderElement } from 'loader-101/element';
 *   import { truchet } from 'loader-101/loaders/truchet';
 *   defineLoaderElement(truchet);
 * </script>
 * <l101-truchet size="96" color="#1B6AE0" label="Loading invoices"></l101-truchet>
 * ```
 */
export function defineLoaderElement(loader: AnyLoader, tagName = `l101-${loader.id}`): string {
  if (typeof window === 'undefined' || typeof customElements === 'undefined') return tagName;
  if (customElements.get(tagName)) return tagName;

  const params = loader.params as readonly ParamDef[];
  const attrToKey = new Map(params.map((p) => [kebab(p.key), p.key]));

  class LoaderElement extends HTMLElement {
    static get observedAttributes() {
      return [...attrToKey.keys(), 'label', 'reduced-motion'];
    }

    #stop: (() => void) | null = null;
    #frame = 0;

    connectedCallback() {
      if (!this.shadowRoot) this.attachShadow({ mode: 'open' });
      this.#render();
    }

    disconnectedCallback() {
      cancelAnimationFrame(this.#frame);
      this.#stop?.();
      this.#stop = null;
    }

    attributeChangedCallback() {
      if (!this.isConnected) return;
      cancelAnimationFrame(this.#frame);
      this.#frame = requestAnimationFrame(() => this.#render());
    }

    #render() {
      const root = this.shadowRoot;
      if (!root) return;
      this.#stop?.();
      this.#stop = null;
      const options: Record<string, unknown> = { scoped: false };
      for (const [attr, key] of attrToKey) {
        const v = this.getAttribute(attr);
        if (v !== null) options[key] = v;
      }
      const label = this.getAttribute('label');
      if (label !== null) options.label = label;
      if (this.getAttribute('reduced-motion') === 'reduce') options.reducedMotion = 'reduce';
      const out = renderLoader(loader, options as LoaderOptions<AnyLoader>);
      root.innerHTML = `<style>${HOST_CSS}\n${out.css}</style>${out.html}`;
      const el = root.querySelector(`.${out.className}`);
      if (loader.mount && el instanceof HTMLElement) {
        this.#stop = loader.mount(el, { ...out.values, reduce: out.reduce });
      }
    }
  }

  customElements.define(tagName, LoaderElement);
  return tagName;
}

/** Registers elements for several loaders at once. Returns the tag names. */
export function defineLoaderElements(loaders: readonly AnyLoader[]): string[] {
  return loaders.map((l) => defineLoaderElement(l));
}
