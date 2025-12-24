import { useStats, useBookings, useLeads } from "@/hooks/use-resources";
import { StatCard } from "@/components/StatCard";
import { Users, CalendarCheck, DollarSign, Wallet } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/StatusBadge";
import { format } from "date-fns";

export default function Dashboard() {
  const { data: stats } = useStats();
  const { data: recentBookings } = useBookings();
  const { data: recentLeads } = useLeads();

  return (
    <div className="space-y-8 animate-enter">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-display font-bold text-slate-900">Dashboard</h1>
          <p className="text-muted-foreground mt-1">Overview of your banquet performance</p>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Leads"
          value={stats?.totalLeads || 0}
          icon={Users}
          description="Active potential customers"
          className="bg-white"
        />
        <StatCard
          title="Confirmed Bookings"
          value={stats?.totalBookings || 0}
          icon={CalendarCheck}
          description="Events scheduled"
          className="bg-white"
        />
        <StatCard
          title="Total Revenue"
          value={`$${(stats?.totalRevenue || 0).toLocaleString()}`}
          icon={DollarSign}
          description="Collected payments"
          className="bg-gradient-to-br from-white to-emerald-50 border-emerald-100"
        />
        <StatCard
          title="Pending Payments"
          value={`$${(stats?.pendingPayments || 0).toLocaleString()}`}
          icon={Wallet}
          description="Outstanding balance"
          className="bg-gradient-to-br from-white to-amber-50 border-amber-100"
        />
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="shadow-md border-slate-100">
          <CardHeader>
            <CardTitle className="font-display">Recent Bookings</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentBookings?.slice(0, 5).map((booking) => (
                <div key={booking.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors">
                  <div>
                    <p className="font-medium text-sm text-slate-900">{booking.customerName}</p>
                    <p className="text-xs text-muted-foreground">{format(new Date(booking.eventDate), "PPP")}</p>
                  </div>
                  <StatusBadge status={booking.bookingStatus || 'tentative'} />
                </div>
              ))}
              {!recentBookings?.length && <p className="text-sm text-muted-foreground text-center py-4">No bookings yet</p>}
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-md border-slate-100">
          <CardHeader>
            <CardTitle className="font-display">Recent Leads</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentLeads?.slice(0, 5).map((lead) => (
                <div key={lead.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors">
                  <div>
                    <p className="font-medium text-sm text-slate-900">{lead.customerName}</p>
                    <p className="text-xs text-muted-foreground">{lead.phone}</p>
                  </div>
                  <StatusBadge status={lead.status || 'warm'} />
                </div>
              ))}
              {!recentLeads?.length && <p className="text-sm text-muted-foreground text-center py-4">No leads yet</p>}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
