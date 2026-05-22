import {
  pgTable,
  text,
  integer,
  real,
  timestamp,
  boolean,
  pgEnum,
} from "drizzle-orm/pg-core";
import { createId } from "@paralleldrive/cuid2";
import { relations } from "drizzle-orm";

export const disposalTypeEnum = pgEnum("disposal_type", [
  "MEDICATION",
  "AGRICULTURAL",
  "BOTH",
]);

export const users = pgTable("users", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => createId()),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  cpfEncrypted: text("cpf_encrypted").notNull(),
  cpfHash: text("cpf_hash").notNull().unique(),
  cep: text("cep").notNull(),
  street: text("street").notNull(),
  number: text("number").notNull(),
  neighborhood: text("neighborhood").notNull(),
  city: text("city").notNull(),
  state: text("state").notNull(),
  disposalType: disposalTypeEnum("disposal_type").notNull(),
  onboardedAt: timestamp("onboarded_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const partners = pgTable("partners", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => createId()),
  name: text("name").notNull(),
  logoUrl: text("logo_url"),
  acceptedType: disposalTypeEnum("accepted_type").notNull(),
  street: text("street").notNull(),
  number: text("number").notNull(),
  neighborhood: text("neighborhood").notNull(),
  city: text("city").notNull().default("Cariacica"),
  state: text("state").notNull().default("ES"),
  latitude: real("latitude").notNull(),
  longitude: real("longitude").notNull(),
  featured: boolean("featured").notNull().default(false),
  description: text("description"),
  openingHours: text("opening_hours"),
});

export const disposals = pgTable("disposals", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => createId()),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  partnerId: text("partner_id")
    .notNull()
    .references(() => partners.id),
  productType: text("product_type").notNull(),
  weightKg: real("weight_kg").notNull(),
  pointsEarned: integer("points_earned").notNull(),
  qrToken: text("qr_token").notNull().unique(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const benefits = pgTable("benefits", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => createId()),
  title: text("title").notNull(),
  description: text("description").notNull(),
  pointsCost: integer("points_cost").notNull(),
  partnerName: text("partner_name").notNull(),
  imageUrl: text("image_url"),
  active: boolean("active").notNull().default(true),
});

export const usersRelations = relations(users, ({ many }) => ({
  disposals: many(disposals),
}));

export const partnersRelations = relations(partners, ({ many }) => ({
  disposals: many(disposals),
}));

export const disposalsRelations = relations(disposals, ({ one }) => ({
  user: one(users, { fields: [disposals.userId], references: [users.id] }),
  partner: one(partners, {
    fields: [disposals.partnerId],
    references: [partners.id],
  }),
}));

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type Partner = typeof partners.$inferSelect;
export type NewPartner = typeof partners.$inferInsert;
export type Disposal = typeof disposals.$inferSelect;
export type NewDisposal = typeof disposals.$inferInsert;
export type Benefit = typeof benefits.$inferSelect;
export type NewBenefit = typeof benefits.$inferInsert;
export type DisposalType = (typeof disposalTypeEnum.enumValues)[number];
