# IADES — Indian Air Defence Educational Simulator

**IADES** is a full-stack interactive **Air Defence Command-and-Control (C2) & Strategic Warfare Simulation Platform** built to model radar coverage, BVR/SAM engagement kinematics, multi-layered Integrated Air Defence Systems (IADS), real-theater 100-level campaign operations, and regional airbase defense networks across South Asia.

> **Disclaimer**: This platform is built strictly for **educational, analytical, and visualization purposes**. All radar equations, interception probabilities, ranges, and system parameters are simplified unclassified approximations sourced from publicly available defense literature.

---

## Key Features

### 1. Tactical Engagement Simulator (`/simulation/new`)
- **Four Synchronized Operational Views**:
  - **DCS Tactical Map (`F10`)**: Interactive geodesic Leaflet battlespace featuring `Dark C2`, `Satellite`, and `Topo` base layers, selectable `Rmax` (maximum aerodynamic range), `Rne` (No-Escape Zone at 55% `Rmax`), and `Rmin` (minimum arming gate) rings, rotated aerodynamic SAM interceptor vectors with contrails, defended airbase markers, external `DCS WEAPON ENVELOPES` legend, and full-screen Portal `MAXIMIZE` / `ESC` expansion.
  - **3D Arena (`F2`)**: Real-time Three.js / React Three Fiber spatial battlefield (`Simulation3DView`) rendering 3D SAM launchers, phased-array radars, stealth & multirole aircraft, cruise missiles, ballistic trajectories, and hypersonic glide vehicles.
  - **Cockpit BVR (`F1`)**: Fighter cockpit Multi-Function Display (`DCSCockpitBVRView`) with `RADAR`, `RWR`, and `WEAPONS` MFD pages, scalable radar scope (`160 km` default), and `CHAFF` / `FLARE` countermeasure dispensing.
  - **2D Canvas**: Lightweight high-contrast 2D vector radar & salvo plotter (`EquipmentRenderer2D`).
- **Doctrine & Salvo Control**:
  - Weapons control states (`SAFE`, `HOLD`, `AUTO-FIRE`), 3D slant-range & altitude Weapon Engagement Zone (WEZ) verification, and automated staggered interceptor launches (2–3 interceptors fired ~1 second apart on unengaged threats to maximize kill probability).
  - Live **Equipment Inspector** drawer for inspecting radar envelopes, PK metrics, kinematics, and system compositions mid-engagement.

### 2. Campaign Ops — 100 Real-Theater Levels (`/campaign`)
- **100 Escalating Levels across 10 Regional Chapters**:
  1. *Western Frontier — Punjab Shield* (`WAC-NORTH`)
  2. *Thar Desert & Sindhu Corridor* (`SWAC-DESERT`)
  3. *Kashmir Valley & Pir Panjal Wall* (`J&K-C2`)
  4. *Ladakh & Karakoram LAC Watch* (`LAC-WEST`)
  5. *Arabian Littoral & Coastal Assets* (`MARITIME-WEST`)
  6. *Heartland Capital Air Defence* (`NCR-CITADEL`)
  7. *Siliguri Corridor & Sikkim Shield* (`EAC-CHICKEN-NECK`)
  8. *Arunachal & Brahmaputra Ridge* (`EAC-EAST`)
  9. *Eastern Sea & Long-Range Ballistic Arc* (`TRI-SERVICE-ARC`)
  10. *National Two-Front Saturation Siege* (`HQ-IDS-ALL`)
- **Dual-Role Gameplay**: Command either side on real Leaflet coordinates (`CampaignRealMapView`):
  - **Defender**: Place radars, SAM batteries, and CIWS within mission budgets around real airbases to intercept multi-axis pincer waves.
  - **Attacker**: Launch strikes from real forward airbases using configurable flight profiles (`LOW_NOE`, `CRUISE`, `HIGH_LOFT`, `BALLISTIC`) to breach AI air defence grids.
- **Staged Progressive Unlock Tree & Star Ratings**:
  - Starts cleanly with Level 1 VSHORAD & subsonic UAVs/loitering munitions—no early ballistic/hypersonic bloat.
  - Tactical unlocks every **5 levels** (`5, 15, 25, ...`) and major milestone rewards every **10 cleared stages** (`Lv 11 -> Pantsir`, `Lv 21 -> Akash-NG`, `Lv 31 -> HQ-16B`, `Lv 41 -> Barak-8 / MRSAM`, `Lv 51 -> HQ-9P / IRIS-T SLX`, continuing up through `S-500` / `THAAD` at `Lv 91`, alongside matching offensive striker/missile milestones).
  - Includes both **Active** loadout views and a full **Roadmap** tech-tree view, plus `0.5★`–`5★` star ratings persisted locally.

### 3. Combat Lobby & 3D Hardened Hangar (`/`)
- Interactive **3D Hardened Aircraft Shelter (`HAS-07`)** bay (`GameLobbyHangar3D`) showcasing frontline allied and OPFOR units (`Rafale EH`, `Su-30MKI`, `Tejas`, `J-20`, `S-400`, `Arudhra`, `BrahMos`, `Heron`, `Ballistic`, `Hypersonic`) with orbital camera presets, tactical performance bars, and instant module launch cards.

### 4. Regional Military Airbases Explorer (`/map`)
- **115 Verified Military & Dual-Use Airbases** across South Asia (`India: 82`, `Pakistan: 21`, `China PLAAF: 12`) compiled in [`IndiaAirbasesData.ts`](apps/web/src/components/map/IndiaAirbasesData.ts) and [`OpenSourceTacticalFeed.ts`](apps/web/src/components/map/OpenSourceTacticalFeed.ts).
- Switch between **2D Interactive Leaflet (`GodsEyeLeafletMap`)**, **3D Globe (`StrategyMap3D`)**, and **2D Sector Vector (`StrategyMap2D`)** views.
- Includes `Satellite`, `Dark C2`, and `Street` tile modes, `Optical` / `NVG` / `FLIR` / `CRT` visual optics filters, country filtering, ICAOs/location search, stationed air-defence & squadron cards, and a point-to-point distance **Ruler**.

### 5. Unified Military Encyclopedia (`/encyclopedia`)
- Five integrated tabs (`Defenders`, `Attackers`, `Force Structure`, `Threats`, `Munitions`)—with legacy `/structure` and `/threats` routes redirecting seamlessly into the unified view.
- Catalogs **76 Air Defence Systems & Radars** and **142 Threat Platforms & Munitions** (`merged_defence_catalog.json` & `merged_threat_catalog.json`), complete with verified equipment photography (`equipmentImages.ts`), accurate country-of-origin narratives (`systemNarratives.ts`), RCS signatures, speed classes, altitude envelopes, warhead yields, and real operational ranges.

### 6. Multiplayer C2, Procurement, Scenarios, Analytics & Replay
- **Multiplayer C2 (`/multiplayer`)**: Real-time Socket.IO tactical rooms supporting room creation/joining, readiness sync, live battery/threat placement events, state synchronization, and in-room chat.
- **Procurement Center (`/procurement`)**: Defense budget & force procurement planner backed by the server procurement API.
- **Scenarios Workshop (`/scenarios`)**: Preset scenario browser & custom scenario configuration (`Operation Iron Shield`, `Hypersonic Saturation`, `Drone Swarm`, or custom setups).
- **Analytics (`/analytics`)**: Interactive Chart.js dashboards comparing interception rates, origin-nation distributions, simulation timelines, and cost efficiency.
- **Replay Vault (`/replay`)**: Post-action timeline playback of detection, lock-on, launch, and interception logs.
- **Authentication & Admin (`/login`, `/register`, `/admin`)**: JWT + NextAuth credential flows (`PLAYER` and `ADMIN` roles) and HQ administration dashboard.

---

## Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Monorepo & Tooling** | Turborepo (`^2.5.0`), npm Workspaces (`npm@11.13.0`), TypeScript (`^5.7.0`) |
| **Frontend (`apps/web`)** | Next.js `16.2.7`, React `19.2.4`, Tailwind CSS `v4`, Zustand `^5.0.14`, Framer Motion `^12.40.0` |
| **3D, Mapping & Charts** | Three.js `^0.184.0`, `@react-three/fiber` `^9.6.1`, `@react-three/drei` `^10.7.7`, Leaflet `^1.9.4`, `react-leaflet` `^5.0.0`, Chart.js `^4.5.1` |
| **Backend (`apps/server`)** | Node.js (`>=20.0.0`), Express `^4.21.0`, Socket.IO `^4.8.0`, Helmet, CORS, Express Rate Limit, Zod `^3.24.0` |
| **Database & Auth** | Prisma ORM `^6.8.0` (SQLite datasource by default; optional PostgreSQL + Redis via Docker), `jsonwebtoken`, `bcryptjs`, `next-auth` (`5.0.0-beta.31`) |
| **Shared Logic (`packages/shared`)** | Typed simulation formulas (`calculateDetectionProbability`, `calculateInterceptionProbability`, `calculateEngagementCost`, `calculateDetectionTime`, `calculateTimeToImpact`), constants & weather/RCS models |

---

## Repository Structure

```text
AD_Simulator/
├── apps/
│   ├── web/                        # Next.js 16 App Router dashboard & tactical UIs
│   │   ├── public/images/          # Verified military hardware photography & hangar textures
│   │   └── src/
│   │       ├── app/
│   │       │   ├── (auth)/         # /login, /register
│   │       │   └── (dashboard)/    # Combat Lobby (/), /simulation/new, /campaign, /map,
│   │       │                       # /encyclopedia, /multiplayer, /procurement, /analytics,
│   │       │                       # /scenarios, /replay, /admin
│   │       ├── components/
│   │       │   ├── campaign/       # Campaign100LevelsData.ts, CampaignRealMapView.tsx
│   │       │   ├── layout/         # Sidebar, Header, ToastContainer, TopProgressBar
│   │       │   ├── lobby/          # GameLobbyHangar3D.tsx, CombatLobbyData.ts
│   │       │   ├── map/            # GodsEyeLeafletMap, StrategyMap3D/2D, IndiaAirbasesData, Feed
│   │       │   └── simulation/     # DCSSimulationMapView, Simulation3DView, DCSCockpitBVRView,
│   │       │                       # EquipmentRenderer2D, TheaterMapPlanner, EquipmentInspector
│   │       ├── lib/                # REST API client & Socket.IO client helpers
│   │       └── stores/             # Zustand state stores (simulation, map, multiplayer, ui)
│   └── server/                     # Express + Socket.IO API server
│       ├── prisma/
│       │   ├── schema.prisma       # 13 Prisma models (User, AirDefenceSystem, Threat, Room, ...)
│       │   └── seed.ts             # Database seeder (systems, threats, scenarios, demo users)
│       └── src/
│           ├── config/             # Database connection helper
│           ├── middleware/         # JWT auth, Zod validation, centralized error handler
│           ├── routes/             # auth, systems, threats, simulations, scenarios, campaigns,
│           │                       # procurement, analytics, admin
│           └── services/           # AI commander/attacker/defender & simulation engine
├── packages/
│   └── shared/                     # @iades/shared physics formulas, constants & domain types
├── docker/
│   └── docker-compose.yml          # Optional PostgreSQL 16 + Redis 7 services
├── .env.example                    # Environment variable template
├── package.json                    # Root npm scripts & Turborepo workspace config
└── turbo.json                      # Turborepo task pipeline (build, dev, lint, test, clean)
```

---

## Getting Started

### 1. Prerequisites
- **Node.js**: `>= 20.0.0`
- **npm**: `>= 10` (configured with `npm@11.13.0`)

### 2. Installation
Navigate to the `AD_Simulator` directory and install all monorepo workspace dependencies:

```bash
cd AD_Simulator
npm install
```

### 3. Environment Configuration
Copy `.env.example` to `.env` inside `AD_Simulator/` (and ensure `apps/server/.env` and `apps/web/.env` match if running workspaces individually):

```bash
cp .env.example .env
```

#### Environment Variables Reference
| Variable | Purpose | Local Development Example |
| :--- | :--- | :--- |
| `DATABASE_URL` | Prisma connection string (`schema.prisma` uses `sqlite` by default) | `"file:./dev.db"` |
| `PORT` | Backend API & Socket.IO server port | `3001` |
| `NODE_ENV` | Runtime environment (`development` / `production`) | `development` |
| `API_URL` | Server-side API base URL | `http://localhost:3001` |
| `NEXT_PUBLIC_API_URL` | Client-side API base URL | `http://localhost:3001` |
| `NEXT_PUBLIC_SOCKET_URL` | Client-side Socket.IO endpoint | `ws://localhost:3001` |
| `NEXTAUTH_URL` | Frontend base URL for NextAuth | `http://localhost:3000` |
| `NEXTAUTH_SECRET` | Secret used to sign NextAuth sessions (replace in production) | *Strong random string* |
| `JWT_SECRET` | Secret used to sign Express JWTs (replace in production) | *Strong random string* |
| `JWT_EXPIRY` | JWT token lifetime | `7d` |
| `FRONTEND_URL` *(optional)* | Allowed CORS origin for Express & Socket.IO | `http://localhost:3000` |

> **SQLite vs. PostgreSQL Note**: [`apps/server/prisma/schema.prisma`](apps/server/prisma/schema.prisma) uses `provider = "sqlite"` out of the box (`file:./dev.db`). If migrating to PostgreSQL + Redis via [`docker/docker-compose.yml`](docker/docker-compose.yml), start the containers (`docker compose -f docker/docker-compose.yml up -d`), update the datasource in `schema.prisma`, and point `DATABASE_URL` to your Postgres instance before running migrations.

### 4. Database Setup & Seeding
Generate the Prisma client, apply migrations, and populate the catalog & demo users:

```bash
npm run generate --workspace=apps/server
npm run db:migrate
npm run db:seed
```

#### Seeded Demo Credentials *(Development Only)*
| Role | Email | Password |
| :--- | :--- | :--- |
| **Player (Demo)** | `demo@iades.edu` | `demo123` |
| **Admin** | `admin@iades.edu` | `admin123` |

### 5. Running the Application
Start both the Next.js frontend and the Express + Socket.IO backend together via Turborepo:

```bash
npm run dev
```

Or build and run for production:

```bash
npm run build
npm run start --workspace=@iades/server
npm run start --workspace=web
```

- **Web Frontend**: [http://localhost:3000](http://localhost:3000)
- **API Base URL**: [http://localhost:3001/api/v1](http://localhost:3001/api/v1)
- **Health Endpoint**: [http://localhost:3001/health](http://localhost:3001/health)

---

## Available Workspace Scripts

Run from inside `AD_Simulator/`:

| Command | Description |
| :--- | :--- |
| `npm run dev` | Starts all workspaces (`apps/web`, `apps/server`) concurrently via Turborepo |
| `npm run build` | Builds `@iades/shared`, `apps/server`, and `apps/web` in dependency order |
| `npm run lint` | Runs ESLint across configured workspaces |
| `npm run test` | Runs configured test tasks (`turbo run test` / Vitest in `apps/server`) |
| `npm run db:migrate` | Runs `prisma migrate dev` in `apps/server` |
| `npm run db:seed` | Seeds SQLite/Postgres via `apps/server/prisma/seed.ts` |
| `npm run db:studio` | Opens Prisma Studio database GUI on `apps/server` |
| `npm run clean` | Cleans build artifacts (`.next`, `dist`) and root `node_modules` |

---

## Backend API & Real-Time Events

### REST Endpoints (`apps/server/src/app.ts`)
- `GET /health` — Service health & timestamp check
- `/api/v1/auth` — Registration, login, JWT session validation
- `/api/v1/systems` — Air defence system & radar queries
- `/api/v1/threats` — Threat platform queries & profiles
- `/api/v1/simulations` — Simulation creation, execution & results
- `/api/v1/scenarios` — Scenario presets & custom mission templates
- `/api/v1/campaigns` — Campaign state & progression endpoints
- `/api/v1/procurement` — System procurement & budget allocation
- `/api/v1/analytics` — Aggregated engagement metrics & comparisons
- `/api/v1/admin` — Administrative management routes

### Socket.IO Events (`apps/server/src/socket.ts`)
- **Lobby**: `lobby:create`, `lobby:join`, `lobby:ready`, `lobby:leave`, `lobby:update`, `lobby:player_ready`, `lobby:player_left`
- **Live Match Sync**: `game:place_system` / `game:system_placed`, `game:launch_threat` / `game:threat_launched`, `game:state_update`
- **Comms**: `chat:message`
