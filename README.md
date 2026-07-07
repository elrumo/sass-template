# SaaS Template

A production-ready boilerplate for building SaaS applications with **Nuxt 4**, **Nuxt UI v4**, **Parse Server**, and **MongoDB** — all containerized with Docker Compose and ready to deploy on [Dokploy](https://dokploy.com).

## Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    Docker Compose                        │
│                                                          │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  │
│  │   Frontend   │  │ Parse Server │  │   MongoDB    │  │
│  │  Nuxt 4 +    │──│   Port 1337  │──│   Port 27017 │  │
│  │  Nuxt UI v4  │  │              │  │              │  │
│  │  Port 3000   │  └──────┬───────┘  └──────────────┘  │
│  └──────────────┘         │                              │
│                    ┌──────┴───────┐                      │
│                    │              │                      │
│              ┌─────┴─────┐  ┌────┴────────┐             │
│              │   Redis   │  │   S3 / MinIO│             │
│              │ (optional)│  │  (optional) │             │
│              └───────────┘  └─────────────┘             │
│                                                          │
│  ┌──────────────────┐                                    │
│  │ Parse Dashboard  │ (optional)                         │
│  │   Port 4040      │                                    │
│  └──────────────────┘                                    │
└─────────────────────────────────────────────────────────┘
```

## What's Included

| Service | Description | Optional |
|---------|-------------|----------|
| **Frontend** | Nuxt 4 app with Nuxt UI v4 (125+ components) | No |
| **Parse Server** | Backend-as-a-service (auth, data, files, real-time) | No |
| **MongoDB** | Database for Parse Server | No |
| **Redis** | Cache adapter for Parse Server | Yes |
| **Parse Dashboard** | Web UI for managing Parse Server data | Yes |
| **S3 Storage** | File storage via `@parse/s3-files-adapter` | Yes |

## Quick Start

### 1. Clone and configure

```bash
git clone https://github.com/elrumo/sass-template.git
cd sass-template
cp .env.example .env
```

### 2. Edit `.env`

Open `.env` and fill in the required values. See [Environment Variables](#environment-variables) below.

**Minimum required:**
- `PARSE_APP_ID` — your Parse app identifier
- `PARSE_MASTER_KEY` — your Parse master key (keep secret!)
- `MONGO_USERNAME` / `MONGO_PASSWORD` — MongoDB credentials

### 3. Start core services

```bash
docker compose up -d
```

This starts: **Frontend** (port 3000), **Parse Server** (port 1337), and **MongoDB**.

### 4. Enable optional services

**Redis (caching):**
```bash
# Set ENABLE_REDIS=true in .env, then:
docker compose --profile redis up -d
```

**Parse Dashboard:**
```bash
# Set ENABLE_DASHBOARD=true in .env, then:
docker compose --profile dashboard up -d
```

**S3 file storage:**
Set `ENABLE_S3=true` in `.env` and fill in your S3 credentials. Restart Parse Server:
```bash
docker compose up -d parse-server
```

### 5. Setup admin account (optional)

```bash
chmod +x scripts/setup-account.sh
./scripts/setup-account.sh
```

This interactive script creates an admin user and role in Parse Server.

## Environment Variables

### Required

| Variable | Description | Default |
|----------|-------------|---------|
| `PARSE_APP_ID` | Parse Server application ID | `your-app-id` |
| `PARSE_MASTER_KEY` | Parse Server master key (secret) | `your-master-key` |
| `MONGO_USERNAME` | MongoDB root username | `admin` |
| `MONGO_PASSWORD` | MongoDB root password | `change-me-mongo` |
| `MONGO_DB` | MongoDB database name for Parse | `parse` |

### Parse Server

| Variable | Description | Default |
|----------|-------------|---------|
| `PARSE_SERVER_URL` | Internal Parse server URL (Docker) | `http://parse-server:1337/parse` |
| `PARSE_PUBLIC_SERVER_URL` | Public Parse URL (for client access) | — |
| `PARSE_APP_NAME` | Application name | `MySaaSApp` |
| `PARSE_PORT` | Host port for Parse Server | `1337` |

### Nuxt Frontend

| Variable | Description | Default |
|----------|-------------|---------|
| `NUXT_PUBLIC_PARSE_APP_ID` | Parse App ID (client-side) | same as `PARSE_APP_ID` |
| `NUXT_PUBLIC_PARSE_SERVER_URL` | Parse URL for client (public) | same as `PARSE_PUBLIC_SERVER_URL` |
| `FRONTEND_PORT` | Host port for frontend | `3000` |

### Redis (optional)

| Variable | Description | Default |
|----------|-------------|---------|
| `ENABLE_REDIS` | Enable Redis caching | `false` |
| `REDIS_PASSWORD` | Redis password | `change-me-redis` |

### Parse Dashboard (optional)

| Variable | Description | Default |
|----------|-------------|---------|
| `ENABLE_DASHBOARD` | Enable Parse Dashboard | `false` |
| `DASHBOARD_USER` | Dashboard login username | `admin` |
| `DASHBOARD_PASSWORD` | Dashboard login password | `change-me-dashboard` |
| `DASHBOARD_PORT` | Host port for dashboard | `4040` |

### S3 File Storage (optional)

| Variable | Description | Default |
|----------|-------------|---------|
| `ENABLE_S3` | Enable S3 file adapter | `false` |
| `S3_ACCESS_KEY` | S3 access key ID | — |
| `S3_SECRET_KEY` | S3 secret access key | — |
| `S3_BUCKET` | S3 bucket name | `my-parse-bucket` |
| `S3_REGION` | S3 region | `us-east-1` |
| `S3_ENDPOINT` | Custom S3 endpoint (MinIO, etc.) | — |
| `S3_FORCE_PATH_STYLE` | Force path-style URLs (for MinIO) | `true` |

### Setup Script

| Variable | Description | Default |
|----------|-------------|---------|
| `SETUP_SERVER_URL` | Parse URL for setup script | `http://localhost:1337/parse` |
| `SETUP_APP_ID` | App ID for setup script | same as `PARSE_APP_ID` |
| `SETUP_MASTER_KEY` | Master key for setup script | same as `PARSE_MASTER_KEY` |

## Deploying on Dokploy

1. Create a new **Docker Compose** application in Dokploy
2. Connect your Git repository
3. Set the **Compose File** path to `docker-compose.yml`
4. Add your environment variables in Dokploy's **Environment** tab
5. Configure domains for the services you want to expose:
   - **Frontend** → set domain to `frontend` service, port `3000`
   - **Parse Server** → set domain to `parse-server` service, port `1337` (if exposing publicly)
   - **Parse Dashboard** → set domain to `parse-dashboard` service, port `4040` (if enabled)
6. Deploy!

> **Note:** MongoDB and Redis should NOT be exposed publicly. They communicate internally within the Docker network.

## Project Structure

```
sass-template/
├── docker-compose.yml          # Service orchestration
├── .env.example                # Environment variable template
├── .gitignore
├── Dockerfile                  # Nuxt frontend build
├── README.md
├── package.json                # Nuxt 4 + Nuxt UI v4 dependencies
├── nuxt.config.ts              # Nuxt configuration
├── app/                        # Nuxt 4 app directory
│   ├── app.vue                 # Root component
│   ├── pages/
│   │   └── index.vue           # Landing page with auth modal
│   ├── assets/
│   │   └── css/
│   │       └── main.css        # Tailwind + Nuxt UI imports
│   ├── components/             # Auto-imported components
│   └── composables/            # Auto-imported composables
├── parse-server/               # Parse Server
│   ├── Dockerfile
│   ├── package.json
│   └── index.js                # Server config with optional Redis/S3
└── scripts/
    └── setup-account.sh        # Interactive admin account setup
```

## Tech Stack

- **[Nuxt 4](https://nuxt.com)** — Full-stack Vue framework with server-side rendering
- **[Nuxt UI v4](https://ui.nuxt.com)** — 125+ open-source components powered by Reka UI & Tailwind CSS v4
- **[Parse Server](https://parseplatform.org)** — Open-source backend with auth, data, files, push, and real-time
- **[MongoDB 7](https://mongodb.com)** — Document database
- **[Redis 7](https://redis.io)** — In-memory cache (optional)
- **[Docker Compose](https://docs.docker.com/compose)** — Container orchestration

## Development

Run locally without Docker:

```bash
# Terminal 1: Start MongoDB (requires local MongoDB or Docker)
docker compose up mongo -d

# Terminal 2: Parse Server
cd parse-server && npm install && npm start

# Terminal 3: Nuxt Frontend
npm install && npm run dev
```

## License

MIT
