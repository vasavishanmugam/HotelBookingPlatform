# Hotel Booking & Management Platform

A full-stack **Hotel Booking & Management System** built with **ASP.NET Core (.NET 10) Microservices**, **YARP API Gateway**, **SQL Server** (Database-per-Service), **Redis**, and **React + TypeScript + Tailwind CSS**.

> **Current Progress:** Day 21 / 45 Completed (Backend Microservices + Core React Frontend + Admin Dashboard + Sandbox Payments)

---

## Architecture Overview

```text
React + TypeScript (Vite :5173)
            │
            ▼
  YARP API Gateway (:5000)  [CORS + /health]
      ├── /api/auth/*      ──► Auth.API    (:5196) ──► HotelAuthDb (SQL Server)
      ├── /api/rooms/*     ──► Catalog.API (:5128) ──► HotelCatalogDb (SQL Server) + Redis
      ├── /api/bookings/*  ──► Booking.API (:5019) ──► HotelBookingDb (SQL Server)
      └── /api/payments/*  ──► Booking.API (:5019)
```

---

## Tech Stack

### Backend (.NET 10)
- **Microservices:** `Auth.API`, `Catalog.API`, `Booking.API`
- **API Gateway:** YARP (`Yarp.ReverseProxy`) with config-driven CORS & `/health` probes
- **Database:** SQL Server 2022 (Database-per-Service with EF Core migrations)
- **Caching & Sessions:** Redis 7 (Cache-Aside + Cache Invalidation + JWT Auto-Logout Blacklist)
- **Security:** BCrypt password hashing, Stateless JWT Bearer + RBAC (`Admin` / `Guest`), HMAC-SHA256 payment webhook verification
- **Validation & Errors:** FluentValidation (`ValidationProblemDetails`), Global Exception Middleware (`ProblemDetails`)
- **Concurrency:** `IsolationLevel.Serializable` SQL transactions (double-booking prevention) + `[Timestamp] RowVersion` (optimistic concurrency)
- **Inter-Service Communication:** `IHttpClientFactory` Typed Client (`Booking.API` → `Catalog.API`)
- **Testing & CI:** xUnit + Moq + EF Core InMemory running automatically in **GitHub Actions CI**

### Frontend
- **Core:** React + Vite + TypeScript + Tailwind CSS v4
- **Routing & Auth:** React Router DOM, `AuthContext`, `ProtectedRoute` (Role-Based Access Control)
- **Data Fetching:** Axios Interceptors (auto-attach JWT, global `401` logout redirect) + TanStack Query (caching, mutations, cache invalidation)
- **Icons:** Lucide React

---

## Completed Features (Days 1–21)

- [x] **Catalog.API:** Full CRUD, DTOs, `AsNoTracking()`, Redis Cache-Aside (`all_rooms`), Search/Filter/Sort & `IQueryable` Pagination, `RowVersion` optimistic concurrency, FluentValidation
- [x] **Auth.API:** User registration & login (BCrypt), JWT generation with `Name`, `Email`, `Role`, short-lived expiry, Redis token revocation (`POST /api/auth/logout`)
- [x] **Booking.API:** Date-overlap prevention inside `Serializable` transaction, server-side pricing via `CatalogClient`, soft cancellation with payment status sync (`Cancelled` / `Refund Pending`)
- [x] **Room Service & Auto-Billing:** Order food/services (`POST /api/bookings/{id}/room-service`), automatic `TotalPrice` updates, `PaymentStatus` reset on new unpaid charges, itemized bill (`GET /api/bookings/{id}/bill`)
- [x] **Payments (Sandbox):** `POST /api/payments/create-order`, HMAC-SHA256 `POST /api/payments/webhook` (idempotent), and secure `POST /api/payments/sandbox-confirm`
- [x] **YARP API Gateway:** Unified entry point (`http://localhost:5000`), CORS whitelisting (`http://localhost:5173`), `/health` endpoints across all services
- [x] **Automated Tests & CI:** `Booking.API.Tests` (service + validator) & `Catalog.API.Tests` (Redis Cache HIT/MISS) in GitHub Actions
- [x] **React Frontend:**
  - Home, Login, Register, Protected Routes, and Navbar (Avatar initial, Name, Role badge, Logout)
  - Rooms catalog with Type, Min/Max Price, Sort, Availability filters & Pagination
  - Booking Modal (auto Check-Out = Check-In + 1 day, live estimate)
  - My Bookings page with Cancel, Room Service ordering, Itemized Bill & Sandbox UPI/Card Payment Modal
  - Admin Dashboard (`/admin`) with KPI cards and Create/Edit/Delete Room management

---

## Local Setup & Running

### Prerequisites
- [.NET 10 SDK](https://dotnet.microsoft.com/download)
- [Node.js (LTS)](https://nodejs.org/)
- [Docker Desktop](https://docs.docker.com/desktop/setup/install/windows-install/)

### 1. Start SQL Server & Redis
```bash
docker compose up -d
```

### 2. Apply EF Core Migrations
```bash
dotnet ef database update --project src/Services/Catalog/Catalog.API/Catalog.API.csproj
dotnet ef database update --project src/Services/Auth/Auth.API/Auth.API.csproj
dotnet ef database update --project src/Services/Booking/Booking.API/Booking.API.csproj
```

### 3. Run Backend Services (Separate Terminals)
```bash
dotnet watch --project src/Services/Catalog/Catalog.API/Catalog.API.csproj
dotnet watch --project src/Services/Auth/Auth.API/Auth.API.csproj
dotnet watch --project src/Services/Booking/Booking.API/Booking.API.csproj
dotnet watch --project src/Gateway/ApiGateway/ApiGateway.csproj
```

### 4. Run React Frontend
```bash
cd frontend
npm install
npm run dev
```
Open **`http://localhost:5173`** in your browser.

### 5. Run Automated Tests
```bash
dotnet test
```

---

## Service Ports & Key Endpoints

| Service | Local URL | Health Check | Key Endpoints |
| :--- | :--- | :--- | :--- |
| **Frontend (React)** | `http://localhost:5173` | — | `/`, `/rooms`, `/my-bookings`, `/admin`, `/login`, `/register` |
| **API Gateway (YARP)** | `http://localhost:5000` | `/health` | Unified proxy for `/api/auth`, `/api/rooms`, `/api/bookings`, `/api/payments` |
| **Auth.API** | `http://localhost:5196/swagger` | `/health` | `POST /api/auth/register`, `login`, `logout` |
| **Catalog.API** | `http://localhost:5128/swagger` | `/health` | `GET /api/rooms`, `GET /api/rooms/search`, Admin `POST`/`PUT`/`DELETE` |
| **Booking.API** | `http://localhost:5019/swagger` | `/health` | `POST /api/bookings`, `GET /my`, `PATCH /{id}/cancel`, `POST /{id}/room-service`, `GET /{id}/bill`, `/api/payments/*` |

---

## Upcoming Roadmap (Days 22–45)
- **Days 22–25:** ASP.NET SignalR (WebSockets) real-time room availability & room service status updates
- **Days 26–30:** Frontend UI polish, toast notifications, responsive refinements & production build checks
- **Days 31–33:** RabbitMQ + MassTransit async messaging (Payment Webhook & Room Service billing sync)
- **Days 34–36:** Multi-stage `Dockerfile` per service + full `docker-compose.yml` (with Nginx for React)
- **Days 37–39:** Cloud deployment (Vercel + Azure/Render/Railway + Managed SQL & Redis)
- **Days 40–45:** Architecture diagram, deep code walkthrough & interview preparation
