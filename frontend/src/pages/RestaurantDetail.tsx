import { useParams } from "react-router-dom";
import { useEffect, useState, useMemo } from "react";
import { restaurantApi, menuApi } from "@/services/api";
import { Restaurant, MenuItem } from "@/types";
import { useCart } from "@/contexts/CartContext";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Star, Clock, MapPin, Plus, ShoppingCart } from "lucide-react";

const RestaurantDetail = () => {
  const { id } = useParams();
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState<string>("");
  const { addItem } = useCart();
  const { isAuthenticated, user } = useAuth();

  useEffect(() => {
    if (!id) return;
    Promise.all([
      restaurantApi.getById(Number(id)),
      menuApi.getByRestaurant(Number(id)),
    ])
      .then(([r, items]) => {
        setRestaurant(r);
        setMenuItems(items);
        const firstCategory = items[0]?.category || "";
        setActiveCategory(firstCategory);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id]);

  const categories = useMemo(
    () => Array.from(new Set(menuItems.map((m) => m.category))),
    [menuItems]
  );

  if (loading) return (
    <div className="container py-8 space-y-4">
      <Skeleton className="h-80 w-full rounded-xl" />
      <div className="grid md:grid-cols-2 gap-4">
        {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-32 rounded-xl" />)}
      </div>
    </div>
  );

  if (!restaurant) return (
    <div className="container py-20 text-center">
      <div className="h-20 w-20 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-4">
        <ShoppingCart className="h-8 w-8 text-muted-foreground" />
      </div>
      <h3 className="font-display font-bold text-lg">Restaurant not found</h3>
    </div>
  );

  const handleAdd = (item: MenuItem) => {
    addItem(item, restaurant.name);
  };

  return (
    <div className="min-h-[calc(100vh-4rem)]">
      <div className="h-64 md:h-80 relative overflow-hidden">
        <img src={restaurant.imageUrl} alt={restaurant.name} className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-foreground/80 via-foreground/30 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 p-6 md:p-8 container">
          <div className="max-w-2xl">
            <h1 className="font-display text-3xl md:text-4xl font-extrabold text-white mb-2">{restaurant.name}</h1>
            <p className="text-white/80 text-sm md:text-base mb-3">{restaurant.description}</p>
            <div className="flex flex-wrap gap-3 text-sm">
              <span className="flex items-center gap-1.5 bg-white/15 backdrop-blur-sm px-3 py-1.5 rounded-full text-white">
                <Star className="h-4 w-4 fill-secondary text-secondary" /> {restaurant.rating}
                {restaurant.ratingCount > 0 && (
                  <span className="text-white/70 text-xs">({restaurant.ratingCount})</span>
                )}
              </span>              <span className="flex items-center gap-1.5 bg-white/15 backdrop-blur-sm px-3 py-1.5 rounded-full text-white">
                <Clock className="h-4 w-4" /> {restaurant.deliveryTime}
              </span>
              <span className="flex items-center gap-1.5 bg-white/15 backdrop-blur-sm px-3 py-1.5 rounded-full text-white">
                <MapPin className="h-4 w-4" /> {restaurant.priceRange}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="container py-8">
        {categories.length > 1 && (
          <div className="flex gap-2 mb-8 overflow-x-auto pb-2 scrollbar-none">
            {categories.map((c) => (
              <Button
                key={c}
                variant={activeCategory === c ? "default" : "outline"}
                size="sm"
                onClick={() => setActiveCategory(c)}
                className={`rounded-full shrink-0 ${activeCategory === c ? "gradient-btn shadow-none hover:scale-100" : ""}`}
              >
                {c}
              </Button>
            ))}
          </div>
        )}

        <div className="grid md:grid-cols-2 gap-4">
          {menuItems
            .filter((m) => !activeCategory || m.category === activeCategory)
            .map((item) => (
              <Card key={item.id} className="card-premium overflow-hidden group">
                <CardContent className="p-0 flex flex-row">
                  <div className="flex-1 p-5">
                    <div className="flex items-center gap-2 mb-1.5">
                      <span className={`h-5 w-5 rounded border-2 flex items-center justify-center ${item.isVeg ? "border-success" : "border-destructive"}`}>
                        <span className={`h-2 w-2 rounded-full ${item.isVeg ? "bg-success" : "bg-destructive"}`} />
                      </span>
                      <h3 className="font-display font-bold">{item.name}</h3>
                    </div>
                    <p className="text-primary font-bold text-lg mb-1">₹{item.price}</p>
                    <p className="text-sm text-muted-foreground line-clamp-2 mb-3">{item.description}</p>
                    {!item.isAvailable && <Badge variant="secondary" className="text-xs">Currently Unavailable</Badge>}
                    {item.isAvailable && isAuthenticated && user?.role === "CUSTOMER" && (
                      <Button
                        size="sm"
                        onClick={() => handleAdd(item)}
                        className="rounded-lg group-hover:gradient-btn group-hover:shadow-none group-hover:hover:scale-100 transition-all"
                      >
                        <Plus className="h-4 w-4 mr-1" /> Add to Cart
                      </Button>
                    )}
                  </div>
                  <div className="w-36 md:w-44 shrink-0 relative overflow-hidden">
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      loading="lazy"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src =
                          "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400";
                      }}
                    />
                  </div>
                </CardContent>
              </Card>
            ))}
        </div>

        {menuItems.length === 0 && (
          <div className="text-center py-20 text-muted-foreground">
            <p className="font-display font-bold text-lg">No menu items available yet</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default RestaurantDetail;
