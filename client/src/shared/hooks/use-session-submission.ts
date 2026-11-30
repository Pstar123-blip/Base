import { type MutationKey, useIsMutating } from '@tanstack/react-query';
import { useRouter } from '@tanstack/react-router';

import { type SessionType } from '@/api/generated/model';
import { SESSION_TYPE_PATHS } from '@/shared/session-type-constants';

/**
 * The state of a session's submission, which can outlive the page that started
 * it: the user may leave while submitting, and a page they come back to must
 * look as they left it.
 */
export const useSessionSubmission = (
  type: SessionType,
  mutationKey: MutationKey,
) => {
  const router = useRouter();
  // Counted by key across the app. A mutation's own `isPending` would be false
  // on a reopened page, allowing edits and a second submit.
  const isSubmitting = useIsMutating({ mutationKey }) > 0;

  // Asks about the page the user is on, which may not be the one that submitted.
  const isPageOpen = () => {
    // Matched by the router, so a trailing slash or different letter case still
    // counts. `location` is the newest one, even if its page is still loading.
    const [, params, route] = router.getMatchedRoutes(
      router.state.location.pathname,
    );

    // `**` holds the rest of a path that only starts with the route's path.
    return route?.fullPath === SESSION_TYPE_PATHS[type] && !params['**'];
  };

  return { isSubmitting, isPageOpen };
};
