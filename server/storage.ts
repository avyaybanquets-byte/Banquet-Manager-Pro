import { users, halls, menuCategories, menuItems, leads, bookings, bookingMenuSelections, payments, InsertUser, InsertHall, InsertMenuCategory, InsertMenuItem, InsertLead, InsertBooking, InsertPayment } from "@shared/schema";
import { db } from "./db";
import { eq, desc, sql, and } from "drizzle-orm";

export interface IStorage {
  // Users
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Halls
  getHalls(): Promise<Hall[]>;
  getHall(id: number): Promise<Hall | undefined>;
  createHall(hall: InsertHall): Promise<Hall>;
  updateHall(id: number, hall: Partial<InsertHall>): Promise<Hall>;
  deleteHall(id: number): Promise<void>;

  // Menu Categories
  getMenuCategories(): Promise<MenuCategory[]>;
  createMenuCategory(category: InsertMenuCategory): Promise<MenuCategory>;

  // Menu Items
  getMenuItems(): Promise<MenuItem[]>;
  createMenuItem(item: InsertMenuItem): Promise<MenuItem>;
  updateMenuItem(id: number, item: Partial<InsertMenuItem>): Promise<MenuItem>;

  // Leads
  getLeads(): Promise<Lead[]>;
  getLead(id: number): Promise<Lead | undefined>;
  createLead(lead: InsertLead): Promise<Lead>;
  updateLead(id: number, lead: Partial<InsertLead>): Promise<Lead>;
  deleteLead(id: number): Promise<void>;

  // Bookings
  getBookings(): Promise<Booking[]>;
  getBooking(id: number): Promise<Booking | undefined>;
  createBooking(booking: InsertBooking): Promise<Booking>;
  updateBooking(id: number, booking: Partial<InsertBooking>): Promise<Booking>;
  deleteBooking(id: number): Promise<void>;

  // Booking Menu
  getBookingMenuSelections(bookingId: number): Promise<BookingMenuSelection[]>;
  updateBookingMenuSelections(bookingId: number, menuItemIds: number[]): Promise<BookingMenuSelection[]>;

  // Payments
  getPayments(bookingId: number): Promise<Payment[]>;
  createPayment(payment: InsertPayment): Promise<Payment>;

  // Stats
  getStats(): Promise<{ totalLeads: number; totalBookings: number; totalRevenue: number; pendingPayments: number }>;
}

export class DatabaseStorage implements IStorage {
  // Users
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  // Halls
  async getHalls(): Promise<Hall[]> {
    return await db.select().from(halls).orderBy(halls.id);
  }

  async getHall(id: number): Promise<Hall | undefined> {
    const [hall] = await db.select().from(halls).where(eq(halls.id, id));
    return hall;
  }

  async createHall(insertHall: InsertHall): Promise<Hall> {
    const [hall] = await db.insert(halls).values(insertHall).returning();
    return hall;
  }

  async updateHall(id: number, updateHall: Partial<InsertHall>): Promise<Hall> {
    const [hall] = await db.update(halls).set(updateHall).where(eq(halls.id, id)).returning();
    return hall;
  }

  async deleteHall(id: number): Promise<void> {
    await db.delete(halls).where(eq(halls.id, id));
  }

  // Menu Categories
  async getMenuCategories(): Promise<MenuCategory[]> {
    return await db.select().from(menuCategories).orderBy(menuCategories.id);
  }

  async createMenuCategory(insertCategory: InsertMenuCategory): Promise<MenuCategory> {
    const [category] = await db.insert(menuCategories).values(insertCategory).returning();
    return category;
  }

  // Menu Items
  async getMenuItems(): Promise<MenuItem[]> {
    return await db.select().from(menuItems).orderBy(menuItems.categoryId, menuItems.name);
  }

  async createMenuItem(insertItem: InsertMenuItem): Promise<MenuItem> {
    const [item] = await db.insert(menuItems).values(insertItem).returning();
    return item;
  }

  async updateMenuItem(id: number, updateItem: Partial<InsertMenuItem>): Promise<MenuItem> {
    const [item] = await db.update(menuItems).set(updateItem).where(eq(menuItems.id, id)).returning();
    return item;
  }

  // Leads
  async getLeads(): Promise<Lead[]> {
    return await db.select().from(leads).orderBy(desc(leads.createdAt));
  }

  async getLead(id: number): Promise<Lead | undefined> {
    const [lead] = await db.select().from(leads).where(eq(leads.id, id));
    return lead;
  }

  async createLead(insertLead: InsertLead): Promise<Lead> {
    const [lead] = await db.insert(leads).values(insertLead).returning();
    return lead;
  }

  async updateLead(id: number, updateLead: Partial<InsertLead>): Promise<Lead> {
    const [lead] = await db.update(leads).set(updateLead).where(eq(leads.id, id)).returning();
    return lead;
  }

  async deleteLead(id: number): Promise<void> {
    await db.delete(leads).where(eq(leads.id, id));
  }

  // Bookings
  async getBookings(): Promise<Booking[]> {
    return await db.select().from(bookings).orderBy(desc(bookings.eventDate));
  }

  async getBooking(id: number): Promise<Booking | undefined> {
    const [booking] = await db.select().from(bookings).where(eq(bookings.id, id));
    return booking;
  }

  async createBooking(insertBooking: InsertBooking): Promise<Booking> {
    const [booking] = await db.insert(bookings).values(insertBooking).returning();
    return booking;
  }

  async updateBooking(id: number, updateBooking: Partial<InsertBooking>): Promise<Booking> {
    const [booking] = await db.update(bookings).set(updateBooking).where(eq(bookings.id, id)).returning();
    return booking;
  }

  async deleteBooking(id: number): Promise<void> {
    await db.delete(bookings).where(eq(bookings.id, id));
  }

  // Booking Menu
  async getBookingMenuSelections(bookingId: number): Promise<BookingMenuSelection[]> {
    return await db.select().from(bookingMenuSelections).where(eq(bookingMenuSelections.bookingId, bookingId));
  }

  async updateBookingMenuSelections(bookingId: number, menuItemIds: number[]): Promise<BookingMenuSelection[]> {
    // Delete existing
    await db.delete(bookingMenuSelections).where(eq(bookingMenuSelections.bookingId, bookingId));
    
    // Insert new
    if (menuItemIds.length === 0) return [];
    
    const values = menuItemIds.map(menuItemId => ({
      bookingId,
      menuItemId
    }));
    
    return await db.insert(bookingMenuSelections).values(values).returning();
  }

  // Payments
  async getPayments(bookingId: number): Promise<Payment[]> {
    return await db.select().from(payments).where(eq(payments.bookingId, bookingId)).orderBy(desc(payments.paymentDate));
  }

  async createPayment(insertPayment: InsertPayment): Promise<Payment> {
    const [payment] = await db.insert(payments).values(insertPayment).returning();
    return payment;
  }

  // Stats
  async getStats(): Promise<{ totalLeads: number; totalBookings: number; totalRevenue: number; pendingPayments: number }> {
    const [leadsCount] = await db.select({ count: sql<number>`count(*)` }).from(leads);
    const [bookingsCount] = await db.select({ count: sql<number>`count(*)` }).from(bookings);
    
    // Calculate total revenue from confirmed/completed bookings based on estimated amount
    // In a real app, you might sum actual payments or have a more complex logic
    // Here we sum totalEstimatedAmount for simplicity of "Revenue" potential
    // Or maybe we should sum actual payments? Let's sum actual payments for "Revenue"
    
    const [revenue] = await db.select({ sum: sql<number>`sum(amount)` }).from(payments);
    
    // Pending payments = (Sum of totalEstimatedAmount for non-cancelled bookings) - (Sum of payments)
    const [totalExpected] = await db
      .select({ sum: sql<number>`sum(total_estimated_amount)` })
      .from(bookings)
      .where(sql`booking_status != 'cancelled'`);
      
    const totalRev = revenue?.sum || 0;
    const totalExp = totalExpected?.sum || 0;
    
    return {
      totalLeads: Number(leadsCount?.count || 0),
      totalBookings: Number(bookingsCount?.count || 0),
      totalRevenue: Number(totalRev),
      pendingPayments: Number(totalExp - totalRev)
    };
  }
}

export const storage = new DatabaseStorage();
