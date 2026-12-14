import { act } from '@testing-library/react';
import { useNavigate } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { track } from '~/lib/analytics';
import { renderHookInRouter } from '~/testUtils/storeTestUtils';
import { usePresenter } from '../usePresenter';

vi.mock('~/lib/analytics', () => ({ track: vi.fn() }));

const render = (url: string) =>
  renderHookInRouter(() => {
    usePresenter();
    return { navigate: useNavigate() };
  }, url);

beforeEach(() => {
  vi.mocked(track).mockClear();
});

describe('PageViewTracker usePresenter', () => {
  it('tracks a page view per route, not per query change', () => {
    const { result } = render('/?q=house');
    act(() => result.current.navigate('/?q=fargo'));
    act(() => result.current.navigate('/login'));

    expect(vi.mocked(track).mock.calls).toEqual([
      ['page_viewed', { path: '/' }],
      ['page_viewed', { path: '/login' }],
    ]);
  });

  it('does not track the admin pages', () => {
    render('/admin/analytics/anonymous');
    expect(track).not.toHaveBeenCalled();
  });
});
