import { describe, expect, it } from 'vitest';
import { formatLastSeen } from '../formatLastSeen';
import { toUserItem } from '../toUserItem';

const NOW = Date.parse('2026-12-13T12:00:00Z');

describe('toUserItem', () => {
  it('describes a user with a link to their history', () => {
    const user = { key: 'ann@mail.com', email: 'ann@mail.com', eventCount: 12, lastAt: NOW - 5 * 60_000 };
    expect(toUserItem(user, 'ann@mail.com', NOW)).toEqual({
      key: 'ann@mail.com',
      to: '/admin/analytics/ann%40mail.com',
      label: 'ann@mail.com',
      description: '12 actions · 5 min ago',
      isAnonymous: false,
      active: true,
    });
  });

  it('names the guests group, even when it is empty', () => {
    const item = toUserItem({ key: 'anonymous', email: null, eventCount: 0, lastAt: null }, null, NOW);
    expect(item).toMatchObject({ label: 'Anonymous', description: 'no actions', isAnonymous: true, active: false });
  });
});

describe('formatLastSeen', () => {
  it('says how long ago, then the date', () => {
    expect(formatLastSeen(NOW - 10_000, NOW)).toBe('just now');
    expect(formatLastSeen(NOW - 3 * 3_600_000, NOW)).toBe('3 h ago');
    expect(formatLastSeen(Date.parse('2026-12-01T12:00:00Z'), NOW)).toBe('1 Dec');
  });
});
