import { useNavigate } from '@tanstack/react-router';
import { enqueueSnackbar } from 'notistack';

import {
  getCreateEvaluationSessionMutationKey,
  useCreateEvaluationSession,
} from '@/api/generated/api';
import { SessionType } from '@/api/generated/model';
import { SESSION_IDS_PARAM } from '@/results/consts';
import { EVALUATION_RESULTS_ROUTE_PATH } from '@/sessions/consts';
import { PageLayout } from '@/shared/components/page-layout/page-layout';
import { Steps } from '@/shared/components/steps/steps';
import type { StepItem } from '@/shared/components/steps/types';
import {
  MAX_CONCURRENT_UPLOADS,
  UPLOAD_REQUEST_TIMEOUT_MS,
} from '@/shared/constants';
import { useDraft } from '@/shared/hooks/use-draft';
import { useSessionOwner } from '@/shared/hooks/use-session-owner';
import { useSessionSubmission } from '@/shared/hooks/use-session-submission';
import { SESSION_TYPE_LABELS } from '@/shared/session-type-constants';
import { mapWithConcurrency } from '@/shared/utils/map-with-concurrency';

import { EvaluationSummaryStep } from '../components/summary-step/summary-step';
import { UploadStep } from '../components/upload-step/upload-step';
import {
  EMPTY_EVALUATION_DRAFT,
  EVALUATION_STEPS,
  EVALUATION_STEPS_LABELS,
  getPartialFailureMessage,
} from '../consts';

export const EvaluationPage = () => {
  // Held in a draft, not in the step, so it survives moving between steps and pages.
  const {
    draft: { step, images },
    updateDraft,
    resetDraft,
    deleteDraft,
  } = useDraft(SessionType.evaluation, EMPTY_EVALUATION_DRAFT);
  const owner = useSessionOwner();
  const navigate = useNavigate();
  const { mutateAsync } = useCreateEvaluationSession({
    request: { timeout: UPLOAD_REQUEST_TIMEOUT_MS },
  });
  // Covers the whole batch: the next upload starts as soon as one settles.
  const { isSubmitting, isPageOpen } = useSessionSubmission(
    SessionType.evaluation,
    getCreateEvaluationSessionMutationKey(),
  );

  // A session evaluates a single image, so each image gets its own session.
  // Each failure is reported by the query client; the sessions that were
  // created still open in the compare view, with a summary of what failed.
  const finish = async () => {
    // Also blocks a second click while the first batch is out.
    if (!owner || isSubmitting) {
      return;
    }

    const results = await mapWithConcurrency(
      images,
      MAX_CONCURRENT_UPLOADS,
      (image) =>
        mutateAsync({
          data: { session_owner: owner, variationa_file: image },
        }),
    );
    const ids = results.flatMap((result) =>
      result.status === 'fulfilled' ? [result.value.session_id] : [],
    );
    const failed = results.length - ids.length;

    if (failed > 0) {
      enqueueSnackbar(getPartialFailureMessage(failed, results.length), {
        variant: 'warning',
      });
    }

    if (ids.length > 0) {
      // The batch can outlive the page; don't pull the user back if they're away.
      if (isPageOpen()) {
        await navigate({
          to: EVALUATION_RESULTS_ROUTE_PATH,
          search: { [SESSION_IDS_PARAM]: ids },
        });
      }

      // `navigate` is assumed to succeed.
      deleteDraft();
    }
  };

  const hasDraft = step > 0 || images.length > 0;

  const steps: StepItem[] = [
    {
      ...EVALUATION_STEPS.upload,
      content: (
        <UploadStep
          images={images}
          onImagesChange={(value) => updateDraft({ images: value })}
        />
      ),
      isComplete: images.length > 0,
    },
    {
      ...EVALUATION_STEPS.summary,
      content: <EvaluationSummaryStep images={images} />,
      isComplete: !!owner,
    },
  ];

  return (
    <PageLayout title={SESSION_TYPE_LABELS.evaluation}>
      <Steps
        steps={steps}
        activeStep={step}
        onStepChange={(value) => updateDraft({ step: value })}
        onFinish={finish}
        onCancel={resetDraft}
        canCancel={hasDraft}
        isFinishing={isSubmitting}
        labels={EVALUATION_STEPS_LABELS}
      />
    </PageLayout>
  );
};
