import { useEffect, useState } from 'react';

import { type SessionType } from '@/api/generated/model';

/**
 * Unfinished sessions, one per session type. Module memory survives moving
 * between pages but not a refresh, and keeps files out of the app store.
 * Sign-out and disconnection are deliberately not handled: they keep drafts.
 */
const drafts = new Map<SessionType, object>();

/**
 * State that is restored when the page of `type` is opened again. It needs no
 * subscriptions: only the open page edits its draft, and a submission that
 * outlived its page leaves that page before deleting it.
 */
export const useDraft = <T extends object>(
  type: SessionType,
  emptyDraft: T,
) => {
  const [draft, setDraft] = useState(
    () => (drafts.get(type) as T | undefined) ?? emptyDraft,
  );

  useEffect(() => {
    drafts.set(type, draft);
  }, [type, draft]);

  const updateDraft = (changes: Partial<T>) =>
    setDraft((current) => ({ ...current, ...changes }));
  const resetDraft = () => setDraft(emptyDraft);

  /**
   * Forgets the saved draft, e.g. once its session was created. Unlike
   * `resetDraft`, an open page keeps showing its state.
   */
  const deleteDraft = () => {
    drafts.delete(type);
  };

  return { draft, updateDraft, resetDraft, deleteDraft };
};
