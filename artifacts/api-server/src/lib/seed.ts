import { db, leadsTable, messagesTable, followupsTable, pipelineTable } from "@workspace/db";
import { sql, eq } from "drizzle-orm";
import { computeLeadScore } from "./scoring";
import { logger } from "./logger";

const SEED_LEADS = [
  { name: "Mama Cass Kitchen",    category: "Restaurant",    city: "Abuja",         country: "Nigeria", phone: "+2348012345001", rating: 4.8, reviews: 312, website: null,                           address: "14 Wuse II, Abuja",                   stage: "new",        notes: null,                                      contacted: false },
  { name: "Crown Auto Repair",    category: "Auto Repair",   city: "Lagos",         country: "Nigeria", phone: "+2348012345002", rating: 4.6, reviews: 184, website: null,                           address: "5 Allen Avenue, Ikeja, Lagos",        stage: "contacted",  notes: "Owner picked up the call, asking demo",    contacted: true  },
  { name: "Glow Beauty Salon",    category: "Beauty Salon",  city: "Lagos",         country: "Nigeria", phone: "+2348012345003", rating: 4.7, reviews: 207, website: null,                           address: "22 Oak Street, Lekki Phase 1",        stage: "replied",    notes: "Replied: send pricing",                    contacted: true  },
  { name: "Sunrise Bakery",       category: "Bakery",        city: "Abuja",         country: "Nigeria", phone: "+2348012345004", rating: 4.4, reviews: 132, website: null,                           address: "7 Garki Mall, Abuja",                 stage: "new",        notes: null,                                      contacted: false },
  { name: "Tasty Bites Pizzeria", category: "Restaurant",    city: "Kaduna",        country: "Nigeria", phone: "+2348012345005", rating: 4.5, reviews: 96,  website: "https://facebook.com/tasty",   address: "88 Ahmadu Bello Way, Kaduna",         stage: "new",        notes: "Only social presence, no real site",       contacted: false },
  { name: "Smith Dental Clinic",  category: "Dental Clinic", city: "Port Harcourt", country: "Nigeria", phone: "+2348012345006", rating: 4.9, reviews: 421, website: null,                           address: "101 Independence Way, Port Harcourt", stage: "interested", notes: "Wants meeting next week",                  contacted: true  },
  { name: "Iron Forge Gym",       category: "Gym",           city: "Ibadan",        country: "Nigeria", phone: "+2348012345007", rating: 4.3, reviews: 67,  website: null,                           address: "3 Ringroad, Ibadan",                  stage: "lost",       notes: "Said no thanks",                           contacted: true  },
  { name: "Café Lumière",         category: "Café",          city: "Lagos",         country: "Nigeria", phone: "+2348012345008", rating: 4.7, reviews: 254, website: null,                           address: "12 Adeola Odeku, Victoria Island",    stage: "closed",     notes: "Signed monthly maintenance plan",          contacted: true  },
] as const;

export async function ensureSeedData(): Promise<void> {
  // MySQL-compatible COUNT(*) — no ::int cast
  const [row] = await db
    .select({ count: sql<number>`COUNT(*)` })
    .from(leadsTable);
  const count = Number(row?.count ?? 0);
  if (count > 0) {
    logger.info({ count }, "leads already seeded; skipping");
    return;
  }
  logger.info("seeding initial demo leads");

  for (const lead of SEED_LEADS) {
    const score = computeLeadScore({
      rating: lead.rating,
      reviews: lead.reviews,
      website: lead.website,
      phone: lead.phone,
    });

    // MySQL does not support RETURNING — use $returningId() then re-fetch
    const ids = await db
      .insert(leadsTable)
      .values({
        name: lead.name,
        category: lead.category,
        city: lead.city,
        country: lead.country,
        phone: lead.phone,
        rating: lead.rating,
        reviews: lead.reviews,
        website: lead.website ?? null,
        address: lead.address,
        score,
        stage: lead.stage,
        status: "active",
        notes: lead.notes,
        contacted: lead.contacted,
        lastContactedAt: lead.contacted ? new Date() : null,
      })
      .$returningId();

    const insertedId = ids[0]?.id;
    if (!insertedId) continue;

    if (lead.stage !== "new") {
      await db.insert(pipelineTable).values({
        leadId: insertedId,
        stage: lead.stage,
        notes: lead.notes,
      });
    }

    if (lead.contacted) {
      await db.insert(messagesTable).values({
        leadId: insertedId,
        message:
          "Hello, I saw your business on Google and noticed your amazing reviews. I noticed you don't have a website yet. I built a quick demo for you — can I send it?",
        direction: "outbound",
        channel: "whatsapp",
      });
    }
    if (lead.stage === "replied" || lead.stage === "interested" || lead.stage === "closed") {
      await db.insert(messagesTable).values({
        leadId: insertedId,
        message:
          lead.stage === "closed"
            ? "Looks great. Let's sign for the monthly plan."
            : "Sounds interesting, please share more details.",
        direction: "inbound",
        channel: "whatsapp",
      });
    }
    if (!lead.contacted) {
      await db.insert(followupsTable).values({
        leadId: insertedId,
        scheduledAt: new Date(Date.now() + 2 * 86_400_000),
        message: "Just checking if you saw my message.",
        channel: "whatsapp",
        sent: false,
      });
    }
  }
  logger.info("seed data inserted successfully");
}
