import { useParams } from 'react-router';

/** The selected user comes from the URL, so a history can be shared and survives a reload. */
export function usePresenter() {
  const { userKey } = useParams();
  return { userKey: userKey ?? null };
}
