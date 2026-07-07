# SaaS Template

A production-ready boilerplate for building SaaS applications with **Nuxt 4** (Nuxt 5 compatibility mode), **Nuxt UI v4**, **Parse Server**, and **MongoDB** — all containerized with Docker Compose and ready to deploy on [Dokploy](https://dokploy.com).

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
│  ┌──────────────────┐  ┌──────────────────┐             │
│  │ Parse Dashboard  │  │ Plausible Stats  │             │
│  │ (optional)       │  │ (optional)       │             │
│  └──────────────────┘  └──────────────────┘             │
└─────────────────────────────────────────────────────────┘
```

## What's Included

| Service / Feature | Description | Optional |
|-------------------|-------------|----------|
| **Frontend** | Nuxt 4 app with Nuxt UI v4 (125+ components) | No |
| **Parse Server** | Backend-as-a-service (auth, data, files, real-time) | No |
| **MongoDB** | Database for Parse Server | No |
| **Redis** | Cache adapter for Parse Server | Yes |
| **Parse Dashboard** | Web UI for managing Parse Server data | Yes |
| **S3 Storage** | File storage via `@parse/s3-files-adapter` | Yes |
| **Plausible Analytics** | Privacy-friendly analytics | Yes |
| **Vercel AI SDK** | AI chat completions via OpenAI-compatible API | Yes |
| **VueUse** | Collection of Vue Composition Utilities | Built-in |
| **Parse Auth** | Session-based auth middleware (server + client) | Yes |
| **Nitro OpenAPI** | Auto-generated API spec at `/api/_openapi` | Built-in |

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

## Package Manager

This template uses **[bun](https://bun.sh)** as the primary package manager. npm is used as a fallback in Docker builds.

```bash
# Install bun (if not already installed)
curl -fsSL https://bun.sh/install | bash

# Install dependencies
bun install

# Run dev server
bun run dev

# Build
bun run build
```

### Docker Commands

```bash
bun run docker:build    # Build all images
bun run docker:up       # Start all services
bun run docker:down     # Stop all services
bun run docker:start    # Rebuild and start (one-liner)
bun run docker:logs     # Follow logs from all services
bun run docker:clean    # Stop and remove volumes + orphans
```

## Auth Middleware

Built-in Parse session-based authentication for both server and client.

### Server-side

The server middleware (`app/server/middleware/auth.ts`) automatically attaches auth context to every API request. Use `requireAuth()` to protect specific endpoints:

```ts
// app/server/api/protected/data.get.ts
import { requireAuth } from "~/server/utils/requireAuth";

export default defineEventHandler(async (event) => {
  const auth = await requireAuth(event); // throws 401 if not authenticated
  return { message: `Hello, ${auth.user.get("username")}` };
});
```

Clients send the session token via `Authorization: Bearer <token>` or `X-Parse-Session-Token: <token>`.

### Client-side

The route middleware (`app/middleware/auth.ts`) protects pages. Enable it globally or per-page:

```vue
<script setup>
// Per-page protection
definePageMeta({ middleware: "auth" });
</script>
```

Or enable globally in `nuxt.config.ts`:

```ts
app: {
  middleware: ["auth"],
}
```

### Composable

```vue
<script setup>
const { user, isLoggedIn, login, logout, getAuthHeaders } = useParseAuth();

// Login
await login("user@example.com", "password");

// Authenticated API calls
const data = await $fetch("/api/protected/data", {
  headers: getAuthHeaders(),
});
</script>
```

## Nitro OpenAPI

The API spec is auto-generated by Nitro and available at:

- **Spec:** `http://localhost:3000/api/_openapi`
- **Swagger UI:** `http://localhost:3000/api/_openapi.html`

All `app/server/api/` routes are automatically documented.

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

### Auth Middleware (optional)

| Variable | Description | Default |
|----------|-------------|---------|
| `NUXT_PUBLIC_AUTH_ENABLED` | Enable client-side route protection | `false` |
| `NUXT_PUBLIC_AUTH_LOGIN_ROUTE` | Redirect target for unauthenticated users | `/login` |
| `NUXT_PUBLIC_AUTH_PUBLIC_ROUTES` | Comma-separated public route paths | `/,/login,/register` |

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

### Plausible Analytics (optional)

| Variable | Description | Default |
|----------|-------------|---------|
| `NUXT_PUBLIC_PLAUSIBLE_ENABLED` | Enable Plausible analytics | `false` |
| `NUXT_PUBLIC_PLAUSIBLE_DOMAIN` | Your domain for Plausible | — |
| `NUXT_PUBLIC_PLAUSIBLE_SCRIPT_URL` | Plausible script URL | `https://plausible.io/js/script.js` |
| `NUXT_PUBLIC_PLAUSIBLE_PROXY_ENDPOINT` | Proxy endpoint (for self-hosted) | — |

**Self-hosted Plausible:** Set `NUXT_PUBLIC_PLAUSIBLE_SCRIPT_URL` to your Plausible instance URL (e.g., `https://analytics.yourdomain.com/js/script.js`).

**Proxy setup:** To serve the Plausible script from your own domain (avoiding ad-blockers), set `NUXT_PUBLIC_PLAUSIBLE_PROXY_ENDPOINT=/js/script.js` and configure a reverse proxy on your Plausible instance.

### Vercel AI SDK (optional)

| Variable | Description | Default |
|----------|-------------|---------|
| `AI_OPENAI_API_KEY` | OpenAI API key (server-only, never exposed to client) | — |
| `AI_MODEL` | Default model for chat completions | `gpt-4o` |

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
├── docker-compose.yml              # Service orchestration
├── .env.example                    # Environment variable template
├── .gitignore
├── Dockerfile                      # Nuxt frontend build (bun + npm fallback)
├── README.md
├── package.json
├── nuxt.config.ts                  # Nuxt config (v5 compat, Nitro OpenAPI)
├── app/                            # Nuxt app directory
│   ├── app.vue                     # Root component
│   ├── pages/
│   │   ├── index.vue               # Landing page
│   │   ├── login.vue               # Login page
│   │   ├── register.vue            # Registration page
│   │   └── dashboard.vue           # Protected dashboard
│   ├── middleware/
│   │   └── auth.ts                 # Client-side route guard
│   ├── plugins/
│   │   └── plausible.client.ts     # Plausible analytics
│   ├── composables/
│   │   ├── useParseAuth.ts         # Parse auth (login/signup/logout)
│   │   ├── usePlausible.ts         # Plausible event tracking
│   │   └── useAiChat.ts            # AI chat composable
│   ├── server/
│   │   ├── middleware/
│   │   │   └── auth.ts             # Server auth context (non-blocking)
│   │   ├── utils/
│   │   │   ├── parseAuth.ts        # Parse session validation
│   │   │   └── requireAuth.ts      # Protected route helper
│   │   └── api/
│   │       ├── test.get.ts         # Health check endpoint
│   │       ├── auth/
│   │       │   └── me.get.ts       # Get authenticated user
│   │       └── ai/
│   │           └── chat.post.ts    # AI chat endpoint
│   ├── assets/
│   │   └── css/
│   │       └── main.css
│   └── components/                 # Auto-imported components
├── parse-server/                   # Parse Server
│   ├── Dockerfile
│   ├── package.json
│   └── index.js
└── scripts/
    └── setup-account.sh
```

## Composables

### `useParseAuth()`

Client-side Parse authentication:

```vue
<script setup>
const { user, isLoggedIn, login, logout, getAuthHeaders } = useParseAuth();

await login("user@example.com", "password");

// Authenticated API calls
const me = await $fetch("/api/auth/me", { headers: getAuthHeaders() });
</script>
```

### `usePlausible()`

Track analytics events when Plausible is enabled:

```vue
<script setup>
const { trackEvent, isEnabled } = usePlausible();

function onSignup() {
  trackEvent("Signup", { plan: "free" });
}
</script>
```

### `useAiChat()`

AI-powered chat completions via Vercel AI SDK:

```vue
<script setup>
const { messages, isLoading, sendMessage, clearMessages } = useAiChat();

async function handleSend() {
  await sendMessage("Hello, AI!");
}
</script>
```

### VueUse

All [VueUse](https://vueuse.org) composables are auto-imported and available:

```vue
<script setup>
const { x, y } = useMouse();
const isDark = useDark();
const toggleDark = useToggle(isDark);
</script>
```

## Tech Stack

- **[Nuxt 4](https://nuxt.com)** (Nuxt 5 compatibility) — Full-stack Vue framework
- **[Nuxt UI v4](https://ui.nuxt.com)** — 125+ open-source components powered by Reka UI & Tailwind CSS v4
- **[VueUse](https://vueuse.org)** — Collection of Vue Composition Utilities
- **[Vercel AI SDK](https://sdk.vercel.ai)** — AI chat completions with OpenAI-compatible providers
- **[Parse Server](https://parseplatform.org)** — Open-source backend with auth, data, files, push, and real-time
- **[Parse JS SDK](https://docs.parseplatform.org/js/guide)** — Client & server Parse integration
- **[MongoDB 7](https://mongodb.com)** — Document database
- **[Redis 7](https://redis.io)** — In-memory cache (optional)
- **[Plausible Analytics](https://plausible.io)** — Privacy-friendly analytics (optional)
- **[Nitro OpenAPI](https://nitro.build)** — Auto-generated API documentation
- **[Docker Compose](https://docs.docker.com/compose)** — Container orchestration
- **[bun](https://bun.sh)** — Fast JavaScript runtime and package manager

## Development

Run locally without Docker:

```bash
# Terminal 1: Start MongoDB (requires local MongoDB or Docker)
docker compose up mongo -d

# Terminal 2: Parse Server
cd parse-server && npm install && npm start

# Terminal 3: Nuxt Frontend
bun install && bun run dev
```

## License

MIT
