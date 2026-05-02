import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";
import { ConstituentMessageStatus, MessageAuthorType, MessagePriority } from "@prisma/client";
import { RequestUser } from "../common/current-user.decorator";
import { ConstituencyService } from "../constituency/constituency.service";
import { PrismaService } from "../prisma/prisma.service";
import { CreateMessageDto, ReplyMessageDto } from "./dto";

const messageInclude = {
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
export class MessagesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly constituency: ConstituencyService
  ) {}

  private assertPublic(user: RequestUser) {
    if (user.role !== "PUBLIC") throw new ForbiddenException("Public account required");
  }

  list(user: RequestUser) {
    this.assertPublic(user);
    return this.prisma.constituentMessage.findMany({
      where: { accountId: user.sub },
      include: {
        member: { select: { id: true, fullName: true, title: true, constituency: true, party: true, position: true, photoUrl: true } },
        lga: { select: { name: true } },
        ward: { select: { name: true } },
        pollingUnit: { select: { code: true, name: true } },
        replies: { select: { id: true, authorType: true, createdAt: true }, orderBy: { createdAt: "desc" }, take: 1 }
      },
      orderBy: { updatedAt: "desc" }
    });
  }

  async create(user: RequestUser, dto: CreateMessageDto) {
    this.assertPublic(user);
    const account = await this.prisma.publicAccount.findUnique({
      where: { id: user.sub },
      select: { pollingUnitId: true }
    });
    const pollingUnitId = account?.pollingUnitId || dto.pollingUnitId;

    if (dto.memberId) {
      const member = await this.prisma.member.findUnique({
        where: { id: dto.memberId },
        select: { id: true, assemblyId: true }
      });
      if (!member) throw new NotFoundException("Member not found");
      if (!pollingUnitId) throw new BadRequestException("Your account does not have a polling unit registered. Please update your profile.");
      const pu = await this.prisma.pollingUnit.findUnique({
        where: { id: pollingUnitId },
        select: { id: true, lgaId: true, wardId: true }
      });
      if (!pu) throw new BadRequestException("Polling unit not found.");
      return this.prisma.constituentMessage.create({
        data: {
          accountId: user.sub,
          memberId: member.id,
          assemblyId: member.assemblyId,
          lgaId: pu.lgaId,
          wardId: pu.wardId,
          pollingUnitId: pu.id,
          subject: dto.subject.trim(),
          body: dto.body.trim(),
          priority: (dto.priority || "NORMAL") as MessagePriority,
          lastReplyAt: new Date()
        },
        include: messageInclude
      });
    }

    if (!pollingUnitId) {
      throw new BadRequestException("Your account does not have a polling unit. Register again or contact support to update your profile.");
    }
    const route = await this.constituency.findRepresentative(pollingUnitId);

    return this.prisma.constituentMessage.create({
      data: {
        accountId: user.sub,
        memberId: route.member.id,
        assemblyId: route.assembly.id,
        lgaId: route.pollingUnit.lgaId,
        wardId: route.pollingUnit.wardId,
        pollingUnitId: route.pollingUnit.id,
        subject: dto.subject.trim(),
        body: dto.body.trim(),
        priority: (dto.priority || "NORMAL") as MessagePriority,
        lastReplyAt: new Date()
      },
      include: messageInclude
    });
  }

  async get(user: RequestUser, id: string) {
    this.assertPublic(user);
    const message = await this.prisma.constituentMessage.findFirst({
      where: { id, accountId: user.sub },
      include: messageInclude
    });
    if (!message) throw new NotFoundException("Message not found");
    return message;
  }

  async reply(user: RequestUser, id: string, dto: ReplyMessageDto) {
    this.assertPublic(user);
    const message = await this.prisma.constituentMessage.findFirst({ where: { id, accountId: user.sub } });
    if (!message) throw new NotFoundException("Message not found");
    if (message.status === ConstituentMessageStatus.ARCHIVED) throw new ForbiddenException("Archived messages cannot be updated");

    await this.prisma.$transaction([
      this.prisma.constituentMessageReply.create({
        data: {
          messageId: id,
          authorType: MessageAuthorType.PUBLIC_ACCOUNT,
          publicAccountId: user.sub,
          body: dto.body.trim()
        }
      }),
      this.prisma.constituentMessage.update({
        where: { id },
        data: {
          status: message.status === ConstituentMessageStatus.CLOSED ? ConstituentMessageStatus.OPEN : message.status,
          lastReplyAt: new Date()
        }
      })
    ]);

    return this.get(user, id);
  }
}
