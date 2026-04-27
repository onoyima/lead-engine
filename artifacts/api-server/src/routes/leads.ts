import { Router, type IRouter } from "express";
import { db, leadsTable, messagesTable, followupsTable, pipelineTable } from "@workspace/db";
import { eq, desc, and, gte, like, sql } from "drizzle-orm";
import {
  ListLeadsQueryParams,
  CreateLeadBody,
  UpdateLeadBody,
  UpdateLeadParams,
  GetLeadParams,
  DeleteLeadParams,
  SendMessageBody,
  SendMessageParams,
  ScheduleFollowupBody,
  ScheduleFollowupParams,
  GetLeadDemoParams,
} from "@workspace/api-zod";
import { computeLeadScore, hasRealWebsite } from "../lib/scoring";
import {
  serializeLead,
  serializeMessage,
  serializeFollowup,
} from "../lib/serializers";
import { buildDemoSite } from "../lib/demoSite";

const router: IRouter = Router();

// ─── GET /leads ──────────────────────────────────────────────────────────────

router.get("/leads", async (req, res) => {
  const parsed = ListLeadsQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid query", details: parsed.error.issues });
    return;
  }
  const { city, stage, minRating, minScore, search, noWebsite, source, excludeDemo, sortBy, order } = parsed.data as any;
  const conditions = [];
  if (city) conditions.push(eq(leadsTable.city, city));
  if (stage) conditions.push(eq(leadsTable.stage, stage));
  if (typeof minRating === "number") conditions.push(gte(leadsTable.rating, minRating));
  if (typeof minScore === "number") conditions.push(gte(leadsTable.score, minScore));
  // MySQL LIKE is case-insensitive with utf8mb4_unicode_ci collation
  if (search) conditions.push(like(leadsTable.name, `%${search}%`));
  if (noWebsite === true) conditions.push(sql`(${leadsTable.website} IS NULL OR ${leadsTable.website} = '')`);
  if (source) conditions.push(eq(leadsTable.source, source));
  if (excludeDemo === true) conditions.push(sql`${leadsTable.source} != 'demo'`);

  let orderBy: any = [desc(leadsTable.score), desc(leadsTable.createdAt)];
  
  if (sortBy) {
    const sortOrder = order === "asc" ? sql`ASC` : sql`DESC`;
    switch (sortBy) {
      case "website":
        // Sort so that businesses WITH websites are together
        orderBy = [sql`CASE WHEN ${leadsTable.website} IS NULL OR ${leadsTable.website} = '' THEN 1 ELSE 0 END ${sortOrder}`, desc(leadsTable.score)];
        break;
      case "name":
        orderBy = [order === "asc" ? leadsTable.name : desc(leadsTable.name)];
        break;
      case "rating":
        orderBy = [order === "asc" ? leadsTable.rating : desc(leadsTable.rating)];
        break;
      case "score":
        orderBy = [order === "asc" ? leadsTable.score : desc(leadsTable.score)];
        break;
      case "createdAt":
        orderBy = [order === "asc" ? leadsTable.createdAt : desc(leadsTable.createdAt)];
        break;
    }
  }

  const rows = await db
    .select()
    .from(leadsTable)
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(...(Array.isArray(orderBy) ? orderBy : [orderBy]));

  res.json(rows.map(serializeLead));
});

// ─── POST /leads ─────────────────────────────────────────────────────────────

router.post("/leads", async (req, res) => {
  const parsed = CreateLeadBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid body", details: parsed.error.issues });
    return;
  }
  const body = parsed.data;
  const score = computeLeadScore({
    rating: body.rating,
    reviews: body.reviews,
    website: body.website,
    phone: body.phone,
  });

  // MySQL does not support RETURNING — use $returningId() then fetch
  const ids = await db
    .insert(leadsTable)
    .values({
      name: body.name,
      category: body.category ?? null,
      address: body.address ?? null,
      phone: body.phone ?? null,
      rating: body.rating ?? null,
      reviews: body.reviews ?? null,
      website: hasRealWebsite(body.website) ? body.website : null,
      city: body.city ?? null,
      country: body.country ?? null,
      score,
      stage: "new",
      status: "active",
      contacted: false,
    })
    .$returningId();

  const [created] = await db
    .select()
    .from(leadsTable)
    .where(eq(leadsTable.id, ids[0].id));

  if (!created) {
    res.status(500).json({ error: "Failed to create lead" });
    return;
  }
  res.status(201).json(serializeLead(created));
});

// ─── GET /leads/:id ───────────────────────────────────────────────────────────

router.get("/leads/:id", async (req, res) => {
  const parsed = GetLeadParams.safeParse(req.params);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid params" });
    return;
  }
  const { id } = parsed.data;
  const [lead] = await db.select().from(leadsTable).where(eq(leadsTable.id, id));
  if (!lead) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  const [msgs, fups] = await Promise.all([
    db
      .select()
      .from(messagesTable)
      .where(eq(messagesTable.leadId, id))
      .orderBy(desc(messagesTable.sentAt)),
    db
      .select()
      .from(followupsTable)
      .where(eq(followupsTable.leadId, id))
      .orderBy(followupsTable.scheduledAt),
  ]);
  res.json({
    ...serializeLead(lead),
    messages: msgs.map(serializeMessage),
    followups: fups.map(serializeFollowup),
  });
});

// ─── PATCH /leads/:id ────────────────────────────────────────────────────────

router.patch("/leads/:id", async (req, res) => {
  const params = UpdateLeadParams.safeParse(req.params);
  const body = UpdateLeadBody.safeParse(req.body);
  if (!params.success || !body.success) {
    res.status(400).json({ error: "Invalid input" });
    return;
  }
  const { id } = params.data;
  const update: Record<string, unknown> = { updatedAt: new Date() };
  if (typeof body.data.stage === "string") update.stage = body.data.stage;
  if (typeof body.data.status === "string") update.status = body.data.status;
  if (typeof body.data.notes === "string") update.notes = body.data.notes;
  if (typeof body.data.contacted === "boolean") update.contacted = body.data.contacted;

  // MySQL: update then re-fetch (no RETURNING support)
  await db.update(leadsTable).set(update).where(eq(leadsTable.id, id));
  const [updated] = await db.select().from(leadsTable).where(eq(leadsTable.id, id));

  if (!updated) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  if (typeof body.data.stage === "string") {
    await db.insert(pipelineTable).values({
      leadId: id,
      stage: body.data.stage,
      notes: body.data.notes ?? null,
    });
  }
  res.json(serializeLead(updated));
});

// ─── DELETE /leads/:id ───────────────────────────────────────────────────────

router.delete("/leads/:id", async (req, res) => {
  const parsed = DeleteLeadParams.safeParse(req.params);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid params" });
    return;
  }
  await db.delete(leadsTable).where(eq(leadsTable.id, parsed.data.id));
  res.status(204).end();
});

// ─── POST /leads/:id/messages ─────────────────────────────────────────────────

router.post("/leads/:id/messages", async (req, res) => {
  const params = SendMessageParams.safeParse(req.params);
  const body = SendMessageBody.safeParse(req.body);
  if (!params.success || !body.success) {
    res.status(400).json({ error: "Invalid input" });
    return;
  }
  const { id } = params.data;
  const direction = body.data.direction ?? "outbound";
  const channel = body.data.channel ?? "whatsapp";

  const ids = await db
    .insert(messagesTable)
    .values({
      leadId: id,
      message: body.data.message,
      direction,
      channel,
    })
    .$returningId();

  const [created] = await db
    .select()
    .from(messagesTable)
    .where(eq(messagesTable.id, ids[0].id));

  if (!created) {
    res.status(500).json({ error: "Failed to send message" });
    return;
  }

  if (direction === "outbound") {
    const update: Record<string, unknown> = {
      contacted: true,
      lastContactedAt: new Date(),
      updatedAt: new Date(),
    };
    const [current] = await db
      .select({ stage: leadsTable.stage })
      .from(leadsTable)
      .where(eq(leadsTable.id, id));
    if (current && current.stage === "new") {
      update.stage = "contacted";
      await db.insert(pipelineTable).values({
        leadId: id,
        stage: "contacted",
        notes: "Auto: outbound message sent",
      });
    }
    await db.update(leadsTable).set(update).where(eq(leadsTable.id, id));
  } else if (direction === "inbound") {
    await db
      .update(leadsTable)
      .set({ stage: "replied", updatedAt: new Date() })
      .where(eq(leadsTable.id, id));
    await db.insert(pipelineTable).values({
      leadId: id,
      stage: "replied",
      notes: "Auto: inbound message received",
    });
  }
  res.status(201).json(serializeMessage(created));
});

// ─── POST /leads/:id/followups ───────────────────────────────────────────────

router.post("/leads/:id/followups", async (req, res) => {
  const params = ScheduleFollowupParams.safeParse(req.params);
  const body = ScheduleFollowupBody.safeParse(req.body ?? {});
  if (!params.success || !body.success) {
    res.status(400).json({ error: "Invalid input" });
    return;
  }
  const { id } = params.data;
  let scheduledAt: Date;
  if (body.data.scheduledAt) {
    scheduledAt = new Date(body.data.scheduledAt);
  } else if (typeof body.data.daysFromNow === "number") {
    scheduledAt = new Date(Date.now() + body.data.daysFromNow * 86_400_000);
  } else {
    scheduledAt = new Date(Date.now() + 2 * 86_400_000);
  }

  const ids = await db
    .insert(followupsTable)
    .values({
      leadId: id,
      scheduledAt,
      message: body.data.message ?? null,
      sent: false,
    })
    .$returningId();

  const [created] = await db
    .select()
    .from(followupsTable)
    .where(eq(followupsTable.id, ids[0].id));

  if (!created) {
    res.status(500).json({ error: "Failed to schedule follow-up" });
    return;
  }
  res.status(201).json(serializeFollowup(created));
});

// ─── GET /leads/:id/demo ─────────────────────────────────────────────────────

router.get("/leads/:id/demo", async (req, res) => {
  const parsed = GetLeadDemoParams.safeParse(req.params);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid params" });
    return;
  }
  const [lead] = await db
    .select()
    .from(leadsTable)
    .where(eq(leadsTable.id, parsed.data.id));
  if (!lead) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  res.json(buildDemoSite(lead));
});

export default router;
