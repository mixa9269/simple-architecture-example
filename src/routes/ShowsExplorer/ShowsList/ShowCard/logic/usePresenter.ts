import { formatMeta } from '../../utils/formatMeta';
import { track } from '~/lib/analytics';
import type { Props } from '../types';

export function usePresenter(props: Props) {
  const { show } = props;

  return {
    show,
    name: show.name,
    url: show.url,
    // A click through to TVmaze: the strongest sign of interest, by design (cards or rows).
    onOpenShow: () => track('show_opened', { showId: show.id, showName: show.name, from: 'cards' }),
    imageUrl: show.imageUrl,
    meta: formatMeta(show.year, show.rating),
    genres: show.genres,
    summary: show.summary,
  };
}
