import { useRef, type ChangeEvent } from 'react';
import { useStore } from 'zustand';
import { useDebounce } from '~/lib/timers';
import {
  selectIsLoading,
  selectQuery,
} from '../../entities/searchSelectors';
import { searchStore } from '../../entities/searchStore';
import { submitQuery } from '../../tasks/submitQuery';
import { typeQuery } from '../../tasks/typeQuery';

export const SEARCH_DEBOUNCE_MS = 400;

/** The search field owns its typing: the text goes to the store at once, the search after a pause. */
export function usePresenter() {
  const value = useStore(searchStore, selectQuery);
  const isLoading = useStore(searchStore, selectIsLoading);
  const inputRef = useRef<HTMLInputElement>(null);
  const search = useDebounce(submitQuery, SEARCH_DEBOUNCE_MS);

  const onChange = (event: ChangeEvent<HTMLInputElement>) => {
    const text = event.currentTarget.value;
    search.cancel();
    typeQuery(text);
    if (text.trim()) search.run();
  };

  return {
    inputRef,
    value,
    isLoading,
    showClear: !isLoading && value.length > 0,
    onChange,
    // The clear button disappears on click, so give the focus back to the field.
    onClear: () => {
      search.cancel();
      typeQuery('');
      inputRef.current?.focus();
    },
  };
}
