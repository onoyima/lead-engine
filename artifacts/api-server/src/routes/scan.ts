import { Router, type IRouter } from "express";
import { db, leadsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { ScanCityBody } from "@workspace/api-zod";
import { discoverPlaces } from "../lib/places";
import { computeLeadScore, hasRealWebsite } from "../lib/scoring";
import { serializeLead } from "../lib/serializers";

const router: IRouter = Router();

router.post("/scan", async (req, res) => {
  const parsed = ScanCityBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid body", details: parsed.error.issues });
    return;
  }
  const { city, country, category, count } = parsed.data;
  const target = Math.min(Math.max(count ?? 20, 1), 60);

  const { places, source } = await discoverPlaces({
    city,
    country: country ?? null,
    category: category ?? null,
    count: target,
  });

  let saved = 0;
  let skipped = 0;
  const savedLeads: ReturnType<typeof serializeLead>[] = [];

  for (const p of places) {
    if (p.placeId) {
      const [existing] = await db
        .select({ id: leadsTable.id })
        .from(leadsTable)
        .where(eq(leadsTable.placeId, p.placeId));
      if (existing) {
        skipped += 1;
        continue;
      }
    }
    const realSite = hasRealWebsite(p.website);
    const score = computeLeadScore({
      rating: p.rating,
      reviews: p.reviews,
      website: realSite ? p.website : null,
      phone: p.phone,
    });
    const [created] = await db
      .insert(leadsTable)
      .values({
        name: p.name,
        category: p.category ?? null,
        address: p.address ?? null,
        phone: p.phone ?? null,
        rating: p.rating ?? null,
        reviews: p.reviews ?? null,
        website: realSite ? p.website : null,
        city: p.city ?? city,
        country: p.country ?? country ?? null,
        latitude: p.latitude ?? null,
        longitude: p.longitude ?? null,
        placeId: p.placeId ?? null,
        score,
        stage: "new",
        status: "active",
        contacted: false,
      })
      .returning();
    if (created) {
      saved += 1;
      savedLeads.push(serializeLead(created));
    }
  }

  res.json({
    scanned: places.length,
    saved,
    skipped,
    leads: savedLeads,
    source,
  });
});

export default router;
