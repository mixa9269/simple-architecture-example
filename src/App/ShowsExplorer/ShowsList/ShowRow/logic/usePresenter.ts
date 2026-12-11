import { formatMeta } from '../../logic/formatMeta';
import type { Props } from '../types';

export function usePresenter(props: Props) {
  const { show } = props;

  return {
    show,
    name: show.name,
    url: show.url,
    imageUrl: show.imageUrl,
    meta: formatMeta(show.year, show.rating),
    genres: show.genres,
    summary: show.summary,
  };
}
