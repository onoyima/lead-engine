import { Router, type IRouter } from "express";
import { db, leadsTable, messagesTable, followupsTable, pipelineTable } from "@workspace/db";
import { eq, desc, and, gte, ilike, sql } from "drizzle-orm";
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

router.get("/leads", async (req, res) => {
  const parsed = ListLeadsQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid query", details: parsed.error.issues });
    return;
  }
  const { city, stage, minRating, minScore, search, noWebsite } = parsed.data;
  const conditions = [];
  if (city) conditions.push(eq(leadsTable.city, city));
  if (stage) conditions.push(eq(leadsTable.stage, stage));
  if (typeof minRating === "number") conditions.push(gte(leadsTable.rating, minRating));
  if (typeof minScore === "number") conditions.push(gte(leadsTable.score, minScore));
  if (search) conditions.push(ilike(leadsTable.name, `%${search}%`));
  if (noWebsite === true) conditions.push(sql`${leadsTable.website} IS NULL OR ${leadsTable.website} = ''`);

  const rows = await db
    .select()
    .from(leadsTable)
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(desc(leadsTable.score), desc(leadsTable.createdAt));

  res.json(rows.map(serializeLead));
});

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
  const [created] = await db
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
    .returning();
  if (!created) {
    res.status(500).json({ error: "Failed to create lead" });
    return;
  }
  res.status(201).json(serializeLead(created));
});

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

  const [updated] = await db
    .update(leadsTable)
    .set(update)
    .where(eq(leadsTable.id, id))
    .returning();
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

router.delete("/leads/:id", async (req, res) => {
  const parsed = DeleteLeadParams.safeParse(req.params);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid params" });
    return;
  }
  await db.delete(leadsTable).where(eq(leadsTable.id, parsed.data.id));
  res.status(204).end();
});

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
  const [created] = await db
    .insert(messagesTable)
    .values({
      leadId: id,
      message: body.data.message,
      direction,
      channel,
    })
    .returning();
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
  const [created] = await db
    .insert(followupsTable)
    .values({
      leadId: id,
      scheduledAt,
      message: body.data.message ?? null,
      sent: false,
    })
    .returning();
  if (!created) {
    res.status(500).json({ error: "Failed to schedule follow-up" });
    return;
  }
  res.status(201).json(serializeFollowup(created));
});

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
