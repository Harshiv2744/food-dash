import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useCart } from "@/contexts/CartContext";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ShoppingCart, User, LogOut, Menu, X, UtensilsCrossed, ChevronDown, LayoutDashboard, Package, Settings, Store } from "lucide-react";
import { useState } from "react";

const Navbar = () => {
  const { isAuthenticated, user, logout } = useAuth();
  const { itemCount } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const getDashboardPath = () => {
    if (!user) return "/";
    const map = { CUSTOMER: "/my-orders", RESTAURANT_OWNER: "/restaurant-dashboard", DELIVERY_PARTNER: "/delivery-dashboard", ADMIN: "/admin" };
    return map[user.role] || "/";
  };

  const isActive = (path: string) => location.pathname === path;

  return (
    <header className="sticky top-0 z-50 glass border-b">
      <div className="container flex h-16 items-center justify-between gap-4">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2.5 shrink-0">
          <div className="h-9 w-9 rounded-xl gradient-btn flex items-center justify-center shadow-none hover:scale-100">
            <UtensilsCrossed className="h-5 w-5 text-white" />
          </div>
          <span className="font-display text-xl font-extrabold tracking-tight">
            Food<span className="text-primary">Dash</span>
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-1">
          <Link
            to="/"
            className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${isActive("/") ? "bg-primary/10 text-primary" : "text-muted-foreground hover:text-foreground hover:bg-muted"}`}
          >
            Home
          </Link>
          <Link
            to="/restaurants"
            className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${isActive("/restaurants") ? "bg-primary/10 text-primary" : "text-muted-foreground hover:text-foreground hover:bg-muted"}`}
          >
            Restaurants
          </Link>
        </nav>

        {/* Right side */}
        <div className="hidden md:flex items-center gap-3">
          {isAuthenticated && user?.role === "CUSTOMER" && (
            <Link to="/cart" className="relative p-2 rounded-lg hover:bg-muted transition-colors">
              <ShoppingCart className="h-5 w-5 text-muted-foreground" />
              {itemCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 gradient-btn h-5 w-5 rounded-full text-[11px] flex items-center justify-center font-bold shadow-none hover:scale-100">
                  {itemCount}
                </span>
              )}
            </Link>
          )}

          {isAuthenticated ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="gap-2 pl-2 pr-3">
                  <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                    <User className="h-4 w-4 text-primary" />
                  </div>
                  <div className="text-left hidden lg:block">
                    <p className="text-sm font-medium leading-none">{user?.name}</p>
                    <p className="text-[11px] text-muted-foreground leading-none mt-0.5">{user?.role.replace(/_/g, " ")}</p>
                  </div>
                  <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>
                  <p className="font-medium">{user?.name}</p>
                  <p className="text-xs text-muted-foreground font-normal">{user?.email}</p>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                {user?.role !== "CUSTOMER" && (
                  <DropdownMenuItem onClick={() => navigate(getDashboardPath())}>
                    <LayoutDashboard className="h-4 w-4 mr-2" /> Dashboard
                  </DropdownMenuItem>
                )}
                {user?.role === "CUSTOMER" && (
                  <DropdownMenuItem onClick={() => navigate("/restaurants")}>
                    <Store className="h-4 w-4 mr-2" /> Restaurants
                  </DropdownMenuItem>
                )}
                {user?.role === "CUSTOMER" && (
                  <DropdownMenuItem onClick={() => navigate("/my-orders")}>
                    <Package className="h-4 w-4 mr-2" /> My Orders
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem onClick={() => navigate("/profile")}>
                  <Settings className="h-4 w-4 mr-2" /> Profile
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => { logout(); navigate("/"); }} className="text-destructive focus:text-destructive">
                  <LogOut className="h-4 w-4 mr-2" /> Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <div className="flex gap-2">
              <Button variant="ghost" size="sm" onClick={() => navigate("/login")} className="text-muted-foreground">
                Login
              </Button>
              <Button size="sm" onClick={() => navigate("/register")} className="gradient-btn rounded-lg px-5 shadow-none hover:scale-100">
                Sign Up
              </Button>
            </div>
          )}
        </div>

        {/* Mobile toggle */}
        <button className="md:hidden p-2 rounded-lg hover:bg-muted transition-colors" onClick={() => setMobileOpen(!mobileOpen)}>
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden border-t bg-card/95 backdrop-blur-xl p-4 space-y-1 animate-slide-up">
          <Link to="/" className="block px-3 py-2.5 rounded-lg text-sm font-medium hover:bg-muted transition-colors" onClick={() => setMobileOpen(false)}>Home</Link>
          <Link to="/restaurants" className="block px-3 py-2.5 rounded-lg text-sm font-medium hover:bg-muted transition-colors" onClick={() => setMobileOpen(false)}>Restaurants</Link>
          {isAuthenticated && user?.role === "CUSTOMER" && (
            <Link to="/cart" className="flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium hover:bg-muted transition-colors" onClick={() => setMobileOpen(false)}>
              Cart {itemCount > 0 && <span className="bg-primary text-primary-foreground text-xs rounded-full h-5 w-5 flex items-center justify-center">{itemCount}</span>}
            </Link>
          )}
          <div className="border-t my-2" />
          {isAuthenticated ? (
            <>
              {user?.role !== "CUSTOMER" && (
                <Link to={getDashboardPath()} className="block px-3 py-2.5 rounded-lg text-sm font-medium hover:bg-muted transition-colors" onClick={() => setMobileOpen(false)}>Dashboard</Link>
              )}
              <button className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-destructive hover:bg-destructive/10 transition-colors" onClick={() => { logout(); navigate("/"); setMobileOpen(false); }}>Logout</button>
            </>
          ) : (
            <>
              <Link to="/login" className="block px-3 py-2.5 rounded-lg text-sm font-medium hover:bg-muted transition-colors" onClick={() => setMobileOpen(false)}>Login</Link>
              <Link to="/register" className="block px-3 py-2.5 rounded-lg text-sm font-medium text-primary hover:bg-primary/10 transition-colors" onClick={() => setMobileOpen(false)}>Sign Up</Link>
            </>
          )}
        </div>
      )}
    </header>
  );
};

export default Navbar;
