import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createDebounce } from '..';

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

describe('createDebounce', () => {
  it('runs once after a pause, however many times it was asked', () => {
    const fn = vi.fn();
    const debounce = createDebounce(fn, 400);

    debounce.run();
    vi.advanceTimersByTime(300);
    debounce.run();
    vi.advanceTimersByTime(300);
    expect(fn).not.toHaveBeenCalled();

    vi.advanceTimersByTime(100);
    expect(fn).toHaveBeenCalledOnce();
  });

  it('drops a pending run on cancel', () => {
    const fn = vi.fn();
    const debounce = createDebounce(fn, 400);

    debounce.run();
    debounce.cancel();
    vi.advanceTimersByTime(400);

    expect(fn).not.toHaveBeenCalled();
  });
});
