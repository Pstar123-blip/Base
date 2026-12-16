import { randomUUID } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { basename, join, resolve } from 'node:path';

import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
  UnsupportedMediaTypeException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import { ENV_KEYS } from '../envKeys.constants.js';
import {
  DEFAULT_UPLOADS_DIR,
  IMAGE_EXTENSIONS,
  type ImageType,
  type ThumbnailWidth,
  UPLOADS_URL_PREFIX,
} from './files.constants.js';
import { FilesRepository, type StoredFile } from './files.repository.js';
import { detectImageType } from './image-type.js';

export interface UploadedImage {
  buffer: Buffer;
}

export interface ImageUpload {
  field: string;
  file: UploadedImage | undefined;
  allowed: readonly ImageType[];
}

@Injectable()
export class FilesService {
  readonly uploadsDir: string;

  private readonly logger = new Logger(FilesService.name);

  private readonly publicUrl: string;

  constructor(
    config: ConfigService,
    private readonly files: FilesRepository,
  ) {
    this.uploadsDir = resolve(
      config.get<string>(ENV_KEYS.UPLOADS_DIR) ?? DEFAULT_UPLOADS_DIR,
    );
    this.publicUrl = (
      config.get<string>(ENV_KEYS.API_PUBLIC_URL) ??
      `http://localhost:${config.getOrThrow<number>(ENV_KEYS.PORT)}`
    ).replace(/\/$/, '');
  }

  // Validates every upload before writing any, so a bad second file doesn't
  // leave the first one orphaned on disk. Returns the public URLs in order.
  async saveImages(uploads: ImageUpload[]): Promise<string[]> {
    const checked = uploads.map(({ field, file, allowed }) => {
      if (!file?.buffer.length) {
        throw new BadRequestException(`${field} is required`);
      }

      const type = detectImageType(file.buffer);

      if (!type || !allowed.includes(type)) {
        throw new UnsupportedMediaTypeException(
          `${field} must be an image of type: ${allowed.join(', ')}`,
        );
      }

      return { file, type };
    });

    await mkdir(this.uploadsDir, { recursive: true });

    return Promise.all(
      checked.map(async ({ file, type }) => {
        const name = `${randomUUID()}.${IMAGE_EXTENSIONS[type]}`;
        await writeFile(join(this.uploadsDir, name), file.buffer);

        return `${this.publicUrl}/${UPLOADS_URL_PREFIX}/${name}`;
      }),
    );
  }

  // Resolves the file to serve for an uploaded image: the image itself, or a
  // resized copy of it when a width is requested.
  async getImage(name: string, width?: ThumbnailWidth): Promise<StoredFile> {
    const original = { root: this.uploadsDir, name };

    if (!(await this.files.exists(original))) {
      throw new NotFoundException();
    }

    if (width === undefined) {
      return original;
    }

    try {
      return await this.files.getOrCreateThumbnail(original, width);
    } catch (error) {
      // A full-size image is better than a broken one.
      this.logger.warn(
        `Could not create a ${width}px thumbnail of ${name}: ${String(error)}`,
      );

      return original;
    }
  }

  // Best-effort cleanup for files whose session could not be created.
  async deleteByUrls(urls: string[]) {
    await Promise.all(
      urls.map((url) =>
        this.files.delete({ root: this.uploadsDir, name: basename(url) }),
      ),
    );
  }
}
