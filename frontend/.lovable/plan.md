# 🍔 Food Delivery System — React Frontend

A complete, polished React frontend for an Online Food Delivery System with 4 role-based dashboards, designed to connect to your Spring Boot backend API.

---

## 🎨 Design & Style

- Modern, clean UI inspired by Swiggy/Zomato
- Red/yellow/white primary color scheme (food-oriented)
- Tailwind CSS with shadcn/ui components
- Fully responsive (mobile + desktop)
- Loading states, error handling, and toast notifications throughout

---

## 🔐 Phase 1: Authentication & Routing

- **Login page** with email/password and role selection
- **Register page** for Customer, Restaurant Owner, and Delivery Partner
- **JWT token storage** in localStorage
- **Protected routes** — redirect unauthenticated users to login
- **Role-based routing** — each role sees only their dashboard
- **Axios API service layer** with JWT interceptor (ready to connect to Spring Boot)

---

## 🏠 Phase 2: Public Pages

- **Home/Landing page** — hero section, how it works, featured restaurants
- **Restaurant listing page** — search, filter by cuisine, grid/list view
- **Restaurant detail / Menu page** — food items with images, prices, "Add to Cart" button
- **About & Contact pages**

---

## 🛒 Phase 3: Customer Dashboard

- **Cart page** — view items, update quantities, remove items, total price calculation
- **Checkout / Payment page** — order summary, simulated payment form (Stripe-style UI)
- **My Orders page** — order history with status badges (Pending → Confirmed → Preparing → Out for Delivery → Delivered)
- **Order Tracking page** — visual progress stepper showing current order status
- **Profile page** — view/edit customer details

---

## 🍽 Phase 4: Restaurant Owner Dashboard

- **Dashboard overview** — incoming orders count, revenue summary
- **Menu Management** — add/edit/delete food items with name, price, category, image, availability toggle
- **Incoming Orders** — list of orders with Accept/Reject buttons
- **Order Status Updates** — mark orders as Preparing / Ready

---

## 🚗 Phase 5: Delivery Partner Dashboard

- **Assigned Orders** — list of orders to deliver with pickup & delivery addresses
- **Update Delivery Status** — Picked Up → Out for Delivery → Delivered
- **Delivery History** — past deliveries log
- **Earnings overview**

---

## 🛡 Phase 6: Admin Dashboard

- **Analytics Dashboard** — cards showing total users, restaurants, orders, revenue (using Recharts)
- **Users Management** — table with all users, filter by role
- **Restaurants Management** — view/add/edit/delete restaurants
- **Orders Management** — all orders table with status filter and status update capability
- **Payments overview** — payment status tracking (Pending, Completed, Failed)

---

## 🔌 Phase 7: API Service Layer

- Centralized API service files organized by module (auth, restaurants, menu, cart, orders, payments, users)
- All API calls use Axios with base URL configuration (point to your Spring Boot server)
- JWT interceptor auto-attaches token to requests
- Mock data fallback so the frontend works standalone for demo/presentation purposes
- Request/response types matching your Spring Boot DTOs

---

## 📱 Key UX Features

- Responsive navigation — sidebar for dashboards, top navbar for public pages
- Role-based nav menu items
- Search and filter on restaurant/menu pages
- Toast notifications for actions (order placed, status updated, etc.)
- Empty states and loading skeletons
- Confirmation dialogs for destructive actions (delete menu item, cancel order)