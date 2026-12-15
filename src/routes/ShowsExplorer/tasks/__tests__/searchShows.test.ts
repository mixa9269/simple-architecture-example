import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { searchStore } from '../../entities/searchStore';
import { FOREST_SHOWS, fakeShowsPage, names, stubShowsApi } from '../../testUtils/searchTestUtils';
import { errorResponse, makeShow, okResponse } from '~/testUtils/fixtures';
import { resetSearch } from '../resetSearch';
import { retrySearch } from '../retrySearch';
import { searchShows } from '../searchShows';

const state = () => searchStore.getState();

beforeEach(() => {
  resetSearch();
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('searchShows', () => {
  it('loads a page into the store, keeping the shown page while the next one loads', async () => {
    const fetchMock = stubShowsApi({ forest: FOREST_SHOWS });
    await searchShows({ query: 'forest', genre: null, page: 1 });
    expect(names(state().page?.shows)).toEqual(['Forest 1', 'Forest 2', 'Forest 3']);

    const next = searchShows({ query: 'forest', genre: 'Drama', page: 2 });
    expect(state()).toMatchObject({ isFetching: true, params: { genre: 'Drama', page: 2 } });
    expect(state().page?.genre).toBeNull();
    await next;

    expect(fetchMock.mock.calls.at(-1)?.[0]).toBe('/api/shows?q=forest&genre=Drama&page=2');
    expect(state()).toMatchObject({ isFetching: false, error: null });
    expect(state().page).toMatchObject({ genre: 'Drama', page: 2, filteredTotal: 5 });
  });

  it('aborts the previous load and never shows its late answer', async () => {
    vi.useFakeTimers();
    const signals: AbortSignal[] = [];
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string, init: RequestInit) => {
        signals.push(init.signal as AbortSignal);
        const query = new URL(url, 'http://localhost').searchParams.get('q') ?? '';
        // The server ignores the abort and answers "pine" late; "oak" never answers.
        if (query === 'pine') await new Promise((resolve) => setTimeout(resolve, 1000));
        if (query === 'oak') await new Promise(() => {});
        return okResponse(fakeShowsPage(query, [makeShow({ name: query })]));
      }),
    );

    await searchShows({ query: 'forest', genre: null, page: 1 });
    void searchShows({ query: 'pine', genre: null, page: 1 });
    void searchShows({ query: 'oak', genre: null, page: 1 });
    await vi.advanceTimersByTimeAsync(1000);

    expect(signals[1].aborted).toBe(true);
    expect(state().isFetching).toBe(true);
    expect(names(state().page?.shows)).toEqual(['forest']);
  });

  it('logs and stores an error, then a retry recovers', async () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    const page = fakeShowsPage('fargo', [makeShow({ name: 'Fargo' })]);
    vi.stubGlobal(
      'fetch',
      vi
        .fn()
        .mockResolvedValueOnce(errorResponse(502, { error: 'TVmaze is down' }))
        .mockResolvedValueOnce(okResponse(page)),
    );

    const result = await searchShows({ query: 'fargo', genre: null, page: 1 });
    expect(result).toEqual({ ok: false, error: 'TVmaze is down' });
    expect(state()).toMatchObject({ error: 'TVmaze is down', page: null, isFetching: false });
    expect(consoleError).toHaveBeenCalled();

    await retrySearch();
    expect(state().error).toBeNull();
    expect(names(state().page?.shows)).toEqual(['Fargo']);
  });
});
