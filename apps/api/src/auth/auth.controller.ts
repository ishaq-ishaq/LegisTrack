import { Body, Controller, Get, Patch, Post, UploadedFile, UseGuards, UseInterceptors } from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import { FileInterceptor } from "@nestjs/platform-express";
import { diskStorage } from "multer";
import { extname } from "node:path";
import { CurrentUser, RequestUser } from "../common/current-user.decorator";
import { uploadDir } from "../common/uploads";
import { AuthService } from "./auth.service";
import { LoginDto, PublicRegisterDto, UpdatePublicProfileDto } from "./dto";

@Controller("auth")
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post("login")
  login(@Body() dto: LoginDto) {
    return this.auth.login(dto);
  }

  @Post("public/register")
  publicRegister(@Body() dto: PublicRegisterDto) {
    return this.auth.publicRegister(dto);
  }

  @Post("public/login")
  publicLogin(@Body() dto: LoginDto) {
    return this.auth.publicLogin(dto);
  }

  @Post("member/login")
  memberLogin(@Body() dto: LoginDto) {
    return this.auth.memberLogin(dto);
  }

  @UseGuards(AuthGuard("jwt"))
  @Get("me")
  me(@CurrentUser() user: RequestUser) {
    return user;
  }

  @UseGuards(AuthGuard("jwt"))
  @Patch("me")
  updateProfile(@CurrentUser() user: RequestUser, @Body() dto: UpdatePublicProfileDto) {
    return this.auth.updateProfile(user.sub, dto);
  }

  @UseGuards(AuthGuard("jwt"))
  @Post("me/photo")
  @UseInterceptors(
    FileInterceptor("photo", {
      storage: diskStorage({
        destination: (_req, _file, cb) => cb(null, uploadDir()),
        filename: (_req, file, cb) => {
          const suffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
          cb(null, `profile-${suffix}${extname(file.originalname)}`);
        }
      }),
      limits: { fileSize: 5 * 1024 * 1024 },
      fileFilter: (_req, file, cb) => {
        const allowed = [".jpg", ".jpeg", ".png", ".webp", ".gif"];
        cb(null, allowed.includes(extname(file.originalname).toLowerCase()));
      }
    })
  )
  uploadPhoto(@CurrentUser() user: RequestUser, @UploadedFile() file: Express.Multer.File) {
    return this.auth.uploadPhoto(user.sub, file);
  }
}
