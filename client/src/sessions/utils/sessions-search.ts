import { hashKey } from '@tanstack/react-query';

import type { SessionSearchValuesDto } from '@/api/generated/model';

import { SEARCH_FIELDS, SESSIONS_SEARCH_DEFAULTS } from '../consts';
import type {
  InfoFilter,
  SessionSearchFilters,
  SessionsSearch,
} from '../types';
import { getActiveSearchFilters } from './get-active-search-filters';
import { getInfoSearchValues } from './get-info-search-values';

// Converts between the sessions page URL and the table's filters.

export const toSearchFilters = (search: SessionsSearch): SessionSearchFilters =>
  Object.fromEntries(
    SEARCH_FIELDS.map((field) => [field, search[field]] as const).filter(
      ([, value]) => value,
    ),
  );

export const toInfoFilter = (search: SessionsSearch): InfoFilter => ({
  field: search.infoField ?? SESSIONS_SEARCH_DEFAULTS.infoField,
  property: search.infoProperty || undefined,
  text: search.infoText ?? SESSIONS_SEARCH_DEFAULTS.infoText,
});

/** The text-typed part of the search, with blank values left out. */
export const pickTextSearch = (search: SessionsSearch): SessionsSearch => ({
  ...Object.fromEntries(
    SEARCH_FIELDS.map((field) => [field, search[field] || undefined]),
  ),
  infoField: search.infoField ?? SESSIONS_SEARCH_DEFAULTS.infoField,
  infoProperty: search.infoProperty || undefined,
  infoText: search.infoText || undefined,
});

/** Compares text filters by value, whether they came from the URL or the inputs. */
export const getTextSearchKey = (search: SessionsSearch) =>
  hashKey([pickTextSearch(search)]);

/** What the server is asked to filter by. */
export const getSearchValues = (
  search: SessionsSearch,
): SessionSearchValuesDto => ({
  ...getActiveSearchFilters(toSearchFilters(search)),
  ...getInfoSearchValues(toInfoFilter(search)),
  ...(search.status && { status: search.status }),
});

/**
 * Changes only when the server would return different sessions, so edits
 * that leave the query as it was (e.g. a blank filter's dropdown) don't count.
 */
export const getQueryFiltersKey = (search: SessionsSearch) =>
  hashKey([getSearchValues(search), search.type]);

/**
 * The search with the patch applied, going back to the first page when the
 * filters the server sees change.
 */
export const mergeSessionsSearch = (
  current: SessionsSearch,
  patch: SessionsSearch,
): SessionsSearch => {
  const next = { ...current, ...patch };

  return getQueryFiltersKey(next) === getQueryFiltersKey(current)
    ? next
    : { ...next, page: undefined };
};
