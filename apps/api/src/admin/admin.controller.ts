import { BadRequestException, Body, Controller, Delete, Get, Param, Patch, Post, Query, UploadedFile, UseGuards, UseInterceptors } from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import { FileInterceptor } from "@nestjs/platform-express";
import { BillStage, ConstituentMessageStatus, MotionStatus, Role } from "@prisma/client";
import { diskStorage } from "multer";
import { extname } from "node:path";
import { CurrentUser, RequestUser } from "../common/current-user.decorator";
import { Roles } from "../common/roles.decorator";
import { RolesGuard } from "../common/roles.guard";
import { uploadDir } from "../common/uploads";
import { AdminService, AdminResource } from "./admin.service";

const IMAGE_STORAGE = diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir()),
  filename: (_req, file, cb) => cb(null, `img-${Date.now()}-${Math.round(Math.random() * 1e9)}${extname(file.originalname)}`)
});

@UseGuards(AuthGuard("jwt"), RolesGuard)
@Controller("admin")
export class AdminController {
  constructor(private readonly service: AdminService) {}

  @Get("overview")
  overview(@Query("assembly") assembly?: string, @Query("assemblyId") assemblyId?: string) {
    return this.service.overview(assemblyId || assembly);
  }

  @Get("audit-logs")
  @Roles(Role.ADMIN)
  auditLogs() {
    return this.service.auditLogs();
  }

  @Post("upload-image")
  @UseInterceptors(FileInterceptor("file", {
    storage: IMAGE_STORAGE,
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (_req, file, cb) => {
      if (!file.mimetype.startsWith("image/")) {
        return cb(new BadRequestException("Only image files are allowed"), false);
      }
      cb(null, true);
    }
  }))
  uploadImage(@UploadedFile() file: Express.Multer.File) {
    if (!file) throw new BadRequestException("No file uploaded");
    return { url: `/uploads/${file.filename}` };
  }

  @Get("committee-members")
  listCommitteeMembers(
    @Query("memberId") memberId?: string,
    @Query("committeeId") committeeId?: string,
    @Query("assembly") assembly?: string,
    @Query("assemblyId") assemblyId?: string
  ) {
    return this.service.listCommitteeMembers(memberId, committeeId, assemblyId || assembly);
  }

  @Post("committee-members")
  addCommitteeMember(
    @Body() body: { committeeId: string; memberId: string; role?: string },
    @CurrentUser() user: RequestUser,
    @Query("assembly") assembly?: string,
    @Query("assemblyId") assemblyId?: string
  ) {
    return this.service.addCommitteeMember(body, user, assemblyId || assembly);
  }

  @Delete("committee-members/:id")
  @Roles(Role.ADMIN)
  removeCommitteeMember(@Param("id") id: string, @CurrentUser() user: RequestUser) {
    return this.service.removeCommitteeMember(id, user);
  }

  @Get("constituent-messages")
  listConstituentMessages(@Query("status") status?: ConstituentMessageStatus) {
    return this.service.listConstituentMessages(status);
  }

  @Get("constituent-messages/:id")
  getConstituentMessage(@Param("id") id: string) {
    return this.service.getConstituentMessage(id);
  }

  @Patch("constituent-messages/:id")
  updateConstituentMessage(
    @Param("id") id: string,
    @Body() body: { memberId?: string; status?: ConstituentMessageStatus },
    @CurrentUser() user: RequestUser
  ) {
    return this.service.updateConstituentMessage(id, body, user);
  }

  @Post("constituent-messages/:id/replies")
  replyToConstituentMessage(@Param("id") id: string, @Body() body: { body: string }, @CurrentUser() user: RequestUser) {
    return this.service.replyToConstituentMessage(id, body, user);
  }

  @Get("hearing-submissions")
  listHearingSubmissions(@Query("hearingId") hearingId?: string, @Query("status") status?: any) {
    return this.service.listHearingSubmissions(hearingId, status);
  }

  @Patch("hearing-submissions/:id")
  updateHearingSubmission(
    @Param("id") id: string,
    @Body() body: { status?: any; adminNote?: string },
    @CurrentUser() user: RequestUser
  ) {
    return this.service.updateHearingSubmission(id, body, user);
  }

  @Get("member-accounts")
  @Roles(Role.ADMIN)
  listMemberAccounts() {
    return this.service.listMemberAccounts();
  }

  @Post("member-accounts")
  @Roles(Role.ADMIN)
  createMemberAccount(
    @Body() body: { memberId: string; email: string; password: string; isActive?: boolean },
    @CurrentUser() user: RequestUser
  ) {
    return this.service.createMemberAccount(body, user);
  }

  @Patch("member-accounts/:id")
  @Roles(Role.ADMIN)
  updateMemberAccount(
    @Param("id") id: string,
    @Body() body: { email?: string; password?: string; isActive?: boolean },
    @CurrentUser() user: RequestUser
  ) {
    return this.service.updateMemberAccount(id, body, user);
  }

  @Get("public-accounts")
  @Roles(Role.ADMIN)
  listPublicAccounts() {
    return this.service.listPublicAccounts();
  }

  @Patch("public-accounts/:id")
  @Roles(Role.ADMIN)
  updatePublicAccount(
    @Param("id") id: string,
    @Body() body: { isActive?: boolean },
    @CurrentUser() user: RequestUser
  ) {
    return this.service.updatePublicAccount(id, body, user);
  }

  @Delete("public-accounts/:id")
  @Roles(Role.ADMIN)
  deletePublicAccount(@Param("id") id: string, @CurrentUser() user: RequestUser) {
    return this.service.deletePublicAccount(id, user);
  }

  @Post("bills/:id/transition")
  transitionBill(
    @Param("id") id: string,
    @Body() body: { stage: BillStage; note?: string },
    @CurrentUser() user: RequestUser
  ) {
    return this.service.transitionBill(id, body, user);
  }

  @Post("motions/:id/transition")
  transitionMotion(
    @Param("id") id: string,
    @Body() body: { status: MotionStatus; note?: string },
    @CurrentUser() user: RequestUser
  ) {
    return this.service.transitionMotion(id, body, user);
  }

  @Get(":resource")
  list(@Param("resource") resource: AdminResource, @Query("assembly") assembly?: string, @Query("assemblyId") assemblyId?: string) {
    return this.service.list(resource, assemblyId || assembly);
  }

  @Post(":resource")
  create(
    @Param("resource") resource: AdminResource,
    @Body() body: Record<string, unknown>,
    @CurrentUser() user: RequestUser,
    @Query("assembly") assembly?: string,
    @Query("assemblyId") assemblyId?: string
  ) {
    return this.service.create(resource, body, user, assemblyId || assembly);
  }

  @Patch(":resource/:id")
  update(
    @Param("resource") resource: AdminResource,
    @Param("id") id: string,
    @Body() body: Record<string, unknown>,
    @CurrentUser() user: RequestUser,
    @Query("assembly") assembly?: string,
    @Query("assemblyId") assemblyId?: string
  ) {
    return this.service.update(resource, id, body, user, assemblyId || assembly);
  }

  @Delete(":resource/:id")
  @Roles(Role.ADMIN)
  remove(
    @Param("resource") resource: AdminResource,
    @Param("id") id: string,
    @CurrentUser() user: RequestUser,
    @Query("assembly") assembly?: string,
    @Query("assemblyId") assemblyId?: string
  ) {
    return this.service.remove(resource, id, user, assemblyId || assembly);
  }
}
