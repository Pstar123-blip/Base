import { randomUUID } from 'node:crypto';
import { mkdir, rename, rm, stat } from 'node:fs/promises';
import { join } from 'node:path';

import { Injectable } from '@nestjs/common';
import sharp from 'sharp';

import {
  THUMBNAIL_WIDTHS,
  THUMBNAILS_DIR,
  type ThumbnailWidth,
} from './files.constants.js';

export interface StoredFile {
  root: string;
  name: string;
}

const thumbnailOf = (
  { root, name }: StoredFile,
  width: ThumbnailWidth,
): StoredFile => ({ root: join(root, THUMBNAILS_DIR, String(width)), name });

@Injectable()
export class FilesRepository {
  async exists({ root, name }: StoredFile): Promise<boolean> {
    return stat(join(root, name)).then(
      (stats) => stats.isFile(),
      () => false,
    );
  }

  async getOrCreateThumbnail(
    original: StoredFile,
    width: ThumbnailWidth,
  ): Promise<StoredFile> {
    const thumbnail = thumbnailOf(original, width);

    if (await this.exists(thumbnail)) {
      return thumbnail;
    }

    await mkdir(thumbnail.root, { recursive: true });

    // Written aside and renamed into place, so a concurrent request never
    // reads a half-written file. The extension stays last: sharp picks the
    // output format from it.
    const temporary = join(thumbnail.root, `${randomUUID()}.${thumbnail.name}`);

    try {
      await sharp(join(original.root, original.name), { animated: true })
        .autoOrient()
        .resize({ width, withoutEnlargement: true })
        .toFile(temporary);
      await rename(temporary, join(thumbnail.root, thumbnail.name));
    } finally {
      await rm(temporary, { force: true });
    }

    return thumbnail;
  }

  // Removes the file along with any thumbnails made from it.
  async delete(file: StoredFile) {
    const copies = THUMBNAIL_WIDTHS.map((width) => thumbnailOf(file, width));

    await Promise.all(
      [file, ...copies].map(({ root, name }) =>
        rm(join(root, name), { force: true }),
      ),
    );
  }
}
