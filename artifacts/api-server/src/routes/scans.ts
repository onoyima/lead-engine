import { Router, type IRouter } from "express";
import { db, scansTable, leadsTable, messagesTable, followupsTable } from "@workspace/db";
import { eq, desc, and, ne } from "drizzle-orm";
import { serializeLead } from "../lib/serializers";

const router: IRouter = Router();

// Get scan history
router.get("/scans", async (req, res) => {
  const { excludeDemo } = req.query as { excludeDemo?: string };
  const condition = excludeDemo === "true" ? ne(scansTable.source, "demo") : undefined;

  const results = await db
    .select()
    .from(scansTable)
    .where(condition)
    .orderBy(desc(scansTable.createdAt));
    
  res.json(results);
});

// Get scan details
router.get("/scans/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) {
    return res.status(400).json({ error: "Invalid ID" });
  }

  const [scan] = await db
    .select()
    .from(scansTable)
    .where(eq(scansTable.id, id));

  if (!scan) {
    return res.status(404).json({ error: "Scan not found" });
  }

  const leads = await db
    .select()
    .from(leadsTable)
    .where(eq(leadsTable.scanId, id))
    .orderBy(desc(leadsTable.score));

  return res.json({
    ...scan,
    leads: leads.map(serializeLead),
  }) as any;
});

// Clear all history
router.delete("/scans", async (req, res) => {
  try {
    // Delete in order to satisfy potential constraints if they existed, 
    // though here we are just clearing everything.
    await db.delete(messagesTable);
    await db.delete(followupsTable);
    await db.delete(leadsTable);
    await db.delete(scansTable);
    
    res.json({ success: true, message: "All data cleared successfully." });
  } catch (err) {
    res.status(500).json({ error: "Failed to clear data" });
  }
});

export default router;
