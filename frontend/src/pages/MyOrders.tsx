import { useEffect, useState } from "react";
import { orderApi } from "@/services/api";
import { Order, OrderStatus } from "@/types";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Link, useNavigate } from "react-router-dom";
import { Package, ArrowRight, Clock, RotateCcw, X } from "lucide-react";
import { useCart } from "@/contexts/CartContext";
import { cartApi } from "@/services/api";
import { toast } from "sonner";

const statusConfig: Record<OrderStatus, { bg: string; text: string; label: string }> = {
  PENDING:          { bg: "bg-warning/10",     text: "text-warning",           label: "Pending" },
  CONFIRMED:        { bg: "bg-primary/10",     text: "text-primary",           label: "Confirmed" },
  PREPARING:        { bg: "bg-secondary/10",   text: "text-secondary-foreground", label: "Preparing" },
  OUT_FOR_DELIVERY: { bg: "bg-accent",         text: "text-accent-foreground", label: "Out for Delivery" },
  DELIVERED:        { bg: "bg-success/10",     text: "text-success",           label: "Delivered" },
  CANCELLED:        { bg: "bg-destructive/10", text: "text-destructive",       label: "Cancelled" },
};

const MyOrders = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    orderApi.myOrders()
      .then(setOrders)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleCancel = async (e: React.MouseEvent, orderId: number) => {
    e.preventDefault();
    if (!confirm("Cancel this order?")) return;
    try {
      const updated = await orderApi.cancel(orderId);
      setOrders((prev) => prev.map((o) => o.id === orderId ? updated : o));
      toast.success("Order cancelled");
    } catch (err: any) {
      toast.error("Could not cancel", { description: err.message });
    }
  };

  const handleReorder = async (order: Order) => {
    try {
      await cartApi.clear();
      for (const item of order.items) {
        await cartApi.add(item.menuItemId, item.quantity);
      }
      toast.success("Items added to cart!", { description: `Reordering from ${order.restaurantName}` });
      navigate("/cart");
    } catch (e: any) {
      toast.error("Could not reorder", { description: e.message });
    }
  };

  return (
    <div className="container py-8 max-w-2xl animate-fade-in">
      <h1 className="font-display text-3xl font-extrabold mb-2">My Orders</h1>
      <p className="text-muted-foreground text-sm mb-6">Track and view your order history</p>

      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-28 rounded-xl" />)}
        </div>
      ) : orders.length === 0 ? (
        <div className="text-center py-20">
          <div className="h-20 w-20 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-4">
            <Package className="h-8 w-8 text-muted-foreground" />
          </div>
          <h3 className="font-display font-bold text-lg mb-1">No orders yet</h3>
          <p className="text-muted-foreground text-sm">Your order history will appear here</p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const config = statusConfig[order.status];
            return (
              <Link key={order.id} to={`/orders/${order.id}`}>
                <Card className="card-premium group">
                  <CardContent className="p-5">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <div className="flex items-center gap-2 mb-0.5">
                          <h3 className="font-display font-bold">Order #{order.id}</h3>
                          <ArrowRight className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                        </div>
                        <p className="text-sm text-muted-foreground">{order.restaurantName}</p>
                      </div>
                      <Badge className={`${config.bg} ${config.text} border-0 font-medium`}>{config.label}</Badge>
                    </div>
                    <p className="text-xs text-muted-foreground mb-3">
                      {order.items.map((i) => `${i.menuItemName} ×${i.quantity}`).join(", ")}
                    </p>
                    <div className="flex justify-between items-center pt-2 border-t">
                      <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <Clock className="h-3 w-3" />
                        {new Date(order.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                      </span>
                      <div className="flex items-center gap-3">
                        {order.status === "DELIVERED" && (
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-7 text-xs gap-1.5"
                            onClick={(e) => { e.preventDefault(); handleReorder(order); }}
                          >
                            <RotateCcw className="h-3 w-3" /> Reorder
                          </Button>
                        )}
                        {(order.status === "PENDING" || order.status === "CONFIRMED") && (
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-7 text-xs gap-1.5 border-destructive/40 text-destructive hover:bg-destructive/10"
                            onClick={(e) => handleCancel(e, order.id)}
                          >
                            <X className="h-3 w-3" /> Cancel
                          </Button>
                        )}
                        <span className="font-bold text-primary">₹{order.totalAmount}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MyOrders;
