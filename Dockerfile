# Stage 1: Install dependencies & build Vite bundle with Bun
FROM oven/bun:1-alpine AS builder
WORKDIR /app

ARG VITE_BASE_PATH=/playground/
ARG VITE_API_BASE=https://api.idebox.my.id
ENV VITE_BASE_PATH=$VITE_BASE_PATH
ENV VITE_API_BASE=$VITE_API_BASE

COPY package.json bun.lock ./
RUN bun install --frozen-lockfile

COPY . .
RUN bun run build

# Stage 2: Minimal Bun runtime serving dist/
FROM oven/bun:1-alpine
WORKDIR /app

COPY --from=builder /app/dist ./dist
COPY --from=builder /app/server.ts ./server.ts
COPY --from=builder /app/package.json ./package.json

USER bun
EXPOSE 4174
ENV PORT=4174 \
    VITE_BASE_PATH=/playground

CMD ["bun", "run", "server.ts"]
