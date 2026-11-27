import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import * as path from 'path';
import * as fs from 'fs/promises';
import { sanitizeSvg } from '../../common/utils/sanitizer';

@Injectable()
export class MediaService {
  private uploadDir: string;

  constructor(private prisma: PrismaService) {
    this.uploadDir = path.resolve(process.env.API_ROOT || '.', 'uploads');
    fs.mkdir(this.uploadDir, { recursive: true }).catch(() => {});
  }

  async upload(file: Express.Multer.File, userId: string) {
    if (!file) throw new BadRequestException('No file provided');
    const ext = path.extname(file.originalname).toLowerCase();
    const allowedExts = ['.jpg', '.jpeg', '.png', '.webp', '.svg'];
    if (!allowedExts.includes(ext)) {
      throw new BadRequestException('Invalid file extension');
    }
    let buffer = file.buffer;
    if (ext === '.svg' || file.mimetype === 'image/svg+xml') {
      buffer = sanitizeSvg(file.buffer);
    }
    const storageKey = `${Date.now()}-${crypto.randomUUID()}${ext}`;
    const filepath = path.join(this.uploadDir, storageKey);
    await fs.writeFile(filepath, buffer);
    const publicUrl = `/uploads/${storageKey}`;
    return this.prisma.mediaAsset.create({
      data: {
        originalFilename: file.originalname,
        storageKey,
        publicUrl,
        mimeType: file.mimetype,
        sizeBytes: buffer.length,
        createdBy: userId,
      },
    });
  }

  async findAll() {
    return this.prisma.mediaAsset.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  async findById(id: string) {
    return this.prisma.mediaAsset.findUnique({ where: { id } });
  }

  async remove(id: string) {
    const media = await this.findById(id);
    if (!media) throw new BadRequestException('Media not found');
    await fs.unlink(path.join(this.uploadDir, media.storageKey)).catch(() => {});
    return this.prisma.mediaAsset.delete({ where: { id } });
  }
}

