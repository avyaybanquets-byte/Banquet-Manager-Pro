import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api, errorSchemas } from "@shared/routes";
import { z } from "zod";
import { setupAuth, registerAuthRoutes } from "./replit_integrations/auth";
import { insertHallSchema, insertMenuCategorySchema, insertMenuItemSchema, insertLeadSchema, insertBookingSchema } from "@shared/schema";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Auth setup
  await setupAuth(app);
  registerAuthRoutes(app);

  // === API ROUTES ===

  // Halls
  app.get(api.halls.list.path, async (req, res) => {
    const halls = await storage.getHalls();
    res.json(halls);
  });

  app.post(api.halls.create.path, async (req, res) => {
    try {
      const input = api.halls.create.input.parse(req.body);
      const hall = await storage.createHall(input);
      res.status(201).json(hall);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message });
        return;
      }
      throw err;
    }
  });

  // Menu Categories
  app.get(api.menuCategories.list.path, async (req, res) => {
    const categories = await storage.getMenuCategories();
    res.json(categories);
  });

  app.post(api.menuCategories.create.path, async (req, res) => {
    try {
      const input = api.menuCategories.create.input.parse(req.body);
      const category = await storage.createMenuCategory(input);
      res.status(201).json(category);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message });
        return;
      }
      throw err;
    }
  });

  // Menu Items
  app.get(api.menuItems.list.path, async (req, res) => {
    const items = await storage.getMenuItems();
    res.json(items);
  });

  app.post(api.menuItems.create.path, async (req, res) => {
    try {
      const input = api.menuItems.create.input.parse(req.body);
      const item = await storage.createMenuItem(input);
      res.status(201).json(item);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message });
        return;
      }
      throw err;
    }
  });

  app.put(api.menuItems.update.path, async (req, res) => {
    try {
      const input = api.menuItems.update.input.parse(req.body);
      const item = await storage.updateMenuItem(Number(req.params.id), input);
      res.json(item);
    } catch (err) {
      res.status(400).json({ message: "Invalid input" });
    }
  });

  // Leads
  app.get(api.leads.list.path, async (req, res) => {
    const leads = await storage.getLeads();
    res.json(leads);
  });

  app.get(api.leads.get.path, async (req, res) => {
    const lead = await storage.getLead(Number(req.params.id));
    if (!lead) {
      res.status(404).json({ message: "Lead not found" });
      return;
    }
    res.json(lead);
  });

  app.post(api.leads.create.path, async (req, res) => {
    try {
      // Handle date string to Date object conversion if needed, 
      // but zod coerce in schema or here might be needed if frontend sends strings.
      // Assuming frontend sends ISO strings which Drizzle/pg handles or we coerce.
      // Let's rely on standard parsing for now.
      const input = api.leads.create.input.parse({
        ...req.body,
        eventDate: req.body.eventDate ? new Date(req.body.eventDate) : undefined,
        nextFollowUp: req.body.nextFollowUp ? new Date(req.body.nextFollowUp) : undefined,
      });
      const lead = await storage.createLead(input);
      res.status(201).json(lead);
    } catch (err) {
      console.error(err);
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message });
        return;
      }
      res.status(500).json({ message: "Internal Server Error" });
    }
  });

  app.put(api.leads.update.path, async (req, res) => {
    try {
      const input = api.leads.update.input.parse({
         ...req.body,
         eventDate: req.body.eventDate ? new Date(req.body.eventDate) : undefined,
         nextFollowUp: req.body.nextFollowUp ? new Date(req.body.nextFollowUp) : undefined,
      });
      const lead = await storage.updateLead(Number(req.params.id), input);
      res.json(lead);
    } catch (err) {
      res.status(400).json({ message: "Invalid input" });
    }
  });

  app.delete(api.leads.delete.path, async (req, res) => {
    await storage.deleteLead(Number(req.params.id));
    res.status(204).send();
  });

  // Bookings
  app.get(api.bookings.list.path, async (req, res) => {
    const bookings = await storage.getBookings();
    res.json(bookings);
  });

  app.get(api.bookings.get.path, async (req, res) => {
    const booking = await storage.getBooking(Number(req.params.id));
    if (!booking) {
      res.status(404).json({ message: "Booking not found" });
      return;
    }
    res.json(booking);
  });

  app.post(api.bookings.create.path, async (req, res) => {
    try {
      const input = api.bookings.create.input.parse({
        ...req.body,
        eventDate: new Date(req.body.eventDate),
      });
      const booking = await storage.createBooking(input);
      res.status(201).json(booking);
    } catch (err) {
      console.error(err);
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message });
        return;
      }
      res.status(500).json({ message: "Internal Server Error" });
    }
  });

  app.put(api.bookings.update.path, async (req, res) => {
    try {
      const input = api.bookings.update.input.parse({
        ...req.body,
        eventDate: req.body.eventDate ? new Date(req.body.eventDate) : undefined,
      });
      const booking = await storage.updateBooking(Number(req.params.id), input);
      res.json(booking);
    } catch (err) {
      res.status(400).json({ message: "Invalid input" });
    }
  });

  // Booking Menu
  app.get(api.bookingMenuSelections.list.path, async (req, res) => {
    const selections = await storage.getBookingMenuSelections(Number(req.params.id));
    res.json(selections);
  });

  app.put(api.bookingMenuSelections.update.path, async (req, res) => {
    try {
      const input = api.bookingMenuSelections.update.input.parse(req.body);
      const selections = await storage.updateBookingMenuSelections(Number(req.params.id), input);
      res.json(selections);
    } catch (err) {
      res.status(400).json({ message: "Invalid input" });
    }
  });

  // Payments
  app.get(api.payments.list.path, async (req, res) => {
    const payments = await storage.getPayments(Number(req.params.id));
    res.json(payments);
  });

  app.post(api.payments.create.path, async (req, res) => {
    try {
      const input = api.payments.create.input.parse(req.body);
      const payment = await storage.createPayment(input);
      res.status(201).json(payment);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message });
        return;
      }
      throw err;
    }
  });

  // Stats
  app.get(api.stats.get.path, async (req, res) => {
    const stats = await storage.getStats();
    res.json(stats);
  });

  // Seed Data
  await seedDatabase();

  return httpServer;
}

async function seedDatabase() {
  const halls = await storage.getHalls();
  if (halls.length === 0) {
    console.log("Seeding database...");
    
    // Create Halls
    await storage.createHall({ name: "Grand Ballroom", capacity: 500 });
    await storage.createHall({ name: "Crystal Hall", capacity: 200 });
    await storage.createHall({ name: "Garden View", capacity: 100 });

    // Create Menu Categories
    const welcomeDrinks = await storage.createMenuCategory({ name: "Welcome Drinks" });
    const starters = await storage.createMenuCategory({ name: "Starters" });
    const mainCourse = await storage.createMenuCategory({ name: "Main Course" });
    const desserts = await storage.createMenuCategory({ name: "Desserts" });

    // Create Menu Items
    await storage.createMenuItem({ categoryId: welcomeDrinks.id, name: "Fresh Lime Soda", isVeg: true });
    await storage.createMenuItem({ categoryId: starters.id, name: "Paneer Tikka", isVeg: true });
    await storage.createMenuItem({ categoryId: starters.id, name: "Chicken Tikka", isVeg: false });
    await storage.createMenuItem({ categoryId: mainCourse.id, name: "Dal Makhani", isVeg: true });
    await storage.createMenuItem({ categoryId: mainCourse.id, name: "Butter Chicken", isVeg: false });
    await storage.createMenuItem({ categoryId: desserts.id, name: "Gulab Jamun", isVeg: true });

    // Create Leads
    await storage.createLead({
      customerName: "John Doe",
      phone: "9876543210",
      email: "john@example.com",
      status: "hot",
      eventDate: new Date("2025-06-15"),
      interestedPackage: "Gold Veg",
      source: "Online"
    });

    await storage.createLead({
      customerName: "Jane Smith",
      phone: "9123456780",
      status: "warm",
      eventDate: new Date("2025-07-20"),
      interestedPackage: "Silver Non-Veg",
      source: "Walk-in"
    });

    console.log("Database seeded successfully!");
  }
}
