import { Router, type IRouter } from "express";
import { db, leadsTable, followupsTable } from "@workspace/db";
import { sql, desc, and, eq, gte } from "drizzle-orm";
import { serializeLead, serializeFollowup } from "../lib/serializers";

const router: IRouter = Router();

router.get("/stats", async (_req, res) => {
  const [totalsRow] = await db
    .select({
      total: sql<number>`COUNT(*)::int`,
      contacted: sql<number>`COUNT(*) FILTER (WHERE ${leadsTable.contacted} = true)::int`,
      replied: sql<number>`COUNT(*) FILTER (WHERE ${leadsTable.stage} = 'replied' OR ${leadsTable.stage} = 'interested' OR ${leadsTable.stage} = 'closed')::int`,
      closed: sql<number>`COUNT(*) FILTER (WHERE ${leadsTable.stage} = 'closed')::int`,
      avgScore: sql<number>`COALESCE(AVG(${leadsTable.score}), 0)::float`,
    })
    .from(leadsTable);

  const stageRows = await db
    .select({
      stage: leadsTable.stage,
      count: sql<number>`COUNT(*)::int`,
    })
    .from(leadsTable)
    .groupBy(leadsTable.stage);

  const cityRows = await db
    .select({
      city: leadsTable.city,
      count: sql<number>`COUNT(*)::int`,
    })
    .from(leadsTable)
    .groupBy(leadsTable.city)
    .orderBy(sql`COUNT(*) DESC`)
    .limit(8);

  const recent = await db
    .select()
    .from(leadsTable)
    .orderBy(desc(leadsTable.createdAt))
    .limit(8);

  const upcoming = await db
    .select()
    .from(followupsTable)
    .where(and(eq(followupsTable.sent, false), gte(followupsTable.scheduledAt, new Date(Date.now() - 86_400_000))))
    .orderBy(followupsTable.scheduledAt)
    .limit(8);

  res.json({
    totalLeads: totalsRow?.total ?? 0,
    contactedLeads: totalsRow?.contacted ?? 0,
    repliedLeads: totalsRow?.replied ?? 0,
    closedLeads: totalsRow?.closed ?? 0,
    avgScore: Math.round(((totalsRow?.avgScore ?? 0) as number) * 100) / 100,
    leadsByStage: stageRows.map((r) => ({ stage: r.stage, count: r.count })),
    leadsByCity: cityRows
      .filter((r) => !!r.city)
      .map((r) => ({ city: r.city ?? "", count: r.count })),
    recentLeads: recent.map(serializeLead),
    upcomingFollowups: upcoming.map(serializeFollowup),
  });
});

export default router;
