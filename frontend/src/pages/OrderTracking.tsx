import { useParams, Link, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { orderApi, restaurantApi } from "@/services/api";
import { Order, OrderStatus } from "@/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Check, Clock, ChefHat, Truck, Package, ArrowLeft, MapPin, Phone, MessageCircle, X, Star } from "lucide-react";
import { toast } from "sonner";

const steps: { status: OrderStatus; label: string; desc: string; icon: React.ElementType }[] = [
  { status: "PENDING",          label: "Order Placed",    desc: "Your order has been received",       icon: Clock },
  { status: "CONFIRMED",        label: "Confirmed",       desc: "Restaurant confirmed your order",    icon: Check },
  { status: "PREPARING",        label: "Preparing",       desc: "Your food is being prepared",        icon: ChefHat },
  { status: "OUT_FOR_DELIVERY", label: "Out for Delivery",desc: "Delivery partner is on the way",     icon: Truck },
  { status: "DELIVERED",        label: "Delivered",       desc: "Order delivered successfully",       icon: Package },
];

const statusIndex = (s: OrderStatus) => steps.findIndex((st) => st.status === s);

const OrderTracking = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [eta, setEta] = useState(8);
  const [cancelling, setCancelling] = useState(false);
  const [myRating, setMyRating] = useState<number | null>(null);
  const [hoverRating, setHoverRating] = useState(0);
  const [submittingRating, setSubmittingRating] = useState(false);

  const handleCancel = async () => {
    if (!order || !confirm("Cancel this order?")) return;
    setCancelling(true);
    try {
      const updated = await orderApi.cancel(order.id);
      setOrder(updated);
      toast.success("Order cancelled");
    } catch (err: any) {
      toast.error("Could not cancel", { description: err.message });
    } finally {
      setCancelling(false);
    }
  };

  const handleRate = async (stars: number) => {
    if (!order) return;
    setSubmittingRating(true);
    try {
      await restaurantApi.rate(order.restaurantId, stars);
      setMyRating(stars);
      toast.success(`Rated ${stars} star${stars !== 1 ? "s" : ""}!`);
    } catch (err: any) {
      toast.error("Could not submit rating", { description: err.message });
    } finally {
      setSubmittingRating(false);
    }
  };

  useEffect(() => {
    if (!id) return;
    orderApi.getById(Number(id))
      .then((o) => {
        setOrder(o);
        if (o.status === "DELIVERED") {
          restaurantApi.getMyRating(o.restaurantId).then(setMyRating).catch(() => {});
        }
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id]);

  // Poll for status updates every 15s
  useEffect(() => {
    if (!id || !order) return;
    if (order.status === "DELIVERED" || order.status === "CANCELLED") return;
    const interval = setInterval(() => {
      orderApi.getById(Number(id)).then(setOrder).catch(() => {});
    }, 5000);
    return () => clearInterval(interval);
  }, [id, order?.status]);

  useEffect(() => {
    if (!order || order.status !== "OUT_FOR_DELIVERY") return;
    const interval = setInterval(() => setEta((p) => (p > 1 ? p - 1 : 1)), 30000);
    return () => clearInterval(interval);
  }, [order?.status]);

  if (loading) return (
    <div className="container py-8 max-w-2xl space-y-4">
      <Skeleton className="h-10 w-48" />
      <Skeleton className="h-40 rounded-xl" />
      <Skeleton className="h-64 rounded-xl" />
    </div>
  );

  if (!order) return (
    <div className="container py-20 text-center">
      <div className="h-20 w-20 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-4">
        <Package className="h-8 w-8 text-muted-foreground" />
      </div>
      <h3 className="font-display font-bold text-lg">Order not found</h3>
    </div>
  );

  const currentIdx = statusIndex(order.status);
  const isOutForDelivery = order.status === "OUT_FOR_DELIVERY";
  const isDelivered = order.status === "DELIVERED";
  const hasDriver = !!order.deliveryPartnerName;
  const driverName = order.deliveryPartnerName || "Delivery Partner";

  return (
    <div className="container py-8 max-w-2xl animate-fade-in">
      <Button variant="ghost" size="sm" asChild className="mb-4 -ml-2 text-muted-foreground">
        <Link to="/my-orders"><ArrowLeft className="h-4 w-4 mr-1" /> Back to Orders</Link>
      </Button>

      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="font-display text-3xl font-extrabold mb-1">Order #{order.id}</h1>
          <p className="text-muted-foreground">{order.restaurantName}</p>
        </div>
        <div className="flex flex-col items-end gap-2">
          <span className="text-2xl font-bold text-primary">₹{order.totalAmount}</span>
          {(order.status === "PENDING" || order.status === "CONFIRMED") && (
            <Button
              size="sm"
              variant="outline"
              className="gap-1.5 border-destructive/40 text-destructive hover:bg-destructive/10"
              onClick={handleCancel}
              disabled={cancelling}
            >
              <X className="h-3.5 w-3.5" /> {cancelling ? "Cancelling..." : "Cancel Order"}
            </Button>
          )}
        </div>
      </div>

      {/* Driver Info */}
      {hasDriver && (
        <Card className="card-premium mb-6 overflow-hidden">
          <div className="bg-gradient-to-r from-primary/10 via-primary/5 to-transparent p-5">
            <div className="flex items-center gap-4">
              <div className="relative">
                <div className="h-14 w-14 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold text-lg">
                  {driverName.split(" ").map((n: string) => n[0]).join("")}
                </div>
                {isOutForDelivery && (
                  <span className="absolute -bottom-0.5 -right-0.5 h-4 w-4 bg-success rounded-full border-2 border-card animate-pulse" />
                )}
              </div>
              <div className="flex-1">
                <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider mb-0.5">Delivery Partner</p>
                <p className="font-display font-bold text-lg">
                  {isDelivered
                    ? `Delivered by ${driverName}`
                    : isOutForDelivery
                    ? `${driverName} is on the way!`
                    : driverName}
                </p>
                {isOutForDelivery && (
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <Clock className="h-3.5 w-3.5 text-primary" />
                    <span className="text-sm font-medium text-primary">
                      Estimated arrival: <span className="font-bold">{eta} minutes</span>
                    </span>
                  </div>
                )}
                {!isOutForDelivery && !isDelivered && (
                  <p className="text-xs text-muted-foreground mt-0.5">Assigned to your order</p>
                )}
              </div>
            </div>
            {isOutForDelivery && (
              <div className="flex gap-3 mt-4">
                <Button size="sm" className="flex-1 gap-2 rounded-xl"><Phone className="h-4 w-4" /> Call Driver</Button>
                <Button size="sm" variant="outline" className="flex-1 gap-2 rounded-xl"><MessageCircle className="h-4 w-4" /> Message</Button>
              </div>
            )}
          </div>
        </Card>
      )}

      {/* Progress Stepper */}
      <Card className="card-premium mb-6">
        <CardHeader className="pb-2"><CardTitle className="font-display">Order Progress</CardTitle></CardHeader>
        <CardContent>
          <div className="space-y-0 py-2">
            {steps.map((step, i) => {
              const done = i <= currentIdx;
              const active = i === currentIdx;
              return (
                <div key={step.status} className="flex items-start gap-4">
                  <div className="flex flex-col items-center">
                    <div className={`flex h-11 w-11 items-center justify-center rounded-full border-2 transition-all duration-500 ${
                      done ? "border-primary text-primary-foreground gradient-btn shadow-none hover:scale-100" : "border-border text-muted-foreground bg-card"
                    } ${active ? "ring-4 ring-primary/20 scale-110" : ""}`}>
                      <step.icon className="h-5 w-5" />
                    </div>
                    {i < steps.length - 1 && (
                      <div className={`w-0.5 h-10 transition-colors duration-500 ${i < currentIdx ? "bg-primary" : "bg-border"}`} />
                    )}
                  </div>
                  <div className="pt-2.5">
                    <p className={`font-display font-bold text-sm ${done ? "text-foreground" : "text-muted-foreground"}`}>{step.label}</p>
                    <p className={`text-xs ${done ? "text-muted-foreground" : "text-muted-foreground/60"}`}>{step.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Delivery Address */}
      <Card className="card-premium mb-6">
        <CardContent className="p-5">
          <div className="flex items-start gap-3">
            <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
              <MapPin className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="font-display font-bold text-sm">Delivery Address</p>
              <p className="text-sm text-muted-foreground">{order.deliveryAddress}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Order Items */}
      <Card className="card-premium">
        <CardHeader className="pb-2"><CardTitle className="font-display">Order Items</CardTitle></CardHeader>
        <CardContent className="space-y-2.5">
          {order.items.map((item) => (
            <div key={item.id} className="flex justify-between text-sm py-1">
              <span className="text-muted-foreground">{item.menuItemName} × {item.quantity}</span>
              <span className="font-medium">₹{item.price * item.quantity}</span>
            </div>
          ))}
          <div className="border-t pt-3 flex justify-between font-bold text-lg">
            <span>Total</span><span className="text-primary">₹{order.totalAmount}</span>
          </div>
        </CardContent>
      </Card>

      {/* Rating — only after delivery */}
      {isDelivered && (
        <Card className="card-premium mt-6">
          <CardContent className="p-5">
            <p className="font-display font-bold text-sm mb-1">Rate your experience</p>
            <p className="text-xs text-muted-foreground mb-3">How was your order from {order.restaurantName}?</p>
            <div className="flex gap-1.5">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  disabled={submittingRating}
                  onClick={() => handleRate(star)}
                  onMouseEnter={() => setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(0)}
                  className="transition-transform hover:scale-110 disabled:opacity-50"
                >
                  <Star
                    className={`h-8 w-8 transition-colors ${
                      star <= (hoverRating || myRating || 0)
                        ? "fill-secondary text-secondary"
                        : "text-muted-foreground"
                    }`}
                  />
                </button>
              ))}
            </div>
            {myRating && (
              <p className="text-xs text-muted-foreground mt-2">
                You rated this restaurant {myRating} star{myRating !== 1 ? "s" : ""}. Tap to update.
              </p>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default OrderTracking;
