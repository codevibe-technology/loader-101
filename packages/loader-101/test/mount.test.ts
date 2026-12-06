import { afterEach, describe, expect, it, vi } from 'vitest';
import { mountLoader } from '../src';
import { truchet } from '../src/loaders/truchet';
import { branch } from '../src/loaders/branch';

afterEach(() => {
  document.body.innerHTML = '';
  document.head.innerHTML = '';
});

describe('mountLoader', () => {
  it('renders into the target and shares one stylesheet per setting', () => {
    const a = document.createElement('div');
    const b = document.createElement('div');
    document.body.append(a, b);
    const one = mountLoader(a, truchet, { grid: 3 });
    const two = mountLoader(b, truchet, { grid: 3 });
    expect(a.querySelector('[role="status"]')).not.toBeNull();
    expect(document.head.querySelectorAll('style[data-loader101]').length).toBe(1);
    one.destroy();
    expect(document.head.querySelectorAll('style[data-loader101]').length).toBe(1);
    two.destroy();
    expect(document.head.querySelectorAll('style[data-loader101]').length).toBe(0);
    expect(a.innerHTML).toBe('');
  });

  it('updates in place', () => {
    const t = document.createElement('div');
    const m = mountLoader(t, truchet, { grid: 3 });
    expect(t.querySelectorAll('i').length).toBe(9);
    m.update({ grid: 5 });
    expect(t.querySelectorAll('i').length).toBe(25);
    m.destroy();
  });

  it('starts and stops canvas loaders', () => {
    const raf = vi.spyOn(window, 'requestAnimationFrame').mockImplementation(() => 1);
    const caf = vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => {});
    const t = document.createElement('div');
    document.body.append(t);
    const m = mountLoader(t, branch);
    expect(t.querySelector('canvas')).not.toBeNull();
    expect(raf).toHaveBeenCalled();
    m.destroy();
    expect(caf).toHaveBeenCalled();
    raf.mockRestore();
    caf.mockRestore();
  });

  it('draws a still frame and starts no animation under forced reduced motion', () => {
    const raf = vi.spyOn(window, 'requestAnimationFrame').mockImplementation(() => 1);
    const t = document.createElement('div');
    mountLoader(t, branch, { reducedMotion: 'reduce' }).destroy();
    expect(raf).not.toHaveBeenCalled();
    raf.mockRestore();
  });
});
