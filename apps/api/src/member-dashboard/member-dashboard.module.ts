import { Module } from "@nestjs/common";
import { MemberDashboardController } from "./member-dashboard.controller";
import { MemberDashboardService } from "./member-dashboard.service";

@Module({
  controllers: [MemberDashboardController],
  providers: [MemberDashboardService]
})
export class MemberDashboardModule {}
