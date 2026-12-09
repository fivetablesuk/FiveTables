import { config } from "dotenv";
import { eq } from "drizzle-orm";
import { db } from "../src/db";
import { members } from "../src/db/schema";

config({ path: ".env.local" });

async function main() {
  const updated = await db
    .update(members)
    .set({
      profileComplete: true,
      profession: "Founding Admin",
      city: "London",
      phone: "+44 20 0000 0000",
    })
    .where(eq(members.role, "admin"))
    .returning({ email: members.email });

  console.log(
    `Marked ${updated.length} admin(s) profile complete:`,
    updated.map((row) => row.email).join(", ") || "(none)",
  );
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
