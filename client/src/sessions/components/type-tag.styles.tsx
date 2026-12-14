import { Chip } from '@mui/material';
import { styled } from '@mui/material/styles';

import type { SessionType } from '@/api/generated/model';

import { TAG_FONT_SIZE } from '../consts';
import {
  TYPE_TAG_BORDER_ALPHA,
  TYPE_TAG_FILL_ALPHA,
  TYPE_TAG_FONT_WEIGHT,
} from './type-tag.consts';

// `theme.alpha` needs a `*Channel` CSS variable, which MUI only generates for
// its built-in palette colors, so custom palette colors are mixed instead.
const withOpacity = (color: string, opacity: number) =>
  `color-mix(in srgb, ${color} ${opacity * 100}%, transparent)`;

export const TypeChip = styled(Chip, {
  shouldForwardProp: (prop) => prop !== 'type',
})<{ type: SessionType }>(({ theme, type }) => {
  const accent = (theme.vars ?? theme).palette.sessionType[type];

  return {
    color: accent,
    backgroundColor: withOpacity(accent, TYPE_TAG_FILL_ALPHA),
    border: `1px solid ${withOpacity(accent, TYPE_TAG_BORDER_ALPHA)}`,
    fontSize: TAG_FONT_SIZE,
    fontWeight: TYPE_TAG_FONT_WEIGHT,
  };
});
