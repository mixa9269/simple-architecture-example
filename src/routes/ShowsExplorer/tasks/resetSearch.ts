import { EMPTY_SEARCH, searchStore } from '../entities/searchStore';
import { cancelRequest } from './searchRequest';

/** The search screen is gone: stop its request and forget it (the URL keeps it for the next visit). */
export const resetSearch = () => {
  cancelRequest();
  searchStore.setState(EMPTY_SEARCH);
};
