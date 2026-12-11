import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { getFeatureFlag, setFeatureFlags, useFeatureFlag } from '..';

afterEach(() => setFeatureFlags({}));

describe('lib/featureFlags', () => {
  it('keeps every flag off until the flags are set', () => {
    expect(getFeatureFlag('showCardRows')).toBe(false);
  });

  it('re-renders a component when the flags change', () => {
    const { result } = renderHook(() => useFeatureFlag('showCardRows'));
    expect(result.current).toBe(false);

    act(() => setFeatureFlags({ showCardRows: true }));
    expect(result.current).toBe(true);
    expect(getFeatureFlag('showCardRows')).toBe(true);

    act(() => setFeatureFlags({ showCardRows: false }));
    expect(result.current).toBe(false);
  });
});
