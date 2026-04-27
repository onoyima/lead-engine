import {
  mysqlTable,
  serial,
  varchar,
  double,
  int,
  boolean,
  timestamp,
  text,
} from "drizzle-orm/mysql-core";

export const leadsTable = mysqlTable("leads", {
  id: serial("id").primaryKey(),
  scanId: int("scan_id"),
  name: varchar("name", { length: 255 }).notNull(),
  category: varchar("category", { length: 128 }),
  address: varchar("address", { length: 512 }),
  phone: varchar("phone", { length: 64 }),
  rating: double("rating"),
  reviews: int("reviews"),
  website: varchar("website", { length: 512 }),
  city: varchar("city", { length: 128 }),
  country: varchar("country", { length: 128 }),
  latitude: double("latitude"),
  longitude: double("longitude"),
  placeId: varchar("place_id", { length: 128 }),
  mapUrl: varchar("map_url", { length: 512 }),
  score: double("score").notNull().default(0),
  stage: varchar("stage", { length: 32 }).notNull().default("new"),
  status: varchar("status", { length: 32 }).notNull().default("active"),
  source: varchar("source", { length: 32 }).notNull().default("demo"),
  notes: text("notes"),
  contacted: boolean("contacted").notNull().default(false),
  lastContactedAt: timestamp("last_contacted_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow().onUpdateNow(),
});

export type Lead = typeof leadsTable.$inferSelect;
export type InsertLead = typeof leadsTable.$inferInsert;
