import { Body, Controller, Get, Param, Patch, Post, UploadedFile, UseGuards, UseInterceptors } from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import { FileInterceptor } from "@nestjs/platform-express";
import { diskStorage } from "multer";
import { extname } from "node:path";
import { CurrentUser, RequestUser } from "../common/current-user.decorator";
import { uploadDir } from "../common/uploads";
import { HearingsService } from "./hearings.service";

@UseGuards(AuthGuard("jwt"))
@Controller()
export class HearingsController {
  constructor(private readonly service: HearingsService) {}

  @Get("hearing-submissions")
  mySubmissions(@CurrentUser() user: RequestUser) {
    return this.service.mySubmissions(user);
  }

  @Get("notifications")
  notifications(@CurrentUser() user: RequestUser) {
    return this.service.notifications(user);
  }

  @Patch("notifications/read")
  markNotificationsRead(@CurrentUser() user: RequestUser) {
    return this.service.markNotificationsRead(user);
  }

  @Post("hearings/:id/submissions")
  @UseInterceptors(FileInterceptor("file", {
    storage: diskStorage({
      destination: (_req, _file, callback) => callback(null, uploadDir()),
      filename: (_req, file, callback) => callback(null, `memo-${Date.now()}-${Math.round(Math.random() * 1e9)}${extname(file.originalname)}`)
    }),
    limits: { fileSize: 25 * 1024 * 1024 }
  }))
  submit(
    @Param("id") id: string,
    @Body() body: Record<string, string>,
    @UploadedFile() file: Express.Multer.File | undefined,
    @CurrentUser() user: RequestUser
  ) {
    return this.service.submit(user, id, body, file);
  }
}
