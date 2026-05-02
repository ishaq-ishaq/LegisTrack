import { PrismaClient, PublicationStatus } from "@prisma/client";

export const CURRENT_MEMBER_SOURCE = "https://www.houseofassembly.kt.gov.ng/members.html";

export const CURRENT_NINTH_ASSEMBLY_MEMBERS = [
  { id: "m-9th-daura", title: "Rt. Hon.", fullName: "Nasir Yahaya Daura", constituency: "Daura", position: "House Speaker", party: "APC", image: "images/daura.jpg" },
  { id: "m-9th-safana", title: "Hon.", fullName: "Abduljalal Haruna Runka", constituency: "Safana", position: "Deputy Speaker", party: "APC", image: "images/safana.jpg" },
  { id: "m-9th-danja", title: "Hon.", fullName: "Shamsudden Abubakar Dabai", constituency: "Danja", position: "House Leader", party: "APC", image: "images/danja.jpg" },
  { id: "m-9th-matazu", title: "Hon.", fullName: "Ibrahim Umar Dikko", constituency: "Matazu", position: "Chief Whip", party: "APC", image: "images/matazu.jpg" },
  { id: "m-9th-jibia", title: "Hon.", fullName: "Mustapha Yusuf Jibia", constituency: "Jibia", position: "Deputy House Leader", party: "APC", image: "images/jibia.jpg" },
  { id: "m-9th-kankia", title: "Hon.", fullName: "Salisu Hamza", constituency: "Kankia", position: "Deputy Whip", party: "APC", image: "images/kankia.jpg" },
  { id: "m-9th-katsina", title: "Hon.", fullName: "Aliyu Abubakar Albaba", constituency: "Katsina", position: "Member", party: "APC", image: "images/katsina.jpg" },
  { id: "m-9th-dutsinma", title: "Hon.", fullName: "Muh'd Hamisu Abubakar", constituency: "Dutsin-Ma", position: "Member", party: "APC", image: "images/dutsinma.jpg" },
  { id: "m-9th-mashi", title: "Hon.", fullName: "Mustapha Sani Bello", constituency: "Mashi", position: "Member", party: "APC", image: "images/mashi.jpg" },
  { id: "m-9th-malumfashi", title: "Hon.", fullName: "Aminu Ibrahim", constituency: "Malumfashi", position: "Member", party: "APC", image: "images/malumfashi.jpg" },
  { id: "m-9th-mani", title: "Hon.", fullName: "Zayyana Shu'ibu Bujawa", constituency: "Mani", position: "Member", party: "APC", image: "images/mani.jpg" },
  { id: "m-9th-bakori", title: "Hon.", fullName: "Abdulrahman Ahmed", constituency: "Bakori", position: "Member", party: "APC", image: "images/bakori.jpg" },
  { id: "m-9th-zango", title: "Hon.", fullName: "Tasi'u Musa Mai Gari", constituency: "Zango", position: "Member", party: "APC", image: "images/zango.jpg" },
  { id: "m-9th-batagarawa", title: "Hon.", fullName: "Tukur Ilyasu Shagumba", constituency: "Batagarawa", position: "Member", party: "APC", image: "images/baragarawa.jpg" },
  { id: "m-9th-bindawa", title: "Hon.", fullName: "Umar Ali Bindawa", constituency: "Bindawa", position: "Member", party: "APC", image: "images/bindawa.jpg" },
  { id: "m-9th-charanci", title: "Hon.", fullName: "Lawal Isah Kuraye", constituency: "Charanci", position: "Member", party: "APC", image: "images/caranci.jpg" },
  { id: "m-9th-funtua", title: "Hon.", fullName: "Abubakar Muhammad Total", constituency: "Funtua", position: "Member", party: "APC", image: "images/funtua.jpg" },
  { id: "m-9th-ingawa", title: "Hon.", fullName: "Abubakar Suleiman Tunas", constituency: "Ingawa", position: "Member", party: "APC", image: "images/ingawa.jpg" },
  { id: "m-9th-danmusa", title: "Hon.", fullName: "Aminu A. Garba", constituency: "Dan Musa", position: "Member", party: "APC", image: "images/danmusa.jpg" },
  { id: "m-9th-kurfi", title: "Hon.", fullName: "Zaharaddin Usman Sani", constituency: "Kurfi", position: "Member", party: "APC", image: "images/kurfi.jpg" },
  { id: "m-9th-musawa", title: "Hon.", fullName: "Lawal H. Yaro", constituency: "Musawa", position: "Member", party: "APC", image: "images/musawa.jpg" },
  { id: "m-9th-maiadua", title: "Hon.", fullName: "Mustapha Rabe Musa", constituency: "Mai'adua", position: "Member", party: "APC", image: "images/maiadua.jpg" },
  { id: "m-9th-kaita", title: "Hon.", fullName: "Sirajo Abdu", constituency: "Kaita", position: "Member", party: "APC", image: "images/kaita.jpg" },
  { id: "m-9th-kusada", title: "Hon.", fullName: "Ghali Garba Gidan M/Daya", constituency: "Kusada", position: "Member", party: "APC", image: "images/kusada.jpg" },
  { id: "m-9th-sabuwa", title: "Hon.", fullName: "Ibrahim Danjuma Machika", constituency: "Sabuwa", position: "Member", party: "APC", image: "images/sabuwa.jpg" },
  { id: "m-9th-dandume", title: "Hon.", fullName: "Yahaya Nuhu Mahuta", constituency: "Dandume", position: "Member", party: "APC", image: "images/dandume.jpg" },
  { id: "m-9th-kankara", title: "Hon.", fullName: "Lawal Abdu Ibrahim", constituency: "Kankara", position: "Member", party: "PDP", image: "images/kankara.jpg" },
  { id: "m-9th-faskari", title: "Hon. Engr.", fullName: "Sama'ila Muazu Bawa", constituency: "Faskari", position: "Member", party: "APC", image: "images/faskari.jpg" },
  { id: "m-9th-dutsi", title: "Hon.", fullName: "Sama'ila Abdul Jalal", constituency: "Dutsi", position: "Member", party: "APC", image: "images/dutsi.jpg" },
  { id: "m-9th-sandamu", title: "Hon.", fullName: "Sale Magaji Ruma", constituency: "Sandamu", position: "Member", party: "APC", image: "images/sandamu.jpg" },
  { id: "m-9th-rimi", title: "Hon.", fullName: "Abdurrahman Saleh Kurabau", constituency: "Rimi", position: "Member", party: "APC", image: "images/rimi.jpg" },
  { id: "m-9th-batsari", title: "Hon.", fullName: "Mustapha Tukur Ruma", constituency: "Batsari", position: "Member", party: "APC", image: "images/batsari.jpg" },
  { id: "m-9th-baure", title: "Hon.", fullName: "Sirajo Umar", constituency: "Baure", position: "Member", party: "APC", image: "images/baure.jpg" },
  { id: "m-9th-kafur", title: "Hon.", fullName: "Shu'ibu Sahalu Wakili", constituency: "Kafur", position: "Member", party: "APC", image: "images/kafur.jpg" }
];

export async function syncCurrentNinthAssemblyMembers(prisma: PrismaClient, assemblyId: string) {
  const ids = CURRENT_NINTH_ASSEMBLY_MEMBERS.map((member) => member.id);

  await prisma.member.updateMany({
    where: { assemblyId, id: { notIn: ids } },
    data: { publicationStatus: PublicationStatus.DRAFT }
  });

  for (const member of CURRENT_NINTH_ASSEMBLY_MEMBERS) {
    await prisma.constituency.upsert({
      where: { name: member.constituency },
      update: {},
      create: { name: member.constituency }
    });

    await prisma.member.upsert({
      where: { id: member.id },
      update: {
        assemblyId,
        title: member.title,
        fullName: member.fullName,
        constituency: member.constituency,
        party: member.party,
        position: member.position,
        photoUrl: `https://www.houseofassembly.kt.gov.ng/${member.image}`,
        biography: `Current 9th Assembly member representing ${member.constituency} Constituency. Imported from the official Katsina State House of Assembly members directory: ${CURRENT_MEMBER_SOURCE}`,
        publicationStatus: PublicationStatus.PUBLISHED
      },
      create: {
        id: member.id,
        assemblyId,
        title: member.title,
        fullName: member.fullName,
        constituency: member.constituency,
        party: member.party,
        position: member.position,
        photoUrl: `https://www.houseofassembly.kt.gov.ng/${member.image}`,
        biography: `Current 9th Assembly member representing ${member.constituency} Constituency. Imported from the official Katsina State House of Assembly members directory: ${CURRENT_MEMBER_SOURCE}`,
        publicationStatus: PublicationStatus.PUBLISHED
      }
    });
  }
}
