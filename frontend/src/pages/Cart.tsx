import { useEffect } from "react";
import { useCart } from "@/contexts/CartContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Minus, Plus, ShoppingBag, ArrowRight } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";

const Cart = () => {
  const { items, updateQuantity, removeItem, clearCart, total, refreshCart } = useCart();
  const navigate = useNavigate();

  // Sync with backend on mount to ensure cart is up to date
  useEffect(() => {
    refreshCart();
  }, []);

  if (items.length === 0) {
    return (
      <div className="container py-20 text-center animate-fade-in">
        <div className="h-24 w-24 rounded-3xl bg-muted flex items-center justify-center mx-auto mb-5">
          <ShoppingBag className="h-10 w-10 text-muted-foreground" />
        </div>
        <h2 className="font-display text-2xl font-extrabold mb-2">Your cart is empty</h2>
        <p className="text-muted-foreground mb-6">Add some delicious items from our restaurants</p>
        <Button asChild className="gradient-btn rounded-xl px-6 shadow-none hover:scale-100">
          <Link to="/restaurants">Browse Restaurants</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="container py-8 max-w-2xl animate-fade-in">
      <h1 className="font-display text-3xl font-extrabold mb-2">Your Cart</h1>
      <p className="text-muted-foreground text-sm mb-6">{items.length} item{items.length !== 1 ? "s" : ""} from {items[0]?.restaurantName}</p>

      <div className="space-y-3 mb-6">
        {items.map((item) => (
          <Card key={item.id} className="card-premium">
            <CardContent className="p-4 flex items-center gap-4">
              <img src={item.menuItem.imageUrl} alt={item.menuItem.name} className="w-16 h-16 rounded-xl object-cover" />
              <div className="flex-1 min-w-0">
                <h3 className="font-display font-bold text-sm">{item.menuItem.name}</h3>
                <p className="text-xs text-muted-foreground">{item.restaurantName}</p>
                <p className="text-primary font-bold text-sm mt-0.5">₹{item.menuItem.price}</p>
              </div>
              <div className="flex items-center gap-1.5">
                <Button variant="outline" size="icon" className="h-8 w-8 rounded-lg" onClick={() => item.quantity === 1 ? removeItem(item.id) : updateQuantity(item.id, item.quantity - 1)}>
                  <Minus className="h-3 w-3" />
                </Button>
                <span className="w-8 text-center font-bold text-sm">{item.quantity}</span>
                <Button variant="outline" size="icon" className="h-8 w-8 rounded-lg" onClick={() => updateQuantity(item.id, item.quantity + 1)}>
                  <Plus className="h-3 w-3" />
                </Button>
              </div>
              <div className="text-right min-w-[60px]">
                <p className="font-bold">₹{item.menuItem.price * item.quantity}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="card-premium">
        <CardHeader className="pb-3"><CardTitle className="text-lg font-display">Order Summary</CardTitle></CardHeader>
        <CardContent className="space-y-2.5">
          <div className="flex justify-between text-sm"><span className="text-muted-foreground">Subtotal</span><span>₹{total}</span></div>
          <div className="flex justify-between text-sm"><span className="text-muted-foreground">Delivery Fee</span><span>₹40</span></div>
          <div className="flex justify-between text-sm"><span className="text-muted-foreground">Taxes & Charges</span><span>₹{Math.round(total * 0.05)}</span></div>
          <div className="border-t pt-3 flex justify-between font-bold text-lg">
            <span>Total</span><span className="text-primary">₹{total + 40 + Math.round(total * 0.05)}</span>
          </div>
          <div className="flex gap-3 pt-3">
            <Button variant="outline" className="flex-1 rounded-xl" onClick={clearCart}>Clear Cart</Button>
            <Button className="flex-1 rounded-xl gradient-btn shadow-none hover:scale-100" onClick={() => navigate("/checkout")}>
              Checkout <ArrowRight className="ml-1 h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Cart;
