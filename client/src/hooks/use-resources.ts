import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { type InsertLead, type InsertBooking, type InsertHall, type InsertMenuItem, type InsertPayment, type InsertMenuCategory } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

// ================== HALLS ==================
export function useHalls() {
  return useQuery({
    queryKey: [api.halls.list.path],
    queryFn: async () => {
      const res = await fetch(api.halls.list.path);
      if (!res.ok) throw new Error("Failed to fetch halls");
      return api.halls.list.responses[200].parse(await res.json());
    },
  });
}

export function useCreateHall() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  return useMutation({
    mutationFn: async (data: InsertHall) => {
      const res = await fetch(api.halls.create.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to create hall");
      return api.halls.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.halls.list.path] });
      toast({ title: "Success", description: "Hall created successfully" });
    },
  });
}

export function useUpdateHall() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  return useMutation({
    mutationFn: async ({ id, ...data }: { id: number } & Partial<InsertHall>) => {
      const url = buildUrl(api.halls.update.path, { id });
      const res = await fetch(url, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to update hall");
      return api.halls.update.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.halls.list.path] });
      toast({ title: "Success", description: "Hall updated successfully" });
    },
  });
}

// ================== LEADS ==================
export function useLeads() {
  return useQuery({
    queryKey: [api.leads.list.path],
    queryFn: async () => {
      const res = await fetch(api.leads.list.path);
      if (!res.ok) throw new Error("Failed to fetch leads");
      return api.leads.list.responses[200].parse(await res.json());
    },
  });
}

export function useLead(id: number) {
  return useQuery({
    queryKey: [api.leads.get.path, id],
    enabled: !!id,
    queryFn: async () => {
      const url = buildUrl(api.leads.get.path, { id });
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch lead");
      return api.leads.get.responses[200].parse(await res.json());
    },
  });
}

export function useCreateLead() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  return useMutation({
    mutationFn: async (data: InsertLead) => {
      const res = await fetch(api.leads.create.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to create lead");
      return api.leads.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.leads.list.path] });
      toast({ title: "Success", description: "Lead created successfully" });
    },
  });
}

// ================== BOOKINGS ==================
export function useBookings() {
  return useQuery({
    queryKey: [api.bookings.list.path],
    queryFn: async () => {
      const res = await fetch(api.bookings.list.path);
      if (!res.ok) throw new Error("Failed to fetch bookings");
      return api.bookings.list.responses[200].parse(await res.json());
    },
  });
}

export function useBooking(id: number) {
  return useQuery({
    queryKey: [api.bookings.get.path, id],
    enabled: !!id,
    queryFn: async () => {
      const url = buildUrl(api.bookings.get.path, { id });
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch booking");
      return api.bookings.get.responses[200].parse(await res.json());
    },
  });
}

export function useCreateBooking() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  return useMutation({
    mutationFn: async (data: InsertBooking) => {
      const res = await fetch(api.bookings.create.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to create booking");
      return api.bookings.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.bookings.list.path] });
      toast({ title: "Success", description: "Booking created successfully" });
    },
  });
}

export function useUpdateBooking() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  return useMutation({
    mutationFn: async ({ id, ...data }: { id: number } & Partial<InsertBooking>) => {
      const url = buildUrl(api.bookings.update.path, { id });
      const res = await fetch(url, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to update booking");
      return api.bookings.update.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.bookings.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.stats.get.path] });
      toast({ title: "Success", description: "Booking updated successfully" });
    },
  });
}

// ================== MENU ==================
export function useMenuCategories() {
  return useQuery({
    queryKey: [api.menuCategories.list.path],
    queryFn: async () => {
      const res = await fetch(api.menuCategories.list.path);
      if (!res.ok) throw new Error("Failed to fetch categories");
      return api.menuCategories.list.responses[200].parse(await res.json());
    },
  });
}

export function useMenuItems() {
  return useQuery({
    queryKey: [api.menuItems.list.path],
    queryFn: async () => {
      const res = await fetch(api.menuItems.list.path);
      if (!res.ok) throw new Error("Failed to fetch menu items");
      return api.menuItems.list.responses[200].parse(await res.json());
    },
  });
}

export function useBookingMenu(bookingId: number) {
  return useQuery({
    queryKey: [api.bookingMenuSelections.list.path, bookingId],
    enabled: !!bookingId,
    queryFn: async () => {
      const url = buildUrl(api.bookingMenuSelections.list.path, { id: bookingId });
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch menu selections");
      return api.bookingMenuSelections.list.responses[200].parse(await res.json());
    },
  });
}

export function useUpdateBookingMenu() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  return useMutation({
    mutationFn: async ({ bookingId, menuItems }: { bookingId: number, menuItems: number[] }) => {
      const url = buildUrl(api.bookingMenuSelections.update.path, { id: bookingId });
      const res = await fetch(url, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(menuItems),
      });
      if (!res.ok) throw new Error("Failed to update menu");
      return api.bookingMenuSelections.update.responses[200].parse(await res.json());
    },
    onSuccess: (_, { bookingId }) => {
      queryClient.invalidateQueries({ queryKey: [api.bookingMenuSelections.list.path, bookingId] });
      toast({ title: "Success", description: "Menu selections updated" });
    },
  });
}

// ================== PAYMENTS ==================
export function usePayments(bookingId: number) {
  return useQuery({
    queryKey: [api.payments.list.path, bookingId],
    enabled: !!bookingId,
    queryFn: async () => {
      const url = buildUrl(api.payments.list.path, { id: bookingId });
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch payments");
      return api.payments.list.responses[200].parse(await res.json());
    },
  });
}

export function useCreatePayment() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  return useMutation({
    mutationFn: async (data: InsertPayment) => {
      const res = await fetch(api.payments.create.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to record payment");
      return api.payments.create.responses[201].parse(await res.json());
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [api.payments.list.path, variables.bookingId] });
      queryClient.invalidateQueries({ queryKey: [api.stats.get.path] });
      toast({ title: "Success", description: "Payment recorded successfully" });
    },
  });
}

// ================== STATS ==================
export function useStats() {
  return useQuery({
    queryKey: [api.stats.get.path],
    queryFn: async () => {
      const res = await fetch(api.stats.get.path);
      if (!res.ok) throw new Error("Failed to fetch stats");
      return api.stats.get.responses[200].parse(await res.json());
    },
  });
}
