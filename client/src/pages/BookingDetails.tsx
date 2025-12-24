import { useBooking, useBookingMenu, useUpdateBookingMenu, usePayments, useCreatePayment, useUpdateBooking, useMenuCategories, useMenuItems } from "@/hooks/use-resources";
import { useParams, useRoute } from "wouter";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { StatusBadge } from "@/components/StatusBadge";
import { Loader2, Printer, Plus } from "lucide-react";
import { format } from "date-fns";
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function BookingDetails() {
  const params = useParams();
  const id = Number(params.id);
  const { data: booking, isLoading } = useBooking(id);
  const { mutate: updateBooking } = useUpdateBooking();

  if (isLoading) return <div className="flex justify-center p-20"><Loader2 className="animate-spin h-8 w-8 text-primary" /></div>;
  if (!booking) return <div>Booking not found</div>;

  const handleStatusChange = (status: string) => {
    updateBooking({ id: booking.id, bookingStatus: status });
  };

  return (
    <div className="space-y-6 animate-enter">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-2xl font-display font-bold">{booking.customerName}</h1>
          <div className="flex items-center gap-3 mt-2 text-sm text-muted-foreground">
            <span>{format(new Date(booking.eventDate), "PPP")}</span>
            <span>•</span>
            <StatusBadge status={booking.bookingStatus || 'tentative'} />
          </div>
        </div>
        <div className="flex gap-3">
          <Select defaultValue={booking.bookingStatus || 'tentative'} onValueChange={handleStatusChange}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Change Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="tentative">Tentative</SelectItem>
              <SelectItem value="confirmed">Confirmed</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
              <SelectItem value="cancelled">Cancelled</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" onClick={() => window.print()}>
            <Printer className="mr-2 h-4 w-4" /> Print
          </Button>
        </div>
      </div>

      <Tabs defaultValue="details" className="w-full">
        <TabsList className="w-full justify-start border-b rounded-none h-auto p-0 bg-transparent gap-6">
          <TabsTrigger value="details" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:shadow-none py-3 px-1">Details</TabsTrigger>
          <TabsTrigger value="menu" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:shadow-none py-3 px-1">Menu Selection</TabsTrigger>
          <TabsTrigger value="payments" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:shadow-none py-3 px-1">Payments</TabsTrigger>
        </TabsList>
        
        <div className="mt-6">
          <TabsContent value="details">
            <div className="grid gap-6 md:grid-cols-2">
              <Card>
                <CardHeader><CardTitle>Customer Info</CardTitle></CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <span className="text-muted-foreground">Phone:</span>
                    <span className="font-medium">{booking.phone}</span>
                    <span className="text-muted-foreground">Email:</span>
                    <span className="font-medium">{booking.email || '-'}</span>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader><CardTitle>Event Details</CardTitle></CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <span className="text-muted-foreground">Hall ID:</span>
                    <span className="font-medium">{booking.hallId}</span>
                    <span className="text-muted-foreground">Package:</span>
                    <span className="font-medium">{booking.packageType}</span>
                    <span className="text-muted-foreground">Rate/Plate:</span>
                    <span className="font-medium">${booking.ratePerPlate}</span>
                    <span className="text-muted-foreground">Total Estimate:</span>
                    <span className="font-medium text-lg text-primary">${booking.totalEstimatedAmount.toLocaleString()}</span>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
          
          <TabsContent value="menu">
            <MenuSelection bookingId={booking.id} />
          </TabsContent>
          
          <TabsContent value="payments">
            <PaymentList bookingId={booking.id} totalAmount={booking.totalEstimatedAmount} />
          </TabsContent>
        </div>
      </Tabs>
    </div>
  );
}

function MenuSelection({ bookingId }: { bookingId: number }) {
  const { data: categories } = useMenuCategories();
  const { data: menuItems } = useMenuItems();
  const { data: selections } = useBookingMenu(bookingId);
  const { mutate: updateMenu, isPending } = useUpdateBookingMenu();

  // Calculate selected IDs
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  
  // Sync with loaded data once
  useState(() => {
    if (selections) setSelectedIds(selections.map(s => s.menuItemId));
  });

  const handleToggle = (itemId: number) => {
    const newSelection = selectedIds.includes(itemId)
      ? selectedIds.filter(id => id !== itemId)
      : [...selectedIds, itemId];
    setSelectedIds(newSelection);
  };

  const handleSave = () => {
    updateMenu({ bookingId, menuItems: selectedIds });
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Select Menu Items</CardTitle>
        <Button onClick={handleSave} disabled={isPending}>
          {isPending ? "Saving..." : "Save Selection"}
        </Button>
      </CardHeader>
      <CardContent>
        <div className="space-y-8">
          {categories?.map(category => (
            <div key={category.id}>
              <h3 className="font-semibold text-lg mb-3 pb-2 border-b text-primary">{category.name}</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {menuItems?.filter(item => item.categoryId === category.id).map(item => (
                  <div key={item.id} className="flex items-start space-x-3 p-3 rounded-lg border bg-slate-50/50 hover:bg-slate-50 transition-colors">
                    <Checkbox 
                      id={`item-${item.id}`} 
                      checked={selectedIds.includes(item.id)}
                      onCheckedChange={() => handleToggle(item.id)}
                    />
                    <div className="grid gap-1.5 leading-none">
                      <Label htmlFor={`item-${item.id}`} className="font-medium cursor-pointer">
                        {item.name}
                        {item.isVeg ? <Badge variant="outline" className="ml-2 text-green-600 border-green-200 text-[10px]">Veg</Badge> : <Badge variant="outline" className="ml-2 text-red-600 border-red-200 text-[10px]">Non-Veg</Badge>}
                      </Label>
                      {item.description && <p className="text-xs text-muted-foreground">{item.description}</p>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

function PaymentList({ bookingId, totalAmount }: { bookingId: number, totalAmount: number }) {
  const { data: payments } = usePayments(bookingId);
  const { mutate: addPayment } = useCreatePayment();
  const [amount, setAmount] = useState("");
  const [mode, setMode] = useState("Cash");
  const [remarks, setRemarks] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const totalPaid = payments?.reduce((sum, p) => sum + p.amount, 0) || 0;
  const pending = totalAmount - totalPaid;

  const handleSubmit = () => {
    addPayment({
      bookingId,
      amount: parseInt(amount),
      mode,
      remarks,
      receivedBy: "Admin" // Should be current user
    }, {
      onSuccess: () => {
        setIsDialogOpen(false);
        setAmount("");
        setRemarks("");
      }
    });
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-3 gap-4">
        <Card className="bg-slate-50 border-none">
          <CardContent className="pt-6">
            <p className="text-sm text-muted-foreground">Total Estimate</p>
            <p className="text-2xl font-bold">${totalAmount.toLocaleString()}</p>
          </CardContent>
        </Card>
        <Card className="bg-emerald-50 border-emerald-100">
          <CardContent className="pt-6">
            <p className="text-sm text-emerald-700">Paid Amount</p>
            <p className="text-2xl font-bold text-emerald-800">${totalPaid.toLocaleString()}</p>
          </CardContent>
        </Card>
        <Card className="bg-amber-50 border-amber-100">
          <CardContent className="pt-6">
            <p className="text-sm text-amber-700">Pending</p>
            <p className="text-2xl font-bold text-amber-800">${pending.toLocaleString()}</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Payment History</CardTitle>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button size="sm"><Plus className="mr-2 h-4 w-4" /> Record Payment</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Record Payment</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label>Amount</Label>
                  <Input type="number" value={amount} onChange={e => setAmount(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Mode</Label>
                  <Select value={mode} onValueChange={setMode}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Cash">Cash</SelectItem>
                      <SelectItem value="Card">Card</SelectItem>
                      <SelectItem value="UPI">UPI</SelectItem>
                      <SelectItem value="Transfer">Bank Transfer</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Remarks</Label>
                  <Input value={remarks} onChange={e => setRemarks(e.target.value)} />
                </div>
                <Button className="w-full" onClick={handleSubmit}>Save Payment</Button>
              </div>
            </DialogContent>
          </Dialog>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {payments?.map(payment => (
              <div key={payment.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-lg border">
                <div>
                  <p className="font-medium text-slate-900">${payment.amount.toLocaleString()}</p>
                  <p className="text-xs text-muted-foreground">{payment.paymentDate ? format(new Date(payment.paymentDate), "PPP p") : '-'}</p>
                </div>
                <div className="text-right">
                  <Badge variant="outline" className="bg-white">{payment.mode}</Badge>
                  {payment.remarks && <p className="text-xs text-muted-foreground mt-1">{payment.remarks}</p>}
                </div>
              </div>
            ))}
            {!payments?.length && <p className="text-center text-muted-foreground py-4">No payments recorded</p>}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
