import { cn } from "@/lib/utils";

type StatusType = "hot" | "warm" | "cold" | "tentative" | "confirmed" | "cancelled" | "completed";

const statusConfig: Record<StatusType, string> = {
  // Leads
  hot: "bg-red-100 text-red-700 border-red-200",
  warm: "bg-amber-100 text-amber-700 border-amber-200",
  cold: "bg-slate-100 text-slate-700 border-slate-200",
  
  // Bookings
  tentative: "bg-yellow-100 text-yellow-800 border-yellow-200",
  confirmed: "bg-emerald-100 text-emerald-800 border-emerald-200",
  completed: "bg-blue-100 text-blue-800 border-blue-200",
  cancelled: "bg-gray-100 text-gray-800 border-gray-200",
};

export function StatusBadge({ status, className }: { status: string, className?: string }) {
  const normalizedStatus = status.toLowerCase() as StatusType;
  const styles = statusConfig[normalizedStatus] || "bg-gray-100 text-gray-800";
  
  return (
    <span className={cn(
      "px-2.5 py-0.5 rounded-full text-xs font-semibold border capitalize",
      styles,
      className
    )}>
      {status}
    </span>
  );
}
