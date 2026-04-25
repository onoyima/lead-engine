import { Router, type IRouter } from "express";
import { db, followupsTable, leadsTable, messagesTable } from "@workspace/db";
import { and, eq, lte } from "drizzle-orm";

const router: IRouter = Router();

router.post("/followups/run", async (_req, res) => {
  const due = await db
    .select()
    .from(followupsTable)
    .where(and(eq(followupsTable.sent, false), lte(followupsTable.scheduledAt, new Date())));

  let sent = 0;
  for (const f of due) {
    const message =
      f.message ?? "Just checking if you saw my message about the demo website I built.";
    await db.insert(messagesTable).values({
      leadId: f.leadId,
      message,
      direction: "outbound",
      channel: f.channel ?? "whatsapp",
    });
    await db
      .update(followupsTable)
      .set({ sent: true, sentAt: new Date() })
      .where(eq(followupsTable.id, f.id));
    await db
      .update(leadsTable)
      .set({
        contacted: true,
        lastContactedAt: new Date(),
        updatedAt: new Date(),
      })
      .where(eq(leadsTable.id, f.leadId));
    sent += 1;
  }
  res.json({ processed: due.length, sent });
});

export default router;
