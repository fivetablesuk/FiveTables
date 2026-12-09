import { config } from "dotenv";
import { neon } from "@neondatabase/serverless";

config({ path: ".env.local" });

async function main() {
  const sql = neon(process.env.DATABASE_URL!);
  const tables = await sql`
    SELECT table_name
    FROM information_schema.tables
    WHERE table_schema = 'public'
    ORDER BY table_name
  `;
  console.log("tables", tables);

  const memberCols = await sql`
    SELECT column_name, data_type
    FROM information_schema.columns
    WHERE table_name = 'members'
    ORDER BY ordinal_position
  `;
  console.log("members", memberCols);

  const seatingCols = await sql`
    SELECT column_name
    FROM information_schema.columns
    WHERE table_name IN ('past_seatings', 'past_seating_media', 'discussion_replies')
    ORDER BY table_name, ordinal_position
  `;
  console.log("new tables cols", seatingCols);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
