import { Router, type IRouter } from "express";
import { db, leadsTable, followupsTable } from "@workspace/db";
import { sql, desc, and, eq, gte } from "drizzle-orm";
import { serializeLead, serializeFollowup } from "../lib/serializers";

const router: IRouter = Router();

router.get("/stats", async (req, res) => {
  const { source, excludeDemo } = req.query as { source?: string, excludeDemo?: string };
  const conditions = [];
  if (source) conditions.push(eq(leadsTable.source, source));
  if (excludeDemo === "true") conditions.push(sql`${leadsTable.source} != 'demo'`);
  const condition = conditions.length > 0 ? and(...conditions) : undefined;

  const [totalsRow] = await db
    .select({
      total: sql<number>`COUNT(*)`,
      contacted: sql<number>`SUM(CASE WHEN ${leadsTable.contacted} = 1 THEN 1 ELSE 0 END)`,
      replied: sql<number>`SUM(CASE WHEN ${leadsTable.stage} IN ('replied','interested','closed') THEN 1 ELSE 0 END)`,
      closed: sql<number>`SUM(CASE WHEN ${leadsTable.stage} = 'closed' THEN 1 ELSE 0 END)`,
      avgScore: sql<number>`COALESCE(AVG(${leadsTable.score}), 0)`,
    })
    .from(leadsTable)
    .where(condition);

  const stageRows = await db
    .select({ stage: leadsTable.stage, count: sql<number>`COUNT(*)` })
    .from(leadsTable)
    .where(condition)
    .groupBy(leadsTable.stage);

  const cityRows = await db
    .select({ city: leadsTable.city, count: sql<number>`COUNT(*)` })
    .from(leadsTable)
    .where(condition)
    .groupBy(leadsTable.city)
    .orderBy(sql`COUNT(*) DESC`)
    .limit(8);

  const recent = await db
    .select()
    .from(leadsTable)
    .where(condition)
    .orderBy(desc(leadsTable.createdAt))
    .limit(8);

  const upcoming = await db
    .select()
    .from(followupsTable)
    .where(and(eq(followupsTable.sent, false), gte(followupsTable.scheduledAt, new Date(Date.now() - 86_400_000))))
    .orderBy(followupsTable.scheduledAt)
    .limit(8);

  res.json({
    totalLeads: Number(totalsRow?.total ?? 0),
    contactedLeads: Number(totalsRow?.contacted ?? 0),
    repliedLeads: Number(totalsRow?.replied ?? 0),
    closedLeads: Number(totalsRow?.closed ?? 0),
    avgScore: Math.round(Number(totalsRow?.avgScore ?? 0) * 100) / 100,
    leadsByStage: stageRows.map((r) => ({ stage: r.stage, count: Number(r.count) })),
    leadsByCity: cityRows.filter((r) => !!r.city).map((r) => ({ city: r.city ?? "", count: Number(r.count) })),
    recentLeads: recent.map(serializeLead),
    upcomingFollowups: upcoming.map(serializeFollowup),
  });
});

export default router;
