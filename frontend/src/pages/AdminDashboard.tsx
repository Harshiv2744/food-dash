import { useState, useEffect } from "react";
import { adminApi, orderApi, authApi, restaurantApi } from "@/services/api";
import { User, Restaurant, Order, OrderStatus, UserRole } from "@/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { Users, Store, Package, DollarSign, BarChart3, Activity, Pencil, Trash2, Settings, UserPlus, PlusCircle } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, CartesianGrid } from "recharts";
import { toast } from "sonner";

const COLORS = ["hsl(4,90%,58%)", "hsl(42,100%,50%)", "hsl(152,69%,45%)", "hsl(220,60%,50%)"];
const ORDER_STATUSES: OrderStatus[] = ["PENDING", "CONFIRMED", "PREPARING", "OUT_FOR_DELIVERY", "DELIVERED", "CANCELLED"];
const USER_ROLES: UserRole[] = ["CUSTOMER", "RESTAURANT_OWNER", "DELIVERY_PARTNER", "ADMIN"];

const AdminDashboard = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [analytics, setAnalytics] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const [editUser, setEditUser] = useState<User | null>(null);
  const [deleteUserId, setDeleteUserId] = useState<number | null>(null);
  const [manageOrder, setManageOrder] = useState<Order | null>(null);
  const [editRestaurant, setEditRestaurant] = useState<Restaurant | null>(null);

  const [addUserOpen, setAddUserOpen] = useState(false);
  const [newUser, setNewUser] = useState({ name: "", email: "", password: "", phone: "", role: "CUSTOMER" as UserRole });

  const [addRestaurantOpen, setAddRestaurantOpen] = useState(false);
  const [newRestaurant, setNewRestaurant] = useState({ name: "", description: "", cuisine: "", address: "", phone: "", imageUrl: "", deliveryTime: "", priceRange: "$", ownerEmail: "" });
  const [deleteRestaurantId, setDeleteRestaurantId] = useState<number | null>(null);

  useEffect(() => {
    Promise.all([
      adminApi.getUsers(),
      adminApi.getRestaurants(),
      orderApi.getAll(),
      adminApi.getAnalytics(),
    ])
      .then(([u, r, o, a]) => { setUsers(u); setRestaurants(r); setOrders(o); setAnalytics(a); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleDeleteUser = async () => {
    if (deleteUserId === null) return;
    try {
      await adminApi.deleteUser(deleteUserId);
      setUsers((prev) => prev.filter((u) => u.id !== deleteUserId));
      toast.success("User deleted successfully");
    } catch (e: any) {
      toast.error(e.message);
    }
    setDeleteUserId(null);
  };

  const handleUpdateUser = async () => {
    if (!editUser) return;
    try {
      const updated = await adminApi.updateUser(editUser.id, {
        name: editUser.name,
        email: editUser.email,
        phone: editUser.phone,
        address: editUser.address,
        role: editUser.role,
      });
      setUsers((prev) => prev.map((u) => u.id === updated.id ? updated : u));
      setEditUser(null);
      toast.success("User updated successfully");
    } catch (e: any) {
      toast.error(e.message);
    }
  };

  const handleUpdateRestaurant = async () => {
    if (!editRestaurant) return;
    try {
      const updated = await adminApi.updateRestaurant(editRestaurant.id, {
        name: editRestaurant.name,
        description: editRestaurant.description,
        cuisine: editRestaurant.cuisine,
        address: editRestaurant.address,
        phone: editRestaurant.phone,
        imageUrl: editRestaurant.imageUrl,
        deliveryTime: editRestaurant.deliveryTime,
        priceRange: editRestaurant.priceRange,
        isActive: editRestaurant.isActive,
        ownerEmail: (editRestaurant as any).ownerEmail || undefined,
      });
      setRestaurants((prev) => prev.map((r) => r.id === updated.id ? updated : r));
      setEditRestaurant(null);
      toast.success("Restaurant updated successfully");
    } catch (e: any) {
      toast.error(e.message);
    }
  };

  const handleAddUser = async () => {
    if (!newUser.name || !newUser.email || !newUser.password || !newUser.phone) {
      toast.error("All fields are required"); return;
    }
    try {
      const data = await authApi.register(newUser);
      setUsers((prev) => [...prev, data.user]);
      setAddUserOpen(false);
      setNewUser({ name: "", email: "", password: "", phone: "", role: "CUSTOMER" });
      toast.success("User created successfully");
    } catch (e: any) { toast.error(e.message); }
  };

  const handleAddRestaurant = async () => {
    if (!newRestaurant.name || !newRestaurant.cuisine || !newRestaurant.address) {
      toast.error("Name, cuisine and address are required"); return;
    }
    try {
      const created = await adminApi.createRestaurant(newRestaurant);
      setRestaurants((prev) => [...prev, created]);
      setAddRestaurantOpen(false);
      setNewRestaurant({ name: "", description: "", cuisine: "", address: "", phone: "", imageUrl: "", deliveryTime: "", priceRange: "$", ownerEmail: "" });
      toast.success("Restaurant created successfully");
    } catch (e: any) { toast.error(e.message); }
  };

  const handleDeleteRestaurant = async () => {
    if (deleteRestaurantId === null) return;
    try {
      await restaurantApi.delete(deleteRestaurantId);
      setRestaurants((prev) => prev.filter((r) => r.id !== deleteRestaurantId));
      toast.success("Restaurant deleted successfully");
    } catch (e: any) {
      toast.error(e.message);
    }
    setDeleteRestaurantId(null);
  };

  const handleUpdateOrderStatus = async (status: OrderStatus) => {
    if (!manageOrder) return;
    try {
      const updated = await orderApi.updateStatus(manageOrder.id, status);
      setOrders((prev) => prev.map((o) => o.id === updated.id ? updated : o));
      setManageOrder(updated);
      toast.success(`Order #${updated.id} → ${status.replace(/_/g, " ")}`);
    } catch (e: any) {
      toast.error(e.message);
    }
  };

  const ordersByStatus = analytics
    ? Object.entries(analytics.ordersByStatus as Record<string, number>)
        .filter(([, v]) => v > 0)
        .map(([name, value]) => ({ name: name.replace(/_/g, " "), value }))
    : [];

  const revenueData = restaurants.slice(0, 4).map((r) => ({
    name: r.name.split(" ")[0],
    revenue: orders.filter((o) => o.restaurantId === r.id).reduce((s, o) => s + o.totalAmount, 0),
  }));

  if (loading) return (
    <div className="container py-8 space-y-4">
      <Skeleton className="h-10 w-64" />
      <div className="grid grid-cols-4 gap-4">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-24 rounded-xl" />)}</div>
    </div>
  );

  return (
    <div className="container py-8 animate-fade-in">
      <div className="mb-8">
        <h1 className="font-display text-3xl font-extrabold mb-1">Admin Dashboard</h1>
        <p className="text-muted-foreground text-sm">Monitor platform performance and manage operations</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[
          { icon: Users, label: "Total Users", value: analytics?.totalUsers ?? users.length, color: "text-primary", bg: "bg-primary/10" },
          { icon: Store, label: "Restaurants", value: analytics?.totalRestaurants ?? restaurants.length, color: "text-secondary", bg: "bg-secondary/10" },
          { icon: Package, label: "Orders", value: analytics?.totalOrders ?? orders.length, color: "text-success", bg: "bg-success/10" },
          { icon: DollarSign, label: "Revenue", value: `₹${analytics?.totalRevenue ?? 0}`, color: "text-warning", bg: "bg-warning/10" },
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

      <div className="grid md:grid-cols-2 gap-6 mb-8">
        <Card className="card-premium">
          <CardHeader className="pb-2">
            <CardTitle className="font-display flex items-center gap-2"><BarChart3 className="h-5 w-5 text-primary" /> Revenue by Restaurant</CardTitle>
          </CardHeader>
          <CardContent className="h-72 pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={revenueData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip contentStyle={{ backgroundColor: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "0.75rem", fontSize: "13px" }} />
                <Bar dataKey="revenue" fill="hsl(4,90%,58%)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        <Card className="card-premium">
          <CardHeader className="pb-2">
            <CardTitle className="font-display flex items-center gap-2"><Activity className="h-5 w-5 text-primary" /> Orders by Status</CardTitle>
          </CardHeader>
          <CardContent className="h-72 pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={ordersByStatus} cx="50%" cy="50%" innerRadius={50} outerRadius={85} dataKey="value" paddingAngle={3} label={({ name, value }) => `${name}: ${value}`}>
                  {ordersByStatus.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "0.75rem", fontSize: "13px" }} />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="users">
        <TabsList className="h-11 p-1">
          <TabsTrigger value="users" className="px-5"><Users className="h-4 w-4 mr-1.5" /> Users</TabsTrigger>
          <TabsTrigger value="restaurants" className="px-5"><Store className="h-4 w-4 mr-1.5" /> Restaurants</TabsTrigger>
          <TabsTrigger value="orders" className="px-5"><Package className="h-4 w-4 mr-1.5" /> Orders</TabsTrigger>
        </TabsList>

        <TabsContent value="users" className="mt-6">
          <div className="flex justify-end mb-3">
            <Button size="sm" className="gradient-btn shadow-none hover:scale-100 gap-1.5" onClick={() => setAddUserOpen(true)}>
              <UserPlus className="h-4 w-4" /> Add User
            </Button>
          </div>
          <Card className="card-premium overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead className="font-display font-bold">Name</TableHead>
                  <TableHead className="font-display font-bold">Email</TableHead>
                  <TableHead className="font-display font-bold">Role</TableHead>
                  <TableHead className="font-display font-bold">Phone</TableHead>
                  <TableHead className="font-display font-bold text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((u) => (
                  <TableRow key={u.id}>
                    <TableCell className="font-medium">{u.name}</TableCell>
                    <TableCell className="text-muted-foreground">{u.email}</TableCell>
                    <TableCell><Badge variant="outline" className="font-medium text-xs">{u.role.replace(/_/g, " ")}</Badge></TableCell>
                    <TableCell className="text-muted-foreground">{u.phone}</TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="icon" className="h-8 w-8 mr-1" onClick={() => setEditUser({ ...u })}><Pencil className="h-4 w-4" /></Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive" onClick={() => setDeleteUserId(u.id)}><Trash2 className="h-4 w-4" /></Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>

        <TabsContent value="restaurants" className="mt-6">
          <div className="flex justify-end mb-3">
            <Button size="sm" className="gradient-btn shadow-none hover:scale-100 gap-1.5" onClick={() => setAddRestaurantOpen(true)}>
              <PlusCircle className="h-4 w-4" /> Add Restaurant
            </Button>
          </div>
          <Card className="card-premium overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead className="font-display font-bold">Name</TableHead>
                  <TableHead className="font-display font-bold">Cuisine</TableHead>
                  <TableHead className="font-display font-bold">Rating</TableHead>
                  <TableHead className="font-display font-bold">Status</TableHead>
                  <TableHead className="font-display font-bold text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {restaurants.map((r) => (
                  <TableRow key={r.id}>
                    <TableCell className="font-medium">{r.name}</TableCell>
                    <TableCell className="text-muted-foreground">{r.cuisine}</TableCell>
                    <TableCell>⭐ {r.rating}</TableCell>
                    <TableCell>
                      <Badge className={`border-0 ${r.isActive ? "bg-success/10 text-success" : "bg-destructive/10 text-destructive"}`}>
                        {r.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="icon" className="h-8 w-8 mr-1" onClick={() => setEditRestaurant({ ...r })}><Pencil className="h-4 w-4" /></Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive" onClick={() => setDeleteRestaurantId(r.id)}><Trash2 className="h-4 w-4" /></Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>

        <TabsContent value="orders" className="mt-6">
          <Card className="card-premium overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead className="font-display font-bold">Order</TableHead>
                  <TableHead className="font-display font-bold">Customer</TableHead>
                  <TableHead className="font-display font-bold">Restaurant</TableHead>
                  <TableHead className="font-display font-bold">Amount</TableHead>
                  <TableHead className="font-display font-bold">Status</TableHead>
                  <TableHead className="font-display font-bold text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {orders.map((o) => (
                  <TableRow key={o.id}>
                    <TableCell className="font-medium">#{o.id}</TableCell>
                    <TableCell className="text-muted-foreground">{o.customerName}</TableCell>
                    <TableCell className="text-muted-foreground">{o.restaurantName}</TableCell>
                    <TableCell className="font-bold text-primary">₹{o.totalAmount}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className={`font-medium text-xs ${
                        o.status === "DELIVERED" ? "border-success/50 text-success" :
                        o.status === "CANCELLED" ? "border-destructive/50 text-destructive" :
                        o.status === "OUT_FOR_DELIVERY" ? "border-warning/50 text-warning" : ""
                      }`}>{o.status.replace(/_/g, " ")}</Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setManageOrder({ ...o })}><Settings className="h-4 w-4" /></Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Add User Dialog */}
      <Dialog open={addUserOpen} onOpenChange={setAddUserOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display">Add New User</DialogTitle>
            <DialogDescription>Create a new user account.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>Full Name</Label>
              <Input placeholder="John Doe" value={newUser.name} onChange={(e) => setNewUser({ ...newUser, name: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Email</Label>
              <Input type="email" placeholder="john@example.com" value={newUser.email} onChange={(e) => setNewUser({ ...newUser, email: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Password</Label>
              <Input type="password" placeholder="••••••••" value={newUser.password} onChange={(e) => setNewUser({ ...newUser, password: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Phone</Label>
              <Input placeholder="9876543210" value={newUser.phone} onChange={(e) => setNewUser({ ...newUser, phone: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Role</Label>
              <Select value={newUser.role} onValueChange={(v) => setNewUser({ ...newUser, role: v as UserRole })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {USER_ROLES.map((r) => <SelectItem key={r} value={r}>{r.replace(/_/g, " ")}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAddUserOpen(false)}>Cancel</Button>
            <Button onClick={handleAddUser} className="gradient-btn shadow-none hover:scale-100">Create User</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add Restaurant Dialog */}
      <Dialog open={addRestaurantOpen} onOpenChange={setAddRestaurantOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-display">Add New Restaurant</DialogTitle>
            <DialogDescription>Create a new restaurant listing.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2 max-h-[60vh] overflow-y-auto pr-1">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Name *</Label>
                <Input placeholder="Restaurant name" value={newRestaurant.name} onChange={(e) => setNewRestaurant({ ...newRestaurant, name: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>Cuisine *</Label>
                <Input placeholder="Indian, Italian..." value={newRestaurant.cuisine} onChange={(e) => setNewRestaurant({ ...newRestaurant, cuisine: e.target.value })} />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Input placeholder="Short description" value={newRestaurant.description} onChange={(e) => setNewRestaurant({ ...newRestaurant, description: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Address *</Label>
              <Input placeholder="123 Main St, City" value={newRestaurant.address} onChange={(e) => setNewRestaurant({ ...newRestaurant, address: e.target.value })} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Phone</Label>
                <Input placeholder="9876543210" value={newRestaurant.phone} onChange={(e) => setNewRestaurant({ ...newRestaurant, phone: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>Delivery Time</Label>
                <Input placeholder="30-40 min" value={newRestaurant.deliveryTime} onChange={(e) => setNewRestaurant({ ...newRestaurant, deliveryTime: e.target.value })} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Price Range</Label>
                <Select value={newRestaurant.priceRange} onValueChange={(v) => setNewRestaurant({ ...newRestaurant, priceRange: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="$">$ (Budget)</SelectItem>
                    <SelectItem value="$$">$$ (Mid-range)</SelectItem>
                    <SelectItem value="$$$">$$$ (Premium)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Image URL</Label>
                <Input placeholder="https://..." value={newRestaurant.imageUrl} onChange={(e) => setNewRestaurant({ ...newRestaurant, imageUrl: e.target.value })} />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Assign to Owner <span className="text-muted-foreground text-xs">(select a Restaurant Owner)</span></Label>
              <Select value={newRestaurant.ownerEmail} onValueChange={(v) => setNewRestaurant({ ...newRestaurant, ownerEmail: v })}>
                <SelectTrigger><SelectValue placeholder="Select owner (optional)" /></SelectTrigger>
                <SelectContent>
                  {users.filter((u) => u.role === "RESTAURANT_OWNER").map((u) => (
                    <SelectItem key={u.id} value={u.email}>{u.name} — {u.email}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAddRestaurantOpen(false)}>Cancel</Button>
            <Button onClick={handleAddRestaurant} className="gradient-btn shadow-none hover:scale-100">Create Restaurant</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Restaurant Dialog */}
      <Dialog open={!!editRestaurant} onOpenChange={(open) => !open && setEditRestaurant(null)}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-display">Edit Restaurant</DialogTitle>
            <DialogDescription>Update restaurant details.</DialogDescription>
          </DialogHeader>
          {editRestaurant && (
            <div className="space-y-4 py-2 max-h-[60vh] overflow-y-auto pr-1">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Name</Label>
                  <Input value={editRestaurant.name} onChange={(e) => setEditRestaurant({ ...editRestaurant, name: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>Cuisine</Label>
                  <Input value={editRestaurant.cuisine} onChange={(e) => setEditRestaurant({ ...editRestaurant, cuisine: e.target.value })} />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Description</Label>
                <Input value={editRestaurant.description || ""} onChange={(e) => setEditRestaurant({ ...editRestaurant, description: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>Address</Label>
                <Input value={editRestaurant.address} onChange={(e) => setEditRestaurant({ ...editRestaurant, address: e.target.value })} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Phone</Label>
                  <Input value={editRestaurant.phone || ""} onChange={(e) => setEditRestaurant({ ...editRestaurant, phone: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>Delivery Time</Label>
                  <Input value={editRestaurant.deliveryTime || ""} onChange={(e) => setEditRestaurant({ ...editRestaurant, deliveryTime: e.target.value })} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Price Range</Label>
                  <Input value={editRestaurant.priceRange || ""} onChange={(e) => setEditRestaurant({ ...editRestaurant, priceRange: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>Image URL</Label>
                  <Input value={editRestaurant.imageUrl || ""} onChange={(e) => setEditRestaurant({ ...editRestaurant, imageUrl: e.target.value })} />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Assign Owner</Label>
                <Select
                  value={(editRestaurant as any).ownerEmail || ""}
                  onValueChange={(v) => setEditRestaurant({ ...editRestaurant, ...{ ownerEmail: v } } as any)}
                >
                  <SelectTrigger><SelectValue placeholder="Reassign to owner" /></SelectTrigger>
                  <SelectContent>
                    {users.filter((u) => u.role === "RESTAURANT_OWNER").map((u) => (
                      <SelectItem key={u.id} value={u.email}>{u.name} — {u.email}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Status</Label>
                <Select value={editRestaurant.isActive ? "true" : "false"} onValueChange={(v) => setEditRestaurant({ ...editRestaurant, isActive: v === "true" })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="true">Active</SelectItem>
                    <SelectItem value="false">Inactive</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditRestaurant(null)}>Cancel</Button>
            <Button onClick={handleUpdateRestaurant} className="gradient-btn shadow-none hover:scale-100">Save Changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit User Dialog */}
      <Dialog open={!!editUser} onOpenChange={(open) => !open && setEditUser(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display">Edit User</DialogTitle>
            <DialogDescription>Update user details. Changes are saved immediately.</DialogDescription>
          </DialogHeader>
          {editUser && (
            <div className="space-y-4 py-2">
              <div className="space-y-2">
                <Label>Full Name</Label>
                <Input value={editUser.name} onChange={(e) => setEditUser({ ...editUser, name: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>Email</Label>
                <Input type="email" value={editUser.email} onChange={(e) => setEditUser({ ...editUser, email: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>Phone</Label>
                <Input value={editUser.phone} onChange={(e) => setEditUser({ ...editUser, phone: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>Address</Label>
                <Input value={editUser.address || ""} onChange={(e) => setEditUser({ ...editUser, address: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>Role</Label>
                <Select value={editUser.role} onValueChange={(v) => setEditUser({ ...editUser, role: v as UserRole })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {USER_ROLES.map((r) => (
                      <SelectItem key={r} value={r}>{r.replace(/_/g, " ")}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditUser(null)}>Cancel</Button>
            <Button onClick={handleUpdateUser} className="gradient-btn shadow-none hover:scale-100">Save Changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Restaurant Confirm */}
      <AlertDialog open={deleteRestaurantId !== null} onOpenChange={(open) => !open && setDeleteRestaurantId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Restaurant</AlertDialogTitle>
            <AlertDialogDescription>Are you sure? This will permanently delete the restaurant and all its menu items.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteRestaurant} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Delete User Confirm */}
      <AlertDialog open={deleteUserId !== null} onOpenChange={(open) => !open && setDeleteUserId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete User</AlertDialogTitle>
            <AlertDialogDescription>Are you sure? This action cannot be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteUser} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Manage Order Dialog */}
      <Dialog open={!!manageOrder} onOpenChange={(open) => !open && setManageOrder(null)}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-display">Manage Order #{manageOrder?.id}</DialogTitle>
            <DialogDescription>View order details and update status.</DialogDescription>
          </DialogHeader>
          {manageOrder && (
            <div className="space-y-5 py-2">
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div><span className="text-muted-foreground">Customer:</span> <span className="font-medium">{manageOrder.customerName}</span></div>
                <div><span className="text-muted-foreground">Restaurant:</span> <span className="font-medium">{manageOrder.restaurantName}</span></div>
                <div><span className="text-muted-foreground">Amount:</span> <span className="font-bold text-primary">₹{manageOrder.totalAmount}</span></div>
                <div><span className="text-muted-foreground">Payment:</span> <Badge variant="outline" className="text-xs ml-1">{manageOrder.paymentStatus}</Badge></div>
              </div>
              <div className="space-y-2">
                <Label className="font-display font-bold">Update Status</Label>
                <div className="flex flex-wrap gap-2">
                  {ORDER_STATUSES.map((status) => (
                    <Button key={status} size="sm" variant={manageOrder.status === status ? "default" : "outline"}
                      className={`text-xs ${manageOrder.status === status ? "" : "opacity-70"}`}
                      onClick={() => handleUpdateOrderStatus(status)}>
                      {status.replace(/_/g, " ")}
                    </Button>
                  ))}
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setManageOrder(null)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminDashboard;
