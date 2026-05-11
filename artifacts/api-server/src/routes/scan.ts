import { Router, type IRouter } from "express";
import { db, leadsTable, scansTable } from "@workspace/db";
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
  const { city, country, category, count, source: requestedSource } = parsed.data;
  const target = Math.min(Math.max(count ?? 20, 1), 200);

  try {
    const { places, source } = await discoverPlaces({
      city,
      country: country ?? null,
      category: category ?? null,
      count: target,
      source: (requestedSource as "google_api" | "google_scraper" | "osm" | "demo") ?? "google_api",
    });

    const [scanRecord] = await db
      .insert(scansTable)
      .values({
        city,
        country: country ?? null,
        category: category ?? null,
        source: source,
        foundCount: places.length,
        savedCount: 0, // Will update after loop
      })
      .$returningId();

    const scanId = scanRecord.id;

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
      const ids = await db
        .insert(leadsTable)
        .values({
          scanId,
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
          mapUrl: p.mapUrl ?? null,
          placeId: p.placeId ?? null,
          score,
          stage: "new",
          status: "active",
          source: source,
          contacted: false,
        })
        .$returningId();
      const [created] = ids[0]?.id
        ? await db.select().from(leadsTable).where(eq(leadsTable.id, ids[0].id))
        : [];
      if (created) {
        saved += 1;
        savedLeads.push(serializeLead(created));
      }
    }

    if (saved > 0) {
      await db
        .update(scansTable)
        .set({ savedCount: saved })
        .where(eq(scansTable.id, scanId));
    }

    res.json({
      scanned: places.length,
      saved,
      skipped,
      leads: savedLeads,
      source,
    });
  } catch (err: any) {
    res.status(500).json({ 
      error: err.message || "Lead discovery failed",
      source: requestedSource 
    });
  }
});

export default router;
