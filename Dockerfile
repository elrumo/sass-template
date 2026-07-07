FROM node:20-alpine AS builder

WORKDIR /app

ARG NUXT_PUBLIC_PARSE_APP_ID
ARG NUXT_PUBLIC_PARSE_SERVER_URL

COPY package.json package-lock.json* ./
RUN npm install

COPY . .

ENV NUXT_PUBLIC_PARSE_APP_ID=${NUXT_PUBLIC_PARSE_APP_ID}
ENV NUXT_PUBLIC_PARSE_SERVER_URL=${NUXT_PUBLIC_PARSE_SERVER_URL}

RUN npm run build

# ── Production ───────────────────────────────────────────────
FROM node:20-alpine

WORKDIR /app

COPY --from=builder /app/.output ./.output
COPY --from=builder /app/package.json ./

ENV HOST=0.0.0.0
ENV PORT=3000

EXPOSE 3000

CMD ["node", ".output/server/index.mjs"]
