import type { AnyLoader, ParamDef, ParamValues } from './types';

// A colour must look like a colour and nothing else: values end up inside a <style> block.
const COLOR =
  /^(?:auto|currentcolor|transparent|#[0-9a-f]{3,8}|[a-z]{3,20}|(?:rgb|rgba|hsl|hsla|hwb|lab|lch|oklab|oklch|color)\([0-9a-z.,%/\s+-]{1,80}\)|var\(--[a-z0-9-]{1,40}\))$/i;

/** True when a string is safe to use as a CSS colour value. */
export const isSafeColor = (v: unknown): v is string =>
  typeof v === 'string' && COLOR.test(v.trim());

function snap(def: Extract<ParamDef, { type: 'range' }>, n: number): number {
  const clamped = Math.min(def.max, Math.max(def.min, n));
  const steps = Math.round((clamped - def.min) / def.step);
  const decimals = (String(def.step).split('.')[1] ?? '').length;
  return +(def.min + steps * def.step).toFixed(decimals);
}

function resolveOne(def: ParamDef, input: unknown): number | string | boolean {
  if (input === undefined || input === null) return def.default;
  switch (def.type) {
    case 'range': {
      const n = typeof input === 'number' ? input : Number(input);
      return Number.isFinite(n) ? snap(def, n) : def.default;
    }
    case 'color':
      return isSafeColor(input) ? input.trim() : def.default;
    case 'select':
      return typeof input === 'string' && def.options.includes(input) ? input : def.default;
    case 'text':
      return String(input).slice(0, def.max ?? 40);
    case 'toggle':
      return input === true || input === 'true' || input === '' || input === 1;
  }
}

/** Defaults of a loader's params. */
export function defaults(loader: AnyLoader): ParamValues {
  return Object.fromEntries(loader.params.map((p: ParamDef) => [p.key, p.default]));
}

/**
 * Merge options over the defaults: numbers are clamped to the range and snapped to the step,
 * colours and select values are validated, unknown keys are ignored. Never throws.
 */
export function resolveParams(
  loader: AnyLoader,
  options: Record<string, unknown> = {},
): ParamValues {
  const out: ParamValues = {};
  for (const def of loader.params as readonly ParamDef[])
    out[def.key] = resolveOne(def, options[def.key]);
  return out;
}
