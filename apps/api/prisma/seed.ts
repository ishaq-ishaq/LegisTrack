import { PrismaClient, BillStage, HearingStatus, HearingType, HearingRegistrationStatus, MotionStatus, PublicationStatus, Role } from "@prisma/client";
import { hash } from "bcryptjs";
import { CURRENT_NINTH_ASSEMBLY_MEMBERS, syncCurrentNinthAssemblyMembers } from "./current-members";
import { importKatsinaPollingUnits } from "./polling-units";

const prisma = new PrismaClient();
const PUB = PublicationStatus.PUBLISHED;

async function cm(committeeId: string, memberId: string, role = "Member") {
  await prisma.committeeMember.upsert({
    where: { committeeId_memberId: { committeeId, memberId } },
    update: {},
    create: { committeeId, memberId, role }
  });
}

async function main() {
  // ─── Reference: Parties ──────────────────────────────────────────────────────
  const PARTIES = [
    { name: "All Progressives Congress",       acronym: "APC",  color: "#006633" },
    { name: "Peoples Democratic Party",         acronym: "PDP",  color: "#d4241d" },
    { name: "New Nigeria Peoples Party",        acronym: "NNPP", color: "#1a3a8f" },
    { name: "Labour Party",                     acronym: "LP",   color: "#1a7f4e" },
    { name: "All Progressives Grand Alliance",  acronym: "APGA", color: "#2e8b57" },
    { name: "Social Democratic Party",          acronym: "SDP",  color: "#e87722" },
    { name: "Action Democratic Party",          acronym: "ADP",  color: "#7b2d8b" },
    { name: "Young Progressive Party",          acronym: "YPP",  color: "#c8a800" },
    { name: "Accord Party",                     acronym: "AP",   color: "#005f9e" },
    { name: "African Democratic Congress",      acronym: "ADC",  color: "#8b0000" },
  ];
  for (const p of PARTIES) {
    await prisma.party.upsert({ where: { acronym: p.acronym }, update: { color: p.color }, create: p });
  }

  // ─── Reference: Constituencies (Katsina State — 34 LGAs) ────────────────────
  const CONSTITUENCIES = [
    { name: "Bakori", zone: "Central" },
    { name: "Batagarawa", zone: "Central" },
    { name: "Batsari", zone: "Eastern" },
    { name: "Baure", zone: "Eastern" },
    { name: "Bindawa", zone: "Central" },
    { name: "Charanchi", zone: "Eastern" },
    { name: "Dan Musa", zone: "Eastern" },
    { name: "Dandume", zone: "Central" },
    { name: "Danja", zone: "Central" },
    { name: "Daura", zone: "Eastern" },
    { name: "Dutsi", zone: "Eastern" },
    { name: "Dutsin-Ma", zone: "Central" },
    { name: "Faskari", zone: "Central" },
    { name: "Funtua", zone: "Central" },
    { name: "Ingawa", zone: "Eastern" },
    { name: "Jibia", zone: "Eastern" },
    { name: "Kafur", zone: "Central" },
    { name: "Kaita", zone: "Eastern" },
    { name: "Kankara", zone: "Western" },
    { name: "Kankia", zone: "Eastern" },
    { name: "Katsina", zone: "Eastern" },
    { name: "Kurfi", zone: "Central" },
    { name: "Kusada", zone: "Central" },
    { name: "Mai'adua", zone: "Eastern" },
    { name: "Malumfashi", zone: "Central" },
    { name: "Mani", zone: "Eastern" },
    { name: "Mashi", zone: "Eastern" },
    { name: "Matazu", zone: "Central" },
    { name: "Musawa", zone: "Central" },
    { name: "Rimi", zone: "Central" },
    { name: "Sabuwa", zone: "Western" },
    { name: "Safana", zone: "Western" },
    { name: "Sandamu", zone: "Eastern" },
    { name: "Zango", zone: "Eastern" },
  ];
  for (const c of CONSTITUENCIES) {
    await prisma.constituency.upsert({ where: { name: c.name }, update: {}, create: c });
  }

  // ─── Reference: House Roles ──────────────────────────────────────────────────
  const HOUSE_ROLES = [
    { title: "Speaker", rank: 1 },
    { title: "Deputy Speaker", rank: 2 },
    { title: "Majority Leader", rank: 3 },
    { title: "Deputy Majority Leader", rank: 4 },
    { title: "Minority Leader", rank: 5 },
    { title: "Deputy Minority Leader", rank: 6 },
    { title: "Chief Whip", rank: 7 },
    { title: "Deputy Chief Whip", rank: 8 },
    { title: "Member", rank: 99 },
  ];
  for (const r of HOUSE_ROLES) {
    await prisma.houseRole.upsert({ where: { title: r.title }, update: {}, create: r });
  }

  // ─── Admin user ──────────────────────────────────────────────────────────────
  const passwordHash = await hash("ChangeMe123!", 12);
  await prisma.user.upsert({
    where: { email: "admin@ktlegistrack.local" },
    update: {},
    create: { name: "System Administrator", email: "admin@ktlegistrack.local", passwordHash, role: Role.ADMIN }
  });

  const eighthAssembly = await prisma.assembly.upsert({
    where: { slug: "8th" },
    update: { name: "8th Assembly", number: 8, startDate: new Date("2019-06-11"), endDate: new Date("2023-06-12T23:59:59"), isCurrent: false, publicationStatus: PUB },
    create: { id: "assembly-8th", number: 8, name: "8th Assembly", slug: "8th", startDate: new Date("2019-06-11"), endDate: new Date("2023-06-12T23:59:59"), isCurrent: false, publicationStatus: PUB }
  });
  const ninthAssembly = await prisma.assembly.upsert({
    where: { slug: "9th" },
    update: { name: "9th Assembly", number: 9, startDate: new Date("2023-06-13"), endDate: new Date("2027-06-12T23:59:59"), isCurrent: true, publicationStatus: PUB },
    create: { id: "assembly-9th", number: 9, name: "9th Assembly", slug: "9th", startDate: new Date("2023-06-13"), endDate: new Date("2027-06-12T23:59:59"), isCurrent: true, publicationStatus: PUB }
  });
  await prisma.assembly.updateMany({ where: { id: { not: ninthAssembly.id } }, data: { isCurrent: false } });
  void eighthAssembly;

  // ─── Members ─────────────────────────────────────────────────────────────────
  const speaker = await prisma.member.upsert({
    where: { id: "m-speaker" },
    update: { assemblyId: ninthAssembly.id },
    create: {
      assemblyId: ninthAssembly.id,
      id: "m-speaker",
      title: "Rt. Hon.",
      fullName: "Nasir Yahaya Daura",
      constituency: "Daura Central",
      party: "APC",
      position: "Speaker",
      biography: "Rt. Hon. Nasir Yahaya Daura serves as the Speaker of the Katsina State House of Assembly, 9th Session. An experienced legislator and legal practitioner, he was first elected in 2019 and re-elected in 2023. He chairs the Committee on Rules and Business.",
      publicationStatus: PUB
    }
  });

  const deputySpeaker = await prisma.member.upsert({
    where: { id: "m-deputy-speaker" },
    update: { assemblyId: ninthAssembly.id },
    create: {
      assemblyId: ninthAssembly.id,
      id: "m-deputy-speaker",
      title: "Dr.",
      fullName: "Sadiq Umar Rimi",
      constituency: "Danja",
      party: "APC",
      position: "Deputy Speaker",
      biography: "Dr. Sadiq Umar Rimi is the Deputy Speaker of the Katsina State House of Assembly. A physician by training, he has been a member since 2019 and serves on the Health & Social Welfare Committee.",
      publicationStatus: PUB
    }
  });

  const aminuBello = await prisma.member.upsert({
    where: { id: "m-aminu-bello" },
    update: { assemblyId: ninthAssembly.id },
    create: {
      assemblyId: ninthAssembly.id,
      id: "m-aminu-bello",
      title: "Hon.",
      fullName: "Aminu Bello",
      constituency: "Katsina South",
      party: "APC",
      position: "Majority Leader",
      biography: "Hon. Aminu Bello is the Majority Leader of the House. A lawyer and former local government chairman, he chairs the Public Accounts Committee. First elected 2019, returned 2023.",
      publicationStatus: PUB
    }
  });

  const zainabLawal = await prisma.member.upsert({
    where: { id: "m-zainab-lawal" },
    update: { assemblyId: ninthAssembly.id },
    create: {
      assemblyId: ninthAssembly.id,
      id: "m-zainab-lawal",
      title: "Hon.",
      fullName: "Zainab Lawal",
      constituency: "Funtua East",
      party: "APC",
      position: "Member",
      biography: "Hon. Zainab Lawal represents Funtua East Constituency and chairs the Committee on Education, Science & Technology. A former secondary school principal, she is a leading voice on education reform.",
      publicationStatus: PUB
    }
  });

  const hadizaYakubu = await prisma.member.upsert({
    where: { id: "m-hadiza-yakubu" },
    update: { assemblyId: ninthAssembly.id },
    create: {
      assemblyId: ninthAssembly.id,
      id: "m-hadiza-yakubu",
      title: "Hon.",
      fullName: "Hadiza Yakubu",
      constituency: "Daura West",
      party: "PDP",
      position: "Minority Leader",
      biography: "Hon. Hadiza Yakubu is the Minority Leader, representing Daura West Constituency. A public health practitioner, she chairs the Committee on Health & Social Welfare.",
      publicationStatus: PUB
    }
  });

  const musaDanladi = await prisma.member.upsert({
    where: { id: "m-musa-danladi" },
    update: { assemblyId: ninthAssembly.id },
    create: {
      assemblyId: ninthAssembly.id,
      id: "m-musa-danladi",
      title: "Hon.",
      fullName: "Musa Danladi",
      constituency: "Katsina North",
      party: "APC",
      position: "Member",
      biography: "Hon. Musa Danladi represents Katsina North and chairs the Committee on Agriculture & Rural Development. A prominent farmer and agribusiness entrepreneur.",
      publicationStatus: PUB
    }
  });

  const ibrahimSada = await prisma.member.upsert({
    where: { id: "m-ibrahim-sada" },
    update: { assemblyId: ninthAssembly.id },
    create: {
      assemblyId: ninthAssembly.id,
      id: "m-ibrahim-sada",
      title: "Hon.",
      fullName: "Ibrahim Sada",
      constituency: "Kankia",
      party: "APC",
      position: "Member",
      biography: "Hon. Ibrahim Sada represents Kankia Constituency and chairs the Committee on Finance & Appropriations. A chartered accountant with experience in public sector finance.",
      publicationStatus: PUB
    }
  });

  const fatimaAbubakar = await prisma.member.upsert({
    where: { id: "m-fatima-abubakar" },
    update: { assemblyId: ninthAssembly.id },
    create: {
      assemblyId: ninthAssembly.id,
      id: "m-fatima-abubakar",
      title: "Hon.",
      fullName: "Fatima Abubakar",
      constituency: "Malumfashi",
      party: "NNPP",
      position: "Member",
      biography: "Hon. Fatima Abubakar represents Malumfashi Constituency. A strong advocate for women's rights and security reform, she chairs the Committee on Security & Home Affairs.",
      publicationStatus: PUB
    }
  });

  const saniUmar = await prisma.member.upsert({
    where: { id: "m-sani-umar" },
    update: { assemblyId: ninthAssembly.id },
    create: {
      assemblyId: ninthAssembly.id,
      id: "m-sani-umar",
      title: "Hon.",
      fullName: "Sani Umar",
      constituency: "Bakori",
      party: "APC",
      position: "Member",
      biography: "Hon. Sani Umar represents Bakori Constituency and chairs the Committee on Works & Transport. A civil engineer with 15 years of infrastructure project experience.",
      publicationStatus: PUB
    }
  });

  const yusufIdris = await prisma.member.upsert({
    where: { id: "m-yusuf-idris" },
    update: { assemblyId: ninthAssembly.id },
    create: {
      assemblyId: ninthAssembly.id,
      id: "m-yusuf-idris",
      title: "Hon.",
      fullName: "Yusuf Idris",
      constituency: "Kaita",
      party: "PDP",
      position: "Member",
      biography: "Hon. Yusuf Idris represents Kaita Constituency. A community development activist and member of the Committee on Health & Social Welfare.",
      publicationStatus: PUB
    }
  });

  const lawelSule = await prisma.member.upsert({
    where: { id: "m-lawal-sule" },
    update: { assemblyId: ninthAssembly.id },
    create: {
      assemblyId: ninthAssembly.id,
      id: "m-lawal-sule",
      title: "Hon.",
      fullName: "Lawal Sule",
      constituency: "Dutsin-Ma",
      party: "APC",
      position: "Member",
      biography: "Hon. Lawal Sule represents Dutsin-Ma Constituency. A veterinary doctor and livestock specialist serving on the Committee on Agriculture & Rural Development.",
      publicationStatus: PUB
    }
  });

  const raibiatuMusa = await prisma.member.upsert({
    where: { id: "m-rabiatu-musa" },
    update: { assemblyId: ninthAssembly.id },
    create: {
      assemblyId: ninthAssembly.id,
      id: "m-rabiatu-musa",
      title: "Hon.",
      fullName: "Rabiatu Musa",
      constituency: "Mani",
      party: "APC",
      position: "Member",
      biography: "Hon. Rabiatu Musa represents Mani Constituency. An educator and women's leader serving on the Committee on Education, Science & Technology.",
      publicationStatus: PUB
    }
  });

  // ─── Committees ───────────────────────────────────────────────────────────────
  const cPAC = await prisma.committee.upsert({
    where: { assemblyId_name: { assemblyId: ninthAssembly.id, name: "Public Accounts Committee" } },
    update: { assemblyId: ninthAssembly.id },
    create: {
      assemblyId: ninthAssembly.id,
      name: "Public Accounts Committee",
      mandate: "Oversight of government spending and audit of public accounts. Reviews reports of the Auditor-General and scrutinises financial management across all MDAs.",
      chairId: aminuBello.id,
      publicationStatus: PUB
    }
  });

  const cHealth = await prisma.committee.upsert({
    where: { assemblyId_name: { assemblyId: ninthAssembly.id, name: "Health & Social Welfare Committee" } },
    update: { assemblyId: ninthAssembly.id },
    create: {
      assemblyId: ninthAssembly.id,
      name: "Health & Social Welfare Committee",
      mandate: "Legislative oversight of healthcare delivery, public health policy, social welfare programmes, and primary health care infrastructure across Katsina State.",
      chairId: hadizaYakubu.id,
      publicationStatus: PUB
    }
  });

  const cEdu = await prisma.committee.upsert({
    where: { assemblyId_name: { assemblyId: ninthAssembly.id, name: "Education, Science & Technology Committee" } },
    update: { assemblyId: ninthAssembly.id },
    create: {
      assemblyId: ninthAssembly.id,
      name: "Education, Science & Technology Committee",
      mandate: "Oversight of basic and higher education, teacher welfare, SUBEB, tertiary institutions, and technology policy including digital infrastructure initiatives.",
      chairId: zainabLawal.id,
      publicationStatus: PUB
    }
  });

  const cAg = await prisma.committee.upsert({
    where: { assemblyId_name: { assemblyId: ninthAssembly.id, name: "Agriculture & Rural Development Committee" } },
    update: { assemblyId: ninthAssembly.id },
    create: {
      assemblyId: ninthAssembly.id,
      name: "Agriculture & Rural Development Committee",
      mandate: "Promotes agricultural productivity, rural livelihoods, livestock management, and agro-processing across Katsina's 34 Local Government Areas.",
      chairId: musaDanladi.id,
      publicationStatus: PUB
    }
  });

  const cFin = await prisma.committee.upsert({
    where: { assemblyId_name: { assemblyId: ninthAssembly.id, name: "Finance & Appropriations Committee" } },
    update: { assemblyId: ninthAssembly.id },
    create: {
      assemblyId: ninthAssembly.id,
      name: "Finance & Appropriations Committee",
      mandate: "Reviews and debates the annual budget, supplementary estimates, and revenue legislation. Oversees the State Internal Revenue Service and fiscal policy.",
      chairId: ibrahimSada.id,
      publicationStatus: PUB
    }
  });

  const cWorks = await prisma.committee.upsert({
    where: { assemblyId_name: { assemblyId: ninthAssembly.id, name: "Works & Transport Committee" } },
    update: { assemblyId: ninthAssembly.id },
    create: {
      assemblyId: ninthAssembly.id,
      name: "Works & Transport Committee",
      mandate: "Oversight of road infrastructure, bridges, public buildings, and transport policy. Reviews contracts for state capital works projects.",
      chairId: saniUmar.id,
      publicationStatus: PUB
    }
  });

  const cSec = await prisma.committee.upsert({
    where: { assemblyId_name: { assemblyId: ninthAssembly.id, name: "Security & Home Affairs Committee" } },
    update: { assemblyId: ninthAssembly.id },
    create: {
      assemblyId: ninthAssembly.id,
      name: "Security & Home Affairs Committee",
      mandate: "Legislative oversight of internal security, community policing, civil defence, and coordination with federal security agencies operating in Katsina State.",
      chairId: fatimaAbubakar.id,
      publicationStatus: PUB
    }
  });

  const cRules = await prisma.committee.upsert({
    where: { assemblyId_name: { assemblyId: ninthAssembly.id, name: "Rules & Business Committee" } },
    update: { assemblyId: ninthAssembly.id },
    create: {
      assemblyId: ninthAssembly.id,
      name: "Rules & Business Committee",
      mandate: "Coordinates legislative scheduling, order papers, and plenary business. Ensures procedural compliance and manages the House calendar.",
      chairId: speaker.id,
      publicationStatus: PUB
    }
  });

  // Committee memberships
  await cm(cPAC.id, aminuBello.id, "Chair");
  await cm(cPAC.id, ibrahimSada.id, "Deputy Chair");
  await cm(cPAC.id, zainabLawal.id, "Member");
  await cm(cPAC.id, yusufIdris.id, "Member");
  await cm(cPAC.id, lawelSule.id, "Member");

  await cm(cHealth.id, hadizaYakubu.id, "Chair");
  await cm(cHealth.id, deputySpeaker.id, "Member");
  await cm(cHealth.id, yusufIdris.id, "Member");
  await cm(cHealth.id, raibiatuMusa.id, "Member");
  await cm(cHealth.id, fatimaAbubakar.id, "Member");

  await cm(cEdu.id, zainabLawal.id, "Chair");
  await cm(cEdu.id, raibiatuMusa.id, "Deputy Chair");
  await cm(cEdu.id, musaDanladi.id, "Member");
  await cm(cEdu.id, saniUmar.id, "Member");

  await cm(cAg.id, musaDanladi.id, "Chair");
  await cm(cAg.id, lawelSule.id, "Deputy Chair");
  await cm(cAg.id, ibrahimSada.id, "Member");
  await cm(cAg.id, yusufIdris.id, "Member");

  await cm(cFin.id, ibrahimSada.id, "Chair");
  await cm(cFin.id, aminuBello.id, "Member");
  await cm(cFin.id, saniUmar.id, "Member");
  await cm(cFin.id, hadizaYakubu.id, "Member");

  await cm(cWorks.id, saniUmar.id, "Chair");
  await cm(cWorks.id, lawelSule.id, "Member");
  await cm(cWorks.id, musaDanladi.id, "Member");

  await cm(cSec.id, fatimaAbubakar.id, "Chair");
  await cm(cSec.id, ibrahimSada.id, "Member");
  await cm(cSec.id, aminuBello.id, "Member");
  await cm(cSec.id, raibiatuMusa.id, "Member");

  await cm(cRules.id, speaker.id, "Chair");
  await cm(cRules.id, deputySpeaker.id, "Deputy Chair");
  await cm(cRules.id, aminuBello.id, "Member");
  await cm(cRules.id, hadizaYakubu.id, "Member");

  // ─── Bills ────────────────────────────────────────────────────────────────────
  const b042 = await prisma.bill.upsert({
    where: { assemblyId_billNo: { assemblyId: ninthAssembly.id, billNo: "KSHA-B/2026/042" } },
    update: { assemblyId: ninthAssembly.id },
    create: {
      assemblyId: ninthAssembly.id,
      billNo: "KSHA-B/2026/042",
      title: "Katsina State Health Insurance Trust Fund (Amendment) Bill, 2026",
      summary: "A bill to amend the Katsina State Contributory Health Insurance Scheme (2018) to expand coverage to informal-sector workers, establish a dedicated Trust Fund, set contribution tiers for micro-enterprises, and reinforce accountability for premium administration.",
      category: "Health",
      stage: BillStage.COMMITTEE_REVIEW,
      introducedAt: new Date("2026-01-28"),
      lastActionAt: new Date("2026-04-14"),
      publicationStatus: PUB,
      sponsorId: aminuBello.id,
      stages: {
        create: [
          { stage: BillStage.DRAFTING, actionAt: new Date("2026-01-10"), note: "Drafted by sponsor's office in consultation with the Ministry of Health and the State Insurance Agency." },
          { stage: BillStage.FIRST_READING, actionAt: new Date("2026-01-28"), note: "Bill introduced by Hon. Aminu Bello. Read for the first time and ordered for second reading." },
          { stage: BillStage.SECOND_READING, actionAt: new Date("2026-02-18"), note: "Debated on its general principles. Passed with 34 ayes, 8 nays, 2 abstentions." },
          { stage: BillStage.COMMITTEE_REVIEW, actionAt: new Date("2026-04-14"), note: "Referred to the Health & Social Welfare Committee. Public memoranda invited. Hearings concluded 04 March." }
        ]
      }
    }
  });

  const b041 = await prisma.bill.upsert({
    where: { assemblyId_billNo: { assemblyId: ninthAssembly.id, billNo: "KSHA-B/2026/041" } },
    update: { assemblyId: ninthAssembly.id },
    create: {
      assemblyId: ninthAssembly.id,
      billNo: "KSHA-B/2026/041",
      title: "Basic Education Quality Assurance Bill, 2026",
      summary: "Establishes an independent Quality Assurance Agency for basic education in Katsina State, sets minimum standards for schools, and introduces mandatory annual performance audits for all public primary and junior secondary schools.",
      category: "Education",
      stage: BillStage.FIRST_READING,
      introducedAt: new Date("2026-04-12"),
      lastActionAt: new Date("2026-04-12"),
      publicationStatus: PUB,
      sponsorId: zainabLawal.id,
      stages: {
        create: [
          { stage: BillStage.FIRST_READING, actionAt: new Date("2026-04-12"), note: "Introduced by Hon. Zainab Lawal. Read for the first time; scheduled for second reading on 3 May 2026." }
        ]
      }
    }
  });

  const b040 = await prisma.bill.upsert({
    where: { assemblyId_billNo: { assemblyId: ninthAssembly.id, billNo: "KSHA-B/2026/040" } },
    update: { assemblyId: ninthAssembly.id },
    create: {
      assemblyId: ninthAssembly.id,
      billNo: "KSHA-B/2026/040",
      title: "Katsina Rural Water & Sanitation Authority (Establishment) Bill, 2026",
      summary: "Establishes the Katsina Rural Water & Sanitation Authority as a statutory body responsible for planning, construction, and maintenance of rural water schemes and sanitation infrastructure in the state's 34 LGAs.",
      category: "Infrastructure",
      stage: BillStage.ASSENTED,
      introducedAt: new Date("2025-11-04"),
      lastActionAt: new Date("2026-03-28"),
      publicationStatus: PUB,
      sponsorId: musaDanladi.id,
      stages: {
        create: [
          { stage: BillStage.FIRST_READING, actionAt: new Date("2025-11-04"), note: "Introduced at plenary." },
          { stage: BillStage.SECOND_READING, actionAt: new Date("2025-11-25"), note: "Debated and committed to the Works & Transport Committee." },
          { stage: BillStage.COMMITTEE_REVIEW, actionAt: new Date("2026-01-14"), note: "Committee completed review; report laid before the House." },
          { stage: BillStage.THIRD_READING, actionAt: new Date("2026-02-20"), note: "Passed at third reading with amendments. 41 ayes, 2 nays." },
          { stage: BillStage.PASSED, actionAt: new Date("2026-03-05"), note: "Clean copy certified by the Clerk; transmitted to the Governor." },
          { stage: BillStage.ASSENTED, actionAt: new Date("2026-03-28"), note: "Assented to by H.E. the Governor and published in the official gazette." }
        ]
      }
    }
  });

  const b039 = await prisma.bill.upsert({
    where: { assemblyId_billNo: { assemblyId: ninthAssembly.id, billNo: "KSHA-B/2026/039" } },
    update: { assemblyId: ninthAssembly.id },
    create: {
      assemblyId: ninthAssembly.id,
      billNo: "KSHA-B/2026/039",
      title: "Agro-Processing Industrial Cluster Bill, 2026",
      summary: "Provides a legal framework for the establishment of agro-processing industrial clusters across Katsina State, offering land and tax incentives to agribusiness investors and creating a dedicated management authority.",
      category: "Agriculture",
      stage: BillStage.PASSED,
      introducedAt: new Date("2026-01-14"),
      lastActionAt: new Date("2026-04-05"),
      publicationStatus: PUB,
      sponsorId: musaDanladi.id,
      stages: {
        create: [
          { stage: BillStage.FIRST_READING, actionAt: new Date("2026-01-14"), note: "Introduced by Hon. Musa Danladi." },
          { stage: BillStage.SECOND_READING, actionAt: new Date("2026-02-04"), note: "Broadly supported; committed to Agriculture Committee." },
          { stage: BillStage.COMMITTEE_REVIEW, actionAt: new Date("2026-03-11"), note: "Hearings held with farmer associations; committee report tabled." },
          { stage: BillStage.THIRD_READING, actionAt: new Date("2026-04-01"), note: "Passed at third reading. 38 ayes, 5 nays." },
          { stage: BillStage.PASSED, actionAt: new Date("2026-04-05"), note: "Certified by Clerk; awaiting executive assent." }
        ]
      }
    }
  });

  const b038 = await prisma.bill.upsert({
    where: { assemblyId_billNo: { assemblyId: ninthAssembly.id, billNo: "KSHA-B/2026/038" } },
    update: { assemblyId: ninthAssembly.id },
    create: {
      assemblyId: ninthAssembly.id,
      billNo: "KSHA-B/2026/038",
      title: "Traditional Institutions (Consultative Role) Bill, 2026",
      summary: "Defines a formal consultative role for traditional rulers and councils in state-level governance, including advisory functions in security, environmental management, and community dispute resolution.",
      category: "Governance",
      stage: BillStage.COMMITTEE_REVIEW,
      introducedAt: new Date("2026-02-02"),
      lastActionAt: new Date("2026-04-02"),
      publicationStatus: PUB,
      sponsorId: ibrahimSada.id,
      stages: {
        create: [
          { stage: BillStage.FIRST_READING, actionAt: new Date("2026-02-02"), note: "Introduced by Hon. Ibrahim Sada." },
          { stage: BillStage.SECOND_READING, actionAt: new Date("2026-02-24"), note: "Lively debate; committed to the Rules & Business Committee for wider stakeholder consultation." },
          { stage: BillStage.COMMITTEE_REVIEW, actionAt: new Date("2026-04-02"), note: "Committee conducting regional consultations with traditional council representatives." }
        ]
      }
    }
  });

  await prisma.bill.upsert({
    where: { assemblyId_billNo: { assemblyId: ninthAssembly.id, billNo: "KSHA-B/2026/037" } },
    update: { assemblyId: ninthAssembly.id },
    create: {
      assemblyId: ninthAssembly.id,
      billNo: "KSHA-B/2026/037",
      title: "Katsina Digital Economy & Innovation Bill, 2026",
      summary: "Provides a framework for the development of a digital economy in Katsina State, including establishment of a Digital Economy Agency, incentives for tech startups, and a state-wide broadband rollout programme.",
      category: "Governance",
      stage: BillStage.DRAFTING,
      introducedAt: new Date("2026-03-28"),
      lastActionAt: new Date("2026-03-28"),
      publicationStatus: PUB,
      sponsorId: fatimaAbubakar.id,
      stages: {
        create: [
          { stage: BillStage.DRAFTING, actionAt: new Date("2026-03-28"), note: "Bill in pre-introduction drafting phase; circulated for internal review." }
        ]
      }
    }
  });

  const b036 = await prisma.bill.upsert({
    where: { assemblyId_billNo: { assemblyId: ninthAssembly.id, billNo: "KSHA-B/2026/036" } },
    update: { assemblyId: ninthAssembly.id },
    create: {
      assemblyId: ninthAssembly.id,
      billNo: "KSHA-B/2026/036",
      title: "Teachers' Professional Development & Welfare Bill, 2026",
      summary: "Mandates the creation of a Teachers' Professional Development Fund, establishes a housing scheme for public school teachers in rural areas, and introduces salary supplements for teachers in underserved constituencies.",
      category: "Education",
      stage: BillStage.PASSED,
      introducedAt: new Date("2025-10-08"),
      lastActionAt: new Date("2026-03-22"),
      publicationStatus: PUB,
      sponsorId: zainabLawal.id,
      stages: {
        create: [
          { stage: BillStage.FIRST_READING, actionAt: new Date("2025-10-08"), note: "Introduced by Hon. Zainab Lawal." },
          { stage: BillStage.SECOND_READING, actionAt: new Date("2025-11-04"), note: "Wide support; committed to the Education Committee." },
          { stage: BillStage.COMMITTEE_REVIEW, actionAt: new Date("2026-01-21"), note: "Hearings with ASUSS, NUT, and Ministry of Education. Report adopted." },
          { stage: BillStage.THIRD_READING, actionAt: new Date("2026-03-11"), note: "Passed at third reading. Unanimous vote." },
          { stage: BillStage.PASSED, actionAt: new Date("2026-03-22"), note: "Certified and transmitted to the Governor for assent." }
        ]
      }
    }
  });

  await prisma.bill.upsert({
    where: { assemblyId_billNo: { assemblyId: ninthAssembly.id, billNo: "KSHA-B/2026/035" } },
    update: { assemblyId: ninthAssembly.id },
    create: {
      assemblyId: ninthAssembly.id,
      billNo: "KSHA-B/2026/035",
      title: "Katsina State Public Procurement (Amendment) Bill, 2026",
      summary: "Amends the Public Procurement Law 2012 to lower the threshold for competitive bidding, introduce e-procurement portals for all MDA contracts above ₦50m, and mandate publication of awarded contracts within 14 days.",
      category: "Finance",
      stage: BillStage.ASSENTED,
      introducedAt: new Date("2025-09-10"),
      lastActionAt: new Date("2026-02-18"),
      publicationStatus: PUB,
      sponsorId: ibrahimSada.id,
      stages: {
        create: [
          { stage: BillStage.FIRST_READING, actionAt: new Date("2025-09-10"), note: "Introduced by Hon. Ibrahim Sada." },
          { stage: BillStage.SECOND_READING, actionAt: new Date("2025-10-07"), note: "Passed with minor amendments." },
          { stage: BillStage.COMMITTEE_REVIEW, actionAt: new Date("2025-11-18"), note: "Finance Committee review completed." },
          { stage: BillStage.THIRD_READING, actionAt: new Date("2026-01-28"), note: "Passed. 40 ayes, 3 nays." },
          { stage: BillStage.PASSED, actionAt: new Date("2026-02-04"), note: "Transmitted to the Governor." },
          { stage: BillStage.ASSENTED, actionAt: new Date("2026-02-18"), note: "Assented to by the Governor." }
        ]
      }
    }
  });

  await prisma.bill.upsert({
    where: { assemblyId_billNo: { assemblyId: ninthAssembly.id, billNo: "KSHA-B/2026/034" } },
    update: { assemblyId: ninthAssembly.id },
    create: {
      assemblyId: ninthAssembly.id,
      billNo: "KSHA-B/2026/034",
      title: "Livestock Grazing Reserves Management Bill, 2026",
      summary: "Establishes a Livestock Grazing Reserves Authority to demarcate, develop, and manage state grazing reserves, mediate farmer-herder conflicts, and promote modern pastoralist practices in Katsina State.",
      category: "Agriculture",
      stage: BillStage.SECOND_READING,
      introducedAt: new Date("2026-03-15"),
      lastActionAt: new Date("2026-04-08"),
      publicationStatus: PUB,
      sponsorId: musaDanladi.id,
      stages: {
        create: [
          { stage: BillStage.FIRST_READING, actionAt: new Date("2026-03-15"), note: "Introduced by Hon. Musa Danladi." },
          { stage: BillStage.SECOND_READING, actionAt: new Date("2026-04-08"), note: "Currently before the House at second reading; debate ongoing." }
        ]
      }
    }
  });

  await prisma.bill.upsert({
    where: { assemblyId_billNo: { assemblyId: ninthAssembly.id, billNo: "KSHA-B/2026/033" } },
    update: { assemblyId: ninthAssembly.id },
    create: {
      assemblyId: ninthAssembly.id,
      billNo: "KSHA-B/2026/033",
      title: "Katsina State Youth Empowerment Fund Bill, 2026",
      summary: "Establishes a statutory Youth Empowerment Fund seeded with 1% of the state's annual internally-generated revenue, providing grants and interest-free loans to youth-owned businesses and cooperatives.",
      category: "Social Welfare",
      stage: BillStage.FIRST_READING,
      introducedAt: new Date("2026-03-11"),
      lastActionAt: new Date("2026-03-11"),
      publicationStatus: PUB,
      sponsorId: fatimaAbubakar.id,
      stages: {
        create: [
          { stage: BillStage.FIRST_READING, actionAt: new Date("2026-03-11"), note: "Introduced by Hon. Fatima Abubakar. Ordered for second reading." }
        ]
      }
    }
  });

  await prisma.bill.upsert({
    where: { assemblyId_billNo: { assemblyId: ninthAssembly.id, billNo: "KSHA-B/2026/032" } },
    update: { assemblyId: ninthAssembly.id },
    create: {
      assemblyId: ninthAssembly.id,
      billNo: "KSHA-B/2026/032",
      title: "Urban Renewal & Housing Authority Bill, 2026",
      summary: "Sought to establish an Urban Renewal and Affordable Housing Authority; withdrawn following executive notification that the Ministry of Housing had initiated a parallel programme.",
      category: "Infrastructure",
      stage: BillStage.WITHDRAWN,
      introducedAt: new Date("2026-02-18"),
      lastActionAt: new Date("2026-03-06"),
      publicationStatus: PUB,
      sponsorId: ibrahimSada.id,
      stages: {
        create: [
          { stage: BillStage.FIRST_READING, actionAt: new Date("2026-02-18"), note: "Introduced by Hon. Ibrahim Sada." },
          { stage: BillStage.WITHDRAWN, actionAt: new Date("2026-03-06"), note: "Withdrawn by sponsor following executive briefing on duplication with ministry programme." }
        ]
      }
    }
  });

  await prisma.bill.upsert({
    where: { assemblyId_billNo: { assemblyId: ninthAssembly.id, billNo: "KSHA-B/2026/031" } },
    update: { assemblyId: ninthAssembly.id },
    create: {
      assemblyId: ninthAssembly.id,
      billNo: "KSHA-B/2026/031",
      title: "Community Policing Support Fund Bill, 2026",
      summary: "Creates a statutory fund to support community policing initiatives, neighbourhood watch programmes, and equipping of civilian joint task force auxiliaries across the state.",
      category: "Security",
      stage: BillStage.PASSED,
      introducedAt: new Date("2025-12-10"),
      lastActionAt: new Date("2026-03-01"),
      publicationStatus: PUB,
      sponsorId: fatimaAbubakar.id,
      stages: {
        create: [
          { stage: BillStage.FIRST_READING, actionAt: new Date("2025-12-10"), note: "Introduced by Hon. Fatima Abubakar." },
          { stage: BillStage.SECOND_READING, actionAt: new Date("2026-01-14"), note: "Debated and broadly supported." },
          { stage: BillStage.COMMITTEE_REVIEW, actionAt: new Date("2026-02-11"), note: "Security Committee reviewed and recommended passage with minor amendments." },
          { stage: BillStage.THIRD_READING, actionAt: new Date("2026-02-25"), note: "Passed. 43 ayes, 1 nay." },
          { stage: BillStage.PASSED, actionAt: new Date("2026-03-01"), note: "Transmitted to the Governor for assent." }
        ]
      }
    }
  });

  // ─── Motions ──────────────────────────────────────────────────────────────────
  await prisma.motion.upsert({
    where: { assemblyId_reference: { assemblyId: ninthAssembly.id, reference: "M/218" } },
    update: { assemblyId: ninthAssembly.id },
    create: {
      assemblyId: ninthAssembly.id,
      reference: "M/218",
      title: "Urgent need for rehabilitation of the Funtua–Gusau federal road",
      summary: "Calls on the state executive to liaise with federal authorities for immediate remedial works on the 48km stretch between Funtua and the Zamfara border, citing its adverse impact on agricultural produce haulage and school attendance.",
      status: MotionStatus.ADOPTED,
      movedAt: new Date("2026-04-17"),
      publicationStatus: PUB,
      sponsorId: musaDanladi.id
    }
  });

  await prisma.motion.upsert({
    where: { assemblyId_reference: { assemblyId: ninthAssembly.id, reference: "M/217" } },
    update: { assemblyId: ninthAssembly.id },
    create: {
      assemblyId: ninthAssembly.id,
      reference: "M/217",
      title: "Flood readiness in riverine LGAs ahead of the 2026 rainy season",
      summary: "Urges SEMA and the Ministry of Environment to finalise flood mitigation plans for Jibia, Kaita, and Mashi LGAs and publish a public readiness report by 15 May 2026.",
      status: MotionStatus.ADOPTED,
      movedAt: new Date("2026-04-15"),
      publicationStatus: PUB,
      sponsorId: hadizaYakubu.id
    }
  });

  await prisma.motion.upsert({
    where: { assemblyId_reference: { assemblyId: ninthAssembly.id, reference: "M/216" } },
    update: { assemblyId: ninthAssembly.id },
    create: {
      assemblyId: ninthAssembly.id,
      reference: "M/216",
      title: "Call for forensic audit of SUBEB 2024 capital expenditure",
      summary: "Seeks the Auditor-General's office to conduct a forensic audit of the 2024 UBEC-matched capital budget and report findings to the House within 90 days, citing discrepancies noted in school completion reports.",
      status: MotionStatus.DEBATED,
      movedAt: new Date("2026-04-14"),
      publicationStatus: PUB,
      sponsorId: zainabLawal.id
    }
  });

  await prisma.motion.upsert({
    where: { assemblyId_reference: { assemblyId: ninthAssembly.id, reference: "M/215" } },
    update: { assemblyId: ninthAssembly.id },
    create: {
      assemblyId: ninthAssembly.id,
      reference: "M/215",
      title: "Condolence resolution on the passing of elder statesman Alhaji Yusuf Umar",
      summary: "House resolution of condolence on the passing of Alhaji Yusuf Umar, former Permanent Secretary and administrator. A delegation was dispatched to the family in Dutsin-Ma.",
      status: MotionStatus.ADOPTED,
      movedAt: new Date("2026-04-11"),
      publicationStatus: PUB,
      sponsorId: speaker.id
    }
  });

  await prisma.motion.upsert({
    where: { assemblyId_reference: { assemblyId: ninthAssembly.id, reference: "M/214" } },
    update: { assemblyId: ninthAssembly.id },
    create: {
      assemblyId: ninthAssembly.id,
      reference: "M/214",
      title: "Review of teacher recruitment benchmarks statewide",
      summary: "Refers the 2024 teacher recruitment guidelines to the Committee on Education, Science & Technology for review and recommendations within 60 days, noting inconsistencies in subject specialisation allocations.",
      status: MotionStatus.DEBATED,
      movedAt: new Date("2026-04-09"),
      publicationStatus: PUB,
      sponsorId: aminuBello.id
    }
  });

  await prisma.motion.upsert({
    where: { assemblyId_reference: { assemblyId: ninthAssembly.id, reference: "M/213" } },
    update: { assemblyId: ninthAssembly.id },
    create: {
      assemblyId: ninthAssembly.id,
      reference: "M/213",
      title: "Upgrade of primary health centres in Daura Emirate",
      summary: "Directs the Ministry of Health to include 18 PHCs across 8 LGAs in the Daura Emirate in the 2026 upgrade schedule, with priority to centres lacking maternity wards.",
      status: MotionStatus.ADOPTED,
      movedAt: new Date("2026-04-05"),
      publicationStatus: PUB,
      sponsorId: hadizaYakubu.id
    }
  });

  await prisma.motion.upsert({
    where: { assemblyId_reference: { assemblyId: ninthAssembly.id, reference: "M/212" } },
    update: { assemblyId: ninthAssembly.id },
    create: {
      assemblyId: ninthAssembly.id,
      reference: "M/212",
      title: "Quarterly security town-hall meetings for vulnerable LGAs",
      summary: "Convenes quarterly community security engagement sessions in Jibia, Batsari, Safana, and Dan-Musa LGAs, with participation of security agencies, community leaders, and civil society.",
      status: MotionStatus.ADOPTED,
      movedAt: new Date("2026-04-02"),
      publicationStatus: PUB,
      sponsorId: ibrahimSada.id
    }
  });

  await prisma.motion.upsert({
    where: { assemblyId_reference: { assemblyId: ninthAssembly.id, reference: "M/211" } },
    update: { assemblyId: ninthAssembly.id },
    create: {
      assemblyId: ninthAssembly.id,
      reference: "M/211",
      title: "Establishment of a Katsina State grain reserve board",
      summary: "Sought to create a new parastatal to manage strategic grain reserves; rejected after executive briefing confirmed duplication with existing functions of the Ministry of Agriculture.",
      status: MotionStatus.REJECTED,
      movedAt: new Date("2026-03-28"),
      publicationStatus: PUB,
      sponsorId: musaDanladi.id
    }
  });

  await prisma.motion.upsert({
    where: { assemblyId_reference: { assemblyId: ninthAssembly.id, reference: "M/210" } },
    update: { assemblyId: ninthAssembly.id },
    create: {
      assemblyId: ninthAssembly.id,
      reference: "M/210",
      title: "Inclusion of sign-language interpretation in plenary broadcasts",
      summary: "Seeks live sign-language interpretation for all televised proceedings of the House from June 2026, in compliance with the Discrimination Against Persons with Disabilities Act.",
      status: MotionStatus.PROPOSED,
      movedAt: new Date("2026-03-25"),
      publicationStatus: PUB,
      sponsorId: fatimaAbubakar.id
    }
  });

  const seededMotions = await prisma.motion.findMany({ where: { assemblyId: ninthAssembly.id } });
  for (const motion of seededMotions) {
    const existing = await prisma.motionStatusHistory.count({ where: { motionId: motion.id } });
    if (!existing) {
      await prisma.motionStatusHistory.create({
        data: {
          motionId: motion.id,
          status: motion.status,
          note: "Initial status",
          actionAt: motion.movedAt || motion.createdAt
        }
      });
    }
  }

  await prisma.hearing.upsert({
    where: { id: "hearing-health-phc-2026" },
    update: { assemblyId: ninthAssembly.id, committeeId: cHealth.id, billId: b042.id },
    create: {
      id: "hearing-health-phc-2026",
      assemblyId: ninthAssembly.id,
      committeeId: cHealth.id,
      billId: b042.id,
      title: "Public hearing on the Primary Health Care Revitalisation Bill",
      type: HearingType.PUBLIC_HEARING,
      status: HearingStatus.SCHEDULED,
      venue: "Conference Hall, Katsina State House of Assembly",
      startsAt: new Date("2026-05-12T10:00:00+01:00"),
      heldAt: new Date("2026-05-12T10:00:00+01:00"),
      submissionDeadline: new Date("2026-05-09T16:00:00+01:00"),
      registrationStatus: HearingRegistrationStatus.OPEN,
      publicationStatus: PUB,
      notes: "The committee invites memoranda from health workers, civil society, traditional institutions, development partners, and interested citizens."
    }
  });

  await prisma.hearing.upsert({
    where: { id: "hearing-agriculture-grain-reserve-2026" },
    update: { assemblyId: ninthAssembly.id, committeeId: cAg.id },
    create: {
      id: "hearing-agriculture-grain-reserve-2026",
      assemblyId: ninthAssembly.id,
      committeeId: cAg.id,
      title: "Stakeholder engagement on food security and grain reserves",
      type: HearingType.STAKEHOLDER_ENGAGEMENT,
      status: HearingStatus.SCHEDULED,
      venue: "Committee Room 2, Katsina State House of Assembly",
      startsAt: new Date("2026-05-20T11:00:00+01:00"),
      heldAt: new Date("2026-05-20T11:00:00+01:00"),
      submissionDeadline: new Date("2026-05-17T16:00:00+01:00"),
      registrationStatus: HearingRegistrationStatus.OPEN,
      publicationStatus: PUB,
      notes: "Farmers associations, grain merchants, cooperatives, and local government agriculture officers are invited to submit observations."
    }
  });

  // ─── Plenary sessions ─────────────────────────────────────────────────────────
  await prisma.plenarySession.upsert({
    where: { assemblyId_sittingNo: { assemblyId: ninthAssembly.id, sittingNo: "KSHA/9/012" } },
    update: { assemblyId: ninthAssembly.id },
    create: {
      assemblyId: ninthAssembly.id,
      sittingNo: "KSHA/9/012",
      title: "Twelfth Plenary Sitting — April 2026",
      heldAt: new Date("2026-04-17"),
      attendanceNote: "39 of 47 members present. Quorum achieved.",
      publicationStatus: PUB,
      orderPapers: {
        create: { title: "Order Paper — 17 April 2026", agenda: "Second reading: M/218. Adoption: M/217, M/215. Debate: M/216, M/214." }
      },
      proceedings: {
        create: { title: "Votes and Proceedings — 17 April 2026", summary: "Motion M/218 debated and adopted. Motions M/217 and M/215 adopted. Motions M/216 and M/214 debated and stood adjourned." }
      }
    }
  });

  await prisma.plenarySession.upsert({
    where: { assemblyId_sittingNo: { assemblyId: ninthAssembly.id, sittingNo: "KSHA/9/011" } },
    update: { assemblyId: ninthAssembly.id },
    create: {
      assemblyId: ninthAssembly.id,
      sittingNo: "KSHA/9/011",
      title: "Eleventh Plenary Sitting — April 2026",
      heldAt: new Date("2026-04-10"),
      attendanceNote: "41 of 47 members present.",
      publicationStatus: PUB,
      orderPapers: {
        create: { title: "Order Paper — 10 April 2026", agenda: `First reading: KSHA-B/2026/041. Committee review update: ${b042.billNo}. Motion presentations: M/213, M/212.` }
      },
      proceedings: {
        create: { title: "Votes and Proceedings — 10 April 2026", summary: "Bill 041 read for the first time. Committee update on Bill 042 noted. Motions M/213 and M/212 adopted." }
      }
    }
  });

  await prisma.plenarySession.upsert({
    where: { assemblyId_sittingNo: { assemblyId: ninthAssembly.id, sittingNo: "KSHA/9/010" } },
    update: { assemblyId: ninthAssembly.id },
    create: {
      assemblyId: ninthAssembly.id,
      sittingNo: "KSHA/9/010",
      title: "Tenth Plenary Sitting — April 2026",
      heldAt: new Date("2026-04-02"),
      attendanceNote: "37 of 47 members present.",
      publicationStatus: PUB,
      orderPapers: {
        create: { title: "Order Paper — 2 April 2026", agenda: `Third reading: ${b039.billNo}. Second reading: ${b038.billNo}. Motions: M/211, M/210.` }
      },
      proceedings: {
        create: { title: "Votes and Proceedings — 2 April 2026", summary: `Bill ${b039.billNo} passed at third reading (38-5). Bill ${b038.billNo} committed to Rules Committee. M/211 rejected; M/210 noted.` }
      }
    }
  });

  await prisma.plenarySession.upsert({
    where: { assemblyId_sittingNo: { assemblyId: ninthAssembly.id, sittingNo: "KSHA/9/009" } },
    update: { assemblyId: ninthAssembly.id },
    create: {
      assemblyId: ninthAssembly.id,
      sittingNo: "KSHA/9/009",
      title: "Ninth Plenary Sitting — March 2026",
      heldAt: new Date("2026-03-25"),
      attendanceNote: "44 of 47 members present.",
      publicationStatus: PUB,
      orderPapers: {
        create: { title: "Order Paper — 25 March 2026", agenda: `Bills: ${b036.billNo} third reading. ${b038.billNo} second reading. Motions: M/210.` }
      },
      proceedings: {
        create: { title: "Votes and Proceedings — 25 March 2026", summary: `${b036.billNo} passed unanimously. ${b038.billNo} debate ongoing.` }
      }
    }
  });

  const sessionBusiness: Record<string, { billNos: string[]; motionRefs: string[] }> = {
    "KSHA/9/012": { billNos: [], motionRefs: ["M/218", "M/217", "M/216", "M/215", "M/214"] },
    "KSHA/9/011": { billNos: ["KSHA-B/2026/041", b042.billNo], motionRefs: ["M/213", "M/212"] },
    "KSHA/9/010": { billNos: [b039.billNo, b038.billNo], motionRefs: ["M/211", "M/210"] },
    "KSHA/9/009": { billNos: [b036.billNo, b038.billNo], motionRefs: ["M/210"] }
  };

  const [seededSessions, sessionBills, sessionMotions] = await Promise.all([
    prisma.plenarySession.findMany({ where: { assemblyId: ninthAssembly.id } }),
    prisma.bill.findMany({ where: { assemblyId: ninthAssembly.id } }),
    prisma.motion.findMany({ where: { assemblyId: ninthAssembly.id } })
  ]);
  const billByNo = new Map(sessionBills.map((bill) => [bill.billNo, bill]));
  const motionByRef = new Map(sessionMotions.map((motion) => [motion.reference, motion]));

  for (const session of seededSessions) {
    const business = sessionBusiness[session.sittingNo];
    if (!business) continue;

    for (const billNo of business.billNos) {
      const bill = billByNo.get(billNo);
      if (!bill) continue;
      await prisma.plenarySessionBill.upsert({
        where: { sessionId_billId: { sessionId: session.id, billId: bill.id } },
        update: {},
        create: { sessionId: session.id, billId: bill.id }
      });
    }

    for (const reference of business.motionRefs) {
      const motion = motionByRef.get(reference);
      if (!motion) continue;
      await prisma.plenarySessionMotion.upsert({
        where: { sessionId_motionId: { sessionId: session.id, motionId: motion.id } },
        update: {},
        create: { sessionId: session.id, motionId: motion.id }
      });
    }
  }

  await syncCurrentNinthAssemblyMembers(prisma, ninthAssembly.id);
  const polling = await importKatsinaPollingUnits(prisma);

  console.log(`✓ Seed complete: ${CURRENT_NINTH_ASSEMBLY_MEMBERS.length} current 9th Assembly members, ${polling.rows} polling units, 8 committees, 12 bills, 9 motions, 4 sessions`);
}

main()
  .then(async () => { await prisma.$disconnect(); })
  .catch(async (error) => { console.error(error); await prisma.$disconnect(); process.exit(1); });
