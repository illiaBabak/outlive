FROM node:26-bookworm-slim AS builder

WORKDIR /src

COPY package.json package-lock.json ./

RUN npm ci

COPY . .

RUN npm run build


FROM node:26-bookworm-slim AS runner

WORKDIR /src

COPY package.json package-lock.json ./

RUN npm ci --omit=dev && npm cache clean --force

COPY --from=builder /src/dist ./dist

USER node

CMD ["node", "dist/server.js"]