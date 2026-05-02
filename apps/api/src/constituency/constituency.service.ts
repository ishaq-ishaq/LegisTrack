import { Injectable, NotFoundException } from "@nestjs/common";
import { PublicationStatus } from "@prisma/client";
import { constituencyRoutingKey } from "../common/constituency-routing";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class ConstituencyService {
  constructor(private readonly prisma: PrismaService) {}

  lgas() {
    return this.prisma.lga.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true, state: true }
    });
  }

  wards(lgaId: string) {
    return this.prisma.ward.findMany({
      where: { lgaId },
      orderBy: { name: "asc" },
      select: { id: true, name: true, lgaId: true }
    });
  }

  pollingUnits(wardId: string) {
    return this.prisma.pollingUnit.findMany({
      where: { wardId },
      orderBy: [{ code: "asc" }, { name: "asc" }],
      select: { id: true, code: true, name: true, wardId: true, lgaId: true }
    });
  }

  async representative(pollingUnitId: string) {
    return this.findRepresentative(pollingUnitId);
  }

  async findRepresentative(pollingUnitId: string) {
    const pollingUnit = await this.prisma.pollingUnit.findUnique({
      where: { id: pollingUnitId },
      include: { lga: true, ward: true }
    });
    if (!pollingUnit) throw new NotFoundException("Polling unit not found");

    const assembly = await this.prisma.assembly.findFirst({
      where: { isCurrent: true, publicationStatus: PublicationStatus.PUBLISHED },
      orderBy: { number: "desc" }
    }) || await this.prisma.assembly.findFirst({
      where: { publicationStatus: PublicationStatus.PUBLISHED },
      orderBy: { number: "desc" }
    });
    if (!assembly) throw new NotFoundException("No current assembly found");

    const members = await this.prisma.member.findMany({
      where: { assemblyId: assembly.id, publicationStatus: PublicationStatus.PUBLISHED },
      select: {
        id: true,
        fullName: true,
        title: true,
        constituency: true,
        party: true,
        position: true,
        photoUrl: true,
        assemblyId: true
      }
    });
    const targetKey = constituencyRoutingKey(pollingUnit.lga.name);
    const member = members.find((item) => constituencyRoutingKey(item.constituency) === targetKey);
    if (!member) {
      throw new NotFoundException(`Representative not found for ${pollingUnit.lga.name}`);
    }

    return {
      pollingUnit,
      assembly,
      member
    };
  }
}
