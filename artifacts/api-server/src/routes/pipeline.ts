import { Router, type IRouter } from "express";
import { db, leadsTable } from "@workspace/db";
import { desc } from "drizzle-orm";
import { serializeLead } from "../lib/serializers";

const STAGES: Array<{ stage: string; label: string }> = [
  { stage: "new",        label: "New" },
  { stage: "contacted",  label: "Contacted" },
  { stage: "replied",    label: "Replied" },
  { stage: "interested", label: "Interested" },
  { stage: "closed",     label: "Closed" },
  { stage: "lost",       label: "Lost" },
];

const router: IRouter = Router();

router.get("/pipeline", async (_req, res) => {
  const rows = await db
    .select()
    .from(leadsTable)
    .orderBy(desc(leadsTable.score));
  const buckets = new Map<string, ReturnType<typeof serializeLead>[]>();
  for (const s of STAGES) buckets.set(s.stage, []);
  for (const r of rows) {
    const arr = buckets.get(r.stage) ?? buckets.get("new");
    if (arr) arr.push(serializeLead(r));
  }
  res.json(
    STAGES.map((s) => {
      const leads = buckets.get(s.stage) ?? [];
      return { stage: s.stage, label: s.label, count: leads.length, leads };
    }),
  );
});

export default router;
