import { act, render } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Loader, createLoaderComponent } from '../src/react';
import { orrery } from '../src/loaders/orrery';
import { truchet } from '../src/loaders/truchet';

describe('<Loader>', () => {
  it('renders on the server with its markup and stylesheet', () => {
    const html = renderToString(<Loader loader={truchet} size={80} label="Loading report" />);
    expect(html).toContain('aria-label="Loading report"');
    expect(html).toContain('--size: 80px');
    expect(html).toContain('data-loader="truchet"');
  });

  it('renders in the browser and re-renders when options change', () => {
    const { container, rerender } = render(<Loader loader={truchet} grid={3} />);
    expect(container.querySelectorAll('i').length).toBe(9);
    rerender(<Loader loader={truchet} grid={4} />);
    expect(container.querySelectorAll('i').length).toBe(16);
  });

  it('binds a component to one loader', async () => {
    const Orrery = createLoaderComponent(orrery);
    expect(Orrery.displayName).toBe('Loader(Orrery)');
    let container!: HTMLElement;
    await act(async () => {
      ({ container } = render(<Orrery planets={3} />));
    });
    expect(container.querySelectorAll('.turn').length).toBe(4); // 3 planets + the moon
  });
});
