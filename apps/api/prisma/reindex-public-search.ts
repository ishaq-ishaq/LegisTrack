import { PrismaClient, PublicationStatus } from "@prisma/client";

const prisma = new PrismaClient();

type SearchRecord = {
  id: string;
  entityId: string;
  entityType: string;
  assemblyId: string;
  assemblySlug: string;
  title: string;
  subtitle?: string | null;
  body?: string | null;
  url: string;
  status?: string | null;
  recordDate?: Date | null;
  searchText: string;
  updatedAt: Date;
};

const text = (...parts: Array<unknown>) =>
  parts
    .flatMap((part) => Array.isArray(part) ? part : [part])
    .filter((part) => part !== null && part !== undefined && String(part).trim())
    .map((part) => String(part).trim())
    .join(" ");

async function main() {
  const assemblies = await prisma.assembly.findMany({
    where: { publicationStatus: PublicationStatus.PUBLISHED },
    include: {
      bills: {
        where: { publicationStatus: PublicationStatus.PUBLISHED },
        include: { sponsor: true, documents: { where: { publicationStatus: PublicationStatus.PUBLISHED } } }
      },
      motions: {
        where: { publicationStatus: PublicationStatus.PUBLISHED },
        include: { sponsor: true, documents: { where: { publicationStatus: PublicationStatus.PUBLISHED } } }
      },
      members: {
        where: { publicationStatus: PublicationStatus.PUBLISHED },
        include: { sponsoredBills: { where: { publicationStatus: PublicationStatus.PUBLISHED }, select: { title: true, billNo: true } } }
      },
      committees: {
        where: { publicationStatus: PublicationStatus.PUBLISHED },
        include: {
          members: { include: { member: true } },
          hearings: { select: { title: true, notes: true } },
          reports: { select: { title: true, summary: true } }
        }
      },
      hearings: {
        where: { publicationStatus: PublicationStatus.PUBLISHED },
        include: {
          committee: { select: { name: true } },
          bill: { select: { billNo: true, title: true } },
          motion: { select: { reference: true, title: true } },
          documents: { where: { publicationStatus: PublicationStatus.PUBLISHED } }
        }
      },
      sessions: {
        where: { publicationStatus: PublicationStatus.PUBLISHED },
        include: {
          orderPapers: { select: { title: true, agenda: true } },
          proceedings: { select: { title: true, summary: true } },
          documents: { where: { publicationStatus: PublicationStatus.PUBLISHED } },
          relatedBills: { include: { bill: { select: { billNo: true, title: true, stage: true } } } },
          relatedMotions: { include: { motion: { select: { reference: true, title: true, status: true } } } }
        }
      },
      documents: {
        where: { publicationStatus: PublicationStatus.PUBLISHED },
        include: {
          bill: { select: { billNo: true, title: true } },
          motion: { select: { reference: true, title: true } },
          session: { select: { sittingNo: true, title: true } }
        }
      }
    }
  });

  const records: SearchRecord[] = [];

  for (const assembly of assemblies) {
    const assemblyLabel = text(assembly.name, assembly.slug, `${assembly.number}th Assembly`);

    for (const bill of assembly.bills) {
      const sponsor = text(bill.sponsor?.title, bill.sponsor?.fullName, bill.sponsor?.constituency);
      records.push({
        id: `bill:${bill.id}`,
        entityId: bill.id,
        entityType: "bill",
        assemblyId: assembly.id,
        assemblySlug: assembly.slug,
        title: bill.title,
        subtitle: text(bill.billNo, sponsor),
        body: bill.summary,
        url: `/bills/${bill.id}?assembly=${encodeURIComponent(assembly.slug)}`,
        status: bill.stage,
        recordDate: bill.lastActionAt || bill.introducedAt || bill.updatedAt,
        searchText: text("bill", bill.billNo, bill.title, bill.summary, bill.category, bill.stage, sponsor, bill.documents.map((doc) => text(doc.title, doc.originalName)), assemblyLabel),
        updatedAt: bill.updatedAt
      });
    }

    for (const motion of assembly.motions) {
      const sponsor = text(motion.sponsor?.title, motion.sponsor?.fullName, motion.sponsor?.constituency);
      records.push({
        id: `motion:${motion.id}`,
        entityId: motion.id,
        entityType: "motion",
        assemblyId: assembly.id,
        assemblySlug: assembly.slug,
        title: motion.title,
        subtitle: text(motion.reference, sponsor),
        body: motion.summary,
        url: `/motions?assembly=${encodeURIComponent(assembly.slug)}&q=${encodeURIComponent(motion.reference)}`,
        status: motion.status,
        recordDate: motion.movedAt || motion.updatedAt,
        searchText: text("motion", motion.reference, motion.title, motion.summary, motion.status, sponsor, motion.documents.map((doc) => text(doc.title, doc.originalName)), assemblyLabel),
        updatedAt: motion.updatedAt
      });
    }

    for (const member of assembly.members) {
      records.push({
        id: `member:${member.id}`,
        entityId: member.id,
        entityType: "member",
        assemblyId: assembly.id,
        assemblySlug: assembly.slug,
        title: text(member.title, member.fullName),
        subtitle: text(member.constituency, member.party, member.position),
        body: member.biography,
        url: `/members/${member.id}?assembly=${encodeURIComponent(assembly.slug)}`,
        status: member.position,
        recordDate: member.updatedAt,
        searchText: text("member representative honourable hon", member.title, member.fullName, member.constituency, member.party, member.position, member.biography, member.sponsoredBills.map((bill) => text(bill.billNo, bill.title)), assemblyLabel),
        updatedAt: member.updatedAt
      });
    }

    for (const committee of assembly.committees) {
      const memberNames = committee.members.map((item) => text(item.role, item.member.title, item.member.fullName, item.member.constituency));
      records.push({
        id: `committee:${committee.id}`,
        entityId: committee.id,
        entityType: "committee",
        assemblyId: assembly.id,
        assemblySlug: assembly.slug,
        title: committee.name,
        subtitle: text(`${committee.members.length} members`, committee.mandate),
        body: committee.mandate,
        url: `/committees?assembly=${encodeURIComponent(assembly.slug)}&q=${encodeURIComponent(committee.name)}`,
        status: "Committee",
        recordDate: committee.updatedAt,
        searchText: text("committee", committee.name, committee.mandate, memberNames, committee.hearings.map((item) => text(item.title, item.notes)), committee.reports.map((item) => text(item.title, item.summary)), assemblyLabel),
        updatedAt: committee.updatedAt
      });
    }

    for (const hearing of assembly.hearings) {
      records.push({
        id: `hearing:${hearing.id}`,
        entityId: hearing.id,
        entityType: "hearing",
        assemblyId: assembly.id,
        assemblySlug: assembly.slug,
        title: hearing.title,
        subtitle: text(hearing.committee.name, hearing.venue, hearing.bill?.billNo, hearing.motion?.reference),
        body: hearing.notes,
        url: `/hearings/${hearing.id}?assembly=${encodeURIComponent(assembly.slug)}`,
        status: hearing.status,
        recordDate: hearing.startsAt || hearing.heldAt || hearing.updatedAt,
        searchText: text("public hearing memorandum committee participation", hearing.title, hearing.type, hearing.status, hearing.venue, hearing.notes, hearing.committee.name, hearing.bill?.billNo, hearing.bill?.title, hearing.motion?.reference, hearing.motion?.title, hearing.documents.map((doc) => text(doc.title, doc.originalName)), assemblyLabel),
        updatedAt: hearing.updatedAt
      });
    }

    for (const session of assembly.sessions) {
      const sessionDate = session.scheduledAt || session.heldAt || session.updatedAt;
      records.push({
        id: `session:${session.id}`,
        entityId: session.id,
        entityType: "session",
        assemblyId: assembly.id,
        assemblySlug: assembly.slug,
        title: session.title,
        subtitle: text(session.sittingNo, sessionDate.toISOString().slice(0, 10)),
        body: session.attendanceNote,
        url: `/calendar/${session.id}?assembly=${encodeURIComponent(assembly.slug)}`,
        status: session.status || "Plenary Session",
        recordDate: sessionDate,
        searchText: text(
          "plenary session sitting order paper proceeding",
          session.sittingNo,
          session.title,
          session.attendanceNote,
          session.orderPapers.map((item) => text(item.title, item.agenda)),
          session.proceedings.map((item) => text(item.title, item.summary)),
          session.relatedBills.map((item) => text(item.bill.billNo, item.bill.title, item.bill.stage)),
          session.relatedMotions.map((item) => text(item.motion.reference, item.motion.title, item.motion.status)),
          session.documents.map((doc) => text(doc.title, doc.originalName)),
          assemblyLabel
        ),
        updatedAt: session.updatedAt
      });
    }

    for (const document of assembly.documents) {
      records.push({
        id: `document:${document.id}`,
        entityId: document.id,
        entityType: "document",
        assemblyId: assembly.id,
        assemblySlug: assembly.slug,
        title: document.title,
        subtitle: text(document.originalName, document.bill?.billNo, document.motion?.reference, document.session?.sittingNo),
        body: text(document.bill?.title, document.motion?.title, document.session?.title),
        url: document.url,
        status: document.mimeType,
        recordDate: document.createdAt,
        searchText: text("document file pdf report order paper proceeding", document.title, document.originalName, document.mimeType, document.bill?.billNo, document.bill?.title, document.motion?.reference, document.motion?.title, document.session?.sittingNo, document.session?.title, assemblyLabel),
        updatedAt: document.updatedAt
      });
    }
  }

  await prisma.$executeRawUnsafe(`DELETE FROM "PublicSearchRecord"`);

  for (const record of records) {
    await prisma.$executeRaw`
      INSERT INTO "PublicSearchRecord" (
        "id", "entityId", "entityType", "assemblyId", "assemblySlug", "title", "subtitle",
        "body", "url", "status", "recordDate", "searchText", "updatedAt"
      )
      VALUES (
        ${record.id}, ${record.entityId}, ${record.entityType}, ${record.assemblyId}, ${record.assemblySlug},
        ${record.title}, ${record.subtitle}, ${record.body}, ${record.url}, ${record.status},
        ${record.recordDate}, ${record.searchText}, ${record.updatedAt}
      )
    `;
  }

  console.log(`Indexed ${records.length} public search records.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
