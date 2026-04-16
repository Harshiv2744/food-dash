import { useState, useEffect, useCallback, useRef } from "react";
import { Link } from "react-router-dom";
import { restaurantApi } from "@/services/api";
import { Restaurant } from "@/types";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, Star, Clock, MapPin, SlidersHorizontal, X } from "lucide-react";

const CUISINES = ["All", "Indian", "Italian", "Chinese", "American", "Japanese", "Mexican"];
const RATINGS  = [{ label: "Any", value: 0 }, { label: "3+", value: 3 }, { label: "4+", value: 4 }, { label: "4.5+", value: 4.5 }];

const Restaurants = () => {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [cuisine, setCuisine] = useState("All");
  const [minRating, setMinRating] = useState(0);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const fetchRestaurants = useCallback(async (s: string, c: string, r: number) => {
    setLoading(true);
    try {
      const results = await restaurantApi.search({
        search:    s.trim()   || undefined,
        cuisine:   c !== "All" ? c : undefined,
        minRating: r > 0       ? r : undefined,
      });
      setRestaurants(results);
    } catch {
      setRestaurants([]);
    } finally {
      setLoading(false);
    }
  }, []);

  // Initial load
  useEffect(() => { fetchRestaurants("", "All", 0); }, [fetchRestaurants]);

  // Debounce search input; cuisine/rating fire immediately
  const handleSearchChange = (value: string) => {
    setSearch(value);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => fetchRestaurants(value, cuisine, minRating), 350);
  };

  const handleCuisineChange = (c: string) => {
    setCuisine(c);
    fetchRestaurants(search, c, minRating);
  };

  const handleRatingChange = (r: number) => {
    setMinRating(r);
    fetchRestaurants(search, cuisine, r);
  };

  const clearFilters = () => {
    setSearch(""); setCuisine("All"); setMinRating(0);
    fetchRestaurants("", "All", 0);
  };

  const hasFilters = search || cuisine !== "All" || minRating > 0;

  return (
    <div className="min-h-[calc(100vh-4rem)]">
      <div className="bg-card border-b py-8">
        <div className="container">
          <h1 className="font-display text-3xl md:text-4xl font-extrabold mb-2">Restaurants</h1>
          <p className="text-muted-foreground mb-6">Discover the best restaurants near you</p>

          {/* Search bar */}
          <div className="flex flex-col gap-4">
            <div className="flex gap-3 items-center">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by name or cuisine..."
                  className="pl-10 h-11 rounded-xl"
                  value={search}
                  onChange={(e) => handleSearchChange(e.target.value)}
                />
              </div>
              {hasFilters && (
                <Button variant="ghost" size="sm" onClick={clearFilters} className="gap-1.5 text-muted-foreground">
                  <X className="h-3.5 w-3.5" /> Clear
                </Button>
              )}
            </div>

            {/* Cuisine filter */}
            <div className="flex gap-2 flex-wrap items-center">
              <SlidersHorizontal className="h-4 w-4 text-muted-foreground hidden md:block shrink-0" />
              {CUISINES.map((c) => (
                <Button
                  key={c}
                  variant={cuisine === c ? "default" : "outline"}
                  size="sm"
                  onClick={() => handleCuisineChange(c)}
                  className={`rounded-full ${cuisine === c ? "gradient-btn shadow-none hover:scale-100" : ""}`}
                >
                  {c}
                </Button>
              ))}
            </div>

            {/* Rating filter */}
            <div className="flex gap-2 items-center flex-wrap">
              <Star className="h-4 w-4 text-muted-foreground hidden md:block shrink-0" />
              {RATINGS.map(({ label, value }) => (
                <Button
                  key={label}
                  variant={minRating === value ? "default" : "outline"}
                  size="sm"
                  onClick={() => handleRatingChange(value)}
                  className={`rounded-full ${minRating === value ? "gradient-btn shadow-none hover:scale-100" : ""}`}
                >
                  {label}
                </Button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="container py-8">
        {loading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <Card key={i} className="overflow-hidden">
                <Skeleton className="h-48 w-full" />
                <CardContent className="p-5 space-y-2">
                  <Skeleton className="h-5 w-3/4" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-1/2" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : restaurants.length === 0 ? (
          <div className="text-center py-20">
            <div className="h-20 w-20 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-4">
              <Search className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="font-display font-bold text-lg mb-1">No restaurants found</h3>
            <p className="text-muted-foreground text-sm">Try adjusting your search or filters</p>
          </div>
        ) : (
          <>
            <p className="text-sm text-muted-foreground mb-6">
              {restaurants.length} restaurant{restaurants.length !== 1 ? "s" : ""} found
            </p>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {restaurants.map((r) => (
                <Link key={r.id} to={`/restaurants/${r.id}`}>
                  <Card className="overflow-hidden card-premium group h-full">
                    <div className="h-48 overflow-hidden relative">
                      <img
                        src={r.imageUrl}
                        alt={r.name}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                        loading="lazy"
                      />
                      <span className="absolute top-3 right-3 flex items-center gap-1 text-sm bg-card/90 backdrop-blur-sm px-2.5 py-1 rounded-full font-semibold shadow-sm">
                        <Star className="h-3.5 w-3.5 fill-secondary text-secondary" /> {r.rating}
                      </span>
                    </div>
                    <CardContent className="p-5">
                      <h3 className="font-display font-bold text-lg mb-0.5">{r.name}</h3>
                      <p className="text-sm text-muted-foreground mb-3 line-clamp-1">{r.description}</p>
                      <div className="flex items-center gap-4 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1.5"><Clock className="h-3.5 w-3.5" /> {r.deliveryTime}</span>
                        <span className="flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5" /> {r.priceRange}</span>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Restaurants;
