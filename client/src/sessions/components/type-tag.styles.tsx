import { Chip } from '@mui/material';
import { styled } from '@mui/material/styles';

import type { SessionType } from '@/api/generated/model';

import { TAG_FONT_SIZE } from '../consts';
import {
  TYPE_TAG_BORDER_ALPHA,
  TYPE_TAG_FILL_ALPHA,
  TYPE_TAG_FONT_WEIGHT,
} from './type-tag.consts';

export const TypeChip = styled(Chip, {
  shouldForwardProp: (prop) => prop !== 'type',
})<{ type: SessionType }>(({ theme, type }) => {
  const accent = (theme.vars ?? theme).palette.sessionType[type];

  return {
    color: accent,
    backgroundColor: theme.alpha(accent, TYPE_TAG_FILL_ALPHA),
    border: `1px solid ${theme.alpha(accent, TYPE_TAG_BORDER_ALPHA)}`,
    fontSize: TAG_FONT_SIZE,
    fontWeight: TYPE_TAG_FONT_WEIGHT,
  };
});
