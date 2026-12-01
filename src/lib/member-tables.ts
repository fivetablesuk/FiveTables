import { SECTORS, type SectorValue } from "@/lib/sectors";

export const TABLE_META = {
  I: { name: "Medicine & Dentistry", sector: "medicine-dentistry" },
  II: { name: "Law & Legal Services", sector: "law-legal" },
  III: { name: "Banking, Finance & FinTech", sector: "banking-finance-fintech" },
  IV: { name: "Technology & Engineering", sector: "technology-engineering" },
  V: { name: "Business & Leadership", sector: "business-leadership" },
} as const;

export type TableRoman = keyof typeof TABLE_META;

export function tableFromSector(sector: string): {
  table: TableRoman;
  tableName: string;
} {
  const match = SECTORS.find((item) => item.value === sector);
  if (!match) {
    return { table: "V", tableName: TABLE_META.V.name };
  }

  const roman = match.label.split("—")[0]?.trim() as TableRoman;
  return {
    table: roman in TABLE_META ? roman : "V",
    tableName: TABLE_META[roman in TABLE_META ? roman : "V"].name,
  };
}

export function isSectorValue(value: string): value is SectorValue {
  return SECTORS.some((item) => item.value === value);
}
