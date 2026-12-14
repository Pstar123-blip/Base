import { useNavigate, useSearch } from '@tanstack/react-router';

import { SESSIONS_PATH, SESSIONS_ROUTE_ID } from '../consts';
import type { SessionsSearchUpdater } from '../types';
import { mergeSessionsSearch } from '../utils/sessions-search';

/** Reads and writes the table's view in the sessions page URL. */
export const useSessionsSearchParams = () => {
  const search = useSearch({ from: SESSIONS_ROUTE_ID });
  const navigate = useNavigate({ from: SESSIONS_PATH });

  // Replaces the history entry: the browser's back button leaves the page
  // rather than stepping through every filter change. Calls made back to back
  // don't overwrite each other: `current` includes a navigation still pending.
  const updateSearch: SessionsSearchUpdater = (patch) =>
    void navigate({
      search: (current) => mergeSessionsSearch(current, patch),
      replace: true,
    });

  return { search, updateSearch };
};
