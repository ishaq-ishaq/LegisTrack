import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";
import { HearingRegistrationStatus, NotificationType, PublicationStatus } from "@prisma/client";
import { RequestUser } from "../common/current-user.decorator";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class HearingsService {
  constructor(private readonly prisma: PrismaService) {}

  private assertPublic(user: RequestUser) {
    if (user.role !== "PUBLIC") throw new ForbiddenException("Public account required");
  }

  async mySubmissions(user: RequestUser) {
    this.assertPublic(user);
    return this.prisma.hearingSubmission.findMany({
      where: { accountId: user.sub },
      include: {
        hearing: {
          select: {
            id: true,
            title: true,
            startsAt: true,
            status: true,
            committee: { select: { id: true, name: true } },
            bill: { select: { id: true, billNo: true, title: true } },
            motion: { select: { id: true, reference: true, title: true } }
          }
        },
        document: { select: { id: true, title: true, originalName: true, url: true } }
      },
      orderBy: { createdAt: "desc" }
    });
  }

  async notifications(user: RequestUser) {
    this.assertPublic(user);
    return this.prisma.publicNotification.findMany({
      where: { accountId: user.sub },
      orderBy: { createdAt: "desc" },
      take: 50
    });
  }

  async markNotificationsRead(user: RequestUser) {
    this.assertPublic(user);
    await this.prisma.publicNotification.updateMany({
      where: { accountId: user.sub, readAt: null },
      data: { readAt: new Date() }
    });
    return { ok: true };
  }

  async submit(user: RequestUser, hearingId: string, body: Record<string, string>, file?: Express.Multer.File) {
    this.assertPublic(user);
    const hearing = await this.prisma.hearing.findFirst({
      where: { id: hearingId, publicationStatus: PublicationStatus.PUBLISHED },
      include: { committee: { select: { assemblyId: true } } }
    });
    if (!hearing) throw new NotFoundException("Hearing not found");
    if (hearing.registrationStatus !== HearingRegistrationStatus.OPEN) {
      throw new BadRequestException("Submissions are closed for this hearing");
    }
    if (hearing.submissionDeadline && hearing.submissionDeadline.getTime() < Date.now()) {
      throw new BadRequestException("The submission deadline has passed");
    }
    const subject = body.subject?.trim() || "";
    const memorandum = body.body?.trim() || "";
    const submitterName = body.submitterName?.trim() || "";
    const email = body.email?.trim() || "";
    const phone = body.phone?.trim() || "";
    const organization = body.organization?.trim() || "";
    if (!subject || !memorandum) {
      throw new BadRequestException("Subject and memorandum body are required");
    }
    if (subject.length < 3 || subject.length > 160) throw new BadRequestException("Subject must be between 3 and 160 characters");
    if (memorandum.length < 20 || memorandum.length > 10_000) throw new BadRequestException("Memorandum must be between 20 and 10000 characters");
    if (submitterName && submitterName.length > 120) throw new BadRequestException("Submitter name must be 120 characters or fewer");
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new BadRequestException("Enter a valid email address");
    if (phone && phone.length > 40) throw new BadRequestException("Phone must be 40 characters or fewer");
    if (organization && organization.length > 160) throw new BadRequestException("Organization must be 160 characters or fewer");
    if (file && file.mimetype !== "application/pdf" && !file.originalname.toLowerCase().endsWith(".pdf")) {
      throw new BadRequestException("Only PDF memoranda can be uploaded");
    }

    const account = await this.prisma.publicAccount.findUnique({ where: { id: user.sub } });
    if (!account || !account.isActive) throw new ForbiddenException("Public account is inactive");

    const document = file
      ? await this.prisma.document.create({
          data: {
            assemblyId: hearing.assemblyId,
            hearingId: hearing.id,
            title: body.documentTitle?.trim() || file.originalname,
            description: "Public hearing memorandum",
            fileName: file.filename,
            originalName: file.originalname,
            mimeType: file.mimetype,
            size: file.size,
            url: `/uploads/${file.filename}`,
            publicationStatus: PublicationStatus.DRAFT
          }
        })
      : null;

    return this.prisma.hearingSubmission.create({
      data: {
        hearingId,
        accountId: user.sub,
        submitterName: submitterName || account.name,
        email: email || account.email,
        phone: phone || undefined,
        organization: organization || undefined,
        subject,
        body: memorandum,
        documentId: document?.id
      },
      include: {
        hearing: { select: { id: true, title: true, startsAt: true, committee: { select: { name: true } } } },
        document: { select: { id: true, title: true, originalName: true, url: true } }
      }
    });
  }

  async notifySubmitter(submissionId: string, status: string) {
    const submission = await this.prisma.hearingSubmission.findUnique({
      where: { id: submissionId },
      include: { hearing: { select: { title: true } } }
    });
    if (!submission) return;
    await this.prisma.publicNotification.create({
      data: {
        accountId: submission.accountId,
        type: NotificationType.HEARING_SUBMISSION_REVIEWED,
        title: "Public hearing submission reviewed",
        body: `Your memorandum for "${submission.hearing.title}" is now ${status.toLowerCase()}.`,
        url: "/account"
      }
    });
  }
}
