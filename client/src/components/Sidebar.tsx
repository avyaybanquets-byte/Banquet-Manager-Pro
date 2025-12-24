import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { 
  LayoutDashboard, 
  Users, 
  CalendarDays, 
  WalletCards, 
  UtensilsCrossed, 
  Building2, 
  LogOut,
  ChefHat
} from "lucide-react";
import { cn } from "@/lib/utils";

export function Sidebar() {
  const [location] = useLocation();
  const { user, logout } = useAuth();
  
  const isAdmin = user?.role === 'admin';

  const menuItems = [
    { label: "Dashboard", href: "/", icon: LayoutDashboard },
    { label: "Leads", href: "/leads", icon: Users },
    { label: "Bookings", href: "/bookings", icon: CalendarDays },
    { label: "Payments", href: "/payments", icon: WalletCards },
    ...(isAdmin ? [
      { label: "Halls", href: "/halls", icon: Building2 },
      { label: "Menu", href: "/menu", icon: UtensilsCrossed },
    ] : [])
  ];

  return (
    <div className="flex flex-col h-screen w-64 bg-slate-900 text-slate-100 border-r border-slate-800 fixed left-0 top-0 z-50">
      <div className="p-6">
        <div className="flex items-center gap-3 mb-8">
          <div className="bg-amber-500 p-2 rounded-lg">
            <ChefHat className="h-6 w-6 text-slate-900" />
          </div>
          <h1 className="font-display text-xl font-bold tracking-tight text-white">
            BanquetPro
          </h1>
        </div>
        
        <div className="mb-6 px-4 py-3 bg-slate-800 rounded-xl border border-slate-700">
          <p className="text-xs text-slate-400 uppercase tracking-wider font-semibold mb-1">Signed in as</p>
          <p className="font-medium text-sm truncate">{user?.name || user?.username}</p>
          <span className="text-xs text-amber-500 font-medium capitalize">{user?.role}</span>
        </div>
      </div>

      <nav className="flex-1 px-4 space-y-2">
        {menuItems.map((item) => {
          const isActive = location === item.href;
          return (
            <Link key={item.href} href={item.href} className={cn(
              "flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 group",
              isActive 
                ? "bg-amber-500 text-slate-900 shadow-lg shadow-amber-500/20 font-medium" 
                : "text-slate-400 hover:text-white hover:bg-slate-800"
            )}>
              <item.icon className={cn("h-5 w-5", isActive ? "text-slate-900" : "text-slate-400 group-hover:text-white")} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-800">
        <button 
          onClick={() => logout()}
          className="flex items-center gap-3 px-4 py-3 w-full rounded-lg text-slate-400 hover:text-red-400 hover:bg-slate-800 transition-colors"
        >
          <LogOut className="h-5 w-5" />
          Sign Out
        </button>
      </div>
    </div>
  );
}
