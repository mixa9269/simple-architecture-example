import type { AnalyticsUser } from '~types/analytics';
import type { UserItem } from '../../types';
import { formatLastSeen } from './formatLastSeen';
import { pluralizeActions } from '../../../utils/pluralizeActions';

/** A user of the analytics as one line of the list: "ann@mail.com" / "12 actions · 5 min ago". */
export const toUserItem = (user: AnalyticsUser, selectedKey: string | null, now: number): UserItem => {
  const actions = pluralizeActions(user.eventCount);
  return {
    key: user.key,
    to: `/admin/analytics/${encodeURIComponent(user.key)}`,
    label: user.email ?? 'Anonymous',
    description: user.lastAt === null ? actions : `${actions} · ${formatLastSeen(user.lastAt, now)}`,
    isAnonymous: user.email === null,
    active: user.key === selectedKey,
  };
};
