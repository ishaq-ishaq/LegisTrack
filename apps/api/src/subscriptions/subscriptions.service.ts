import { ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";
import { PublicationStatus } from "@prisma/client";
import { RequestUser } from "../common/current-user.decorator";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class SubscriptionsService {
  constructor(private readonly prisma: PrismaService) {}

  private assertPublic(user: RequestUser) {
    if (user.role !== "PUBLIC") {
      throw new ForbiddenException("Public account required");
    }
  }

  async list(user: RequestUser) {
    this.assertPublic(user);
    return this.prisma.billSubscription.findMany({
      where: { accountId: user.sub },
      include: {
        bill: {
          select: {
            id: true,
            billNo: true,
            title: true,
            summary: true,
            stage: true,
            updatedAt: true,
            sponsor: { select: { fullName: true, title: true, constituency: true } }
          }
        }
      },
      orderBy: { createdAt: "desc" }
    });
  }

  async types(user: RequestUser) {
    this.assertPublic(user);
    const [bills, committees, members] = await Promise.all([
      this.list(user),
      this.prisma.committeeSubscription.findMany({
        where: { accountId: user.sub },
        include: {
          committee: {
            select: {
              id: true,
              name: true,
              reports: { select: { id: true } }
            }
          }
        },
        orderBy: { createdAt: "desc" }
      }),
      this.prisma.memberSubscription.findMany({
        where: { accountId: user.sub },
        include: {
          member: {
            select: {
              id: true,
              fullName: true,
              title: true,
              constituency: true,
              sponsoredBills: { where: { publicationStatus: PublicationStatus.PUBLISHED }, select: { id: true } }
            }
          }
        },
        orderBy: { createdAt: "desc" }
      })
    ]);

    return { bills, committees, members };
  }

  async status(user: RequestUser, billId: string) {
    this.assertPublic(user);
    const subscription = await this.prisma.billSubscription.findUnique({
      where: { accountId_billId: { accountId: user.sub, billId } }
    });
    return { subscribed: Boolean(subscription), subscriptionId: subscription?.id ?? null };
  }

  async follow(user: RequestUser, billId: string) {
    this.assertPublic(user);
    const bill = await this.prisma.bill.findFirst({
      where: { id: billId, publicationStatus: PublicationStatus.PUBLISHED },
      select: { id: true }
    });
    if (!bill) throw new NotFoundException("Bill not found or not published");

    return this.prisma.billSubscription.upsert({
      where: { accountId_billId: { accountId: user.sub, billId } },
      update: {},
      create: { accountId: user.sub, billId },
      include: {
        bill: { select: { id: true, billNo: true, title: true, stage: true, updatedAt: true } }
      }
    });
  }

  async unfollow(user: RequestUser, billId: string) {
    this.assertPublic(user);
    await this.prisma.billSubscription.deleteMany({
      where: { accountId: user.sub, billId }
    });
    return { subscribed: false };
  }

  async followCommittee(user: RequestUser, committeeId: string) {
    this.assertPublic(user);
    const committee = await this.prisma.committee.findFirst({
      where: { id: committeeId, publicationStatus: PublicationStatus.PUBLISHED },
      select: { id: true }
    });
    if (!committee) throw new NotFoundException("Committee not found or not published");

    return this.prisma.committeeSubscription.upsert({
      where: { accountId_committeeId: { accountId: user.sub, committeeId } },
      update: {},
      create: { accountId: user.sub, committeeId }
    });
  }

  async unfollowCommittee(user: RequestUser, committeeId: string) {
    this.assertPublic(user);
    await this.prisma.committeeSubscription.deleteMany({ where: { accountId: user.sub, committeeId } });
    return { subscribed: false };
  }

  async followMember(user: RequestUser, memberId: string) {
    this.assertPublic(user);
    const member = await this.prisma.member.findFirst({
      where: { id: memberId, publicationStatus: PublicationStatus.PUBLISHED },
      select: { id: true }
    });
    if (!member) throw new NotFoundException("Member not found or not published");

    return this.prisma.memberSubscription.upsert({
      where: { accountId_memberId: { accountId: user.sub, memberId } },
      update: {},
      create: { accountId: user.sub, memberId }
    });
  }

  async unfollowMember(user: RequestUser, memberId: string) {
    this.assertPublic(user);
    await this.prisma.memberSubscription.deleteMany({ where: { accountId: user.sub, memberId } });
    return { subscribed: false };
  }
}
