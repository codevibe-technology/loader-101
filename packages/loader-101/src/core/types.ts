// Public types. A loader is plain data plus two pure-ish functions: build() returns HTML and
// CSS for one set of parameter values, and the optional mount() drives a canvas.

/** The ten families of the Loader 101 catalogue. */
export type Family =
  | 'Optical'
  | 'Type'
  | 'Pattern'
  | 'Space'
  | 'Physics'
  | 'Organic'
  | 'Machine'
  | 'Signal'
  | 'Sky'
  | 'Field';

/** How a loader is drawn. Canvas loaders need JavaScript; the others are pure CSS/SVG. */
export type Tech = 'CSS' | 'CSS 3D' | 'SVG + CSS' | 'CSS + SVG filter' | 'Canvas';

interface ParamBase<K extends string> {
  key: K;
  label: string;
  /** CSS custom property the value feeds, for example `--size`. */
  var?: `--${string}`;
}

export interface RangeParam<K extends string = string> extends ParamBase<K> {
  type: 'range';
  min: number;
  max: number;
  step: number;
  default: number;
  /** Display and CSS unit: `px`, `%`, `deg`, `×` (a plain multiplier) or empty. */
  unit?: string;
}

export interface ColorParam<K extends string = string> extends ParamBase<K> {
  type: 'color';
  /** `'auto'` means `currentColor`, so the loader takes the surrounding text colour. */
  default: string;
}

export interface SelectParam<K extends string = string> extends ParamBase<K> {
  type: 'select';
  options: readonly string[];
  default: string;
}

export interface TextParam<K extends string = string> extends ParamBase<K> {
  type: 'text';
  default: string;
  /** Maximum number of characters kept. */
  max?: number;
}

export interface ToggleParam<K extends string = string> extends ParamBase<K> {
  type: 'toggle';
  default: boolean;
}

export type ParamDef = RangeParam | ColorParam | SelectParam | TextParam | ToggleParam;

type ValueOf<D> = D extends RangeParam ? number : D extends ToggleParam ? boolean : string;

/** The resolved parameter values of a loader, typed from its param list. */
export type ValuesOf<P extends readonly ParamDef[]> = {
  [D in P[number] as D['key']]: ValueOf<D>;
};

export type ParamValues = Record<string, number | string | boolean>;

/** What build() receives besides the values. */
export interface BuildHelpers {
  /** The class to use for the root element, keyframes and every selector. Never hardcode it. */
  cls: string;
  /** ARIA attributes for the root element: `role="status" aria-label="..."`. */
  a11y: string;
  /** Wraps reduced-motion rules in the media query, or emits them raw when motion is forced off. */
  reduced(css: string): string;
}

export interface BuildResult {
  html: string;
  css: string;
}

/** Values passed to a canvas loader's mount(), plus whether motion must stay still. */
export type MountParams<V> = V & { reduce: boolean };

/**
 * A loader definition. Create one with defineLoader() so the values handed to build() and
 * mount() are typed from the param list.
 */
export interface LoaderDefinition<P extends readonly ParamDef[] = readonly ParamDef[]> {
  id: string;
  name: string;
  family: Family;
  tech: Tech;
  params: P;
  build(values: ValuesOf<P>, h: BuildHelpers): BuildResult;
  /**
   * Canvas loaders only. Must be self-contained (no imports, no outer variables): toSnippet()
   * exports it as text. Returns a cleanup function.
   */
  mount?: (el: HTMLElement, values: MountParams<ValuesOf<P>>) => () => void;
}

/** Any loader, whatever its params. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type AnyLoader = LoaderDefinition<any>;

/** Options every loader accepts, on top of its own params. */
export interface CommonOptions {
  /** Accessible name announced by screen readers. Default `"Loading"`. */
  label?: string;
  /**
   * `'system'` (default) follows the visitor's prefers-reduced-motion setting.
   * `'reduce'` always shows the still pose with a gentle breathe.
   */
  reducedMotion?: 'system' | 'reduce';
  /** Class prefix. Default `l101`. Change it only to avoid a clash with your own CSS. */
  prefix?: string;
  /**
   * Default true: the class name carries a short hash of the values, so two instances with
   * different settings can share a page. Set false for one fixed copy-paste stylesheet.
   */
  scoped?: boolean;
}

// A loader whose params are not known statically (AnyLoader) takes any param values.
type ParamsOf<L extends AnyLoader> = 0 extends 1 & L['params']
  ? Record<string, unknown>
  : ValuesOf<L['params']>;

/** Everything a loader accepts: its own params (all optional) plus the common options. */
export type LoaderOptions<L extends AnyLoader> = Partial<ParamsOf<L>> & CommonOptions;

export interface RenderResult {
  /** The root class, for example `l101-truchet-1x8k2a`. */
  className: string;
  html: string;
  css: string;
  /** The values after defaults, clamping and validation. */
  values: ParamValues;
  /** True when the visitor's setting is ignored and motion is forced off. */
  reduce: boolean;
}
