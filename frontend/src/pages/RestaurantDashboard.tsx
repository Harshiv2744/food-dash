import { useState, useEffect } from "react";
import { menuApi, orderApi, restaurantApi } from "@/services/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { Plus, Edit, Trash2, Package, DollarSign, Clock, TrendingUp, ChefHat, Star } from "lucide-react";
import { MenuItem, Order } from "@/types";
import { useAuth } from "@/contexts/AuthContext";

const FOOD_CATEGORIES = ["Starters", "Main Course", "Breads", "Rice & Biryani", "Pizza", "Burgers", "Sides", "Desserts", "Beverages", "Soups", "Salads", "Snacks"];

const RestaurantDashboard = () => {
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [restaurantId, setRestaurantId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();
  const { user } = useAuth();
  const [editItem, setEditItem] = useState<Partial<MenuItem> | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  useEffect(() => {
    Promise.all([restaurantApi.getMy(), orderApi.restaurantOrders()])
      .then(([restaurants, ords]) => {
        if (restaurants.length > 0) {
          const rid = restaurants[0].id;
          setRestaurantId(rid);
          menuApi.getByRestaurant(rid).then(setMenuItems);
        }
        setOrders(ords);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleSaveItem = async () => {
    if (!editItem?.name?.trim()) {
      toast({ title: "Validation error", description: "Item name is required", variant: "destructive" });
      return;
    }
    if (!editItem.price || editItem.price <= 0) {
      toast({ title: "Validation error", description: "Price must be greater than 0", variant: "destructive" });
      return;
    }
    if (!editItem.category) {
      toast({ title: "Validation error", description: "Please select a category", variant: "destructive" });
      return;
    }
    if (!restaurantId) {
      toast({ title: "No restaurant found", description: "You need to create a restaurant first", variant: "destructive" });
      return;
    }
    try {
      const payload = {
        name: editItem.name,
        description: editItem.description || "",
        price: editItem.price,
        category: editItem.category,
        imageUrl: editItem.imageUrl || "",
        isVeg: editItem.isVeg ?? false,
        isAvailable: editItem.isAvailable ?? true,
        restaurantId,
      };
      if (editItem.id) {
        const updated = await menuApi.update(editItem.id, payload);
        setMenuItems((prev) => prev.map((m) => m.id === updated.id ? updated : m));
        toast({ title: "Menu item updated" });
      } else {
        const created = await menuApi.create(payload);
        setMenuItems((prev) => [...prev, created]);
        toast({ title: "Menu item added" });
      }
      setEditItem(null);
      setDialogOpen(false);
    } catch (e: any) {
      toast({ title: "Error", description: e.message, variant: "destructive" });
    }
  };

  const deleteItem = async (id: number) => {
    try {
      await menuApi.delete(id);
      setMenuItems((prev) => prev.filter((m) => m.id !== id));
      toast({ title: "Menu item deleted" });
    } catch (e: any) {
      toast({ title: "Error", description: e.message, variant: "destructive" });
    }
  };

  const toggleAvailability = async (item: MenuItem) => {
    try {
      const updated = await menuApi.update(item.id, { ...item, isAvailable: !item.isAvailable, restaurantId });
      setMenuItems((prev) => prev.map((m) => m.id === updated.id ? updated : m));
    } catch (e: any) {
      toast({ title: "Error", description: e.message, variant: "destructive" });
    }
  };

  const updateOrderStatus = async (orderId: number, status: string) => {
    try {
      const updated = await orderApi.updateStatus(orderId, status);
      setOrders((prev) => prev.map((o) => o.id === updated.id ? updated : o));
      toast({ title: `Order #${orderId} → ${status.replace(/_/g, " ")}` });
    } catch (e: any) {
      toast({ title: "Error", description: e.message, variant: "destructive" });
    }
  };

  const revenue = orders.reduce((s, o) => s + o.totalAmount, 0);

  if (loading) return (
    <div className="container py-8 space-y-4">
      <Skeleton className="h-10 w-64" />
      <div className="grid grid-cols-3 gap-4">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-24 rounded-xl" />)}</div>
    </div>
  );

  return (
    <div className="container py-8 animate-fade-in">
      <div className="mb-8">
        <h1 className="font-display text-3xl font-extrabold mb-1">Restaurant Dashboard</h1>
        <p className="text-muted-foreground text-sm">Manage your menu, orders and track performance</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
        {[
          { icon: Package, label: "Total Orders", value: orders.length, color: "text-primary", bg: "bg-primary/10" },
          { icon: DollarSign, label: "Revenue", value: `₹${revenue}`, color: "text-success", bg: "bg-success/10" },
          { icon: Clock, label: "Pending", value: orders.filter((o) => o.status === "PENDING").length, color: "text-warning", bg: "bg-warning/10" },
          { icon: TrendingUp, label: "Menu Items", value: menuItems.length, color: "text-secondary", bg: "bg-secondary/10" },
          { icon: Clock, label: "Avg. Prep Time", value: "30 min", color: "text-accent-foreground", bg: "bg-accent/50" },
          { icon: Star, label: "Rating", value: "4.5 ★", color: "text-warning", bg: "bg-warning/10" },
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

      <Tabs defaultValue="menu">
        <TabsList className="h-11 p-1">
          <TabsTrigger value="menu" className="px-5"><ChefHat className="h-4 w-4 mr-1.5" /> Menu Management</TabsTrigger>
          <TabsTrigger value="orders" className="px-5"><Package className="h-4 w-4 mr-1.5" /> Incoming Orders</TabsTrigger>
        </TabsList>

        <TabsContent value="menu" className="mt-6">
          <div className="flex justify-between items-center mb-5">
            <h2 className="font-display font-bold text-lg">Menu Items ({menuItems.length})</h2>
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button onClick={() => setEditItem({ name: "", description: "", price: 0, category: "", isVeg: false, imageUrl: "" })} className="gradient-btn rounded-xl shadow-none hover:scale-100">
                  <Plus className="h-4 w-4 mr-1" /> Add Item
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-md">
                <DialogHeader><DialogTitle className="font-display">{editItem?.id ? "Edit" : "Add"} Menu Item</DialogTitle></DialogHeader>
                <div className="space-y-4 pt-2">
                  <div className="space-y-2"><Label>Name</Label><Input className="h-11 rounded-xl" value={editItem?.name || ""} onChange={(e) => setEditItem((p) => ({ ...p!, name: e.target.value }))} /></div>
                  <div className="space-y-2"><Label>Description</Label><Input className="h-11 rounded-xl" value={editItem?.description || ""} onChange={(e) => setEditItem((p) => ({ ...p!, description: e.target.value }))} /></div>
                  <div className="space-y-2"><Label>Price (₹)</Label><Input className="h-11 rounded-xl" type="number" value={editItem?.price || ""} onChange={(e) => setEditItem((p) => ({ ...p!, price: Number(e.target.value) }))} /></div>
                  <div className="space-y-2">
                    <Label>Category</Label>
                    <Select value={editItem?.category || ""} onValueChange={(v) => setEditItem((p) => ({ ...p!, category: v }))}>
                      <SelectTrigger className="h-11 rounded-xl"><SelectValue placeholder="Select category" /></SelectTrigger>
                      <SelectContent>
                        {FOOD_CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2"><Label>Image URL</Label><Input className="h-11 rounded-xl" placeholder="https://..." value={editItem?.imageUrl || ""} onChange={(e) => setEditItem((p) => ({ ...p!, imageUrl: e.target.value }))} /></div>
                  <div className="flex items-center justify-between rounded-xl border px-4 py-3">
                    <div>
                      <p className="text-sm font-medium">Food Type</p>
                      <p className="text-xs text-muted-foreground">{editItem?.isVeg ? "Vegetarian" : "Non-Vegetarian"}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`text-xs font-semibold ${!editItem?.isVeg ? "text-destructive" : "text-muted-foreground"}`}>Non-Veg</span>
                      <Switch checked={!!editItem?.isVeg} onCheckedChange={(v) => setEditItem((p) => ({ ...p!, isVeg: v }))} />
                      <span className={`text-xs font-semibold ${editItem?.isVeg ? "text-green-600" : "text-muted-foreground"}`}>Veg</span>
                    </div>
                  </div>
                  <Button className="w-full h-11 gradient-btn rounded-xl shadow-none hover:scale-100" onClick={handleSaveItem}>Save Item</Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
          <div className="space-y-3">
            {menuItems.map((item) => (
              <Card key={item.id} className="card-premium">
                <CardContent className="p-4 flex items-center gap-4">
                  <img src={item.imageUrl} alt={item.name} className="w-14 h-14 rounded-xl object-cover" />
                  <div className="flex-1 min-w-0">
                    <h3 className="font-display font-bold text-sm">{item.name}</h3>
                    <p className="text-xs text-muted-foreground">{item.category} · <span className="text-primary font-semibold">₹{item.price}</span></p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Switch checked={item.isAvailable} onCheckedChange={() => toggleAvailability(item)} />
                    <span className="text-[11px] text-muted-foreground w-8">{item.isAvailable ? "Live" : "Off"}</span>
                  </div>
                  <Button variant="ghost" size="icon" className="rounded-lg" onClick={() => { setEditItem(item); setDialogOpen(true); }}><Edit className="h-4 w-4" /></Button>
                  <Button variant="ghost" size="icon" className="rounded-lg text-destructive hover:text-destructive" onClick={() => deleteItem(item.id)}><Trash2 className="h-4 w-4" /></Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="orders" className="mt-6 space-y-3">
          {orders.length === 0 ? (
            <div className="text-center py-16 text-muted-foreground">
              <Package className="h-12 w-12 mx-auto mb-3 text-muted-foreground/50" />
              <p className="font-display font-bold">No orders yet</p>
            </div>
          ) : orders.map((order) => (
            <Card key={order.id} className="card-premium">
              <CardContent className="p-5">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h3 className="font-display font-bold">Order #{order.id}</h3>
                    <p className="text-xs text-muted-foreground">{order.customerName} · {order.deliveryAddress}</p>
                  </div>
                  <Badge variant="outline" className="font-medium">{order.status.replace(/_/g, " ")}</Badge>
                </div>
                <p className="text-sm text-muted-foreground mb-2">{order.items.map((i) => `${i.menuItemName} ×${i.quantity}`).join(", ")}</p>
                <div className="flex items-center justify-between pt-3 border-t">
                  <span className="font-bold text-primary text-lg">₹{order.totalAmount}</span>
                  <div className="flex gap-2">
                    {order.status === "PENDING" && (
                      <>
                        <Button size="sm" className="rounded-lg gradient-btn shadow-none hover:scale-100" onClick={() => updateOrderStatus(order.id, "CONFIRMED")}>Accept</Button>
                        <Button size="sm" variant="destructive" className="rounded-lg" onClick={() => updateOrderStatus(order.id, "CANCELLED")}>Reject</Button>
                      </>
                    )}
                    {order.status === "CONFIRMED" && <Button size="sm" className="rounded-lg" onClick={() => updateOrderStatus(order.id, "PREPARING")}>Start Preparing</Button>}
                    {order.status === "PREPARING" && <Button size="sm" className="rounded-lg" onClick={() => updateOrderStatus(order.id, "OUT_FOR_DELIVERY")}>Ready for Pickup</Button>}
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

export default RestaurantDashboard;
