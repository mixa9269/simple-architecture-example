import { pluralizeActions } from '../../utils/pluralizeActions';
import type { Props } from '../types';
import { toVisitViews } from './utils/toVisitViews';
import { useAnalyticsHistory } from './useAnalyticsHistory';

export function usePresenter(props: Props) {
  const { userKey } = props;
  const { history, error, isLoading, refresh } = useAnalyticsHistory(userKey);
  const count = history?.events.length ?? 0;

  return {
    title: history ? (history.user.email ?? 'Anonymous') : userKey,
    summary: history ? `${pluralizeActions(count)}, oldest first` : '',
    visits: history ? toVisitViews(history.events) : [],
    isEmpty: history !== null && count === 0,
    error,
    isLoading,
    onRefresh: refresh,
  };
}
