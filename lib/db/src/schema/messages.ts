import {
  mysqlTable,
  serial,
  int,
  text,
  varchar,
  timestamp,
} from "drizzle-orm/mysql-core";
import { leadsTable } from "./leads";

export const messagesTable = mysqlTable("messages", {
  id: serial("id").primaryKey(),
  leadId: int("lead_id")
    .notNull()
    .references(() => leadsTable.id, { onDelete: "cascade" }),
  message: text("message").notNull(),
  direction: varchar("direction", { length: 16 }).notNull().default("outbound"),
  channel: varchar("channel", { length: 16 }).notNull().default("whatsapp"),
  sentAt: timestamp("sent_at").notNull().defaultNow(),
});

export type Message = typeof messagesTable.$inferSelect;
export type InsertMessage = typeof messagesTable.$inferInsert;
