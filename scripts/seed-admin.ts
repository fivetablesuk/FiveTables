import { config } from "dotenv";
import { eq } from "drizzle-orm";
import { db } from "../src/db";
import { members } from "../src/db/schema";
import { hashPassword } from "../src/lib/password";

config({ path: ".env.local" });

async function main() {
  const email = (process.env.SEED_ADMIN_EMAIL || process.argv[2] || "")
    .trim()
    .toLowerCase();
  const password = process.env.SEED_ADMIN_PASSWORD || process.argv[3] || "";
  const name = process.env.SEED_ADMIN_NAME || process.argv[4] || "Admin";

  if (!email || !password) {
    console.error(
      "Usage: pnpm db:seed-admin <email> <password> [name]\nOr set SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD.",
    );
    process.exit(1);
  }

  const [existing] = await db
    .select({ id: members.id })
    .from(members)
    .where(eq(members.email, email))
    .limit(1);

  if (existing) {
    await db
      .update(members)
      .set({
        passwordHash: hashPassword(password),
        name,
        profession: "Founding Admin",
        city: "London",
        phone: "+44 20 0000 0000",
        bio: "Five Tables admin",
        role: "admin",
        status: "approved",
        tableRoman: "V",
        tableName: "Business & Leadership",
        sector: "business-leadership",
        profileComplete: true,
        approvedAt: new Date(),
      })
      .where(eq(members.id, existing.id));
    console.log(`Updated admin ${email}`);
    return;
  }

  await db.insert(members).values({
    email,
    passwordHash: hashPassword(password),
    name,
    profession: "Founding Admin",
    city: "London",
    phone: "+44 20 0000 0000",
    bio: "Five Tables admin",
    role: "admin",
    status: "approved",
    tableRoman: "V",
    tableName: "Business & Leadership",
    sector: "business-leadership",
    profileComplete: true,
    approvedAt: new Date(),
  });

  console.log(`Created admin ${email}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
