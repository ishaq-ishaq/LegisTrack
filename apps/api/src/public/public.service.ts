import { Injectable, NotFoundException } from "@nestjs/common";
import { Prisma, PublicationStatus } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";

const published = { publicationStatus: PublicationStatus.PUBLISHED };
const PUBLIC_CACHE_MS = 120_000;

type CacheEntry<T> = {
  expiresAt: number;
  value: T;
};

type SearchRecord = {
  id: string;
  entityId: string;
  entityType: string;
  assemblyId: string;
  assemblySlug: string;
  title: string;
  subtitle: string | null;
  body: string | null;
  url: string;
  status: string | null;
  recordDate: Date | null;
  updatedAt: Date;
  rank: number;
  highlight: string | null;
};

@Injectable()
export class PublicService {
  private readonly cache = new Map<string, CacheEntry<unknown>>();

  constructor(private readonly prisma: PrismaService) {}

  private async cached<T>(key: string, factory: () => Promise<T>, ttl = PUBLIC_CACHE_MS): Promise<T> {
    const now = Date.now();
    const hit = this.cache.get(key);

    if (hit && hit.expiresAt > now) {
      return hit.value as T;
    }

    const value = await factory();
    this.cache.set(key, { value, expiresAt: now + ttl });
    return value;
  }

  bust(...keys: string[]) {
    if (keys.length === 0) {
      this.cache.clear();
      return;
    }

    for (const key of keys) {
      for (const cachedKey of this.cache.keys()) {
        if (cachedKey === key || cachedKey.startsWith(`${key}:`)) {
          this.cache.delete(cachedKey);
        }
      }
    }
  }

  assemblies() {
    return this.cached("assemblies", () =>
      this.prisma.assembly.findMany({
        where: published,
        orderBy: { number: "desc" },
        select: {
          id: true,
          number: true,
          name: true,
          slug: true,
          startDate: true,
          endDate: true,
          isCurrent: true
        }
      })
    );
  }

  async currentAssembly() {
    return this.cached("assembly:current", async () => {
      const current = await this.prisma.assembly.findFirst({
        where: { ...published, isCurrent: true },
        orderBy: { number: "desc" }
      });

      if (current) return current;

      const fallback = await this.prisma.assembly.findFirst({
        where: published,
        orderBy: { number: "desc" }
      });
      if (!fallback) throw new NotFoundException("No published assembly found");
      return fallback;
    });
  }

  async resolveAssembly(selector?: string) {
    if (!selector) return this.currentAssembly();

    return this.cached(`assembly:selector:${selector}`, async () => {
      const assembly = await this.prisma.assembly.findFirst({
        where: {
          publicationStatus: PublicationStatus.PUBLISHED,
          OR: [{ id: selector }, { slug: selector }]
        }
      });

      if (!assembly) throw new NotFoundException("Assembly not found");
      return assembly;
    }, 3_600_000);
  }

  async home(selector?: string) {
    const assembly = await this.resolveAssembly(selector);
    return this.cached(`home:${assembly.id}`, async () => {
      const scoped = { assemblyId: assembly.id, publicationStatus: PublicationStatus.PUBLISHED };
      const [totalBills, activeBills, passedBills, members, committees, motions, recentBills, recentMotions, featuredCommittees, recentDocuments] =
      await Promise.all([
        this.prisma.bill.count({ where: scoped }),
        this.prisma.bill.count({
          where: { ...scoped, stage: { notIn: ["PASSED", "ASSENTED", "WITHDRAWN"] } }
        }),
        this.prisma.bill.count({
          where: { ...scoped, stage: { in: ["PASSED", "ASSENTED"] } }
        }),
        this.prisma.member.count({ where: scoped }),
        this.prisma.committee.count({ where: scoped }),
        this.prisma.motion.count({ where: scoped }),
        this.prisma.bill.findMany({
          where: scoped,
          select: {
            id: true,
            billNo: true,
            title: true,
            summary: true,
            category: true,
            stage: true,
            introducedAt: true,
            updatedAt: true,
            sponsor: { select: { fullName: true, title: true, constituency: true } },
            hearings: {
              where: { publicationStatus: PublicationStatus.PUBLISHED },
              select: { id: true, title: true, startsAt: true, status: true },
              orderBy: { startsAt: "desc" },
              take: 3
            }
          },
          orderBy: { updatedAt: "desc" },
          take: 6
        }),
        this.prisma.motion.findMany({
          where: scoped,
          select: {
            id: true,
            reference: true,
            title: true,
            status: true,
            movedAt: true,
            updatedAt: true,
            sponsor: { select: { fullName: true, title: true, constituency: true } }
          },
          orderBy: { updatedAt: "desc" },
          take: 5
        }),
        this.prisma.committee.findMany({
          where: scoped,
          select: {
            id: true,
            name: true,
            members: {
              select: {
                role: true,
                member: { select: { fullName: true, title: true } }
              }
            },
            reports: { select: { id: true } }
          },
          orderBy: { name: "asc" },
          take: 4
        }),
        this.prisma.document.findMany({
          where: scoped,
          select: { id: true, title: true, originalName: true, mimeType: true, size: true, url: true, updatedAt: true },
          orderBy: { updatedAt: "desc" },
          take: 6
        })
      ]);

      return {
        assembly,
        metrics: { totalBills, activeBills, passedBills, members, committees, motions },
        recentBills,
        recentMotions,
        featuredCommittees,
        recentDocuments
      };
    });
  }

  async bills(q?: string, selector?: string) {
    const assembly = await this.resolveAssembly(selector);
    return this.cached(`bills:${assembly.id}:${q || ""}`, () => this.prisma.bill.findMany({
      where: {
        assemblyId: assembly.id,
        publicationStatus: PublicationStatus.PUBLISHED,
        ...(q
          ? {
              OR: [
                { title: { contains: q, mode: "insensitive" } },
                { billNo: { contains: q, mode: "insensitive" } },
                { summary: { contains: q, mode: "insensitive" } },
                { sponsor: { fullName: { contains: q, mode: "insensitive" } } }
              ]
            }
          : {})
      },
      select: {
        id: true,
        billNo: true,
        title: true,
        summary: true,
        category: true,
        stage: true,
        introducedAt: true,
        createdAt: true,
        updatedAt: true,
        sponsor: { select: { fullName: true, title: true, constituency: true } }
      },
      orderBy: { updatedAt: "desc" }
    }));
  }

  async bill(id: string, selector?: string) {
    const assembly = selector ? await this.resolveAssembly(selector) : null;
    const bill = await this.cached(`bill:${id}:${assembly?.id || "any"}`, () => this.prisma.bill.findFirst({
      where: { id, publicationStatus: PublicationStatus.PUBLISHED, ...(assembly ? { assemblyId: assembly.id } : {}) },
      include: {
        assembly: { select: { id: true, name: true, slug: true, number: true } },
        sponsor: true,
        documents: { where: published, orderBy: { updatedAt: "desc" } },
        stages: { orderBy: { actionAt: "asc" } },
        hearings: {
          where: published,
          include: { committee: { select: { id: true, name: true } } },
          orderBy: { startsAt: "desc" }
        }
      }
    }));

    if (!bill) throw new NotFoundException("Bill not found");
    return bill;
  }

  async members(selector?: string) {
    const assembly = await this.resolveAssembly(selector);
    return this.cached(`members:${assembly.id}`, () =>
      this.prisma.member.findMany({
        where: { assemblyId: assembly.id, ...published },
        select: {
          id: true,
          fullName: true,
          title: true,
          constituency: true,
          party: true,
          position: true,
          photoUrl: true,
          biography: true,
          updatedAt: true
        },
        orderBy: { fullName: "asc" }
      })
    );
  }

  async member(id: string, selector?: string) {
    const assembly = selector ? await this.resolveAssembly(selector) : null;
    const member = await this.cached(`member:${id}:${assembly?.id || "any"}`, () =>
      this.prisma.member.findFirst({
        where: { id, publicationStatus: PublicationStatus.PUBLISHED, ...(assembly ? { assemblyId: assembly.id } : {}) },
        include: {
          assembly: { select: { id: true, name: true, slug: true, number: true } },
          committees: {
            include: { committee: { select: { id: true, name: true } } }
          },
          sponsoredBills: {
            where: published,
            select: { id: true, billNo: true, title: true, stage: true, updatedAt: true },
            orderBy: { updatedAt: "desc" },
            take: 10
          }
        }
      })
    );

    if (!member) throw new NotFoundException("Member not found");
    return member;
  }

  parties() {
    return this.cached("parties", () =>
      this.prisma.party.findMany({
        select: { id: true, name: true, acronym: true, color: true, logoUrl: true },
        orderBy: { acronym: "asc" }
      }),
      3_600_000
    );
  }

  async motions(selector?: string) {
    const assembly = await this.resolveAssembly(selector);
    return this.cached(`motions:${assembly.id}`, () => this.prisma.motion.findMany({
      where: { assemblyId: assembly.id, ...published },
      select: {
        id: true,
        reference: true,
        title: true,
        summary: true,
        status: true,
        movedAt: true,
        updatedAt: true,
        histories: { orderBy: { actionAt: "asc" }, select: { id: true, status: true, note: true, actionAt: true } },
        sponsor: { select: { fullName: true, title: true, constituency: true } },
        hearings: {
          where: { publicationStatus: PublicationStatus.PUBLISHED },
          select: { id: true, title: true, startsAt: true, status: true, committee: { select: { name: true } } },
          orderBy: { startsAt: "desc" }
        }
      },
      orderBy: { updatedAt: "desc" }
    }));
  }

  async committees(selector?: string) {
    const assembly = await this.resolveAssembly(selector);
    return this.cached(`committees:${assembly.id}`, () => this.prisma.committee.findMany({
      where: { assemblyId: assembly.id, ...published },
      include: {
        members: {
          select: {
            id: true,
            role: true,
            member: { select: { id: true, fullName: true, title: true, constituency: true } }
          }
        },
        reports: { select: { id: true } },
        hearings: {
          where: { publicationStatus: PublicationStatus.PUBLISHED },
          select: { id: true, title: true, startsAt: true, status: true, venue: true },
          orderBy: { startsAt: "desc" },
          take: 5
        }
      },
      orderBy: { name: "asc" }
    }));
  }

  async sessions(selector?: string) {
    const assembly = await this.resolveAssembly(selector);
    return this.cached(`sessions:${assembly.id}`, async () => {
      const sessions = await this.prisma.plenarySession.findMany({
      where: { assemblyId: assembly.id, ...published },
      include: {
        orderPapers: true,
        proceedings: true,
        documents: { where: published },
        relatedBills: {
          include: { bill: { select: { id: true, billNo: true, title: true, stage: true, updatedAt: true } } },
          orderBy: { createdAt: "asc" }
        },
        relatedMotions: {
          include: { motion: { select: { id: true, reference: true, title: true, status: true, updatedAt: true } } },
          orderBy: { createdAt: "asc" }
        }
      }
      });
      return sessions.sort((a, b) => new Date(b.heldAt || b.scheduledAt || b.updatedAt).getTime() - new Date(a.heldAt || a.scheduledAt || a.updatedAt).getTime());
    });
  }

  async session(id: string, selector?: string) {
    const assembly = await this.resolveAssembly(selector);
    return this.cached(`session:${id}:${assembly.id}`, async () => {
      const session = await this.prisma.plenarySession.findFirst({
        where: { id, assemblyId: assembly.id, ...published },
        include: {
          orderPapers: { include: { documents: { where: published } } },
          proceedings: { include: { documents: { where: published } } },
          documents: { where: published },
          relatedBills: {
            include: { bill: { select: { id: true, billNo: true, title: true, stage: true, updatedAt: true } } },
            orderBy: { createdAt: "asc" }
          },
          relatedMotions: {
            include: { motion: { select: { id: true, reference: true, title: true, status: true, updatedAt: true } } },
            orderBy: { createdAt: "asc" }
          }
        }
      });
      if (!session) throw new NotFoundException("Session not found");
      return session;
    });
  }

  async calendar(selector?: string, filters: { from?: string; to?: string } = {}) {
    const assembly = await this.resolveAssembly(selector);
    const from = filters.from ? new Date(filters.from) : undefined;
    const to = filters.to ? new Date(filters.to) : undefined;
    const dateFilter = from || to ? { gte: from, lte: to } : undefined;

    return this.cached(`calendar:${assembly.id}:${filters.from || ""}:${filters.to || ""}`, async () => {
      const sessions = await this.prisma.plenarySession.findMany({
        where: {
          assemblyId: assembly.id,
          ...published,
          ...(dateFilter ? { OR: [{ scheduledAt: dateFilter }, { heldAt: dateFilter }] } : {})
        },
        include: {
          documents: { where: published },
          relatedBills: { include: { bill: { select: { id: true, billNo: true, title: true, stage: true } } } },
          relatedMotions: { include: { motion: { select: { id: true, reference: true, title: true, status: true } } } }
        }
      });
      return sessions
        .map((session) => ({ ...session, calendarDate: session.scheduledAt || session.heldAt }))
        .sort((a, b) => new Date(a.calendarDate || a.updatedAt).getTime() - new Date(b.calendarDate || b.updatedAt).getTime());
    });
  }

  async documents(selector?: string) {
    const assembly = await this.resolveAssembly(selector);
    return this.cached(`documents:${assembly.id}`, () =>
      this.prisma.document.findMany({
        where: { assemblyId: assembly.id, ...published },
        select: {
          id: true,
          title: true,
          originalName: true,
          mimeType: true,
          size: true,
          url: true,
          billId: true,
          motionId: true,
          reportId: true,
          hearingId: true,
          createdAt: true,
          updatedAt: true
        },
        orderBy: { updatedAt: "desc" }
      })
    );
  }

  async hearings(selector?: string, filters: { committeeId?: string; billId?: string; motionId?: string; status?: string; timing?: string } = {}) {
    const assembly = await this.resolveAssembly(selector);
    const { committeeId = "", billId = "", motionId = "", status = "", timing = "" } = filters;
    const key = `hearings:${assembly.id}:${committeeId}:${billId}:${motionId}:${status}:${timing}`;
    return this.cached(key, async () => {
      const now = new Date();
      return this.prisma.hearing.findMany({
        where: {
          assemblyId: assembly.id,
          publicationStatus: PublicationStatus.PUBLISHED,
          ...(committeeId ? { committeeId } : {}),
          ...(billId ? { billId } : {}),
          ...(motionId ? { motionId } : {}),
          ...(status ? { status: status as any } : {}),
          ...(timing === "upcoming" ? { OR: [{ startsAt: null }, { startsAt: { gte: now } }] } : {}),
          ...(timing === "concluded" ? { startsAt: { lt: now } } : {})
        },
        include: {
          committee: { select: { id: true, name: true } },
          bill: { select: { id: true, billNo: true, title: true } },
          motion: { select: { id: true, reference: true, title: true } },
          documents: { where: published, select: { id: true, title: true, originalName: true, url: true } },
          _count: { select: { submissions: true } }
        },
        orderBy: [{ startsAt: "desc" }, { updatedAt: "desc" }]
      });
    }, 60_000);
  }

  async hearing(id: string, selector?: string) {
    const assembly = selector ? await this.resolveAssembly(selector) : null;
    const hearing = await this.cached(`hearing:${id}:${assembly?.id || "any"}`, async () => {
      const result = await this.prisma.hearing.findFirst({
        where: { id, publicationStatus: PublicationStatus.PUBLISHED, ...(assembly ? { assemblyId: assembly.id } : {}) },
        include: {
          assembly: { select: { id: true, name: true, slug: true, number: true } },
          committee: { select: { id: true, name: true, mandate: true } },
          bill: { select: { id: true, billNo: true, title: true, stage: true } },
          motion: { select: { id: true, reference: true, title: true, status: true } },
          documents: { where: published, select: { id: true, title: true, originalName: true, url: true } },
          _count: { select: { submissions: true } }
        }
      });
      if (!result) throw new NotFoundException("Hearing not found");
      return result;
    }, 60_000);
    return hearing;
  }

  async search(q: string, selector?: string) {
    if (!q.trim()) {
      return this.emptySearchResult();
    }

    const assembly = await this.resolveAssembly(selector);
    return this.cached(`search:${assembly.id}:${q.trim().toLowerCase()}`, async () => {
      const records = await this.searchRecords(q, assembly.id, assembly.slug, 40).catch(() => null);
      if (records) return this.groupSearchRecords(records);
      return this.fallbackSearch(q, assembly.id);
    }, 10_000);
  }

  async suggest(q: string, selector?: string) {
    if (q.trim().length < 2) return [];
    const assembly = await this.resolveAssembly(selector);
    return this.cached(`suggest:${assembly.id}:${q.trim().toLowerCase()}`, async () => {
      const records = await this.searchRecords(q, assembly.id, assembly.slug, 8).catch(() => null);
      if (!records) {
        const fallback = await this.fallbackSearch(q, assembly.id);
        return fallback.results.slice(0, 8);
      }
      return records.map((record) => this.toSearchItem(record));
    }, 5_000);
  }

  private async searchRecords(q: string, assemblyId: string, assemblySlug: string, limit: number) {
    const term = q.trim();
    const like = `%${term}%`;
    return this.prisma.$queryRaw<SearchRecord[]>(Prisma.sql`
      SELECT
        "id",
        "entityId",
        "entityType",
        "assemblyId",
        "assemblySlug",
        "title",
        "subtitle",
        "body",
        "url",
        "status",
        "recordDate",
        "updatedAt",
        (
          ts_rank_cd("searchVector", plainto_tsquery('simple', ${term})) * 8
          + similarity("searchText", ${term}) * 4
          + word_similarity(${term}, "searchText") * 6
          + CASE WHEN lower("title") = lower(${term}) THEN 12 ELSE 0 END
          + CASE WHEN lower("title") LIKE lower(${like}) THEN 5 ELSE 0 END
          + CASE WHEN lower(coalesce("subtitle", '')) LIKE lower(${like}) THEN 3 ELSE 0 END
        )::float AS "rank",
        ts_headline('simple', "searchText", plainto_tsquery('simple', ${term}), 'MaxWords=18, MinWords=6, ShortWord=3, HighlightAll=false') AS "highlight"
      FROM "PublicSearchRecord"
      WHERE
        ("assemblyId" = ${assemblyId} OR "assemblySlug" = ${assemblySlug})
        AND (
          "searchVector" @@ plainto_tsquery('simple', ${term})
          OR "searchText" % ${term}
          OR word_similarity(${term}, "searchText") > 0.25
          OR "searchText" ILIKE ${like}
          OR "title" ILIKE ${like}
          OR coalesce("subtitle", '') ILIKE ${like}
        )
      ORDER BY "rank" DESC, "updatedAt" DESC
      LIMIT ${limit}
    `);
  }

  private toSearchItem(record: SearchRecord) {
    return {
      id: record.entityId,
      searchId: record.id,
      type: record.entityType,
      title: record.title,
      label: record.title,
      subtitle: record.subtitle,
      body: record.body,
      url: record.url,
      status: record.status,
      date: record.recordDate,
      updatedAt: record.updatedAt,
      rank: Number(record.rank || 0),
      highlight: record.highlight
    };
  }

  private groupSearchRecords(records: SearchRecord[]) {
    const results = records.map((record) => this.toSearchItem(record));
    return {
      results,
      bills: results.filter((item) => item.type === "bill").map((item) => ({ ...item, billNo: item.subtitle?.split(" ")[0] || "" })),
      motions: results.filter((item) => item.type === "motion").map((item) => ({ ...item, reference: item.subtitle?.split(" ")[0] || "" })),
      members: results.filter((item) => item.type === "member").map((item) => ({ ...item, fullName: item.title, constituency: item.subtitle || "" })),
      committees: results.filter((item) => item.type === "committee").map((item) => ({ ...item, name: item.title, mandate: item.body || item.subtitle || "" })),
      hearings: results.filter((item) => item.type === "hearing"),
      sessions: results.filter((item) => item.type === "session"),
      documents: results.filter((item) => item.type === "document")
    };
  }

  private emptySearchResult() {
    return { results: [], bills: [], motions: [], members: [], committees: [], hearings: [], sessions: [], documents: [] };
  }

  private async fallbackSearch(q: string, assemblyId: string) {
      const contains = { contains: q, mode: "insensitive" as const };
      const scoped = { assemblyId, publicationStatus: PublicationStatus.PUBLISHED };
      const [bills, motions, members, committees, hearings, sessions, documents] = await Promise.all([
        this.prisma.bill.findMany({
          where: { ...scoped, OR: [{ title: contains }, { billNo: contains }] },
          include: { sponsor: true },
          take: 10
        }),
        this.prisma.motion.findMany({
          where: { ...scoped, OR: [{ title: contains }, { reference: contains }] },
          include: { sponsor: true },
          take: 10
        }),
        this.prisma.member.findMany({
          where: { ...scoped, OR: [{ fullName: contains }, { constituency: contains }] },
          take: 10
        }),
        this.prisma.committee.findMany({
          where: { ...scoped, OR: [{ name: contains }, { mandate: contains }] },
          take: 10
        }),
        this.prisma.hearing.findMany({
          where: { ...scoped, OR: [{ title: contains }, { venue: contains }, { notes: contains }] },
          include: { committee: { select: { name: true } } },
          take: 10
        }),
        this.prisma.plenarySession.findMany({
          where: { ...scoped, OR: [{ title: contains }, { sittingNo: contains }, { attendanceNote: contains }] },
          take: 10
        }),
        this.prisma.document.findMany({
          where: { ...scoped, OR: [{ title: contains }, { originalName: contains }] },
          take: 10
        })
      ]);

    const results = [
      ...bills.map((bill) => ({ id: bill.id, type: "bill", title: bill.title, label: bill.title, subtitle: bill.billNo, url: `/bills/${bill.id}`, status: bill.stage, updatedAt: bill.updatedAt })),
      ...motions.map((motion) => ({ id: motion.id, type: "motion", title: motion.title, label: motion.title, subtitle: motion.reference, url: `/motions?q=${encodeURIComponent(motion.reference)}`, status: motion.status, updatedAt: motion.updatedAt })),
      ...members.map((member) => ({ id: member.id, type: "member", title: member.fullName, label: member.fullName, subtitle: member.constituency, url: `/members/${member.id}`, updatedAt: member.updatedAt })),
      ...committees.map((committee) => ({ id: committee.id, type: "committee", title: committee.name, label: committee.name, subtitle: committee.mandate, url: `/committees?q=${encodeURIComponent(committee.name)}`, updatedAt: committee.updatedAt })),
      ...hearings.map((hearing) => ({ id: hearing.id, type: "hearing", title: hearing.title, label: hearing.title, subtitle: hearing.committee?.name, url: `/hearings/${hearing.id}`, status: hearing.status, updatedAt: hearing.updatedAt })),
      ...sessions.map((session) => ({ id: session.id, type: "session", title: session.title, label: session.title, subtitle: session.sittingNo, url: `/documents?q=${encodeURIComponent(session.sittingNo)}`, status: "Plenary Session", updatedAt: session.updatedAt })),
      ...documents.map((document) => ({ id: document.id, type: "document", title: document.title, label: document.title, subtitle: document.originalName, url: document.url, updatedAt: document.updatedAt }))
    ];

    return { results, bills, motions, members, committees, hearings, sessions, documents };
  }
}
