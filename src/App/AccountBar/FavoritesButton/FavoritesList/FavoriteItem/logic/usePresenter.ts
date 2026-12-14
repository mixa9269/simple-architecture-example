import { track } from '~/lib/analytics';
import type { Props } from '../types';

export function usePresenter(props: Props) {
  const { show } = props;

  return {
    show,
    name: show.name,
    url: show.url,
    onOpenShow: () => track('show_opened', { showId: show.id, showName: show.name, from: 'favorites' }),
    imageUrl: show.imageUrl,
    meta: [show.year, show.genres.join(', ')].filter(Boolean).join(' · '),
  };
}
