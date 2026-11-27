import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  Req,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  ParseFilePipeBuilder,
  HttpStatus,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { MediaService } from './media.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RequirePermissions } from '../auth/permissions.decorator';

@Controller('admin/media')
@UseGuards(JwtAuthGuard)
export class MediaController {
  constructor(private readonly mediaService: MediaService) {}

  @Get()
  @RequirePermissions('media.read')
  findAll() {
    return this.mediaService.findAll();
  }

  @Post('upload')
  @RequirePermissions('media.create')
  @UseInterceptors(FileInterceptor('file'))
  async upload(
    @UploadedFile(
      new ParseFilePipeBuilder()
        .addFileTypeValidator({
          fileType: /(jpg|jpeg|png|webp|svg\+xml)$/i,
        })
        .addMaxSizeValidator({
          maxSize: 50 * 1024 * 1024,
        })
        .build({
          errorHttpStatusCode: HttpStatus.UNPROCESSABLE_ENTITY,
        }),
    )
    file: Express.Multer.File,
    @Req() req: any,
  ) {
    try {
      return await this.mediaService.upload(file, req.user.id);
    } catch (err: any) {
      return {
        isDiagnosticError: true,
        message: err.message,
        stack: err.stack,
        cwd: process.cwd(),
        apiRoot: process.env.API_ROOT,
        uploadDir: (this.mediaService as any).uploadDir,
      };
    }
  }

  @Delete(':id')
  @RequirePermissions('media.delete')
  remove(@Param('id') id: string) {
    return this.mediaService.remove(id);
  }
}

