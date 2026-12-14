import { config } from "dotenv";
import { db } from "../src/db";
import { experiences } from "../src/db/schema";
import { EXPERIENCES } from "../src/lib/experiences";

config({ path: ".env.local" });

async function main() {
  const existing = await db.select({ id: experiences.id }).from(experiences).limit(1);
  if (existing.length > 0) {
    console.log("Experiences already seeded — skipping.");
    return;
  }

  await db.insert(experiences).values(
    EXPERIENCES.map((item, index) => ({
      slug: item.slug,
      monthLabel: item.monthLabel,
      title: item.title,
      summary: item.summary,
      description: item.description,
      image: item.image,
      heroImage: item.heroImage || null,
      detailsJson: JSON.stringify(item.details || []),
      ctaHref: item.ctaHref || null,
      ctaLabel: item.ctaLabel || null,
      status: "published",
      sortOrder: index,
    })),
  );

  console.log(`Seeded ${EXPERIENCES.length} experiences.`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
