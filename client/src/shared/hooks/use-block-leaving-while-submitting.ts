import { useBlocker } from '@tanstack/react-router';

/**
 * Keeps the user from navigating away while a draft is being submitted, so it
 * can't change under the request. It doesn't keep the page mounted: clearing
 * the token (sign-out, an expired session) still unmounts it mid-request. A
 * refresh stays allowed, since drafts are meant to be lost then. The page's own
 * redirect needs `ignoreBlocker`.
 */
export const useBlockLeavingWhileSubmitting = (isSubmitting: boolean) => {
  useBlocker({
    shouldBlockFn: () => isSubmitting,
    enableBeforeUnload: false,
  });
};
