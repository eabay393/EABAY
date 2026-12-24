# Multi-stage Dockerfile for EABAY (Node.js 22+)
# Works on Google Cloud Run, Render, Railway, Fly.io, or any Docker host.

FROM node:22-slim AS builder
WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm ci

COPY . .
RUN npm run build

FROM node:22-slim AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000
ENV LOCAL_DATA_DIR=/app/.local-data

COPY package.json package-lock.json* ./
RUN npm ci --omit=dev

COPY --from=builder /app/dist ./dist

RUN mkdir -p /app/.local-data/storage && chown -R node:node /app/.local-data
USER node

EXPOSE 3000

CMD ["npm", "start"]
