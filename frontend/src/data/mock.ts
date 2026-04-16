import { Restaurant, MenuItem, Order, User } from "@/types";

export const mockRestaurants: Restaurant[] = [
  {
    id: 1, name: "Spice Garden", description: "Authentic Indian cuisine with a modern twist",
    cuisine: "Indian", address: "123 MG Road, Bangalore", phone: "9876543210",
    rating: 4.5, imageUrl: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=600",
    isActive: true, ownerId: 2, deliveryTime: "30-40 min", priceRange: "$$",
  },
  {
    id: 2, name: "Pizza Paradise", description: "Wood-fired pizzas and Italian favorites",
    cuisine: "Italian", address: "45 Brigade Road, Bangalore", phone: "9876543211",
    rating: 4.3, imageUrl: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=600",
    isActive: true, ownerId: 3, deliveryTime: "25-35 min", priceRange: "$",
  },
  {
    id: 3, name: "Dragon Wok", description: "Sizzling Chinese and Thai dishes",
    cuisine: "Chinese", address: "78 Koramangala, Bangalore", phone: "9876543212",
    rating: 4.1, imageUrl: "https://images.unsplash.com/photo-1552566626-52f8b828add9?w=600",
    isActive: true, ownerId: 4, deliveryTime: "35-45 min", priceRange: "$$",
  },
  {
    id: 4, name: "Burger Barn", description: "Gourmet burgers and crispy fries",
    cuisine: "American", address: "12 Indiranagar, Bangalore", phone: "9876543213",
    rating: 4.6, imageUrl: "https://images.unsplash.com/photo-1466978913421-dad2ebd01d17?w=600",
    isActive: true, ownerId: 5, deliveryTime: "20-30 min", priceRange: "$",
  },
  {
    id: 5, name: "Sushi Zen", description: "Fresh Japanese sushi and ramen",
    cuisine: "Japanese", address: "90 Whitefield, Bangalore", phone: "9876543214",
    rating: 4.7, imageUrl: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=600",
    isActive: true, ownerId: 6, deliveryTime: "40-50 min", priceRange: "$$$",
  },
  {
    id: 6, name: "Taco Fiesta", description: "Vibrant Mexican street food",
    cuisine: "Mexican", address: "34 HSR Layout, Bangalore", phone: "9876543215",
    rating: 4.2, imageUrl: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=600",
    isActive: true, ownerId: 7, deliveryTime: "25-35 min", priceRange: "$",
  },
];

export const mockMenuItems: MenuItem[] = [
  // Spice Garden (Indian)
  { id: 1, name: "Butter Chicken", description: "Creamy tomato-based chicken curry", price: 320, category: "Main Course", imageUrl: "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=400", isAvailable: true, restaurantId: 1, isVeg: false },
  { id: 2, name: "Paneer Tikka", description: "Grilled cottage cheese with spices", price: 250, category: "Starters", imageUrl: "https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?w=400", isAvailable: true, restaurantId: 1, isVeg: true },
  { id: 3, name: "Biryani", description: "Fragrant basmati rice with spiced meat", price: 280, category: "Main Course", imageUrl: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=400", isAvailable: true, restaurantId: 1, isVeg: false },
  { id: 4, name: "Dal Makhani", description: "Slow-cooked black lentils in cream", price: 220, category: "Main Course", imageUrl: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=400", isAvailable: true, restaurantId: 1, isVeg: true },
  { id: 5, name: "Gulab Jamun", description: "Sweet milk dumplings in sugar syrup", price: 120, category: "Desserts", imageUrl: "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=400", isAvailable: true, restaurantId: 1, isVeg: true },
  // Pizza Paradise (Italian)
  { id: 6, name: "Margherita Pizza", description: "Classic tomato, mozzarella, basil", price: 350, category: "Pizza", imageUrl: "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=400", isAvailable: true, restaurantId: 2, isVeg: true },
  { id: 7, name: "Pepperoni Pizza", description: "Loaded pepperoni with cheese", price: 420, category: "Pizza", imageUrl: "https://images.unsplash.com/photo-1628840042765-356cda07504e?w=400", isAvailable: true, restaurantId: 2, isVeg: false },
  { id: 8, name: "Garlic Bread", description: "Buttery garlic bread with herbs", price: 150, category: "Sides", imageUrl: "https://images.unsplash.com/photo-1573140247632-f8fd74997d5c?w=400", isAvailable: true, restaurantId: 2, isVeg: true },
  // Dragon Wok (Chinese)
  { id: 9, name: "Hakka Noodles", description: "Stir-fried noodles with vegetables", price: 200, category: "Main Course", imageUrl: "https://images.unsplash.com/photo-1612929633738-8fe44f7ec841?w=400", isAvailable: true, restaurantId: 3, isVeg: true },
  { id: 10, name: "Manchurian", description: "Indo-Chinese vegetable manchurian", price: 220, category: "Starters", imageUrl: "https://images.unsplash.com/photo-1645696301019-35adcc18cff6?w=400", isAvailable: true, restaurantId: 3, isVeg: true },
  // Burger Barn (American)
  { id: 11, name: "Classic Burger", description: "Juicy beef patty with fresh toppings", price: 280, category: "Burgers", imageUrl: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400", isAvailable: true, restaurantId: 4, isVeg: false },
  { id: 12, name: "Cheese Fries", description: "Crispy fries with melted cheese", price: 180, category: "Sides", imageUrl: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=400", isAvailable: true, restaurantId: 4, isVeg: true },
];

export const mockOrders: Order[] = [
  {
    id: 1001, customerId: 1, customerName: "John Customer", restaurantId: 1, restaurantName: "Spice Garden",
    deliveryPartnerId: 8, deliveryPartnerName: "Mike Delivery",
    items: [{ id: 1, menuItemId: 1, menuItemName: "Butter Chicken", quantity: 2, price: 320 }, { id: 2, menuItemId: 2, menuItemName: "Paneer Tikka", quantity: 1, price: 250 }],
    totalAmount: 890, status: "PREPARING", paymentStatus: "COMPLETED", deliveryAddress: "456 Customer St, Bangalore",
    createdAt: "2026-02-25T10:30:00", updatedAt: "2026-02-25T10:45:00",
  },
  {
    id: 1002, customerId: 1, customerName: "John Customer", restaurantId: 2, restaurantName: "Pizza Paradise",
    items: [{ id: 3, menuItemId: 6, menuItemName: "Margherita Pizza", quantity: 1, price: 350 }],
    totalAmount: 350, status: "DELIVERED", paymentStatus: "COMPLETED", deliveryAddress: "456 Customer St, Bangalore",
    createdAt: "2026-02-24T18:00:00", updatedAt: "2026-02-24T19:15:00",
  },
  {
    id: 1003, customerId: 10, customerName: "Alice Smith", restaurantId: 1, restaurantName: "Spice Garden",
    items: [{ id: 4, menuItemId: 3, menuItemName: "Biryani", quantity: 3, price: 280 }],
    totalAmount: 840, status: "PENDING", paymentStatus: "PENDING", deliveryAddress: "789 Oak Ave, Bangalore",
    createdAt: "2026-02-25T12:00:00", updatedAt: "2026-02-25T12:00:00",
  },
  {
    id: 1004, customerId: 1, customerName: "John Customer", restaurantId: 4, restaurantName: "Burger Barn",
    deliveryPartnerId: 8, deliveryPartnerName: "Rahul Singh",
    items: [{ id: 5, menuItemId: 11, menuItemName: "Classic Burger", quantity: 2, price: 280 }, { id: 6, menuItemId: 12, menuItemName: "Cheese Fries", quantity: 1, price: 180 }],
    totalAmount: 740, status: "OUT_FOR_DELIVERY", paymentStatus: "COMPLETED", deliveryAddress: "456 Customer St, Bangalore",
    createdAt: "2026-03-02T13:00:00", updatedAt: "2026-03-02T13:25:00",
  },
];

export const mockUsers: User[] = [
  { id: 1, name: "John Customer", email: "customer@test.com", phone: "9876543210", role: "CUSTOMER", address: "456 Customer St", createdAt: "2026-01-01" },
  { id: 2, name: "Raj Owner", email: "owner@test.com", phone: "9876543211", role: "RESTAURANT_OWNER", createdAt: "2026-01-01" },
  { id: 8, name: "Mike Delivery", email: "delivery@test.com", phone: "9876543212", role: "DELIVERY_PARTNER", createdAt: "2026-01-01" },
  { id: 99, name: "Admin User", email: "admin@test.com", phone: "9876543213", role: "ADMIN", createdAt: "2026-01-01" },
];
