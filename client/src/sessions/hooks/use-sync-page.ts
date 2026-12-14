import { useEffect, useEffectEvent } from 'react';

import { FIRST_URL_PAGE } from '../consts';
import type { SessionsSearchUpdater } from '../types';

// Keep the URL's page in step with the one shown, so a later change in the
// total can't bring the table back to a page the user has left.
export const useSyncPage = (
  page: number,
  requestedPage: number,
  updateSearch: SessionsSearchUpdater,
) => {
  const syncPage = useEffectEvent(() =>
    updateSearch({ page: page + FIRST_URL_PAGE }),
  );

  useEffect(() => {
    if (page !== requestedPage) {
      syncPage();
    }
  }, [page, requestedPage]);
};
