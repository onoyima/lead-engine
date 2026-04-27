import {
  mysqlTable,
  serial,
  int,
  text,
  varchar,
  timestamp,
} from "drizzle-orm/mysql-core";
import { leadsTable } from "./leads";

export const pipelineTable = mysqlTable("pipeline_history", {
  id: serial("id").primaryKey(),
  leadId: int("lead_id")
    .notNull()
    .references(() => leadsTable.id, { onDelete: "cascade" }),
  stage: varchar("stage", { length: 32 }).notNull(),
  notes: text("notes"),
  updatedAt: timestamp("updated_at").notNull().defaultNow().onUpdateNow(),
});

export type PipelineEntry = typeof pipelineTable.$inferSelect;
export type InsertPipelineEntry = typeof pipelineTable.$inferInsert;
