import {
  mysqlTable,
  serial,
  varchar,
  int,
  timestamp,
} from "drizzle-orm/mysql-core";

export const scansTable = mysqlTable("scans", {
  id: serial("id").primaryKey(),
  city: varchar("city", { length: 255 }).notNull(),
  country: varchar("country", { length: 128 }),
  category: varchar("category", { length: 128 }),
  source: varchar("source", { length: 32 }).notNull(),
  foundCount: int("found_count").notNull().default(0),
  savedCount: int("saved_count").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export type Scan = typeof scansTable.$inferSelect;
export type InsertScan = typeof scansTable.$inferInsert;
