import {
  Controller,
  Get,
  Param,
  ParseEnumPipe,
  Query,
  Res,
} from '@nestjs/common';
import { ApiExcludeController } from '@nestjs/swagger';
import type { Response } from 'express';

import {
  IMAGE_HEADERS,
  THUMBNAIL_WIDTH_PARAM,
  THUMBNAIL_WIDTH_VALUES,
  type ThumbnailWidth,
  UPLOADS_URL_PREFIX,
} from './files.constants.js';
import { FilesService } from './files.service.js';
import { ImageNamePipe } from './image-name.pipe.js';

// Serves image files to `<img>` tags; kept out of the spec so no client hook
// is generated for it.
@ApiExcludeController()
@Controller(UPLOADS_URL_PREFIX)
export class FilesController {
  constructor(private readonly files: FilesService) {}

  @Get(':name')
  async getUploadedImage(
    @Param('name', ImageNamePipe) name: string,
    @Query(
      THUMBNAIL_WIDTH_PARAM,
      new ParseEnumPipe(THUMBNAIL_WIDTH_VALUES, { optional: true }),
    )
    width: string | undefined,
    @Res() res: Response,
  ) {
    const file = await this.files.getImage(
      name,
      width === undefined ? undefined : (Number(width) as ThumbnailWidth),
    );

    await new Promise<void>((resolve, reject) =>
      res.sendFile(
        file.name,
        { root: file.root, headers: IMAGE_HEADERS },
        // Once headers are out (e.g. the client disconnected mid-transfer)
        // there is no error response left to send.
        (error?: Error) =>
          error && !res.headersSent ? reject(error) : resolve(),
      ),
    );
  }
}
