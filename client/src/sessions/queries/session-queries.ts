import { keepPreviousData } from '@tanstack/react-query';

import {
  getCountSessionsByTypeQueryOptions,
  getCountSessionsQueryOptions,
  getGroupSessionsByTypeQueryOptions,
  getGroupSessionsQueryOptions,
} from '@/api/generated/api';
import type {
  GroupSessionsParams,
  SessionSearchValuesDto,
  SessionType,
} from '@/api/generated/model';

import { mapSessions } from '../utils/map-session';
import { REFETCH_INTERVAL_MS } from './session-queries.consts';

// The type lives in the route, so each variant is its own endpoint.

const POLLING_OPTIONS = {
  placeholderData: keepPreviousData,
  refetchInterval: REFETCH_INTERVAL_MS,
};

export const getSessionsCountOptions = (
  type: SessionType | undefined,
  searchValues: SessionSearchValuesDto,
) =>
  type
    ? getCountSessionsByTypeQueryOptions(type, searchValues, {
        query: POLLING_OPTIONS,
      })
    : getCountSessionsQueryOptions(searchValues, { query: POLLING_OPTIONS });

export const getSessionsPageOptions = (
  type: SessionType | undefined,
  searchValues: SessionSearchValuesDto,
  params: GroupSessionsParams,
) => {
  const query = { ...POLLING_OPTIONS, select: mapSessions };

  return type
    ? getGroupSessionsByTypeQueryOptions(type, searchValues, params, { query })
    : getGroupSessionsQueryOptions(searchValues, params, { query });
};
