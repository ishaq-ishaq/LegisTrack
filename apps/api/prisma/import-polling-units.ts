import { PrismaClient } from "@prisma/client";
import { importKatsinaPollingUnits } from "./polling-units";

const prisma = new PrismaClient();

async function main() {
  const result = await importKatsinaPollingUnits(prisma);
  console.log(`✓ Imported ${result.rows} polling units from Katsina CSV`);
}

main()
  .then(async () => { await prisma.$disconnect(); })
  .catch(async (error) => { console.error(error); await prisma.$disconnect(); process.exit(1); });
