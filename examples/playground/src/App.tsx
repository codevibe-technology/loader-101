import { useState } from 'react';
import { defaults, toSnippet, type AnyLoader, type ParamDef, type ParamValues } from 'loader-101';
import { loaders } from 'loader-101/loaders';
import { Loader } from 'loader-101/react';

// A development playground: every ported loader with controls generated from its params.
// Not published. Run `pnpm dev` from the repository root.
function Card({ loader }: { loader: AnyLoader }) {
  const [values, setValues] = useState<ParamValues>(() => defaults(loader));
  const [reduce, setReduce] = useState(false);
  const snippet = toSnippet(loader, values);
  return (
    <section
      style={{ border: '1px solid #ddd', borderRadius: 8, padding: 16, display: 'grid', gap: 12 }}
    >
      <h2 style={{ margin: 0, fontSize: 18 }}>
        {loader.name}{' '}
        <small style={{ color: '#666' }}>
          {loader.family} · {loader.tech}
        </small>
      </h2>
      <div style={{ display: 'grid', placeItems: 'center', minHeight: 300 }}>
        <Loader loader={loader} {...values} reducedMotion={reduce ? 'reduce' : 'system'} />
      </div>
      {(loader.params as readonly ParamDef[]).map((p) => (
        <label key={p.key} style={{ display: 'grid', gridTemplateColumns: '120px 1fr', gap: 8 }}>
          {p.label}
          {p.type === 'range' ? (
            <input
              type="range"
              min={p.min}
              max={p.max}
              step={p.step}
              value={Number(values[p.key])}
              onChange={(e) => setValues({ ...values, [p.key]: Number(e.target.value) })}
            />
          ) : (
            <input
              value={String(values[p.key])}
              onChange={(e) => setValues({ ...values, [p.key]: e.target.value })}
            />
          )}
        </label>
      ))}
      <label>
        <input type="checkbox" checked={reduce} onChange={(e) => setReduce(e.target.checked)} />{' '}
        Reduced motion
      </label>
      <details>
        <summary>
          Copy-paste code ({snippet.html.length + snippet.css.length + snippet.js.length} bytes)
        </summary>
        <pre style={{ whiteSpace: 'pre-wrap', fontSize: 12 }}>
          {snippet.html + '\n\n' + snippet.css + (snippet.js ? '\n\n' + snippet.js : '')}
        </pre>
      </details>
    </section>
  );
}

export function App() {
  return (
    <main
      style={{ fontFamily: 'system-ui, sans-serif', padding: 24, maxWidth: 1200, margin: '0 auto' }}
    >
      <h1>Loader 101 playground</h1>
      <div
        style={{
          display: 'grid',
          gap: 16,
          gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
        }}
      >
        {loaders.map((l) => (
          <Card key={l.id} loader={l} />
        ))}
      </div>
    </main>
  );
}
