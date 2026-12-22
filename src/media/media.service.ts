import { Injectable } from '@nestjs/common';
import { InjectDisk, StorageDisk } from '@nestjs/storage';
import { randomUUID } from 'node:crypto';
import { extname } from 'node:path';

/** Minimal file shape compatible with Multer uploads (avoids needing @types/multer). */
export interface UploadedImageFile {
  originalname: string;
  mimetype: string;
  buffer: Buffer;
}

@Injectable()
export class MediaService {
  // Inject the default storage disk configured in AppModule (LocalDisk in dev, S3/R2 in prod)
  constructor(@InjectDisk() private readonly disk: StorageDisk) {}

  async uploadImage(folder: 'home' | 'products', file: UploadedImageFile) {
    // 1. Extract the file extension (e.g. ".jpg", ".png") so browsers & CDNs recognize the file type
    const ext = extname(file.originalname).toLowerCase();

    // 2. Build a unique storage key using a UUID so two uploaded files with the same name never overwrite each other
    const key = `${folder}/${randomUUID()}${ext}`;

    // 3. Write the binary buffer to the active disk with its MIME type so browsers render it as an image
    await this.disk.put(key, file.buffer, { contentType: file.mimetype });

    // 4. Return both:
    //    - `key`: store this in PostgreSQL (independent of domain/provider so migrating local -> S3/R2 needs 0 DB changes)
    //    - `url`: full public URL built from `publicUrl` + `key` for immediate frontend display
    return {
      key,
      url: this.disk.url(key),
    };
  }

  /** Build the full public URL for a stored key (e.g. "home/abc.jpg" -> "http://localhost:3000/uploads/home/abc.jpg"). */
  getUrl(key: string): string {
    return this.disk.url(key);
  }

  /** Remove an image from the active disk (safe to call even if the file is already missing). */
  async deleteImage(key: string): Promise<void> {
    await this.disk.delete(key);
  }
}
