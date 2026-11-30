import { type StepsLabels } from '@/shared/components/steps/types';

import { type EvaluationDraft } from './types';

export const EVALUATION_STEPS = {
  upload: { id: 'upload', label: 'Upload' },
  summary: { id: 'summary', label: 'Summary' },
} as const;

export const EMPTY_EVALUATION_DRAFT: EvaluationDraft = {
  step: 0,
  images: [],
};

export const getPartialFailureMessage = (failed: number, total: number) =>
  `${failed} of ${total} sessions couldn't be created.`;

export const EVALUATION_STEPS_LABELS: Partial<StepsLabels> = {
  finish: 'Evaluate',
};
