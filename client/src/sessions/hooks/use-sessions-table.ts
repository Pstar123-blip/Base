import { useQuery } from '@tanstack/react-query';

import type { GroupSessionsParams } from '@/api/generated/model';

import { FIRST_URL_PAGE, SESSIONS_SEARCH_DEFAULTS } from '../consts';
import {
  getSessionsCountOptions,
  getSessionsPageOptions,
} from '../queries/session-queries';
import type { SessionFilters } from '../types';
import { getSearchValues, mergeSessionsSearch } from '../utils/sessions-search';
import { useSessionsSearchParams } from './use-sessions-search-params';
import { useSyncPage } from './use-sync-page';
import { useTextFilters } from './use-text-filters';

// Filtering, sorting and paging all happen on the server, so only the
// current page is ever fetched no matter how many sessions exist.
//
// The table's view lives in the URL, so it survives a reload, can be shared,
// and comes back when returning from a results page.
export const useSessionsTable = () => {
  const { search, updateSearch } = useSessionsSearchParams();
  const {
    textSearch,
    searchFilters,
    changeSearchFilters,
    infoFilter,
    setInfoFilter,
  } = useTextFilters(search, updateSearch);

  const requestedPage =
    (search.page ?? SESSIONS_SEARCH_DEFAULTS.page) - FIRST_URL_PAGE;
  const pageSize = search.pageSize ?? SESSIONS_SEARCH_DEFAULTS.pageSize;
  const { type, status } = search;
  const searchValues = getSearchValues(search);

  const countQuery = useQuery(getSessionsCountOptions(type, searchValues));
  const total = countQuery.data;

  // E.g. after deleting the last row of the last page, or a stale link.
  const lastPage =
    total === undefined
      ? requestedPage
      : Math.max(0, Math.ceil(total / pageSize) - 1);
  const page = Math.min(requestedPage, lastPage);

  useSyncPage(page, requestedPage, updateSearch);

  const params: GroupSessionsParams = {
    first_session_index: page * pageSize,
    number_of_sessions: pageSize,
  };
  const query = useQuery(getSessionsPageOptions(type, searchValues, params));

  const changeFilters = (patch: SessionFilters) => {
    const { type: nextType, status: nextStatus, ...text } = patch;

    if ('type' in patch || 'status' in patch) {
      updateSearch({
        ...('type' in patch && { type: nextType }),
        ...('status' in patch && { status: nextStatus }),
      });
    }

    if (Object.keys(text).length) {
      changeSearchFilters(text);
    }
  };

  const setPage = (next: number) =>
    updateSearch({ page: next + FIRST_URL_PAGE });

  const changePageSize = (value: number) =>
    updateSearch({ pageSize: value, page: undefined });

  const refetch = () => {
    void query.refetch();
    void countQuery.refetch();
  };

  return {
    sessions: query.data,
    total,
    isPending: query.isPending || countQuery.isPending,
    // A failed background refetch keeps its data, so the table stays up.
    isError:
      (query.isError && !query.data) ||
      (countQuery.isError && total === undefined),
    isRefetchError: query.isRefetchError || countQuery.isRefetchError,
    dataUpdatedAt: query.dataUpdatedAt,
    page,
    pageSize,
    filters: { ...searchFilters, type, status },
    // The view to come back to from a results page. Includes text still waiting
    // for the debounce, so opening results mid-typing doesn't lose it.
    returnSearch: mergeSessionsSearch(search, textSearch),
    infoFilter,
    setInfoFilter,
    refetch,
    setPage,
    changeFilters,
    changePageSize,
  };
};
