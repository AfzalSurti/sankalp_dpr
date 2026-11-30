# ---- build the browser bundle ----
FROM node:22-alpine AS web
WORKDIR /build
COPY web/package.json web/package-lock.json* ./
RUN npm install --no-audit --no-fund
COPY web/ ./
RUN npm run build

# ---- the server, with the bundle it serves ----
FROM node:22-alpine
WORKDIR /app
RUN apk add --no-cache openssl tini
ENV NODE_ENV=production

COPY server/package.json server/package-lock.json* ./server/
WORKDIR /app/server
RUN npm install --omit=dev --no-audit --no-fund

COPY server/ ./
RUN npx prisma generate
COPY --from=web /build/dist /app/web/dist

EXPOSE 4000
ENTRYPOINT ["/sbin/tini", "--"]
CMD ["node", "src/index.js"]
