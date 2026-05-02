import { PrismaClient } from "@prisma/client";
import { CURRENT_NINTH_ASSEMBLY_MEMBERS, syncCurrentNinthAssemblyMembers } from "./current-members";

const prisma = new PrismaClient();

async function main() {
  const assembly = await prisma.assembly.upsert({
    where: { slug: "9th" },
    update: {
      number: 9,
      name: "9th Assembly",
      startDate: new Date("2023-06-13"),
      endDate: new Date("2027-06-12T23:59:59"),
      isCurrent: true,
      publicationStatus: "PUBLISHED"
    },
    create: {
      id: "assembly-9th",
      number: 9,
      name: "9th Assembly",
      slug: "9th",
      startDate: new Date("2023-06-13"),
      endDate: new Date("2027-06-12T23:59:59"),
      isCurrent: true,
      publicationStatus: "PUBLISHED"
    }
  });

  await prisma.assembly.updateMany({ where: { id: { not: assembly.id } }, data: { isCurrent: false } });
  await syncCurrentNinthAssemblyMembers(prisma, assembly.id);
  console.log(`Imported ${CURRENT_NINTH_ASSEMBLY_MEMBERS.length} current 9th Assembly members.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
