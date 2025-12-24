import { pgTable, text, serial, integer, boolean, timestamp, varchar } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

export * from "./models/auth";

// === TABLE DEFINITIONS ===

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  name: text("name").notNull(),
  role: text("role").notNull().default("sales"), // admin, sales, manager
  createdAt: timestamp("created_at").defaultNow(),
});

export const halls = pgTable("halls", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  capacity: integer("capacity").notNull(),
  isActive: boolean("is_active").default(true),
});

export const menuCategories = pgTable("menu_categories", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(), // Welcome Drinks, Starters, etc.
});

export const menuItems = pgTable("menu_items", {
  id: serial("id").primaryKey(),
  categoryId: integer("category_id").references(() => menuCategories.id).notNull(),
  name: text("name").notNull(),
  description: text("description"),
  isVeg: boolean("is_veg").default(true),
  isSeasonal: boolean("is_seasonal").default(false),
  isActive: boolean("is_active").default(true),
});

export const leads = pgTable("leads", {
  id: serial("id").primaryKey(),
  customerName: text("customer_name").notNull(),
  phone: text("phone").notNull(),
  email: text("email"),
  address: text("address"),
  source: text("source"), // Online, Reference, Walk-in, Event
  eventDate: timestamp("event_date"),
  interestedPackage: text("interested_package"), // Silver Veg, etc.
  preferredHallId: integer("preferred_hall_id").references(() => halls.id),
  status: text("status").default("warm"), // hot, warm, cold
  notes: text("notes"),
  nextFollowUp: timestamp("next_follow_up"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const bookings = pgTable("bookings", {
  id: serial("id").primaryKey(),
  leadId: integer("lead_id").references(() => leads.id),
  customerName: text("customer_name").notNull(),
  phone: text("phone").notNull(),
  email: text("email"),
  eventDate: timestamp("event_date").notNull(),
  hallId: integer("hall_id").references(() => halls.id).notNull(),
  packageType: text("package_type").notNull(),
  ratePerPlate: integer("rate_per_plate").notNull(),
  totalEstimatedAmount: integer("total_estimated_amount").notNull(),
  bookingStatus: text("booking_status").default("tentative"), // tentative, confirmed, cancelled, completed
  createdAt: timestamp("created_at").defaultNow(),
});

export const bookingMenuSelections = pgTable("booking_menu_selections", {
  id: serial("id").primaryKey(),
  bookingId: integer("booking_id").references(() => bookings.id).notNull(),
  menuItemId: integer("menu_item_id").references(() => menuItems.id).notNull(),
});

export const payments = pgTable("payments", {
  id: serial("id").primaryKey(),
  bookingId: integer("booking_id").references(() => bookings.id).notNull(),
  amount: integer("amount").notNull(),
  paymentDate: timestamp("payment_date").defaultNow(),
  mode: text("mode").notNull(), // Cash, Card, UPI, etc.
  remarks: text("remarks"),
  receivedBy: text("received_by"),
});

// === RELATIONS ===

export const menuItemsRelations = relations(menuItems, ({ one }) => ({
  category: one(menuCategories, {
    fields: [menuItems.categoryId],
    references: [menuCategories.id],
  }),
}));

export const bookingRelations = relations(bookings, ({ one, many }) => ({
  hall: one(halls, {
    fields: [bookings.hallId],
    references: [halls.id],
  }),
  lead: one(leads, {
    fields: [bookings.leadId],
    references: [leads.id],
  }),
  payments: many(payments),
  menuSelections: many(bookingMenuSelections),
}));

export const bookingMenuSelectionsRelations = relations(bookingMenuSelections, ({ one }) => ({
  booking: one(bookings, {
    fields: [bookingMenuSelections.bookingId],
    references: [bookings.id],
  }),
  menuItem: one(menuItems, {
    fields: [bookingMenuSelections.menuItemId],
    references: [menuItems.id],
  }),
}));

export const paymentsRelations = relations(payments, ({ one }) => ({
  booking: one(bookings, {
    fields: [payments.bookingId],
    references: [bookings.id],
  }),
}));

// === INSERTS & TYPES ===

export const insertUserSchema = createInsertSchema(users).omit({ id: true, createdAt: true });
export const insertHallSchema = createInsertSchema(halls).omit({ id: true });
export const insertMenuCategorySchema = createInsertSchema(menuCategories).omit({ id: true });
export const insertMenuItemSchema = createInsertSchema(menuItems).omit({ id: true });
export const insertLeadSchema = createInsertSchema(leads).omit({ id: true, createdAt: true });
export const insertBookingSchema = createInsertSchema(bookings).omit({ id: true, createdAt: true });
export const insertBookingMenuSelectionSchema = createInsertSchema(bookingMenuSelections).omit({ id: true });
export const insertPaymentSchema = createInsertSchema(payments).omit({ id: true, paymentDate: true });

export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

export type Hall = typeof halls.$inferSelect;
export type InsertHall = z.infer<typeof insertHallSchema>;

export type MenuCategory = typeof menuCategories.$inferSelect;
export type InsertMenuCategory = z.infer<typeof insertMenuCategorySchema>;

export type MenuItem = typeof menuItems.$inferSelect;
export type InsertMenuItem = z.infer<typeof insertMenuItemSchema>;

export type Lead = typeof leads.$inferSelect;
export type InsertLead = z.infer<typeof insertLeadSchema>;

export type Booking = typeof bookings.$inferSelect;
export type InsertBooking = z.infer<typeof insertBookingSchema>;

export type Payment = typeof payments.$inferSelect;
export type InsertPayment = z.infer<typeof insertPaymentSchema>;
