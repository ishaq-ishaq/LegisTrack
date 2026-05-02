import { Module } from "@nestjs/common";
import { AdminController } from "./admin.controller";
import { AdminService } from "./admin.service";
import { PublicModule } from "../public/public.module";

@Module({
  imports: [PublicModule],
  controllers: [AdminController],
  providers: [AdminService]
})
export class AdminModule {}
