import { ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";
import { ConstituentMessageStatus, MessageAuthorType } from "@prisma/client";
import { RequestUser } from "../common/current-user.decorator";
import { PrismaService } from "../prisma/prisma.service";
import { MemberReplyDto, UpdateMessageStatusDto } from "./dto";

const includeMessage = {
  account: { select: { id: true, name: true, email: true } },
  member: { select: { id: true, fullName: true, title: true, constituency: true, party: true, position: true, photoUrl: true } },
  assembly: { select: { id: true, name: true, slug: true, number: true } },
  lga: { select: { id: true, name: true } },
  ward: { select: { id: true, name: true } },
  pollingUnit: { select: { id: true, code: true, name: true } },
  replies: {
    orderBy: { createdAt: "asc" as const },
    include: {
      publicAccount: { select: { id: true, name: true, email: true } },
      memberAccount: { include: { member: { select: { id: true, fullName: true, title: true } } } },
      adminUser: { select: { id: true, name: true, email: true } }
    }
  }
};

@Injectable()
export class MemberDashboardService {
  constructor(private readonly prisma: PrismaService) {}

  private async account(user: RequestUser) {
    if (user.role !== "MEMBER") throw new ForbiddenException("Member account required");
    const account = await this.prisma.memberAccount.findUnique({
      where: { id: user.sub },
      include: { member: true }
    });
    if (!account || !account.isActive) throw new ForbiddenException("Member account is inactive");
    return account;
  }

  async overview(user: RequestUser) {
    const account = await this.account(user);
    const [total, open, responded, closed, bills, activeBills, motions, adoptedMotions, committees] = await Promise.all([
      this.prisma.constituentMessage.count({ where: { memberId: account.memberId } }),
      this.prisma.constituentMessage.count({ where: { memberId: account.memberId, status: { in: ["NEW", "OPEN"] } } }),
      this.prisma.constituentMessage.count({ where: { memberId: account.memberId, status: ConstituentMessageStatus.RESPONDED } }),
      this.prisma.constituentMessage.count({ where: { memberId: account.memberId, status: ConstituentMessageStatus.CLOSED } }),
      this.prisma.bill.count({ where: { sponsorId: account.memberId } }),
      this.prisma.bill.count({ where: { sponsorId: account.memberId, stage: { notIn: ["ASSENTED", "WITHDRAWN"] } } }),
      this.prisma.motion.count({ where: { sponsorId: account.memberId } }),
      this.prisma.motion.count({ where: { sponsorId: account.memberId, status: "ADOPTED" } }),
      this.prisma.committeeMember.count({ where: { memberId: account.memberId } })
    ]);
    return { member: account.member, metrics: { total, open, responded, closed, bills, activeBills, motions, adoptedMotions, committees } };
  }

  async list(user: RequestUser, status?: ConstituentMessageStatus) {
    const account = await this.account(user);
    return this.prisma.constituentMessage.findMany({
      where: { memberId: account.memberId, ...(status ? { status } : {}) },
      include: {
        account: { select: { id: true, name: true, email: true } },
        lga: { select: { name: true } },
        ward: { select: { name: true } },
        pollingUnit: { select: { code: true, name: true } },
        replies: { select: { id: true }, orderBy: { createdAt: "desc" }, take: 1 }
      },
      orderBy: { updatedAt: "desc" }
    });
  }

  async get(user: RequestUser, id: string) {
    const account = await this.account(user);
    const message = await this.prisma.constituentMessage.findFirst({
      where: { id, memberId: account.memberId },
      include: includeMessage
    });
    if (!message) throw new NotFoundException("Message not found");
    if (message.status === ConstituentMessageStatus.NEW) {
      return this.prisma.constituentMessage.update({
        where: { id },
        data: { status: ConstituentMessageStatus.OPEN },
        include: includeMessage
      });
    }
    return message;
  }

  async reply(user: RequestUser, id: string, dto: MemberReplyDto) {
    const account = await this.account(user);
    const message = await this.prisma.constituentMessage.findFirst({ where: { id, memberId: account.memberId } });
    if (!message) throw new NotFoundException("Message not found");
    if (message.status === ConstituentMessageStatus.ARCHIVED) throw new ForbiddenException("Archived messages cannot be updated");

    await this.prisma.$transaction([
      this.prisma.constituentMessageReply.create({
        data: {
          messageId: id,
          authorType: MessageAuthorType.MEMBER_ACCOUNT,
          memberAccountId: account.id,
          body: dto.body.trim()
        }
      }),
      this.prisma.constituentMessage.update({
        where: { id },
        data: { status: ConstituentMessageStatus.RESPONDED, lastReplyAt: new Date() }
      })
    ]);

    return this.get(user, id);
  }

  async updateStatus(user: RequestUser, id: string, dto: UpdateMessageStatusDto) {
    const account = await this.account(user);
    const message = await this.prisma.constituentMessage.findFirst({ where: { id, memberId: account.memberId } });
    if (!message) throw new NotFoundException("Message not found");

    return this.prisma.constituentMessage.update({
      where: { id },
      data: {
        status: dto.status,
        closedAt: dto.status === ConstituentMessageStatus.CLOSED ? new Date() : null
      },
      include: includeMessage
    });
  }

  async bills(user: RequestUser) {
    const account = await this.account(user);
    return this.prisma.bill.findMany({
      where: { sponsorId: account.memberId },
      include: {
        assembly: { select: { id: true, name: true, number: true } },
        documents: { select: { id: true, title: true, fileName: true, mimeType: true, size: true, createdAt: true }, orderBy: { createdAt: "desc" } },
        stages: { select: { id: true, stage: true, note: true, actionAt: true }, orderBy: { actionAt: "desc" }, take: 5 },
        followers: { select: { id: true } }
      },
      orderBy: [{ lastActionAt: "desc" }, { updatedAt: "desc" }]
    });
  }

  async motions(user: RequestUser) {
    const account = await this.account(user);
    return this.prisma.motion.findMany({
      where: { sponsorId: account.memberId },
      include: {
        assembly: { select: { id: true, name: true, number: true } },
        documents: { select: { id: true, title: true, fileName: true, mimeType: true, size: true, createdAt: true }, orderBy: { createdAt: "desc" } },
        histories: { select: { id: true, status: true, note: true, actionAt: true }, orderBy: { actionAt: "desc" }, take: 5 }
      },
      orderBy: [{ movedAt: "desc" }, { updatedAt: "desc" }]
    });
  }

  async committees(user: RequestUser) {
    const account = await this.account(user);
    return this.prisma.committeeMember.findMany({
      where: { memberId: account.memberId },
      include: {
        committee: {
          include: {
            assembly: { select: { id: true, name: true, number: true } },
            hearings: { select: { id: true, title: true, heldAt: true }, orderBy: { heldAt: "desc" }, take: 3 },
            reports: { select: { id: true, title: true, publishedAt: true }, orderBy: { publishedAt: "desc" }, take: 3 },
            members: { select: { id: true } }
          }
        }
      },
      orderBy: [{ role: "asc" }, { committee: { name: "asc" } }]
    });
  }
}
