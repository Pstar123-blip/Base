import { Typography } from '@mui/material';

import { formatPercent } from '../utils/format';
import { ProgressBar, ProgressCellRoot } from './progress-cell.styles';

/** `value` is in percents, from 0 to 100. */
export const ProgressCell = ({ value }: { value?: number | null }) => {
  if (value === null || value === undefined) {
    return null;
  }

  return (
    <ProgressCellRoot>
      <ProgressBar variant="determinate" value={value} />
      <Typography variant="body2">{formatPercent(value)}</Typography>
    </ProgressCellRoot>
  );
};
