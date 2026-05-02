import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { ServeStaticModule } from "@nestjs/serve-static";
import { AdminModule } from "./admin/admin.module";
import { AuthModule } from "./auth/auth.module";
import { uploadDir } from "./common/uploads";
import { DocumentsModule } from "./documents/documents.module";
import { HearingsModule } from "./hearings/hearings.module";
import { ConstituencyModule } from "./constituency/constituency.module";
import { MemberDashboardModule } from "./member-dashboard/member-dashboard.module";
import { MessagesModule } from "./messages/messages.module";
import { PrismaModule } from "./prisma/prisma.module";
import { PublicModule } from "./public/public.module";
import { SubscriptionsModule } from "./subscriptions/subscriptions.module";

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ServeStaticModule.forRoot({
      rootPath: uploadDir(),
      serveRoot: "/uploads"
    }),
    PrismaModule,
    AuthModule,
    PublicModule,
    AdminModule,
    DocumentsModule,
    HearingsModule,
    SubscriptionsModule,
    ConstituencyModule,
    MessagesModule,
    MemberDashboardModule
  ]
})
export class AppModule {}
