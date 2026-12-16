FROM node:26-bookworm-slim AS deps
WORKDIR /src
COPY package.json package-lock.json ./
RUN npm ci

FROM deps AS builder
COPY . .
RUN npm run build

FROM builder AS runner
COPY --from=builder /src/dist ./dist
CMD npm run dev