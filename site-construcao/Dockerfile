# syntax=docker/dockerfile:1
FROM node:22-bookworm-slim AS base
RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates && rm -rf /var/lib/apt/lists/*
WORKDIR /app

FROM base AS builder
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm run build

FROM base AS runner
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 PORT=3000 HOSTNAME=0.0.0.0 UPLOAD_DIR=/app/storage
RUN npm install -g prisma@6.19.3 && useradd --system --uid 1001 site && mkdir -p /app/storage && chown site /app/storage
COPY --from=builder --chown=site /app/.next/standalone ./
COPY --from=builder --chown=site /app/.next/static ./.next/static
COPY --from=builder --chown=site /app/prisma ./prisma
USER site
EXPOSE 3000
VOLUME ["/app/storage"]
CMD ["sh", "-c", "prisma migrate deploy && node server.js"]
