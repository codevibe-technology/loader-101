import { describe, expect, it } from 'vitest';
import { defineLoaderElement, defineLoaderElements } from '../src/element';
import { truchet } from '../src/loaders/truchet';
import { orrery } from '../src/loaders/orrery';

describe('defineLoaderElement', () => {
  it('registers once and renders into a shadow root from attributes', () => {
    expect(defineLoaderElement(truchet)).toBe('l101-truchet');
    expect(defineLoaderElement(truchet)).toBe('l101-truchet');
    const el = document.createElement('l101-truchet');
    el.setAttribute('grid', '3');
    el.setAttribute('label', 'Loading files');
    document.body.append(el);
    const root = el.shadowRoot!;
    expect(root.querySelectorAll('i').length).toBe(9);
    expect(root.querySelector('[role="status"]')?.getAttribute('aria-label')).toBe('Loading files');
    expect(root.querySelector('style')?.textContent).toContain('.l101-truchet');
    el.remove();
  });

  it('registers several loaders with custom-free tag names', () => {
    expect(defineLoaderElements([orrery])).toEqual(['l101-orrery']);
    expect(customElements.get('l101-orrery')).toBeDefined();
  });
});
