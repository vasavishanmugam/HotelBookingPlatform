# Hotel Booking Platform (.NET 10 Microservices + React)

A full-stack Hotel Booking & Management platform built with **ASP.NET Core (.NET 10)**, **SQL Server**, **Redis**, and **React + TypeScript**.

## Architecture (Current Progress)
- **`Catalog.API`** (`http://localhost:5128/swagger`) — Room CRUD, DTO validation, and Redis Cache-Aside pattern (`HotelCatalogDb`).
- **`Auth.API`** (`http://localhost:5196/swagger`) — User Registration, Login, BCrypt password hashing, and JWT generation (`HotelAuthDb`).

## Local Setup
1. Start SQL Server & Redis via Docker:
   ```bash
   docker compose up -d
   ```
2. Apply EF Core Migrations:
   ```bash
   dotnet ef database update --project src/Services/Catalog/Catalog.API
   dotnet ef database update --project src/Services/Auth/Auth.API
   ```
3. Run Services:
   ```bash
   dotnet watch --project src/Services/Catalog/Catalog.API
   dotnet watch --project src/Services/Auth/Auth.API
   ```