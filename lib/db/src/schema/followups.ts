import {
  mysqlTable,
  serial,
  int,
  text,
  varchar,
  boolean,
  timestamp,
} from "drizzle-orm/mysql-core";
import { leadsTable } from "./leads";

export const followupsTable = mysqlTable("followups", {
  id: serial("id").primaryKey(),
  leadId: int("lead_id")
    .notNull()
    .references(() => leadsTable.id, { onDelete: "cascade" }),
  scheduledAt: timestamp("scheduled_at").notNull(),
  message: text("message"),
  channel: varchar("channel", { length: 16 }).notNull().default("whatsapp"),
  sent: boolean("sent").notNull().default(false),
  sentAt: timestamp("sent_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export type Followup = typeof followupsTable.$inferSelect;
export type InsertFollowup = typeof followupsTable.$inferInsert;
