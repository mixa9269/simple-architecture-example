import type { Props } from '../types';
import { toUserItem } from './utils/toUserItem';
import { useAnalyticsUsers } from './useAnalyticsUsers';

export function usePresenter(props: Props) {
  const { selectedKey } = props;
  const { users, loadedAt, error, isLoading, refresh } = useAnalyticsUsers();

  return {
    items: users.map((user) => toUserItem(user, selectedKey, loadedAt)),
    error,
    isLoading,
    onRefresh: refresh,
  };
}
