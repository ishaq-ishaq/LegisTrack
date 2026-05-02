import { BadRequestException, Injectable } from "@nestjs/common";
import { PublicationStatus } from "@prisma/client";
import { RequestUser } from "../common/current-user.decorator";
import { PrismaService } from "../prisma/prisma.service";
import { PublicService } from "../public/public.service";

@Injectable()
export class DocumentsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly publicService: PublicService
  ) {}

  async createFromUpload(file: Express.Multer.File, body: Record<string, string>, user: RequestUser) {
    if (!file) {
      throw new BadRequestException("A document file is required");
    }
    if (file.mimetype !== "application/pdf" && !file.originalname.toLowerCase().endsWith(".pdf")) {
      throw new BadRequestException("Only PDF documents can be uploaded");
    }
    const title = (body.title || file.originalname).trim();
    if (title.length < 2 || title.length > 180) {
      throw new BadRequestException("Document title must be between 2 and 180 characters");
    }
    if (body.description && body.description.length > 1000) {
      throw new BadRequestException("Document description must be 1000 characters or fewer");
    }
    if (body.publicationStatus && !Object.values(PublicationStatus).includes(body.publicationStatus as PublicationStatus)) {
      throw new BadRequestException("Publication status is invalid");
    }

    const assembly = await this.resolveAssembly(body.assemblyId || body.assembly);
    await this.assertLinkedRecords(body, assembly.id);

    const document = await this.prisma.document.create({
      data: {
        assemblyId: assembly.id,
        title,
        description: body.description?.trim() || undefined,
        fileName: file.filename,
        originalName: file.originalname,
        mimeType: file.mimetype,
        size: file.size,
        url: `/uploads/${file.filename}`,
        publicationStatus: (body.publicationStatus as PublicationStatus) || PublicationStatus.DRAFT,
        billId: body.billId || undefined,
        motionId: body.motionId || undefined,
        sessionId: body.sessionId || undefined,
        orderPaperId: body.orderPaperId || undefined,
        proceedingId: body.proceedingId || undefined,
        hearingId: body.hearingId || undefined,
        reportId: body.reportId || undefined
      }
    });

    await this.prisma.auditLog.create({
      data: {
        actorId: user.sub,
        action: "UPLOAD",
        entityType: "documents",
        entityId: document.id,
        changes: { title: document.title, originalName: document.originalName }
      }
    });

    this.publicService.bust(
      "documents",
      "home",
      ...(document.billId ? [`bill:${document.billId}`] : []),
      ...(document.motionId ? [`motion:${document.motionId}`] : []),
      ...(document.sessionId ? [`session:${document.sessionId}`] : [])
    );

    return document;
  }

  private async resolveAssembly(selector?: string) {
    if (selector) {
      const assembly = await this.prisma.assembly.findFirst({ where: { OR: [{ id: selector }, { slug: selector }] } });
      if (!assembly) throw new BadRequestException("Assembly not found");
      return assembly;
    }

    const assembly = await this.prisma.assembly.findFirst({ where: { isCurrent: true }, orderBy: { number: "desc" } }) ||
      await this.prisma.assembly.findFirst({ orderBy: { number: "desc" } });
    if (!assembly) throw new BadRequestException("No assembly has been configured");
    return assembly;
  }

  private async assertLinkedRecords(body: Record<string, string>, assemblyId: string) {
    const checks: Array<Promise<unknown>> = [];
    if (body.billId) checks.push(this.prisma.bill.findFirst({ where: { id: body.billId, assemblyId } }));
    if (body.motionId) checks.push(this.prisma.motion.findFirst({ where: { id: body.motionId, assemblyId } }));
    if (body.sessionId) checks.push(this.prisma.plenarySession.findFirst({ where: { id: body.sessionId, assemblyId } }));
    if (body.orderPaperId) checks.push(this.prisma.orderPaper.findFirst({ where: { id: body.orderPaperId, session: { assemblyId } } }));
    if (body.proceedingId) checks.push(this.prisma.proceeding.findFirst({ where: { id: body.proceedingId, session: { assemblyId } } }));
    if (body.hearingId) checks.push(this.prisma.hearing.findFirst({ where: { id: body.hearingId, committee: { assemblyId } } }));
    if (body.reportId) checks.push(this.prisma.committeeReport.findFirst({ where: { id: body.reportId, committee: { assemblyId } } }));
    const results = await Promise.all(checks);
    if (results.some((result) => !result)) {
      throw new BadRequestException("Linked record must belong to the selected assembly");
    }
  }
}
