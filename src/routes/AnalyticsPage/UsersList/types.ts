export interface Props {
  /** The user whose history is open (from the URL), or null. */
  selectedKey: string | null;
}

/** One line of the list, ready to render. */
export interface UserItem {
  key: string;
  to: string;
  label: string;
  description: string;
  isAnonymous: boolean;
  active: boolean;
}
