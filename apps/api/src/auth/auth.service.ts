import { BadRequestException, Injectable, UnauthorizedException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { JwtService } from "@nestjs/jwt";
import { compare, hash } from "bcryptjs";
import { unlink } from "node:fs/promises";
import { join } from "node:path";
import { uploadDir } from "../common/uploads";
import { PrismaService } from "../prisma/prisma.service";
import { LoginDto, PublicRegisterDto, UpdatePublicProfileDto } from "./dto";

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
    private readonly config: ConfigService
  ) {}

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({ where: { email: dto.email } });

    if (!user || !user.isActive) {
      throw new UnauthorizedException("Invalid email or password");
    }

    const matches = await compare(dto.password, user.passwordHash);
    if (!matches) {
      throw new UnauthorizedException("Invalid email or password");
    }

    const payload = { sub: user.id, email: user.email, role: user.role, name: user.name };
    return {
      accessToken: await this.jwt.signAsync(payload, {
        expiresIn: (this.config.get<string>("JWT_EXPIRES_IN") || "8h") as never
      }),
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    };
  }

  async publicRegister(dto: PublicRegisterDto) {
    const email = dto.email.toLowerCase().trim();
    const existing = await this.prisma.publicAccount.findUnique({ where: { email } });
    if (existing) {
      throw new BadRequestException("An account already exists for this email");
    }
    const pollingUnit = await this.prisma.pollingUnit.findUnique({
      where: { id: dto.pollingUnitId },
      select: { id: true, lgaId: true, wardId: true }
    });
    if (!pollingUnit) {
      throw new BadRequestException("Select a valid polling unit");
    }

    const account = await this.prisma.publicAccount.create({
      data: {
        name: dto.name.trim(),
        email,
        passwordHash: await hash(dto.password, 12),
        lgaId: pollingUnit.lgaId,
        wardId: pollingUnit.wardId,
        pollingUnitId: pollingUnit.id
      }
    });

    return this.publicSession(account);
  }

  async publicLogin(dto: LoginDto) {
    const account = await this.prisma.publicAccount.findUnique({ where: { email: dto.email.toLowerCase().trim() } });
    if (!account || !account.isActive) {
      throw new UnauthorizedException("Invalid email or password");
    }

    const matches = await compare(dto.password, account.passwordHash);
    if (!matches) {
      throw new UnauthorizedException("Invalid email or password");
    }

    return this.publicSession(account);
  }

  async memberLogin(dto: LoginDto) {
    const account = await this.prisma.memberAccount.findUnique({
      where: { email: dto.email.toLowerCase().trim() },
      include: { member: true }
    });
    if (!account || !account.isActive) {
      throw new UnauthorizedException("Invalid email or password");
    }

    const matches = await compare(dto.password, account.passwordHash);
    if (!matches) {
      throw new UnauthorizedException("Invalid email or password");
    }

    await this.prisma.memberAccount.update({
      where: { id: account.id },
      data: { lastLoginAt: new Date() }
    });

    const name = `${account.member.title ? `${account.member.title} ` : ""}${account.member.fullName}`;
    const payload = { sub: account.id, email: account.email, role: "MEMBER", name, memberId: account.memberId, kind: "member" };
    return {
      accessToken: await this.jwt.signAsync(payload, {
        expiresIn: (this.config.get<string>("JWT_EXPIRES_IN") || "8h") as never
      }),
      user: {
        id: account.id,
        memberId: account.memberId,
        name,
        email: account.email,
        role: "MEMBER",
        member: account.member
      }
    };
  }

  async updateProfile(accountId: string, dto: UpdatePublicProfileDto) {
    const data: { name?: string; bio?: string } = {};
    if (dto.name !== undefined) data.name = dto.name.trim();
    if (dto.bio !== undefined) data.bio = dto.bio.trim();

    const account = await this.prisma.publicAccount.update({
      where: { id: accountId },
      data
    });

    return this.publicSession(account);
  }

  async uploadPhoto(accountId: string, file: Express.Multer.File) {
    const existing = await this.prisma.publicAccount.findUnique({
      where: { id: accountId },
      select: { photoUrl: true }
    });

    if (existing?.photoUrl) {
      const oldFilename = existing.photoUrl.replace("/uploads/", "");
      const oldPath = join(uploadDir(), oldFilename);
      unlink(oldPath).catch(() => {});
    }

    const photoUrl = `/uploads/${file.filename}`;
    const account = await this.prisma.publicAccount.update({
      where: { id: accountId },
      data: { photoUrl }
    });

    return this.publicSession(account);
  }

  private async publicSession(account: { id: string; email: string; name: string }) {
    const fullAccount = await this.prisma.publicAccount.findUnique({
      where: { id: account.id },
      include: {
        lga: { select: { id: true, name: true } },
        ward: { select: { id: true, name: true } },
        pollingUnit: { select: { id: true, code: true, name: true, lgaId: true, wardId: true } }
      }
    });
    if (!fullAccount) throw new UnauthorizedException("Invalid account");

    const payload = { sub: account.id, email: account.email, role: "PUBLIC", name: account.name, kind: "public" };
    return {
      accessToken: await this.jwt.signAsync(payload, {
        expiresIn: (this.config.get<string>("JWT_EXPIRES_IN") || "8h") as never
      }),
      user: {
        id: account.id,
        name: account.name,
        email: account.email,
        role: "PUBLIC",
        photoUrl: fullAccount.photoUrl ?? null,
        bio: fullAccount.bio ?? null,
        lgaId: fullAccount.lgaId,
        wardId: fullAccount.wardId,
        pollingUnitId: fullAccount.pollingUnitId,
        lga: fullAccount.lga,
        ward: fullAccount.ward,
        pollingUnit: fullAccount.pollingUnit
      }
    };
  }
}
