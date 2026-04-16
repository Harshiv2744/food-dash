import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { mockRestaurants } from "@/data/mock";
import { Search, Clock, MapPin, Star, UtensilsCrossed, Truck, CreditCard, ArrowRight, Sparkles, Shield, Zap } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

const Index = () => {
  const featured = mockRestaurants.slice(0, 6);
  const { isAuthenticated, user } = useAuth();

  const isNonCustomerRole = isAuthenticated && user?.role !== "CUSTOMER";

  return (
    <main>
      {/* Hero */}
      <section className="relative overflow-hidden py-24 md:py-36" style={{ background: "var(--gradient-hero)" }}>
        {/* Decorative blobs */}
        <div className="absolute top-10 right-10 w-72 h-72 rounded-full bg-primary/5 blur-3xl animate-float" />
        <div className="absolute bottom-10 left-10 w-60 h-60 rounded-full bg-secondary/5 blur-3xl animate-float stagger-2" />

        <div className="container relative">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 bg-primary/10 text-primary rounded-full px-4 py-1.5 text-sm font-medium mb-6 animate-fade-in">
              <Sparkles className="h-4 w-4" />
              #1 Food Delivery Platform
            </div>
            <h1 className="font-display text-5xl md:text-7xl font-extrabold tracking-tight text-foreground mb-6 animate-slide-up text-balance">
              Delicious Food,{" "}
              <span className="gradient-text">Delivered Fast</span>
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground max-w-xl mx-auto mb-10 animate-slide-up stagger-1">
              Order from your favorite restaurants and get it delivered to your doorstep in minutes. Fresh, fast, and reliable.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center animate-slide-up stagger-2">
              {!isNonCustomerRole && (
                <Button size="lg" asChild className="gradient-btn rounded-xl px-8 h-12 text-base shadow-none hover:scale-100">
                  <Link to="/restaurants"><Search className="mr-2 h-5 w-5" /> Browse Restaurants</Link>
                </Button>
              )}
              {!isAuthenticated && (
                <Button size="lg" variant="outline" asChild className="rounded-xl px-8 h-12 text-base border-2">
                  <Link to="/register">Join FoodDash <ArrowRight className="ml-2 h-4 w-4" /></Link>
                </Button>
              )}
            </div>
          </div>

          {/* Stats bar */}
          <div className="mt-16 grid grid-cols-3 gap-6 max-w-lg mx-auto animate-slide-up stagger-3">
            {[
              { value: "500+", label: "Restaurants" },
              { value: "50K+", label: "Happy Customers" },
              { value: "15 min", label: "Avg. Delivery" },
            ].map((stat) => (
              <div key={stat.label} className="text-center">
                <p className="font-display text-2xl md:text-3xl font-extrabold text-foreground">{stat.value}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 bg-card border-y">
        <div className="container">
          <div className="text-center mb-14">
            <p className="text-sm font-semibold text-primary uppercase tracking-wider mb-2">Simple Process</p>
            <h2 className="font-display text-3xl md:text-4xl font-extrabold">How It Works</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-10 max-w-4xl mx-auto">
            {[
              { icon: UtensilsCrossed, title: "Choose Restaurant", desc: "Browse from hundreds of restaurants near you with detailed menus and reviews", step: "01" },
              { icon: CreditCard, title: "Place Order", desc: "Select your favorite dishes, customize your order, and pay securely online", step: "02" },
              { icon: Truck, title: "Fast Delivery", desc: "Track your order in real-time from restaurant to your doorstep", step: "03" },
            ].map((item, i) => (
              <div key={i} className="text-center group">
                <div className="relative mx-auto mb-5">
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-primary mx-auto group-hover:bg-primary group-hover:text-primary-foreground transition-all duration-300 group-hover:scale-110 group-hover:shadow-lg">
                    <item.icon className="h-7 w-7" />
                  </div>
                  <span className="absolute -top-2 -right-2 bg-secondary text-secondary-foreground text-[11px] font-bold rounded-full h-6 w-6 flex items-center justify-center">{item.step}</span>
                </div>
                <h3 className="font-display font-bold text-lg mb-2">{item.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Restaurants */}
      <section className="py-20">
        <div className="container">
          <div className="flex items-end justify-between mb-10">
            <div>
              <p className="text-sm font-semibold text-primary uppercase tracking-wider mb-2">Top Picks</p>
              <h2 className="font-display text-3xl md:text-4xl font-extrabold">Featured Restaurants</h2>
            </div>
            <Button variant="ghost" asChild className="text-primary hover:text-primary hidden md:flex">
              <Link to="/restaurants">View All <ArrowRight className="ml-1 h-4 w-4" /></Link>
            </Button>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {featured.map((r, i) => (
              <Link key={r.id} to={`/restaurants/${r.id}`} className={`animate-slide-up stagger-${Math.min(i + 1, 4)}`}>
                <Card className="overflow-hidden card-premium group h-full">
                  <div className="h-48 overflow-hidden relative">
                    <img src={r.imageUrl} alt={r.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" loading="lazy" />
                    <div className="absolute inset-0 bg-gradient-to-t from-foreground/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                    <span className="absolute top-3 right-3 flex items-center gap-1 text-sm bg-card/90 backdrop-blur-sm px-2.5 py-1 rounded-full font-semibold shadow-sm">
                      <Star className="h-3.5 w-3.5 fill-secondary text-secondary" /> {r.rating}
                    </span>
                  </div>
                  <CardContent className="p-5">
                    <h3 className="font-display font-bold text-lg mb-0.5">{r.name}</h3>
                    <p className="text-sm text-muted-foreground mb-3">{r.cuisine} • {r.description}</p>
                    <div className="flex items-center gap-4 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1.5"><Clock className="h-3.5 w-3.5" /> {r.deliveryTime}</span>
                      <span className="flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5" /> {r.priceRange}</span>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
          <div className="text-center mt-8 md:hidden">
            <Button variant="outline" asChild><Link to="/restaurants">View All Restaurants</Link></Button>
          </div>
        </div>
      </section>

      {/* Why choose us */}
      <section className="py-20 bg-card border-y">
        <div className="container">
          <div className="text-center mb-14">
            <p className="text-sm font-semibold text-primary uppercase tracking-wider mb-2">Why FoodDash</p>
            <h2 className="font-display text-3xl md:text-4xl font-extrabold">Built for Speed & Quality</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            {[
              { icon: Zap, title: "Lightning Fast", desc: "Average delivery time of 15 minutes from order to doorstep" },
              { icon: Shield, title: "Safe & Secure", desc: "Your payments and personal data are protected with industry-standard encryption" },
              { icon: Star, title: "Top Rated", desc: "Only the best restaurants with 4+ star ratings make it to our platform" },
            ].map((item, i) => (
              <div key={i} className="card-premium rounded-2xl p-6 bg-card text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary mx-auto mb-4">
                  <item.icon className="h-6 w-6" />
                </div>
                <h3 className="font-display font-bold mb-2">{item.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20">
        <div className="container">
          <div className="rounded-3xl p-10 md:p-16 text-center relative overflow-hidden" style={{ background: "var(--gradient-primary)" }}>
            <h2 className="font-display text-3xl md:text-4xl font-extrabold text-white mb-4">Ready to Order?</h2>
            <p className="text-white/80 text-lg max-w-md mx-auto mb-8">Join thousands of happy customers and get your favorite food delivered in minutes.</p>
            <Button size="lg" variant="secondary" asChild className="rounded-xl px-8 h-12 text-base font-bold">
              <Link to="/restaurants">Get Started <ArrowRight className="ml-2 h-4 w-4" /></Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      {/*<footer className="border-t py-10 bg-card">
        <div className="container">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-lg gradient-btn flex items-center justify-center shadow-none hover:scale-100">
                <UtensilsCrossed className="h-4 w-4 text-white" />
              </div>
              <span className="font-display font-extrabold">FoodDash</span>
            </div>
            <p className="text-sm text-muted-foreground">© 2026 FoodDash.</p>
          </div>
        </div>
      </footer>*/}
    </main>
  );
};

export default Index;
