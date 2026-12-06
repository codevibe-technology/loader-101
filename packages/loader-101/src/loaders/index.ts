// All ported loaders, in catalogue order. Importing this module pulls in every loader; for the
// smallest bundle import one loader from `loader-101/loaders/<id>` instead.
import type { AnyLoader, Family } from '../core/types';
import { truchet } from './truchet';
import { carousel } from './carousel';
import { branch } from './branch';
import { orrery } from './orrery';

export { truchet, carousel, branch, orrery };

export const families: readonly Family[] = [
  'Optical',
  'Type',
  'Pattern',
  'Space',
  'Physics',
  'Organic',
  'Machine',
  'Signal',
  'Sky',
  'Field',
];

/**
 * Catalogue numbers stay fixed forever: a loader's number is its position in the upstream
 * Loader 101 catalogue, not its position in this list.
 */
export const loaders: readonly AnyLoader[] = [truchet, carousel, branch, orrery];

/** Find a loader by id, for example from a CMS value. */
export const getLoader = (id: string): AnyLoader | undefined => loaders.find((l) => l.id === id);
