import {
  pgTable,
  serial,
  text,
  integer,
  timestamp,
} from "drizzle-orm/pg-core";
import { leadsTable } from "./leads";

export const pipelineTable = pgTable("pipeline_history", {
  id: serial("id").primaryKey(),
  leadId: integer("lead_id")
    .notNull()
    .references(() => leadsTable.id, { onDelete: "cascade" }),
  stage: text("stage").notNull(),
  notes: text("notes"),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export type PipelineEntry = typeof pipelineTable.$inferSelect;
export type InsertPipelineEntry = typeof pipelineTable.$inferInsert;
