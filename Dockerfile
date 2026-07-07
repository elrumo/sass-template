# ── Build Stage ────────────────────────────────────────────────
FROM node:20-alpine AS builder

# Install bun
RUN npm install -g bun

WORKDIR /app

ARG NUXT_PUBLIC_PARSE_APP_ID
ARG NUXT_PUBLIC_PARSE_SERVER_URL

# Install dependencies (bun falls back to npm-compatible lockfile)
COPY package.json bun.lockb* package-lock.json* ./
RUN bun install --frozen-lockfile 2>/dev/null || npm install

COPY . .

ENV NUXT_PUBLIC_PARSE_APP_ID=${NUXT_PUBLIC_PARSE_APP_ID}
ENV NUXT_PUBLIC_PARSE_SERVER_URL=${NUXT_PUBLIC_PARSE_SERVER_URL}

RUN bun run build 2>/dev/null || npm run build

# ── Production ────────────────────────────────────────────────
FROM node:20-alpine

WORKDIR /app

COPY --from=builder /app/.output ./.output
COPY --from=builder /app/package.json ./

ENV HOST=0.0.0.0
ENV PORT=3000

EXPOSE 3000

CMD ["node", ".output/server/index.mjs"]
