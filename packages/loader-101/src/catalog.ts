// Descriptive metadata for galleries and docs. Kept apart from the loader definitions so an app
// that only renders loaders never ships this text.
import type { Family, Tech } from './core/types';

export interface CatalogEntry {
  id: string;
  /** Catalogue number, fixed forever: "009". */
  no: string;
  name: string;
  family: Family;
  tech: Tech;
  tags: readonly string[];
  /** One line. */
  blurb: string;
  concept: string;
  distinct: string;
  use: string;
  elements: string;
  notes?: string;
  origin: { source: string; related: string };
}

export const catalog: readonly CatalogEntry[] = [
  {
    id: 'truchet',
    no: '009',
    name: 'Truchet',
    family: 'Pattern',
    tech: 'CSS',
    tags: ['pattern', 'procedural'],
    blurb: 'A grid of arc tiles keeps quarter-turning, endlessly rerouting one continuous maze.',
    concept:
      'Every tile holds two quarter arcs. Whichever way a tile is turned, its arcs still meet its neighbours, so the grid always forms unbroken paths. Tiles turn at their own pace and the paths keep rerouting: loops open, merge and close.',
    distinct:
      'The pattern can never break. Because each tile is symmetric under a half-turn, a 180\u00b0 rotation loops seamlessly, and unsynchronised timings mean the overall maze effectively never repeats.',
    use: 'Routing, connecting, resolving dependencies, network or graph work.',
    elements: 'one per tile',
    origin: {
      source: 'Truchet tiles (1704), in the Smith arc variant.',
      related:
        'A classic generative-art pattern. Rotating the tiles as a loader is our application.',
    },
  },
  {
    id: 'carousel',
    no: '019',
    name: 'Carousel',
    family: 'Space',
    tech: 'CSS 3D',
    tags: ['dimensional', 'orbit'],
    blurb: 'A ring of upright panels circles a hidden axis, passing in front and slipping behind.',
    concept:
      'Flat panels stand in a circle like slides in a carousel tray, seen from slightly above. The ring turns steadily: panels swing round the front at full strength, thin to a line at the sides, and return along the back as pale ghosts. One panel is marked.',
    distinct:
      'Depth sorting without a 3D scene. Every panel gets one complete transform and the same keyframe; the exact moment it turns edge-on to the camera is solved from the tilt and viewing distance, and at that instant it drops behind and changes tone, so the swap is never seen.',
    use: 'Browsing a set, cycling through items, media galleries, queues that take turns.',
    elements: 'one per panel',
    origin: {
      source:
        'The round tray of a slide projector, and revolving display racks seen from slightly above.',
      related:
        '3D carousels built from nested preserve-3d are a very common CSS demo. This one computes each panel separately and solves the moment a panel passes edge-on.',
    },
  },
  {
    id: 'branch',
    no: '025',
    name: 'Branch',
    family: 'Field',
    tech: 'Canvas',
    tags: ['growth', 'recursive'],
    blurb: 'A tree grows by forking, generation after generation, then draws back into the ground.',
    concept:
      'A trunk rises, then splits into two arms, sometimes three. Each arm is shorter and thinner than its parent and splits again, until the last generation ends in buds in the accent. The finished tree is held, then the growth runs backwards and a different tree comes up from the same spot.',
    distinct:
      'One rule applied to itself: every fork is the whole tree in miniature. Angles and lengths come from a seed, so each tree is a different individual, and every tree is scaled to fit the frame exactly.',
    use: 'Building a dependency tree, expanding results, recursion, branching workflows.',
    elements: '1 + canvas',
    notes:
      'Draws at about 30fps while growing and not at all during the hold, pauses when off-screen, shows the full tree under reduced motion.',
    origin: {
      source:
        'Recursive branching, the way trees, rivers and blood vessels divide, and the classic fractal tree of computer graphics.',
      related:
        'Fractal trees are a staple of generative art; this one is written from scratch with seeded forks and a grow, hold, retract cycle.',
    },
  },
  {
    id: 'orrery',
    no: '074',
    name: 'Orrery',
    family: 'Sky',
    tech: 'SVG + CSS',
    tags: ['astronomy', 'mechanism'],
    blurb: 'A clockwork model of the inner planets, each arm turning at its true relative pace.',
    concept:
      'A brass orrery seen from above. Arms reach from the hub to each planet and carry it round its orbit ring. Mercury laps quickly, Venus and Earth follow, Mars takes its time, and a small moon circles Earth about twelve times a year. A graduated ring frames the model.',
    distinct:
      'The periods are the real ones in proportion (0.24, 0.62, 1 and 1.88 years, with Jupiter at 11.86 if you add it), so the arms line up and drift apart the way the planets do. No two moments look the same for a very long time, yet every arm is a plain constant rotation.',
    use: 'Scheduled or periodic work, syncing several sources, long-running background jobs.',
    elements: 'SVG: 3 per planet, plus rings',
    origin: {
      source:
        'Mechanical orreries, the geared tabletop models of the solar system, and the orbital periods of the planets.',
      related:
        'Orbiting-dot loaders and solar system animations are common. This one is drawn as the mechanism, with arms and a graduated ring, and uses the real period ratios.',
    },
  },
];

export const getCatalogEntry = (id: string): CatalogEntry | undefined =>
  catalog.find((e) => e.id === id);
