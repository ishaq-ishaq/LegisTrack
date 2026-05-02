import { Body, Controller, Get, Param, Post, UseGuards } from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import { CurrentUser, RequestUser } from "../common/current-user.decorator";
import { CreateMessageDto, ReplyMessageDto } from "./dto";
import { MessagesService } from "./messages.service";

@UseGuards(AuthGuard("jwt"))
@Controller("messages")
export class MessagesController {
  constructor(private readonly service: MessagesService) {}

  @Get()
  list(@CurrentUser() user: RequestUser) {
    return this.service.list(user);
  }

  @Post()
  create(@CurrentUser() user: RequestUser, @Body() dto: CreateMessageDto) {
    return this.service.create(user, dto);
  }

  @Get(":id")
  get(@CurrentUser() user: RequestUser, @Param("id") id: string) {
    return this.service.get(user, id);
  }

  @Post(":id/replies")
  reply(@CurrentUser() user: RequestUser, @Param("id") id: string, @Body() dto: ReplyMessageDto) {
    return this.service.reply(user, id, dto);
  }
}
