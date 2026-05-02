import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import { ConstituentMessageStatus } from "@prisma/client";
import { CurrentUser, RequestUser } from "../common/current-user.decorator";
import { MemberReplyDto, UpdateMessageStatusDto } from "./dto";
import { MemberDashboardService } from "./member-dashboard.service";

@UseGuards(AuthGuard("jwt"))
@Controller("member-dashboard")
export class MemberDashboardController {
  constructor(private readonly service: MemberDashboardService) {}

  @Get("overview")
  overview(@CurrentUser() user: RequestUser) {
    return this.service.overview(user);
  }

  @Get("messages")
  list(@CurrentUser() user: RequestUser, @Query("status") status?: ConstituentMessageStatus) {
    return this.service.list(user, status);
  }

  @Get("bills")
  bills(@CurrentUser() user: RequestUser) {
    return this.service.bills(user);
  }

  @Get("motions")
  motions(@CurrentUser() user: RequestUser) {
    return this.service.motions(user);
  }

  @Get("committees")
  committees(@CurrentUser() user: RequestUser) {
    return this.service.committees(user);
  }

  @Get("messages/:id")
  get(@CurrentUser() user: RequestUser, @Param("id") id: string) {
    return this.service.get(user, id);
  }

  @Post("messages/:id/replies")
  reply(@CurrentUser() user: RequestUser, @Param("id") id: string, @Body() dto: MemberReplyDto) {
    return this.service.reply(user, id, dto);
  }

  @Patch("messages/:id/status")
  status(@CurrentUser() user: RequestUser, @Param("id") id: string, @Body() dto: UpdateMessageStatusDto) {
    return this.service.updateStatus(user, id, dto);
  }
}
