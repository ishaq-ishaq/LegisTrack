import { Module } from "@nestjs/common";
import { ConstituencyModule } from "../constituency/constituency.module";
import { MessagesController } from "./messages.controller";
import { MessagesService } from "./messages.service";

@Module({
  imports: [ConstituencyModule],
  controllers: [MessagesController],
  providers: [MessagesService]
})
export class MessagesModule {}
