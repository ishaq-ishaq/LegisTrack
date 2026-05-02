import { Body, Controller, Get, Post, UseGuards } from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import { CurrentUser, RequestUser } from "../common/current-user.decorator";
import { AuthService } from "./auth.service";
import { LoginDto, PublicRegisterDto } from "./dto";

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
}
