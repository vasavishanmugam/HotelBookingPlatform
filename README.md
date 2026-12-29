<!-- Improved compatibility of back to top link: See: https://github.com/othneildrew/Best-README-Template/pull/73 -->
<a id="readme-top"></a>

<!-- PROJECT SHIELDS -->
<div align="center">

[![.NET CI][dotnet-ci-shield]][dotnet-ci-url]
[![Frontend CI][frontend-ci-shield]][frontend-ci-url]
[forks-shield]: https://img.shields.io/github/forks/vasavishanmugam/HotelBookingPlatform?style=for-the-badge
[stars-shield]: https://img.shields.io/github/stars/vasavishanmugam/HotelBookingPlatform?style=for-the-badge
[issues-shield]: https://img.shields.io/github/issues/vasavishanmugam/HotelBookingPlatform?style=for-the-badge
[license-shield]: https://img.shields.io/github/license/vasavishanmugam/HotelBookingPlatform?style=for-the-badge

</div>

<!-- PROJECT LOGO / HEADER -->
<br />
<div align="center">
  <h1 align="center">HotelBookingPlatform</h1>

  <p align="center">
    An event-driven, full-stack hotel booking & management microservices platform built with <strong>.NET 10</strong>, <strong>YARP</strong>, <strong>React + TypeScript</strong>, <strong>SignalR</strong>, <strong>Redis</strong>, <strong>RabbitMQ</strong>, and <strong>Docker</strong>.
    <br />
    <a href="#getting-started"><strong>Explore the docs »</strong></a>
    <br />
    <br />
    <a href="#architecture">View Architecture</a>
    &middot;
    <a href="https://github.com/vasavishanmugam/HotelBookingPlatform/issues/new?labels=bug">Report Bug</a>
    &middot;
    <a href="https://github.com/vasavishanmugam/HotelBookingPlatform/issues/new?labels=enhancement">Request Feature</a>
  </p>
</div>

<!-- TABLE OF CONTENTS -->
<details>
  <summary>Table of Contents</summary>
  <ol>
    <li>
      <a href="#about-the-project">About The Project</a>
      <ul>
        <li><a href="#architecture">Architecture</a></li>
        <li><a href="#built-with">Built With</a></li>
      </ul>
    </li>
    <li>
      <a href="#getting-started">Getting Started</a>
      <ul>
        <li><a href="#prerequisites">Prerequisites</a></li>
        <li><a href="#installation">Installation</a></li>
      </ul>
    </li>
    <li><a href="#usage">Usage</a></li>
    <li><a href="#testing--ci">Testing & CI</a></li>
    <li><a href="#roadmap">Roadmap</a></li>
    <li><a href="#contributing">Contributing</a></li>
    <li><a href="#license">License</a></li>
    <li><a href="#contact">Contact</a></li>
    <li><a href="#acknowledgments">Acknowledgments</a></li>
  </ol>
</details>

<!-- ABOUT THE PROJECT -->
## About The Project

<!-- Optional: add your own screenshot at docs/screenshots/home.png and uncomment below -->
<!-- [![HotelBookingPlatform Screen Shot][product-screenshot]](https://github.com/vasavishanmugam/HotelBookingPlatform) -->

**HotelBookingPlatform** is a real-world hotel reservation and operations system built to demonstrate clean microservices architecture, concurrency safety, real-time web communication, and event-driven background processing.

Here's why it stands out:
* **True Microservices Isolation:** 4 independent ASP.NET Core (`.NET 10`) services (`Auth.API`, `Catalog.API`, `Booking.API`, `Notification.API`) with a dedicated Database-per-Service design behind a **YARP API Gateway**.
* **Zero Double-Bookings:** Overlap validation runs inside `IsolationLevel.Serializable` transactions paired with EF Core optimistic concurrency (`RowVersion` → `409 Conflict`).
* **Real-Time Everything:** **SignalR WebSockets** push instant room updates, live date availability, and kitchen order tracking to both Guest and Admin views.
* **Event-Driven Reliability:** **RabbitMQ + MassTransit 8** decouples booking/payment workflows from async notifications with retry policies and automatic dead-letter (`_error`) queues.
* **Fast & Secure by Default:** Redis Cache-Aside for room queries, distributed JWT logout revocation (`revoked:{token}`), BCrypt password hashing, FluentValidation, and HMAC-SHA256 webhook verification.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

### Architecture

```mermaid
flowchart LR
    UI["React + Vite + TS (Nginx)"]
    GW["ApiGateway (YARP Reverse Proxy)"]
    AUTH["Auth.API (.NET 10)"]
    CAT["Catalog.API (.NET 10)"]
    BOOK["Booking.API (.NET 10)"]
    NOTIF["Notification.API (Worker)"]

    SQL_A[("SQL Server: HotelAuthDb")]
    SQL_C[("SQL Server: HotelCatalogDb")]
    SQL_B[("SQL Server: HotelBookingDb")]
    REDIS[("Redis: Cache & JWT Blacklist")]
    RMQ[("RabbitMQ (MassTransit 8)")]

    UI -->|"REST + SignalR (WebSockets)"| GW
    GW -->|"/api/auth/*"| AUTH
    GW -->|"/api/rooms/* & /hubs/rooms"| CAT
    GW -->|"/api/bookings/*, /api/payments/* & /hubs/room-service"| BOOK

    BOOK -->|"IHttpClientFactory (Typed Client)"| CAT

    AUTH --> SQL_A
    CAT --> SQL_C
    BOOK --> SQL_B

    AUTH --> REDIS
    CAT --> REDIS
    BOOK --> REDIS

    BOOK -->|"Publish Events"| RMQ
    RMQ -->|"Consume + Retry / DLQ"| NOTIF
```

<p align="right">(<a href="#readme-top">back to top</a>)</p>

### Built With

* [![.NET 10][DotNet.badge]][DotNet-url]
* [![React][React.badge]][React-url]
* [![TypeScript][TypeScript.badge]][TypeScript-url]
* [![Vite][Vite.badge]][Vite-url]
* [![Tailwind CSS][Tailwind.badge]][Tailwind-url]
* [![TanStack Query][TanStack.badge]][TanStack-url]
* [![Microsoft SQL Server][SqlServer.badge]][SqlServer-url]
* [![Redis][Redis.badge]][Redis-url]
* [![RabbitMQ][RabbitMQ.badge]][RabbitMQ-url]
* [![Docker][Docker.badge]][Docker-url]
* [![Nginx][Nginx.badge]][Nginx-url]
* [![GitHub Actions][GHA.badge]][GHA-url]

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<!-- GETTING STARTED -->
## Getting Started

To get a local copy of the entire 9-container platform up and running, follow these simple steps.

### Prerequisites

* **Docker Desktop** (recommended for one-command startup)
  ```sh
  docker --version
  docker compose version
  ```
* Optional (for local IDE debugging without containers):
  * [.NET 10 SDK](https://dotnet.microsoft.com/download/dotnet/10.0)
  * [Node.js 22 LTS](https://nodejs.org/)

### Installation

1. Clone the repository
   ```sh
   git clone [https://github.com/vasavishanmugam/HotelBookingPlatform.git](https://github.com/vasavishanmugam/HotelBookingPlatform.git)
   cd HotelBookingPlatform
   ```

2. Build and start all 9 services (`sqlserver`, `redis`, `rabbitmq`, `auth-api`, `catalog-api`, `booking-api`, `notification-api`, `apigateway`, `frontend`)
   ```sh
   docker compose up --build -d
   ```

3. Confirm every container is healthy
   ```sh
   docker compose ps
   ```

4. Apply Entity Framework Core migrations (first-time local DB setup)
   ```sh
   dotnet ef database update --project src/Services/Auth/Auth.API/Auth.API.csproj
   dotnet ef database update --project src/Services/Catalog/Catalog.API/Catalog.API.csproj
   dotnet ef database update --project src/Services/Booking/Booking.API/Booking.API.csproj
   ```

5. Stop containers anytime (your `sqlserver_data` volume is preserved)
   ```sh
   docker compose stop
   ```

> **Security Tip:** Never commit real secrets or production credentials to source control. Supply them via environment variables (ASP.NET Core automatically maps `__` to `:`, e.g., `ConnectionStrings__Redis`, `RabbitMQ__Url`, `JwtSettings__Key`).

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<!-- USAGE EXAMPLES -->
## Usage

Once Docker Compose is running, explore the platform locally:

| Service / UI | Local URL |
| :--- | :--- |
| **React Frontend (Nginx)** | `http://localhost:5173` |
| **API Gateway Health** | `http://localhost:5000/health` |
| **RabbitMQ Management UI** | `http://localhost:15672` (`guest` / `guest`) |
| **Auth.API Swagger** *(Dev only)* | `http://localhost:5196/swagger` |
| **Catalog.API Swagger** *(Dev only)* | `http://localhost:5128/swagger` |
| **Booking.API Swagger** *(Dev only)* | `http://localhost:5019/swagger` |

### Core Workflows
* **Guest Flow:** Register → Browse `/rooms` with filters & live date availability → Book a room → Complete Sandbox Payment (UPI/Card) → Order Room Service → Track live kitchen status & itemized bill on `/my-bookings`.
* **Admin Flow:** Sign in with an `Admin` account → Manage Rooms CRUD on `/admin` → View live Guest Bookings & payment badges → Update Room Service order statuses (`Pending` → `Preparing` → `Delivered`) in real time via SignalR.
* **Messaging Flow:** Completing a payment or placing a room service order publishes domain events (`Hotel.Contracts`) to RabbitMQ; `Notification.API` consumes them asynchronously with retry and `_error` DLQ safety.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<!-- TESTING & CI -->
## Testing & CI

Run backend unit tests (`xUnit` + `Moq` + `EF Core InMemory`):
```sh
dotnet test HotelBookingPlatform.slnx
```

Run frontend linting & production bundle build:
```sh
cd frontend && npm run lint && npm run build
```

Both checks run automatically on pull requests to `main`:
* **`.NET CI`** — `dotnet restore` → `dotnet build` → `dotnet test`
* **`Frontend CI`** — path-filtered to `frontend/**` (`npm ci` → `npm run lint` → `npm run build`)

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<!-- ROADMAP -->
## Roadmap

- [x] Database-per-Service microservices (`Auth.API`, `Catalog.API`, `Booking.API`, `Notification.API`)
- [x] YARP API Gateway, CORS, Health Checks & `ProblemDetails` middleware
- [x] Concurrency control (`Serializable` transactions + `RowVersion`), FluentValidation & xUnit/Moq tests
- [x] Redis Cache-Aside & distributed JWT logout blacklist
- [x] React + TypeScript + Tailwind CSS v4 + TanStack Query frontend
- [x] Real-time SignalR hubs (`RoomHub`, `RoomServiceHub`)
- [x] Admin Dashboard (Rooms CRUD, live Guest Bookings panel, live Kitchen panel)
- [x] RabbitMQ + MassTransit 8 async consumers with retry & `_error` DLQ
- [x] Multi-stage Dockerfiles & 9-container `docker-compose.yml`
- [ ] v2 Enhancements
    - [ ] Transactional Outbox Pattern & idempotent consumers
    - [ ] Refresh Token rotation
    - [ ] OpenTelemetry & Serilog structured observability
    - [ ] Payment gateway integration (Razorpay Test Mode)

See the [open issues](https://github.com/vasavishanmugam/HotelBookingPlatform/issues) for a full list of proposed features and known issues.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<!-- CONTRIBUTING -->
## Contributing

Contributions are what make the open source community such an amazing place to learn, inspire, and create. Any contributions you make are **greatly appreciated**.

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'feat: add AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

Don't forget to give the project a star! Thanks again!

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<!-- LICENSE -->
MIT License

Copyright (c) 2026 Vasavi Shanmugam

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

<!-- CONTACT -->
## Contact

**Vasavi Shanmugam** — [GitHub @vasavishanmugam](https://github.com/vasavishanmugam)

Project Link: [https://github.com/vasavishanmugam/HotelBookingPlatform](https://github.com/vasavishanmugam/HotelBookingPlatform)

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<!-- ACKNOWLEDGMENTS -->
## Acknowledgments

* [Best-README-Template](https://github.com/othneildrew/Best-README-Template)
* [YARP (Yet Another Reverse Proxy)](https://microsoft.github.io/reverse-proxy/)
* [MassTransit](https://masstransit.io/)
* [TanStack Query](https://tanstack.com/query)
* [Shields.io](https://shields.io)
* [Lucide Icons](https://lucide.dev)

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<!-- MARKDOWN LINKS & IMAGES -->
<!-- https://www.markdownguide.org/basic-syntax/#reference-style-links -->
[dotnet-ci-shield]: https://img.shields.io/github/actions/workflow/status/vasavishanmugam/HotelBookingPlatform/dotnet-ci.yml?branch=main&style=for-the-badge&label=.NET%20CI
[dotnet-ci-url]: https://github.com/vasavishanmugam/HotelBookingPlatform/actions/workflows/dotnet-ci.yml
[frontend-ci-shield]: https://img.shields.io/github/actions/workflow/status/vasavishanmugam/HotelBookingPlatform/frontend-ci.yml?branch=main&style=for-the-badge&label=Frontend%20CI
[frontend-ci-url]: https://github.com/vasavishanmugam/HotelBookingPlatform/actions/workflows/frontend-ci.yml
[forks-shield]: https://img.shields.io/github/forks/vasavishanmugam/HotelBookingPlatform.svg?style=for-the-badge
[forks-url]: https://github.com/vasavishanmugam/HotelBookingPlatform/network/members
[stars-shield]: https://img.shields.io/github/stars/vasavishanmugam/HotelBookingPlatform.svg?style=for-the-badge
[stars-url]: https://github.com/vasavishanmugam/HotelBookingPlatform/stargazers
[issues-shield]: https://img.shields.io/github/issues/vasavishanmugam/HotelBookingPlatform.svg?style=for-the-badge
[issues-url]: https://github.com/vasavishanmugam/HotelBookingPlatform/issues
[license-shield]: https://img.shields.io/github/license/vasavishanmugam/HotelBookingPlatform.svg?style=for-the-badge
[license-url]: https://github.com/vasavishanmugam/HotelBookingPlatform/blob/main/LICENSE

[DotNet.badge]: https://img.shields.io/badge/.NET_10-512BD4?style=for-the-badge&logo=dotnet&logoColor=white
[DotNet-url]: https://dotnet.microsoft.com/
[React.badge]: https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB
[React-url]: https://react.dev/
[TypeScript.badge]: https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white
[TypeScript-url]: https://www.typescriptlang.org/
[Vite.badge]: https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white
[Vite-url]: https://vite.dev/
[Tailwind.badge]: https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white
[Tailwind-url]: https://tailwindcss.com/
[TanStack.badge]: https://img.shields.io/badge/TanStack_Query-FF4154?style=for-the-badge&logo=reactquery&logoColor=white
[TanStack-url]: https://tanstack.com/query
[SqlServer.badge]: https://img.shields.io/badge/SQL_Server-CC2927?style=for-the-badge&logo=microsoftsqlserver&logoColor=white
[SqlServer-url]: https://www.microsoft.com/sql-server
[Redis.badge]: https://img.shields.io/badge/Redis-DC382D?style=for-the-badge&logo=redis&logoColor=white
[Redis-url]: https://redis.io/
[RabbitMQ.badge]: https://img.shields.io/badge/RabbitMQ-FF6600?style=for-the-badge&logo=rabbitmq&logoColor=white
[RabbitMQ-url]: https://www.rabbitmq.com/
[Docker.badge]: https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white
[Docker-url]: https://www.docker.com/
[Nginx.badge]: https://img.shields.io/badge/Nginx-009639?style=for-the-badge&logo=nginx&logoColor=white
[Nginx-url]: https://nginx.org/
[GHA.badge]: https://img.shields.io/badge/GitHub_Actions-2088FF?style=for-the-badge&logo=githubactions&logoColor=white
[GHA-url]: https://github.com/features/actions
