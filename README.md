# Hotel Booking Platform (.NET 10 Microservices + React)

A full-stack Hotel Booking & Management platform built with **ASP.NET Core (.NET 10)**, **SQL Server**, **Redis**, and **React + TypeScript**.

## Microservices Architecture (Current Progress)
- **`Auth.API`** (`http://localhost:5196/swagger`) — User Registration & Login, BCrypt password hashing, and JWT generation (`Guest` / `Admin` roles) backed by `HotelAuthDb`.
- **`Catalog.API`** (`http://localhost:5128/swagger`) — Room CRUD, DTO validation, Redis Cache-Aside pattern with invalidation, and stateless JWT + `[Authorize(Roles = "Admin")]` protection backed by `HotelCatalogDb`.
- **CI/CD:** Automated `.NET 10` build & test pipeline via GitHub Actions (`.github/workflows/dotnet-ci.yml`).

## Tech Stack
- **Backend:** ASP.NET Core Web API (.NET 10), Entity Framework Core, JWT Bearer Auth
- **Database & Cache:** SQL Server 2022 (Docker), Redis 7 (Docker)
- **Frontend (Upcoming):** React, TypeScript, TanStack Query, Tailwind CSS

## Local Setup
1. Start SQL Server & Redis containers:
   ```bash
   docker compose up -d
   ```
2. Apply EF Core Migrations:
   ```bash
   dotnet ef database update --project src/Services/Auth/Auth.API
   dotnet ef database update --project src/Services/Catalog/Catalog.API
   ```
3. Run Services (in separate terminals):
   ```bash
   dotnet watch --project src/Services/Auth/Auth.API
   dotnet watch --project src/Services/Catalog/Catalog.API
   ```
