import { useState } from "react";
import { useCart } from "@/contexts/CartContext";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { authApi } from "@/services/api";
import { MapPin, ArrowRight, Plus, Check, Home, Briefcase, MapPinned } from "lucide-react";

type SavedAddress = { label: string; address: string };

const ADDRESS_ICONS: Record<string, any> = { Home, Work: Briefcase, Other: MapPinned };

function parseSavedAddresses(raw?: string): SavedAddress[] {
  try { return raw ? JSON.parse(raw) : []; } catch { return []; }
}

const Checkout = () => {
  const { items, total } = useCart();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user, updateAuth } = useAuth();

  const tax = Math.round(total * 0.05);
  const grandTotal = total + 40 + tax;

  // Addresses stored server-side in user.savedAddresses (JSON string)
  const savedAddresses = parseSavedAddresses(user?.savedAddresses);
  const profileAddress = user?.address;

  // Merge profile address as "Home" if not already in saved list
  const allAddresses: SavedAddress[] = (() => {
    const list = [...savedAddresses];
    if (profileAddress && !list.find((a) => a.address === profileAddress)) {
      list.unshift({ label: "Home", address: profileAddress });
    }
    return list;
  })();

  const [selectedLabel, setSelectedLabel] = useState<string | null>(
    allAddresses.length > 0 ? allAddresses[0].label : null
  );
  const [customAddress, setCustomAddress] = useState("");
  const [addingNew, setAddingNew] = useState(allAddresses.length === 0);
  const [newLabel, setNewLabel] = useState("Home");

  const deliveryAddress = addingNew
    ? customAddress
    : allAddresses.find((a) => a.label === selectedLabel)?.address || "";

  const handleProceed = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!deliveryAddress.trim()) {
      toast({ title: "Address required", description: "Please enter or select a delivery address", variant: "destructive" });
      return;
    }

    // Persist new address to backend
    if (addingNew && customAddress.trim() && user) {
      const existing = parseSavedAddresses(user.savedAddresses);
      const filtered = existing.filter((a) => a.label !== newLabel);
      const updated: SavedAddress[] = [{ label: newLabel, address: customAddress.trim() }, ...filtered].slice(0, 5);
      try {
        const data = await authApi.updateProfile({
          name: user.name,
          phone: user.phone,
          address: user.address || customAddress.trim(),
          email: user.email,
          savedAddresses: JSON.stringify(updated),
        });
        updateAuth(data.token, data.user, data.refreshToken);
      } catch { /* non-critical — order still proceeds */ }
    }

    navigate("/payment", { state: { deliveryAddress, grandTotal, tax, total, items } });
  };

  if (items.length === 0) {
    navigate("/cart");
    return null;
  }

  return (
    <div className="container py-8 max-w-lg animate-fade-in">
      <h1 className="font-display text-3xl font-extrabold mb-2">Checkout</h1>
      <p className="text-muted-foreground text-sm mb-6">Review your order and confirm delivery address</p>

      {/* Order summary */}
      <Card className="card-premium mb-4">
        <CardHeader className="pb-3"><CardTitle className="text-base font-display">Order Summary</CardTitle></CardHeader>
        <CardContent className="space-y-2">
          {items.map((item) => (
            <div key={item.id} className="flex justify-between text-sm">
              <span className="text-muted-foreground">{item.menuItem.name} × {item.quantity}</span>
              <span>₹{Number(item.menuItem.price) * item.quantity}</span>
            </div>
          ))}
          <div className="border-t pt-2 space-y-1.5">
            <div className="flex justify-between text-sm"><span className="text-muted-foreground">Subtotal</span><span>₹{total}</span></div>
            <div className="flex justify-between text-sm"><span className="text-muted-foreground">Delivery</span><span>₹40</span></div>
            <div className="flex justify-between text-sm"><span className="text-muted-foreground">Taxes (5%)</span><span>₹{tax}</span></div>
          </div>
          <div className="border-t pt-2 flex justify-between font-bold text-lg">
            <span>Total</span><span className="text-primary">₹{grandTotal}</span>
          </div>
        </CardContent>
      </Card>

      {/* Delivery Address */}
      <Card className="card-premium mb-6">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-display flex items-center gap-2">
            <MapPin className="h-5 w-5 text-primary" /> Delivery Address
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleProceed} className="space-y-4">

            {/* Saved address chips */}
            {allAddresses.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Saved Addresses</p>
                <div className="space-y-2">
                  {allAddresses.map(({ label, address }) => {
                    const Icon = ADDRESS_ICONS[label] || MapPinned;
                    const isSelected = !addingNew && selectedLabel === label;
                    return (
                      <button
                        key={label}
                        type="button"
                        onClick={() => { setSelectedLabel(label); setAddingNew(false); }}
                        className={`w-full flex items-start gap-3 p-3 rounded-xl border-2 text-left transition-all ${
                          isSelected ? "border-primary bg-primary/5" : "border-border hover:border-muted-foreground/40"
                        }`}
                      >
                        <div className={`mt-0.5 h-8 w-8 rounded-lg flex items-center justify-center shrink-0 ${isSelected ? "bg-primary/10" : "bg-muted"}`}>
                          <Icon className={`h-4 w-4 ${isSelected ? "text-primary" : "text-muted-foreground"}`} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className={`text-sm font-semibold ${isSelected ? "text-primary" : ""}`}>{label}</p>
                          <p className="text-xs text-muted-foreground truncate">{address}</p>
                        </div>
                        {isSelected && <Check className="h-4 w-4 text-primary mt-1 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Add new address */}
            {!addingNew ? (
              <button
                type="button"
                onClick={() => { setAddingNew(true); setSelectedLabel(null); }}
                className="w-full flex items-center gap-2 p-3 rounded-xl border-2 border-dashed border-border hover:border-primary/50 text-muted-foreground hover:text-primary transition-all text-sm"
              >
                <Plus className="h-4 w-4" /> Add new address
              </button>
            ) : (
              <div className="space-y-3 animate-fade-in">
                <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">New Address</p>
                <div className="flex gap-2">
                  {["Home", "Work", "Other"].map((l) => (
                    <button
                      key={l}
                      type="button"
                      onClick={() => setNewLabel(l)}
                      className={`flex-1 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                        newLabel === l ? "border-primary bg-primary/5 text-primary" : "border-border text-muted-foreground hover:border-muted-foreground/50"
                      }`}
                    >
                      {l}
                    </button>
                  ))}
                </div>
                <Input
                  placeholder="Enter full address"
                  className="h-11 rounded-xl"
                  value={customAddress}
                  onChange={(e) => setCustomAddress(e.target.value)}
                  autoFocus
                />
                {allAddresses.length > 0 && (
                  <button type="button" onClick={() => { setAddingNew(false); setSelectedLabel(allAddresses[0].label); }} className="text-xs text-muted-foreground hover:text-foreground transition-colors">
                    ← Use saved address
                  </button>
                )}
              </div>
            )}

            <Button type="submit" className="w-full h-12 gradient-btn rounded-xl shadow-none hover:scale-100 text-base">
              <span className="flex items-center gap-2">
                Proceed to Payment <ArrowRight className="h-4 w-4" />
              </span>
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default Checkout;
