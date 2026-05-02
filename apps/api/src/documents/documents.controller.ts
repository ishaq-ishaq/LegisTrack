import { Body, Controller, Post, Query, UploadedFile, UseGuards, UseInterceptors } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { AuthGuard } from "@nestjs/passport";
import { FileInterceptor } from "@nestjs/platform-express";
import { diskStorage } from "multer";
import { extname } from "node:path";
import { CurrentUser, RequestUser } from "../common/current-user.decorator";
import { uploadDir } from "../common/uploads";
import { DocumentsService } from "./documents.service";

@UseGuards(AuthGuard("jwt"))
@Controller("documents")
export class DocumentsController {
  constructor(
    private readonly service: DocumentsService,
    private readonly config: ConfigService
  ) {}

  @Post("upload")
  @UseInterceptors(
    FileInterceptor("file", {
      storage: diskStorage({
        destination: (_req, _file, callback) => {
          callback(null, uploadDir());
        },
        filename: (_req, file, callback) => {
          const suffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
          callback(null, `${suffix}${extname(file.originalname)}`);
        }
      }),
      limits: { fileSize: 25 * 1024 * 1024 }
    })
  )
  upload(
    @UploadedFile() file: Express.Multer.File,
    @Body() body: Record<string, string>,
    @CurrentUser() user: RequestUser,
    @Query("assembly") assembly?: string,
    @Query("assemblyId") assemblyId?: string
  ) {
    return this.service.createFromUpload(file, {
      ...body,
      ...(assembly ? { assembly } : {}),
      ...(assemblyId ? { assemblyId } : {})
    }, user);
  }
}
