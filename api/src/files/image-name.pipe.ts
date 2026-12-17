import {
  Injectable,
  NotFoundException,
  type PipeTransform,
} from '@nestjs/common';

import { IMAGE_NAME_PATTERN } from './files.constants.js';

// Only plain image file names get through, which also rules out path traversal.
@Injectable()
export class ImageNamePipe implements PipeTransform<string, string> {
  transform(value: string): string {
    if (!IMAGE_NAME_PATTERN.test(value)) {
      throw new NotFoundException();
    }

    return value;
  }
}
