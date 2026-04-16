import { useState, useEffect } from "react";
import { deliveryApi } from "@/services/api";
import { Order, OrderStatus } from "@/types";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { Truck, MapPin, DollarSign, Package, Clock, CheckCircle2, Navigation } from "lucide-react";

const DeliveryDashboard = () => {
  const [active, setActive] = useState<Order[]>([]);
  const [history, setHistory] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    Promise.all([deliveryApi.active(), deliveryApi.history()])
      .then(([a, h]) => { setActive(a); setHistory(h); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const updateStatus = async (orderId: number, status: OrderStatus) => {
    try {
      const updated = await deliveryApi.updateStatus(orderId, status);
      if (status === "DELIVERED") {
        setActive((prev) => prev.filter((o) => o.id !== orderId));
        setHistory((prev) => [updated, ...prev]);
      } else {
        setActive((prev) => prev.map((o) => o.id === updated.id ? updated : o));
      }
      toast({ title: `Order #${orderId} → ${status.replace(/_/g, " ")}` });
    } catch (e: any) {
      toast({ title: "Error", description: e.message, variant: "destructive" });
    }
  };

  if (loading) return (
    <div className="container py-8 space-y-4">
      <Skeleton className="h-10 w-64" />
      <div className="grid grid-cols-3 gap-4">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-24 rounded-xl" />)}</div>
    </div>
  );

  return (
    <div className="container py-8 animate-fade-in">
      <div className="mb-8">
        <h1 className="font-display text-3xl font-extrabold mb-1">Delivery Dashboard</h1>
        <p className="text-muted-foreground text-sm">Manage your deliveries and track earnings</p>
      </div>

      <div className="grid grid-cols-3 gap-4 mb-8">
        {[
          { icon: Truck, label: "Active", value: active.length, color: "text-primary", bg: "bg-primary/10" },
          { icon: CheckCircle2, label: "Delivered", value: history.length, color: "text-success", bg: "bg-success/10" },
          { icon: DollarSign, label: "Earnings", value: `₹${history.length * 50}`, color: "text-warning", bg: "bg-warning/10" },
        ].map((stat) => (
          <Card key={stat.label} className="card-premium">
            <CardContent className="p-5 flex items-center gap-4">
              <div className={`h-12 w-12 rounded-xl ${stat.bg} flex items-center justify-center shrink-0`}>
                <stat.icon className={`h-6 w-6 ${stat.color}`} />
              </div>
              <div>
                <p className="text-2xl font-extrabold font-display">{stat.value}</p>
                <p className="text-xs text-muted-foreground">{stat.label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Tabs defaultValue="active">
        <TabsList className="h-11 p-1">
          <TabsTrigger value="active" className="px-5"><Navigation className="h-4 w-4 mr-1.5" /> Active Orders</TabsTrigger>
          <TabsTrigger value="history" className="px-5"><Clock className="h-4 w-4 mr-1.5" /> History</TabsTrigger>
        </TabsList>

        <TabsContent value="active" className="mt-6 space-y-3">
          {active.length === 0 ? (
            <div className="text-center py-16">
              <div className="h-16 w-16 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-3">
                <Truck className="h-7 w-7 text-muted-foreground" />
              </div>
              <p className="font-display font-bold">No active deliveries</p>
              <p className="text-sm text-muted-foreground">New orders will appear here</p>
            </div>
          ) : active.map((order) => (
            <Card key={order.id} className="card-premium">
              <CardContent className="p-5">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h3 className="font-display font-bold">Order #{order.id}</h3>
                    <Badge variant="outline" className="mt-1 text-xs">{order.status.replace(/_/g, " ")}</Badge>
                  </div>
                  <span className="font-bold text-primary text-lg">₹{order.totalAmount}</span>
                </div>
                <div className="space-y-2 mb-4">
                  <div className="flex items-start gap-2 text-sm">
                    <div className="h-6 w-6 rounded-full bg-success/10 flex items-center justify-center shrink-0 mt-0.5">
                      <span className="h-2 w-2 rounded-full bg-success" />
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Pickup from</p>
                      <p className="font-medium text-sm">{order.restaurantName}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2 text-sm">
                    <div className="h-6 w-6 rounded-full bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
                      <MapPin className="h-3 w-3 text-primary" />
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Deliver to</p>
                      <p className="font-medium text-sm">{order.deliveryAddress}</p>
                    </div>
                  </div>
                </div>
                <div className="flex gap-2 pt-3 border-t">
                  {order.status === "PREPARING" && (
                    <Button size="sm" className="rounded-lg gradient-btn shadow-none hover:scale-100 flex-1" onClick={() => updateStatus(order.id, "OUT_FOR_DELIVERY")}>Picked Up</Button>
                  )}
                  {order.status === "OUT_FOR_DELIVERY" && (
                    <Button size="sm" className="rounded-lg bg-success hover:bg-success/90 text-success-foreground flex-1" onClick={() => updateStatus(order.id, "DELIVERED")}>Mark Delivered</Button>
                  )}
                  {order.status === "CONFIRMED" && (
                    <p className="text-xs text-muted-foreground">Waiting for restaurant to prepare…</p>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="history" className="mt-6 space-y-3">
          {history.length === 0 ? (
            <div className="text-center py-16">
              <Package className="h-12 w-12 mx-auto mb-3 text-muted-foreground/50" />
              <p className="font-display font-bold">No deliveries yet</p>
            </div>
          ) : history.map((order) => (
            <Card key={order.id} className="card-premium">
              <CardContent className="p-5">
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="font-display font-bold">Order #{order.id}</h3>
                    <p className="text-sm text-muted-foreground">{order.restaurantName} → {order.deliveryAddress}</p>
                  </div>
                  <div className="text-right">
                    <Badge className="bg-success/10 text-success border-0">Delivered</Badge>
                    <p className="text-sm font-bold mt-1">₹{order.totalAmount}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default DeliveryDashboard;
