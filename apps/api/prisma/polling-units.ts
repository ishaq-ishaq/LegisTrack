import { PrismaClient } from "@prisma/client";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

type PollingRow = {
  state: string;
  lga: string;
  ward: string;
  pu_code: string;
  pu_name: string;
};

function parseCsvLine(line: string) {
  const cells: string[] = [];
  let current = "";
  let quoted = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    const next = line[i + 1];
    if (char === "\"" && quoted && next === "\"") {
      current += "\"";
      i++;
    } else if (char === "\"") {
      quoted = !quoted;
    } else if (char === "," && !quoted) {
      cells.push(current.trim());
      current = "";
    } else {
      current += char;
    }
  }

  cells.push(current.trim());
  return cells;
}

function readPollingRows(filePath = resolve(__dirname, "../../../katsina_polling_units.csv")) {
  const csv = readFileSync(filePath, "utf8").trim();
  const [headerLine, ...lines] = csv.split(/\r?\n/);
  const headers = parseCsvLine(headerLine);

  return lines
    .map((line) => {
      const values = parseCsvLine(line);
      return Object.fromEntries(headers.map((header, index) => [header, values[index] || ""])) as PollingRow;
    })
    .filter((row) => row.lga && row.ward && row.pu_code && row.pu_name);
}

export function normalizeConstituencyName(value: string) {
  return value
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, "");
}

export const CONSTITUENCY_ALIASES: Record<string, string> = {
  CHARANCHI: "CHARANCI",
  MALUFASHI: "MALUMFASHI",
  DUTSINMA: "DUTSINMA",
  DANMUSA: "DANMUSA",
  MAIADUA: "MAIADUA"
};

export function routingKey(value: string) {
  const normalized = normalizeConstituencyName(value);
  return CONSTITUENCY_ALIASES[normalized] || normalized;
}

export async function importKatsinaPollingUnits(prisma: PrismaClient, filePath?: string) {
  const rows = readPollingRows(filePath);
  let lgaCount = 0;
  let wardCount = 0;
  let pollingUnitCount = 0;

  for (const row of rows) {
    const lgaName = row.lga.trim().toUpperCase();
    const wardName = row.ward.trim().toUpperCase();
    const code = row.pu_code.trim();
    const name = row.pu_name.trim();

    const lga = await prisma.lga.upsert({
      where: { name: lgaName },
      update: { state: row.state || "Katsina" },
      create: { name: lgaName, state: row.state || "Katsina" }
    });
    lgaCount++;

    const ward = await prisma.ward.upsert({
      where: { lgaId_name: { lgaId: lga.id, name: wardName } },
      update: {},
      create: { lgaId: lga.id, name: wardName }
    });
    wardCount++;

    await prisma.pollingUnit.upsert({
      where: { wardId_code: { wardId: ward.id, code } },
      update: { lgaId: lga.id, name },
      create: { lgaId: lga.id, wardId: ward.id, code, name }
    });
    pollingUnitCount++;
  }

  return { rows: rows.length, lgaCount, wardCount, pollingUnitCount };
}
