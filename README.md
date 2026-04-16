# Food Dash 🍔

A full-stack food delivery platform built with Spring Boot and React.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | Java 17, Spring Boot 3.2, Spring Security, JPA/Hibernate |
| Database | MySQL 8 |
| Auth | JWT (JJWT) |
| Frontend | React 18, TypeScript, Vite |
| UI | Tailwind CSS, shadcn/ui (Radix UI) |
| State | React Context API |
| HTTP | Fetch API |

## Project Structure

```
food-dash/
├── backend/          # Spring Boot REST API
├── frontend/         # React + Vite SPA
└── README.md
```

## Setup & Running

### Prerequisites
- Java 17+
- Maven 3.8+
- MySQL 8+
- Node.js 18+

### Database
Create a MySQL user (or update `backend/src/main/resources/application.properties`):
```sql
CREATE USER 'foodapp'@'localhost' IDENTIFIED BY 'foodapp123';
GRANT ALL PRIVILEGES ON food_delivery_db.* TO 'foodapp'@'localhost';
```

### Backend
```bash
cd backend
mvn spring-boot:run
```
Runs on: http://localhost:8080  
Swagger UI: http://localhost:8080/swagger-ui.html

### Frontend
```bash
cd frontend
npm install
npm run dev
```
Runs on: http://localhost:5173

## User Roles

| Role | Access |
|------|--------|
| CUSTOMER | Browse restaurants, cart, orders, checkout |
| RESTAURANT_OWNER | Manage menu, view & update orders |
| DELIVERY_PARTNER | View & update assigned deliveries |
| ADMIN | Full platform management |

## Demo Accounts (seeded on first run)

| Role | Email | Password |
|------|-------|----------|
| Customer | customer@test.com | password |
| Owner | owner@test.com | password |
| Delivery | delivery@test.com | password |
| Admin | admin@test.com | password |
