import { readFile, writeFile } from 'node:fs/promises';
import { defineConfig, type Options } from 'tsup';

// Every loader is its own entry, so `import truchet from 'loader-101/loaders/truchet'`
// pulls in that loader and the small core only.
const shared: Options = {
  format: ['esm', 'cjs'],
  dts: true,
  sourcemap: true,
  target: 'es2022',
  // Not minified: canvas loaders export their mount() as readable copy-paste code (see toSnippet).
  minify: false,
  splitting: true,
  treeshake: true,
  external: ['react', 'react-dom', 'react/jsx-runtime'],
};

export default defineConfig([
  {
    ...shared,
    entry: {
      index: 'src/index.ts',
      catalog: 'src/catalog.ts',
      'loaders/index': 'src/loaders/index.ts',
      'loaders/truchet': 'src/loaders/truchet.ts',
      'loaders/carousel': 'src/loaders/carousel.ts',
      'loaders/orrery': 'src/loaders/orrery.ts',
      'loaders/branch': 'src/loaders/branch.ts',
      'element/index': 'src/element/index.ts',
    },
  },
  {
    ...shared,
    // The React adapter uses hooks, so it is a client module for the Next.js App Router.
    entry: { 'react/index': 'src/react/index.ts' },
    // esbuild drops module directives when bundling, so add it to the output afterwards.
    async onSuccess() {
      for (const file of ['dist/react/index.js', 'dist/react/index.cjs']) {
        const code = await readFile(file, 'utf8');
        if (!code.startsWith("'use client'")) await writeFile(file, `'use client';\n${code}`);
      }
    },
  },
]);
