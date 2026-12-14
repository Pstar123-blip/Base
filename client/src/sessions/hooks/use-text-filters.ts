import { useEffect, useEffectEvent, useState } from 'react';

import { useDebouncedValue } from '@/shared/hooks/use-debounced-value';

import type {
  InfoFilter,
  SessionSearchFilters,
  SessionsSearch,
  SessionsSearchUpdater,
} from '../types';
import {
  getTextSearchKey,
  pickTextSearch,
  toInfoFilter,
  toSearchFilters,
} from '../utils/sessions-search';
import { SEARCH_DEBOUNCE_MS } from './use-text-filters.consts';

// The column text filters and the info filter bar. They keep local state, so
// typing stays instant while the URL follows after the debounce. The info
// filter's dropdowns wait with its text, so old text is never sent against a
// newly picked target.
export const useTextFilters = (
  search: SessionsSearch,
  updateSearch: SessionsSearchUpdater,
) => {
  const [inputs, setInputs] = useState(() => pickTextSearch(search));
  const debounced = useDebouncedValue(inputs, SEARCH_DEBOUNCE_MS);
  const urlKey = getTextSearchKey(search);
  const debouncedKey = getTextSearchKey(debounced);

  // The URL can change without the inputs, e.g. through the nav's Sessions
  // link. Then the inputs take its values. The debounced write below lands
  // here too, but matches what was typed, so it leaves the inputs alone.
  const [seenUrlKey, setSeenUrlKey] = useState(urlKey);

  if (seenUrlKey !== urlKey) {
    setSeenUrlKey(urlKey);

    if (urlKey !== debouncedKey) {
      setInputs(pickTextSearch(search));
    }
  }

  // An effect event, so a URL change alone doesn't write stale input back.
  const writeTextSearch = useEffectEvent(() => {
    if (debouncedKey !== urlKey) {
      updateSearch(pickTextSearch(debounced));
    }
  });

  // Keyed on the value itself, not its key, so text typed again right after a
  // reset is still written.
  useEffect(() => writeTextSearch(), [debounced]);

  const changeSearchFilters = (patch: SessionSearchFilters) =>
    setInputs((current) => ({ ...current, ...patch }));

  const setInfoFilter = ({ field, property, text }: InfoFilter) =>
    setInputs((current) => ({
      ...current,
      infoField: field,
      infoProperty: property,
      infoText: text,
    }));

  return {
    /** What was typed so far, even if the URL doesn't have it yet. */
    textSearch: pickTextSearch(inputs),
    searchFilters: toSearchFilters(inputs),
    changeSearchFilters,
    infoFilter: toInfoFilter(inputs),
    setInfoFilter,
  };
};
