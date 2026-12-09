import { config } from "dotenv";
import { eq } from "drizzle-orm";
import { db } from "../src/db";
import { members } from "../src/db/schema";
import { hashPassword } from "../src/lib/password";

config({ path: ".env.local" });

async function main() {
  const email = (process.argv[2] || "").trim().toLowerCase();
  const password = process.argv[3] || "";
  const name = process.argv[4] || "Member";
  const role = (process.argv[5] as "admin" | "member") || "member";

  if (!email || !password) {
    console.error(
      'Usage: pnpm exec tsx scripts/seed-member.ts <email> <password> [name] [admin|member]',
    );
    process.exit(1);
  }

  const [existing] = await db
    .select({ id: members.id })
    .from(members)
    .where(eq(members.email, email))
    .limit(1);

  const values = {
    email,
    passwordHash: hashPassword(password),
    name,
    profession: role === "admin" ? "Founding Admin" : "Member",
    city: "London",
    phone: "+44 20 0000 0001",
    bio: "Five Tables member",
    role,
    status: "approved" as const,
    tableRoman: "V",
    tableName: "Business & Leadership",
    sector: "business-leadership",
    profileComplete: true,
    approvedAt: new Date(),
  };

  if (existing) {
    await db.update(members).set(values).where(eq(members.id, existing.id));
    console.log(`Updated ${role} ${email}`);
    return;
  }

  await db.insert(members).values(values);
  console.log(`Created ${role} ${email}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
