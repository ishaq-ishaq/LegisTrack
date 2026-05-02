import { BadRequestException, Injectable } from "@nestjs/common";
import {
  BillStage,
  ConstituentMessageStatus,
  HearingRegistrationStatus,
  HearingStatus,
  HearingSubmissionStatus,
  HearingType,
  MessageAuthorType,
  MotionStatus,
  NotificationType,
  PlenarySessionStatus,
  PublicationStatus,
  Role
} from "@prisma/client";
import { hash } from "bcryptjs";
import { RequestUser } from "../common/current-user.decorator";
import { PrismaService } from "../prisma/prisma.service";
import { PublicService } from "../public/public.service";
import { assertBillTransition, assertMotionTransition, normalizeMotionStatus } from "./lifecycle";

export type AdminResource =
  | "users" | "members" | "bills" | "motions" | "committees" | "sessions" | "documents"
  | "hearings" | "parties" | "constituencies" | "houseRoles" | "assemblies";

const resourceMap: Record<AdminResource, string> = {
  users:          "user",
  members:        "member",
  bills:          "bill",
  motions:        "motion",
  committees:     "committee",
  sessions:       "plenarySession",
  documents:      "document",
  hearings:        "hearing",
  parties:        "party",
  constituencies: "constituency",
  houseRoles:     "houseRole",
  assemblies:     "assembly",
};

const PUBLIC_CACHE_KEYS: Partial<Record<AdminResource, string[]>> = {
  members:    ["members", "home", "search", "suggest"],
  bills:      ["bills", "home", "search", "suggest"],
  motions:    ["motions", "home", "search", "suggest"],
  committees: ["committees", "home", "search", "suggest"],
  sessions:   ["sessions", "calendar", "search", "suggest"],
  documents:  ["documents", "search", "suggest"],
  hearings:    ["hearings", "committees", "bills", "motions", "search", "suggest"],
  parties:    ["parties"],
  assemblies: ["assemblies", "assembly", "home", "members", "bills", "motions", "committees", "sessions", "documents", "search", "suggest"],
};

const scopedResources = new Set<AdminResource>(["members", "bills", "motions", "committees", "sessions", "documents", "hearings"]);
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const HEX_RE = /^#[0-9a-f]{6}$/i;

@Injectable()
export class AdminService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly publicService: PublicService
  ) {}

  async overview(assemblySelector?: string) {
    const assembly = await this.resolveAssembly(assemblySelector);
    const scoped = { assemblyId: assembly.id };
    const [bills, motions, members, committees, sessions, documents, hearings, draftBills] = await Promise.all([
      this.prisma.bill.count({ where: scoped }),
      this.prisma.motion.count({ where: scoped }),
      this.prisma.member.count({ where: scoped }),
      this.prisma.committee.count({ where: scoped }),
      this.prisma.plenarySession.count({ where: scoped }),
      this.prisma.document.count({ where: scoped }),
      this.prisma.hearing.count({ where: scoped }),
      this.prisma.bill.count({ where: { ...scoped, publicationStatus: PublicationStatus.DRAFT } })
    ]);

    return { assembly, bills, motions, members, committees, sessions, documents, hearings, draftBills };
  }

  auditLogs() {
    return this.prisma.auditLog.findMany({
      include: { actor: { select: { id: true, name: true, email: true, role: true } } },
      orderBy: { createdAt: "desc" },
      take: 100
    });
  }

  async list(resource: AdminResource, assemblySelector?: string) {
    const delegate = this.delegate(resource);
    const assembly = scopedResources.has(resource) ? await this.resolveAssembly(assemblySelector) : null;
    const sponsorSelect = { select: { id: true, fullName: true, title: true } };
    const includeMap: Partial<Record<AdminResource, unknown>> = {
      bills: { sponsor: sponsorSelect },
      motions: { sponsor: sponsorSelect, histories: { orderBy: { actionAt: "asc" } } },
      members: { assembly: { select: { id: true, name: true, slug: true, number: true } } },
      committees: { assembly: { select: { id: true, name: true, slug: true, number: true } } },
      sessions: {
        assembly: { select: { id: true, name: true, slug: true, number: true } },
        relatedBills: { include: { bill: { select: { id: true, billNo: true, title: true, stage: true } } }, orderBy: { createdAt: "asc" } },
        relatedMotions: { include: { motion: { select: { id: true, reference: true, title: true, status: true } } }, orderBy: { createdAt: "asc" } }
      },
      documents: {
        assembly: { select: { id: true, name: true, slug: true, number: true } },
        bill: { select: { id: true, billNo: true, title: true } },
        motion: { select: { id: true, reference: true } }
      },
      hearings: {
        assembly: { select: { id: true, name: true, slug: true, number: true } },
        committee: { select: { id: true, name: true } },
        bill: { select: { id: true, billNo: true, title: true } },
        motion: { select: { id: true, reference: true, title: true } },
        _count: { select: { submissions: true, documents: true } }
      }
    };
    const include = includeMap[resource];
    return delegate.findMany({
      ...(assembly ? { where: { assemblyId: assembly.id } } : {}),
      orderBy: resource === "assemblies" ? { number: "desc" } : { updatedAt: "desc" },
      ...(include ? { include } : {})
    });
  }

  async create(resource: AdminResource, body: Record<string, unknown>, user: RequestUser, assemblySelector?: string) {
    this.assertResource(resource);
    const assembly = scopedResources.has(resource) ? await this.resolveAssembly(assemblySelector) : null;
    const data = await this.normalize(resource, body, false, assembly?.id);
    await this.assertScopedRelations(resource, data, assembly?.id);
    const created = resource === "assemblies"
      ? await this.createAssembly(data)
      : await this.delegate(resource).create({ data });
    if (resource === "committees") {
      await this.syncCommitteeChair(created.id, data.chairId);
    }
    if (resource === "hearings" && data.publicationStatus === PublicationStatus.PUBLISHED) {
      await this.notifyHearingAudience(created.id);
    }
    await this.audit(user, "CREATE", resource, created.id, data);
    this.publicService.bust(...(PUBLIC_CACHE_KEYS[resource] ?? []));

    if (resource === "bills" && data.stage) {
      await this.prisma.billStageHistory.create({
        data: {
          billId: created.id,
          stage: data.stage as BillStage,
          note: "Initial stage"
        }
      });
    }

    if (resource === "motions" && data.status) {
      await this.prisma.motionStatusHistory.create({
        data: {
          motionId: created.id,
          status: data.status as MotionStatus,
          note: "Initial status",
          actionAt: data.movedAt instanceof Date ? data.movedAt : new Date()
        }
      });
    }

    return created;
  }

  async update(resource: AdminResource, id: string, body: Record<string, unknown>, user: RequestUser, assemblySelector?: string) {
    this.assertResource(resource);
    const assembly = scopedResources.has(resource) ? await this.resolveAssembly(assemblySelector) : null;
    if (assembly) await this.assertExistingScopedRecord(resource, id, assembly.id);
    const data = await this.normalize(resource, body, true, assembly?.id);
    await this.assertScopedRelations(resource, data, assembly?.id);
    const current = resource === "bills" ? await this.prisma.bill.findUnique({ where: { id } }) : null;
    const currentMotion = resource === "motions" ? await this.prisma.motion.findUnique({ where: { id } }) : null;
    const currentHearing = resource === "hearings" ? await this.prisma.hearing.findUnique({ where: { id }, select: { publicationStatus: true } }) : null;
    if (resource === "bills" && current && data.stage) {
      assertBillTransition(current.stage, data.stage as BillStage);
      data.lastActionAt = new Date();
    }
    if (resource === "motions" && currentMotion && data.status) {
      assertMotionTransition(currentMotion.status, data.status as MotionStatus);
    }
    const updated = resource === "assemblies"
      ? await this.updateAssembly(id, data)
      : await this.delegate(resource).update({ where: { id }, data });
    if (resource === "committees" && "chairId" in data) {
      await this.syncCommitteeChair(id, data.chairId);
    }
    if (resource === "hearings" && data.publicationStatus === PublicationStatus.PUBLISHED && currentHearing?.publicationStatus !== PublicationStatus.PUBLISHED) {
      await this.notifyHearingAudience(id);
    }
    await this.audit(user, "UPDATE", resource, id, data);
    this.publicService.bust(...(PUBLIC_CACHE_KEYS[resource] ?? []), `${resource.slice(0, -1)}:${id}`);

    if (resource === "bills" && data.stage && current?.stage !== data.stage) {
      await this.prisma.billStageHistory.create({
        data: {
          billId: id,
          stage: data.stage as BillStage,
          note: typeof body.stageNote === "string" ? body.stageNote : "Stage updated"
        }
      });
    }

    if (resource === "motions" && data.status && currentMotion?.status !== data.status) {
      await this.prisma.motionStatusHistory.create({
        data: {
          motionId: id,
          status: data.status as MotionStatus,
          note: typeof body.statusNote === "string" ? body.statusNote : "Status updated"
        }
      });
    }

    return updated;
  }

  async transitionBill(id: string, body: { stage: BillStage; note?: string }, user: RequestUser) {
    const bill = await this.prisma.bill.findUnique({ where: { id } });
    if (!bill) throw new BadRequestException("Bill not found");
    assertBillTransition(bill.stage, body.stage);

    const updated = await this.prisma.bill.update({
      where: { id },
      data: { stage: body.stage, lastActionAt: new Date() }
    });

    if (bill.stage !== body.stage) {
      await this.prisma.billStageHistory.create({
        data: { billId: id, stage: body.stage, note: body.note || "Lifecycle updated" }
      });
    }

    await this.audit(user, "TRANSITION", "bills", id, { from: bill.stage, to: body.stage, note: body.note });
    this.publicService.bust("bills", "home", `bill:${id}`);
    return updated;
  }

  async transitionMotion(id: string, body: { status: MotionStatus; note?: string }, user: RequestUser) {
    const motion = await this.prisma.motion.findUnique({ where: { id } });
    if (!motion) throw new BadRequestException("Motion not found");
    const status = normalizeMotionStatus(body.status);
    assertMotionTransition(motion.status, status);

    const updated = await this.prisma.motion.update({
      where: { id },
      data: { status }
    });

    if (motion.status !== status) {
      await this.prisma.motionStatusHistory.create({
        data: { motionId: id, status, note: body.note || "Lifecycle updated" }
      });
    }

    await this.audit(user, "TRANSITION", "motions", id, { from: motion.status, to: status, note: body.note });
    this.publicService.bust("motions", "home", `motion:${id}`);
    return updated;
  }

  async remove(resource: AdminResource, id: string, user: RequestUser, assemblySelector?: string) {
    this.assertResource(resource);
    const assembly = scopedResources.has(resource) ? await this.resolveAssembly(assemblySelector) : null;
    if (assembly) await this.assertExistingScopedRecord(resource, id, assembly.id);
    const removed = await this.delegate(resource).delete({ where: { id } });
    await this.audit(user, "DELETE", resource, id, null);
    this.publicService.bust(...(PUBLIC_CACHE_KEYS[resource] ?? []), `${resource.slice(0, -1)}:${id}`);
    return removed;
  }

  private delegate(resource: AdminResource) {
    this.assertResource(resource);
    return (this.prisma as any)[resourceMap[resource]];
  }

  private assertResource(resource: AdminResource) {
    if (!resourceMap[resource]) {
      throw new BadRequestException("Unsupported admin resource");
    }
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

  private async createAssembly(data: Record<string, unknown>) {
    if (data.isCurrent) {
      await this.prisma.assembly.updateMany({ data: { isCurrent: false } });
    }
    return this.prisma.assembly.create({ data: data as any });
  }

  private async updateAssembly(id: string, data: Record<string, unknown>) {
    if (data.isCurrent) {
      await this.prisma.assembly.updateMany({ where: { id: { not: id } }, data: { isCurrent: false } });
    }
    return this.prisma.assembly.update({ where: { id }, data: data as any });
  }

  private async assertScopedRelations(resource: AdminResource, data: Record<string, unknown>, assemblyId?: string) {
    if (!assemblyId) return;

    const memberId = data.sponsorId || data.chairId;
    if ((resource === "bills" || resource === "motions" || resource === "committees") && memberId) {
      const member = await this.prisma.member.findFirst({ where: { id: String(memberId), assemblyId } });
      if (!member) throw new BadRequestException("Selected member must belong to the selected assembly");
    }

    if (resource === "documents") {
      const checks: Array<Promise<unknown>> = [];
      if (data.billId) checks.push(this.prisma.bill.findFirst({ where: { id: String(data.billId), assemblyId } }));
      if (data.motionId) checks.push(this.prisma.motion.findFirst({ where: { id: String(data.motionId), assemblyId } }));
      if (data.sessionId) checks.push(this.prisma.plenarySession.findFirst({ where: { id: String(data.sessionId), assemblyId } }));
      if (data.orderPaperId) checks.push(this.prisma.orderPaper.findFirst({ where: { id: String(data.orderPaperId), session: { assemblyId } } }));
      if (data.proceedingId) checks.push(this.prisma.proceeding.findFirst({ where: { id: String(data.proceedingId), session: { assemblyId } } }));
      if (data.hearingId) checks.push(this.prisma.hearing.findFirst({ where: { id: String(data.hearingId), committee: { assemblyId } } }));
      if (data.reportId) checks.push(this.prisma.committeeReport.findFirst({ where: { id: String(data.reportId), committee: { assemblyId } } }));
      const results = await Promise.all(checks);
      if (results.some((result) => !result)) {
        throw new BadRequestException("Linked record must belong to the selected assembly");
      }
    }

    if (resource === "hearings") {
      const checks: Array<Promise<unknown>> = [];
      if (data.committeeId) checks.push(this.prisma.committee.findFirst({ where: { id: String(data.committeeId), assemblyId } }));
      if (data.billId) checks.push(this.prisma.bill.findFirst({ where: { id: String(data.billId), assemblyId } }));
      if (data.motionId) checks.push(this.prisma.motion.findFirst({ where: { id: String(data.motionId), assemblyId } }));
      const results = await Promise.all(checks);
      if (results.some((result) => !result)) {
        throw new BadRequestException("Hearing committee, bill, and motion must belong to the selected assembly");
      }
    }
  }

  private async assertExistingScopedRecord(resource: AdminResource, id: string, assemblyId: string) {
    const record = await this.delegate(resource).findFirst({ where: { id, assemblyId }, select: { id: true } });
    if (!record) {
      throw new BadRequestException("Record does not belong to the selected assembly");
    }
  }

  private async normalize(resource: AdminResource, body: Record<string, unknown>, partial = false, assemblyId?: string) {
    const cleaned = Object.fromEntries(Object.entries(body).filter(([, value]) => value !== "" && value !== undefined));

    if (resource === "assemblies") {
      const number = this.optionalNumber(cleaned.number, "Assembly number", { min: 1 });
      const startDate = this.optionalDate(cleaned.startDate, "Start date");
      const endDate = this.optionalDate(cleaned.endDate, "End date");
      if (startDate && endDate && endDate < startDate) throw new BadRequestException("Assembly end date cannot be before start date");
      return {
        number,
        name: this.requiredString(cleaned.name, "Assembly name", partial, 2, 120),
        slug: this.requiredPattern(cleaned.slug, "Assembly slug", SLUG_RE, partial, "Use lowercase letters, numbers, and hyphens only"),
        startDate,
        endDate,
        isCurrent: cleaned.isCurrent ?? false,
        publicationStatus: this.enumValue(PublicationStatus, cleaned.publicationStatus, "Publication status", PublicationStatus.PUBLISHED)
      };
    }

    if (resource === "users") {
      const data: Record<string, unknown> = {
        name: this.requiredString(cleaned.name, "Name", partial, 2, 120),
        email: this.requiredPattern(cleaned.email, "Email", EMAIL_RE, partial, "Enter a valid email address")?.toLowerCase(),
        role: this.enumValue(Role, cleaned.role, "Role", Role.CLERK),
        isActive: cleaned.isActive ?? true
      };
      if (cleaned.password) {
        this.assertPassword(cleaned.password);
        data.passwordHash = await hash(String(cleaned.password), 12);
      } else if (!partial) {
        throw new BadRequestException("Password is required");
      }
      return data;
    }

    if (resource === "bills") {
      const introducedAt = this.optionalDate(cleaned.introducedAt, "Date introduced");
      const lastActionAt = this.optionalDate(cleaned.lastActionAt, "Last action date");
      return {
        ...(assemblyId && !partial ? { assemblyId } : {}),
        billNo: this.requiredString(cleaned.billNo, "Bill number", partial, 2, 60),
        title: this.requiredString(cleaned.title, "Bill title", partial, 3, 240),
        summary: this.optionalString(cleaned.summary, "Summary", 2000),
        category: this.optionalString(cleaned.category, "Category", 80),
        stage: this.enumValue(BillStage, cleaned.stage, "Bill stage", BillStage.DRAFTING),
        sponsorId: this.optionalString(cleaned.sponsorId, "Sponsor", 80),
        introducedAt,
        lastActionAt: lastActionAt || (partial ? undefined : new Date()),
        publicationStatus: this.enumValue(PublicationStatus, cleaned.publicationStatus, "Publication status", PublicationStatus.DRAFT)
      };
    }

    if (resource === "motions") {
      return {
        ...(assemblyId && !partial ? { assemblyId } : {}),
        reference: this.requiredString(cleaned.reference, "Motion reference", partial, 2, 60),
        title: this.requiredString(cleaned.title, "Motion title", partial, 3, 240),
        summary: this.optionalString(cleaned.summary, "Summary", 2000),
        status: cleaned.status ? normalizeMotionStatus(cleaned.status) : MotionStatus.PENDING,
        sponsorId: this.optionalString(cleaned.sponsorId, "Sponsor", 80),
        movedAt: this.optionalDate(cleaned.movedAt, "Date moved"),
        publicationStatus: this.enumValue(PublicationStatus, cleaned.publicationStatus, "Publication status", PublicationStatus.DRAFT)
      };
    }

    if (resource === "members") {
      return {
        ...(assemblyId && !partial ? { assemblyId } : {}),
        fullName: this.requiredString(cleaned.fullName, "Member name", partial, 2, 160),
        title: this.optionalString(cleaned.title, "Title", 30),
        constituency: this.requiredString(cleaned.constituency, "Constituency", partial, 2, 120),
        party: this.optionalString(cleaned.party, "Party", 40),
        position: this.optionalString(cleaned.position, "Position", 120),
        photoUrl: this.optionalString(cleaned.photoUrl, "Photo URL", 500),
        biography: this.optionalString(cleaned.biography, "Biography", 3000),
        publicationStatus: this.enumValue(PublicationStatus, cleaned.publicationStatus, "Publication status", PublicationStatus.PUBLISHED)
      };
    }

    if (resource === "committees") {
      return {
        ...(assemblyId && !partial ? { assemblyId } : {}),
        name: this.requiredString(cleaned.name, "Committee name", partial, 2, 160),
        mandate: this.optionalString(cleaned.mandate, "Mandate", 2000),
        chairId: this.optionalString(cleaned.chairId, "Chairperson", 80),
        publicationStatus: this.enumValue(PublicationStatus, cleaned.publicationStatus, "Publication status", PublicationStatus.PUBLISHED)
      };
    }

    if (resource === "sessions") {
      const billIds = this.stringList(cleaned.billIds);
      const motionIds = this.stringList(cleaned.motionIds);
      const status = cleaned.status !== undefined || !partial
        ? this.enumValue(PlenarySessionStatus, cleaned.status, "Session status", PlenarySessionStatus.SCHEDULED)
        : undefined;
      const scheduledAt = this.optionalDate(cleaned.scheduledAt, "Scheduled date");
      const heldAt = this.optionalDate(cleaned.heldAt, "Date held");
      if (!partial && !scheduledAt && !heldAt) throw new BadRequestException("Scheduled date or date held is required");
      if ((status === PlenarySessionStatus.HELD) && !heldAt && !scheduledAt) throw new BadRequestException("Held sessions need a sitting date");
      await this.assertSessionBusinessLinks(assemblyId, billIds, motionIds);

      return {
        ...(assemblyId && !partial ? { assemblyId } : {}),
        sittingNo: this.requiredString(cleaned.sittingNo, "Sitting number", partial, 2, 80),
        title: this.requiredString(cleaned.title, "Session title", partial, 3, 200),
        scheduledAt,
        heldAt: heldAt || (status === PlenarySessionStatus.HELD ? scheduledAt : undefined),
        venue: this.optionalString(cleaned.venue, "Venue", 160),
        ...(status ? { status } : {}),
        attendanceNote: this.optionalString(cleaned.attendanceNote, "Attendance note", 1000),
        publicationStatus: this.enumValue(PublicationStatus, cleaned.publicationStatus, "Publication status", PublicationStatus.DRAFT),
        ...(Array.isArray(cleaned.billIds) ? { relatedBills: this.sessionNestedLinks(partial, "billId", billIds) } : {}),
        ...(Array.isArray(cleaned.motionIds) ? { relatedMotions: this.sessionNestedLinks(partial, "motionId", motionIds) } : {})
      };
    }

    if (resource === "parties") {
      return {
        name: this.requiredString(cleaned.name, "Party name", partial, 2, 120),
        acronym: this.requiredString(cleaned.acronym, "Party acronym", partial, 1, 12)?.toUpperCase(),
        color: this.optionalPattern(cleaned.color, "Party color", HEX_RE, "Use a valid hex color like #1a7f4e"),
        logoUrl: this.optionalString(cleaned.logoUrl, "Logo URL", 500)
      };
    }

    if (resource === "constituencies") {
      return { name: this.requiredString(cleaned.name, "Constituency name", partial, 2, 120), zone: this.optionalString(cleaned.zone, "Zone", 80) };
    }

    if (resource === "houseRoles") {
      return {
        title: this.requiredString(cleaned.title, "Role title", partial, 2, 120),
        rank: this.optionalNumber(cleaned.rank, "Rank", { min: 0 }) ?? 0
      };
    }

    if (resource === "documents") {
      return {
        ...(assemblyId && !partial ? { assemblyId } : {}),
        title: this.requiredString(cleaned.title, "Document title", partial, 2, 180),
        description: this.optionalString(cleaned.description, "Description", 1000),
        fileName: this.requiredString(cleaned.fileName, "File name", partial, 2, 260),
        originalName: this.requiredString(cleaned.originalName, "Original file name", partial, 2, 260),
        mimeType: this.requiredString(cleaned.mimeType, "MIME type", partial, 3, 120),
        size: this.optionalNumber(cleaned.size, "File size", { min: 1 }),
        url: this.requiredString(cleaned.url, "Document URL", partial, 2, 500),
        billId: this.optionalString(cleaned.billId, "Bill", 80),
        motionId: this.optionalString(cleaned.motionId, "Motion", 80),
        sessionId: this.optionalString(cleaned.sessionId, "Session", 80),
        orderPaperId: this.optionalString(cleaned.orderPaperId, "Order paper", 80),
        proceedingId: this.optionalString(cleaned.proceedingId, "Proceeding", 80),
        hearingId: this.optionalString(cleaned.hearingId, "Public hearing", 80),
        reportId: this.optionalString(cleaned.reportId, "Committee report", 80),
        publicationStatus: this.enumValue(PublicationStatus, cleaned.publicationStatus, "Publication status", PublicationStatus.DRAFT)
      };
    }

    if (resource === "hearings") {
      const startsAt = this.requiredDate(cleaned.startsAt, "Start date", partial);
      const endsAt = this.optionalDate(cleaned.endsAt, "End date");
      const submissionDeadline = this.optionalDate(cleaned.submissionDeadline, "Submission deadline");
      if (startsAt && endsAt && endsAt < startsAt) throw new BadRequestException("Hearing end date cannot be before start date");
      if (startsAt && submissionDeadline && submissionDeadline > startsAt) throw new BadRequestException("Submission deadline cannot be after the hearing starts");
      return {
        ...(assemblyId && !partial ? { assemblyId } : {}),
        committeeId: this.requiredString(cleaned.committeeId, "Committee", partial, 2, 80),
        billId: this.optionalString(cleaned.billId, "Bill", 80),
        motionId: this.optionalString(cleaned.motionId, "Motion", 80),
        title: this.requiredString(cleaned.title, "Hearing title", partial, 3, 220),
        type: this.enumValue(HearingType, cleaned.type, "Hearing type", HearingType.PUBLIC_HEARING),
        status: this.enumValue(HearingStatus, cleaned.status, "Hearing status", HearingStatus.SCHEDULED),
        venue: this.optionalString(cleaned.venue, "Venue", 240),
        startsAt,
        endsAt,
        heldAt: startsAt,
        submissionDeadline,
        registrationStatus: this.enumValue(HearingRegistrationStatus, cleaned.registrationStatus, "Registration status", HearingRegistrationStatus.OPEN),
        publicationStatus: this.enumValue(PublicationStatus, cleaned.publicationStatus, "Publication status", PublicationStatus.DRAFT),
        notes: this.optionalString(cleaned.notes, "Notes", 2000)
      };
    }

    return cleaned;
  }

  // ─── Committee membership ─────────────────────────────────────────────────────

  async listCommitteeMembers(memberId?: string, committeeId?: string, assemblySelector?: string) {
    const assembly = await this.resolveAssembly(assemblySelector);
    return this.prisma.committeeMember.findMany({
      where: {
        ...(memberId ? { memberId } : {}),
        ...(committeeId ? { committeeId } : {}),
        committee: { assemblyId: assembly.id },
      },
      include: {
        committee: { select: { id: true, name: true } },
        member:    { select: { id: true, fullName: true, title: true } },
      },
      orderBy: { id: "desc" },
    });
  }

  async addCommitteeMember(body: { committeeId: string; memberId: string; role?: string }, user: RequestUser, assemblySelector?: string) {
    const assembly = await this.resolveAssembly(assemblySelector);
    const [committee, member] = await Promise.all([
      this.prisma.committee.findFirst({ where: { id: body.committeeId, assemblyId: assembly.id } }),
      this.prisma.member.findFirst({ where: { id: body.memberId, assemblyId: assembly.id } })
    ]);
    if (!committee || !member) {
      throw new BadRequestException("Committee and member must belong to the selected assembly");
    }

    const cm = await this.prisma.committeeMember.upsert({
      where: { committeeId_memberId: { committeeId: body.committeeId, memberId: body.memberId } },
      update: { role: body.role || "Member" },
      create: { committeeId: body.committeeId, memberId: body.memberId, role: body.role || "Member" },
    });
    await this.audit(user, "CREATE", "committeeMember", cm.id, body);
    return cm;
  }

  async removeCommitteeMember(id: string, user: RequestUser) {
    const removed = await this.prisma.committeeMember.delete({ where: { id } });
    await this.audit(user, "DELETE", "committeeMember", id, null);
    return removed;
  }

  // ─── Constituent messaging oversight ────────────────────────────────────────

  listConstituentMessages(status?: ConstituentMessageStatus) {
    return this.prisma.constituentMessage.findMany({
      where: { ...(status ? { status } : {}) },
      include: {
        account: { select: { id: true, name: true, email: true } },
        member: { select: { id: true, fullName: true, title: true, constituency: true, party: true } },
        assembly: { select: { id: true, name: true, slug: true, number: true } },
        lga: { select: { name: true } },
        ward: { select: { name: true } },
        pollingUnit: { select: { code: true, name: true } },
        replies: { select: { id: true }, orderBy: { createdAt: "desc" }, take: 1 }
      },
      orderBy: { updatedAt: "desc" },
      take: 300
    });
  }

  async getConstituentMessage(id: string) {
    const message = await this.prisma.constituentMessage.findUnique({
      where: { id },
      include: {
        account: { select: { id: true, name: true, email: true } },
        member: { select: { id: true, fullName: true, title: true, constituency: true, party: true, position: true, photoUrl: true } },
        assembly: { select: { id: true, name: true, slug: true, number: true } },
        lga: { select: { id: true, name: true } },
        ward: { select: { id: true, name: true } },
        pollingUnit: { select: { id: true, code: true, name: true } },
        replies: {
          orderBy: { createdAt: "asc" },
          include: {
            publicAccount: { select: { id: true, name: true, email: true } },
            memberAccount: { include: { member: { select: { id: true, fullName: true, title: true } } } },
            adminUser: { select: { id: true, name: true, email: true } }
          }
        }
      }
    });
    if (!message) throw new BadRequestException("Message not found");
    return message;
  }

  async updateConstituentMessage(id: string, body: { memberId?: string; status?: ConstituentMessageStatus }, user: RequestUser) {
    const data: Record<string, unknown> = {};
    if (body.memberId) {
      const member = await this.prisma.member.findUnique({ where: { id: body.memberId } });
      if (!member) throw new BadRequestException("Member not found");
      data.memberId = body.memberId;
      data.assemblyId = member.assemblyId;
    }
    if (body.status) {
      data.status = body.status;
      data.closedAt = body.status === ConstituentMessageStatus.CLOSED ? new Date() : null;
    }
    const updated = await this.prisma.constituentMessage.update({ where: { id }, data });
    await this.audit(user, "UPDATE", "constituentMessage", id, body);
    return updated;
  }

  async replyToConstituentMessage(id: string, body: { body: string }, user: RequestUser) {
    if (!body.body?.trim()) throw new BadRequestException("Reply body is required");
    const message = await this.prisma.constituentMessage.findUnique({ where: { id } });
    if (!message) throw new BadRequestException("Message not found");
    await this.prisma.$transaction([
      this.prisma.constituentMessageReply.create({
        data: { messageId: id, authorType: MessageAuthorType.ADMIN_USER, adminUserId: user.sub, body: body.body.trim() }
      }),
      this.prisma.constituentMessage.update({
        where: { id },
        data: { status: ConstituentMessageStatus.RESPONDED, lastReplyAt: new Date() }
      })
    ]);
    await this.audit(user, "REPLY", "constituentMessage", id, null);
    return this.getConstituentMessage(id);
  }

  listMemberAccounts() {
    return this.prisma.memberAccount.findMany({
      include: { member: { select: { id: true, fullName: true, title: true, constituency: true, party: true, position: true } } },
      orderBy: { updatedAt: "desc" }
    });
  }

  async createMemberAccount(body: { memberId: string; email: string; password: string; isActive?: boolean }, user: RequestUser) {
    if (!body.memberId || !body.email || !body.password) throw new BadRequestException("Member, email, and password are required");
    const member = await this.prisma.member.findUnique({ where: { id: body.memberId } });
    if (!member) throw new BadRequestException("Member not found");
    const created = await this.prisma.memberAccount.create({
      data: {
        memberId: body.memberId,
        email: body.email.toLowerCase().trim(),
        passwordHash: await hash(body.password, 12),
        isActive: body.isActive ?? true
      }
    });
    await this.audit(user, "CREATE", "memberAccount", created.id, { memberId: body.memberId, email: body.email });
    return created;
  }

  async updateMemberAccount(id: string, body: { email?: string; password?: string; isActive?: boolean }, user: RequestUser) {
    const data: Record<string, unknown> = {};
    if (body.email) data.email = body.email.toLowerCase().trim();
    if (body.password) data.passwordHash = await hash(body.password, 12);
    if (body.isActive !== undefined) data.isActive = body.isActive;
    const updated = await this.prisma.memberAccount.update({ where: { id }, data });
    await this.audit(user, "UPDATE", "memberAccount", id, { email: body.email, isActive: body.isActive, passwordChanged: Boolean(body.password) });
    return updated;
  }

  listPublicAccounts() {
    return this.prisma.publicAccount.findMany({
      include: {
        lga: { select: { id: true, name: true } },
        ward: { select: { id: true, name: true } },
        pollingUnit: { select: { id: true, code: true, name: true } },
        _count: {
          select: {
            messages: true,
            subscriptions: true,
            memberSubscriptions: true,
            committeeSubscriptions: true
          }
        }
      },
      orderBy: { createdAt: "desc" },
      take: 500
    });
  }

  async updatePublicAccount(id: string, body: { isActive?: boolean }, user: RequestUser) {
    if (body.isActive === undefined) {
      throw new BadRequestException("Account status is required");
    }
    const updated = await this.prisma.publicAccount.update({
      where: { id },
      data: { isActive: body.isActive }
    });
    await this.audit(user, body.isActive ? "REACTIVATE" : "SUSPEND", "publicAccount", id, { isActive: body.isActive });
    return updated;
  }

  async deletePublicAccount(id: string, user: RequestUser) {
    const removed = await this.prisma.publicAccount.delete({ where: { id } });
    await this.audit(user, "DELETE", "publicAccount", id, { email: removed.email });
    return removed;
  }

  listHearingSubmissions(hearingId?: string, status?: HearingSubmissionStatus) {
    return this.prisma.hearingSubmission.findMany({
      where: { ...(hearingId ? { hearingId } : {}), ...(status ? { status } : {}) },
      include: {
        hearing: { select: { id: true, title: true, startsAt: true, committee: { select: { name: true } } } },
        account: { select: { id: true, name: true, email: true, lga: { select: { name: true } }, ward: { select: { name: true } } } },
        document: { select: { id: true, title: true, originalName: true, url: true } }
      },
      orderBy: { createdAt: "desc" },
      take: 300
    });
  }

  async updateHearingSubmission(id: string, body: { status?: HearingSubmissionStatus; adminNote?: string }, user: RequestUser) {
    const current = await this.prisma.hearingSubmission.findUnique({
      where: { id },
      include: { hearing: { select: { title: true } } }
    });
    if (!current) throw new BadRequestException("Submission not found");
    const data: Record<string, unknown> = {};
    if (body.status) data.status = body.status;
    if (body.adminNote !== undefined) data.adminNote = body.adminNote;
    if (body.status && body.status !== current.status) data.reviewedAt = new Date();

    const updated = await this.prisma.hearingSubmission.update({ where: { id }, data });
    if (body.status && body.status !== current.status) {
      await this.prisma.publicNotification.create({
        data: {
          accountId: current.accountId,
          type: NotificationType.HEARING_SUBMISSION_REVIEWED,
          title: "Public hearing submission reviewed",
          body: `Your memorandum for "${current.hearing.title}" is now ${body.status.toLowerCase()}.`,
          url: "/account"
        }
      });
    }
    await this.audit(user, "REVIEW", "hearingSubmission", id, body);
    return updated;
  }

  private audit(user: RequestUser, action: string, entityType: string, entityId?: string, changes?: unknown) {
    return this.prisma.auditLog.create({
      data: {
        actorId: user.sub,
        action,
        entityType,
        entityId,
        changes: changes === undefined ? undefined : (changes as object)
      }
    });
  }

  private stringList(value: unknown) {
    if (!Array.isArray(value)) return [];
    return Array.from(new Set(value.map((item) => String(item || "").trim()).filter(Boolean)));
  }

  private requiredString(value: unknown, label: string, partial: boolean, min = 1, max = 255) {
    if (value === undefined || value === null) {
      if (partial) return undefined;
      throw new BadRequestException(`${label} is required`);
    }
    const text = String(value).trim();
    if (text.length < min) throw new BadRequestException(`${label} must be at least ${min} character${min === 1 ? "" : "s"}`);
    if (text.length > max) throw new BadRequestException(`${label} must be ${max} characters or fewer`);
    return text;
  }

  private optionalString(value: unknown, label: string, max = 255) {
    if (value === undefined || value === null) return undefined;
    const text = String(value).trim();
    if (!text) return undefined;
    if (text.length > max) throw new BadRequestException(`${label} must be ${max} characters or fewer`);
    return text;
  }

  private requiredPattern(value: unknown, label: string, pattern: RegExp, partial: boolean, message: string) {
    const text = this.requiredString(value, label, partial);
    if (text === undefined) return undefined;
    if (!pattern.test(text)) throw new BadRequestException(`${label}: ${message}`);
    return text;
  }

  private optionalPattern(value: unknown, label: string, pattern: RegExp, message: string) {
    const text = this.optionalString(value, label);
    if (text === undefined) return undefined;
    if (!pattern.test(text)) throw new BadRequestException(`${label}: ${message}`);
    return text;
  }

  private optionalNumber(value: unknown, label: string, options: { min?: number; max?: number } = {}) {
    if (value === undefined || value === null || value === "") return undefined;
    const number = Number(value);
    if (!Number.isFinite(number)) throw new BadRequestException(`${label} must be a valid number`);
    if (options.min !== undefined && number < options.min) throw new BadRequestException(`${label} must be at least ${options.min}`);
    if (options.max !== undefined && number > options.max) throw new BadRequestException(`${label} must be at most ${options.max}`);
    return number;
  }

  private optionalDate(value: unknown, label: string) {
    if (value === undefined || value === null || value === "") return undefined;
    const date = new Date(String(value));
    if (Number.isNaN(date.getTime())) throw new BadRequestException(`${label} must be a valid date`);
    return date;
  }

  private requiredDate(value: unknown, label: string, partial: boolean) {
    if (value === undefined || value === null || value === "") {
      if (partial) return undefined;
      throw new BadRequestException(`${label} is required`);
    }
    return this.optionalDate(value, label);
  }

  private enumValue<T extends Record<string, string>>(source: T, value: unknown, label: string, fallback: T[keyof T]) {
    const raw = value === undefined || value === null || value === "" ? fallback : String(value);
    const allowed = Object.values(source);
    if (!allowed.includes(raw)) throw new BadRequestException(`${label} is invalid`);
    return raw as T[keyof T];
  }

  private assertPassword(value: unknown) {
    const password = String(value || "");
    if (password.length < 8) throw new BadRequestException("Password must be at least 8 characters");
    if (password.length > 128) throw new BadRequestException("Password must be 128 characters or fewer");
  }

  private async assertSessionBusinessLinks(assemblyId: string | undefined, billIds: string[], motionIds: string[]) {
    if (!assemblyId || (billIds.length === 0 && motionIds.length === 0)) return;
    const [billCount, motionCount] = await Promise.all([
      billIds.length ? this.prisma.bill.count({ where: { id: { in: billIds }, assemblyId } }) : Promise.resolve(0),
      motionIds.length ? this.prisma.motion.count({ where: { id: { in: motionIds }, assemblyId } }) : Promise.resolve(0)
    ]);
    if (billCount !== billIds.length || motionCount !== motionIds.length) {
      throw new BadRequestException("Session agenda items must belong to the selected assembly");
    }
  }

  private sessionNestedLinks(partial: boolean, key: "billId" | "motionId", ids: string[]) {
    const create = ids.map((id) => ({ [key]: id }));
    return partial ? { deleteMany: {}, create } : { create };
  }

  private async syncCommitteeChair(committeeId: string, chairId: unknown) {
    if (!chairId) return;
    const memberId = String(chairId);
    await this.prisma.committeeMember.updateMany({
      where: { committeeId, role: "Chairperson", memberId: { not: memberId } },
      data: { role: "Member" }
    });
    await this.prisma.committeeMember.upsert({
      where: { committeeId_memberId: { committeeId, memberId } },
      update: { role: "Chairperson" },
      create: { committeeId, memberId, role: "Chairperson" }
    });
  }

  private async notifyHearingAudience(hearingId: string) {
    const hearing = await this.prisma.hearing.findUnique({
      where: { id: hearingId },
      select: { id: true, title: true, committeeId: true, billId: true }
    });
    if (!hearing) return;
    const [committeeSubs, billSubs] = await Promise.all([
      this.prisma.committeeSubscription.findMany({ where: { committeeId: hearing.committeeId }, select: { accountId: true } }),
      hearing.billId ? this.prisma.billSubscription.findMany({ where: { billId: hearing.billId }, select: { accountId: true } }) : Promise.resolve([])
    ]);
    const accountIds = Array.from(new Set([...committeeSubs, ...billSubs].map((item) => item.accountId)));
    if (!accountIds.length) return;
    await this.prisma.publicNotification.createMany({
      data: accountIds.map((accountId) => ({
        accountId,
        type: NotificationType.HEARING_SCHEDULED,
        title: "Public hearing scheduled",
        body: hearing.title,
        url: `/hearings/${hearing.id}`
      })),
      skipDuplicates: false
    });
  }
}
