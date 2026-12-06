import {
  version as reactVersion,
  useEffect,
  useMemo,
  useRef,
  type CSSProperties,
  type ReactElement,
} from 'react';
import { renderLoader } from '../core/render';
import type { AnyLoader, LoaderOptions } from '../core/types';

export type LoaderProps<L extends AnyLoader> = LoaderOptions<L> & {
  /** The loader definition, for example `import { truchet } from 'loader-101/loaders/truchet'`. */
  loader: L;
  /** Class for the wrapper element. */
  className?: string;
  /** Style for the wrapper element. */
  style?: CSSProperties;
};

// React 19 hoists <style href precedence> into <head> and keeps one copy per href, on the
// server and the client. React 18 renders the <style> in place, which works the same.
const HOISTS_STYLES = Number(reactVersion.split('.')[0]) >= 19;

/**
 * Renders a loader. Works in server-rendered pages (the markup and CSS are produced during
 * render) and starts canvas loaders after hydration.
 *
 * ```tsx
 * <Loader loader={truchet} size={96} color="#1B6AE0" label="Loading invoices" />
 * ```
 */
export function Loader<L extends AnyLoader>({
  loader,
  className,
  style,
  ...options
}: LoaderProps<L>): ReactElement {
  const key = JSON.stringify(options);
  // `key` stands in for `options`, which is a new object on every render.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const out = useMemo(() => renderLoader(loader, options as LoaderOptions<L>), [loader, key]);
  const host = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = host.current?.firstElementChild;
    if (!loader.mount || !(el instanceof HTMLElement)) return;
    return loader.mount(el, { ...out.values, reduce: out.reduce });
  }, [loader, out]);

  const css = HOISTS_STYLES ? (
    <style href={out.className} precedence="loader-101">
      {out.css}
    </style>
  ) : (
    <style>{out.css}</style>
  );

  return (
    <>
      {css}
      <span
        ref={host}
        className={className}
        style={{ display: 'inline-grid', placeItems: 'center', ...style }}
        data-loader={loader.id}
        // The markup comes from renderLoader(): values are validated, labels escaped.
        dangerouslySetInnerHTML={{ __html: out.html }}
      />
    </>
  );
}

/**
 * A component bound to one loader, for a tidy import in an app:
 *
 * ```tsx
 * export const Spinner = createLoaderComponent(truchet);
 * <Spinner size={64} />
 * ```
 */
export function createLoaderComponent<L extends AnyLoader>(loader: L) {
  function BoundLoader(props: Omit<LoaderProps<L>, 'loader'>): ReactElement {
    return <Loader {...(props as LoaderOptions<L>)} loader={loader} />;
  }
  BoundLoader.displayName = `Loader(${loader.name})`;
  return BoundLoader;
}
