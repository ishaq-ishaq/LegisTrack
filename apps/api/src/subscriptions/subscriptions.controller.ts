import { Controller, Delete, Get, Param, Post, UseGuards } from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import { CurrentUser, RequestUser } from "../common/current-user.decorator";
import { SubscriptionsService } from "./subscriptions.service";

@UseGuards(AuthGuard("jwt"))
@Controller("subscriptions")
export class SubscriptionsController {
  constructor(private readonly service: SubscriptionsService) {}

  @Get()
  list(@CurrentUser() user: RequestUser) {
    return this.service.list(user);
  }

  @Get("types")
  types(@CurrentUser() user: RequestUser) {
    return this.service.types(user);
  }

  @Get("bills/:billId")
  status(@CurrentUser() user: RequestUser, @Param("billId") billId: string) {
    return this.service.status(user, billId);
  }

  @Post("bills/:billId")
  follow(@CurrentUser() user: RequestUser, @Param("billId") billId: string) {
    return this.service.follow(user, billId);
  }

  @Delete("bills/:billId")
  unfollow(@CurrentUser() user: RequestUser, @Param("billId") billId: string) {
    return this.service.unfollow(user, billId);
  }

  @Post("committees/:committeeId")
  followCommittee(@CurrentUser() user: RequestUser, @Param("committeeId") committeeId: string) {
    return this.service.followCommittee(user, committeeId);
  }

  @Delete("committees/:committeeId")
  unfollowCommittee(@CurrentUser() user: RequestUser, @Param("committeeId") committeeId: string) {
    return this.service.unfollowCommittee(user, committeeId);
  }

  @Post("members/:memberId")
  followMember(@CurrentUser() user: RequestUser, @Param("memberId") memberId: string) {
    return this.service.followMember(user, memberId);
  }

  @Delete("members/:memberId")
  unfollowMember(@CurrentUser() user: RequestUser, @Param("memberId") memberId: string) {
    return this.service.unfollowMember(user, memberId);
  }
}
