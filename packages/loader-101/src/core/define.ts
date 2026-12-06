import type { LoaderDefinition, ParamDef } from './types';

/**
 * Declare a loader. The `const` type parameter keeps each param key as a literal, so build()
 * and mount() receive values typed from the param list (`values.grid` is a number, and a typo
 * is a compile error).
 */
export function defineLoader<const P extends readonly ParamDef[]>(
  loader: LoaderDefinition<P>,
): LoaderDefinition<P> {
  return loader;
}
