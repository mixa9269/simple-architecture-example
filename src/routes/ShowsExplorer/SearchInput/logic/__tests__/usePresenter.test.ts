import { act, renderHook } from '@testing-library/react';
import type { ChangeEvent } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { searchStore } from '../../../entities/searchStore';
import { FOREST_SHOWS, stubShowsApi } from '../../../testUtils/searchTestUtils';
import { resetSearch } from '../../../tasks/resetSearch';
import { SEARCH_DEBOUNCE_MS, usePresenter } from '../usePresenter';

/** Lets the debounce fire and the request answer. */
async function flushDebounce() {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(SEARCH_DEBOUNCE_MS);
  });
}

const type = (value: string) => ({ currentTarget: { value } }) as ChangeEvent<HTMLInputElement>;

beforeEach(() => {
  vi.useFakeTimers();
  resetSearch();
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('SearchInput usePresenter', () => {
  it('debounces typing into one request and is loading from the first keystroke', async () => {
    const fetchMock = stubShowsApi({ forest: FOREST_SHOWS });
    const { result } = renderHook(() => usePresenter());

    act(() => result.current.onChange(type('f')));
    act(() => result.current.onChange(type(' forest ')));
    expect(result.current).toMatchObject({ value: ' forest ', isLoading: true, showClear: false });
    await flushDebounce();

    expect(fetchMock).toHaveBeenCalledOnce();
    expect(fetchMock.mock.calls[0][0]).toBe('/api/shows?q=forest');
    expect(result.current).toMatchObject({ isLoading: false, showClear: true });
  });

  it('clears the field and cancels the pending search', async () => {
    const fetchMock = stubShowsApi({ forest: FOREST_SHOWS });
    const { result } = renderHook(() => usePresenter());

    act(() => result.current.onChange(type('forest')));
    act(() => result.current.onClear());
    await flushDebounce();

    expect(fetchMock).not.toHaveBeenCalled();
    expect(result.current.value).toBe('');
    expect(searchStore.getState().params).toBeNull();
  });
});
