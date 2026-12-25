FROM node:26-bookworm-slim AS deps

WORKDIR /app

COPY package.json package-lock.json ./

RUN npm ci


FROM deps AS development

EXPOSE 3000

CMD ["sh", "-c", "npm install && exec ./node_modules/.bin/next dev --hostname 0.0.0.0 --port 3000"]


FROM deps AS builder

COPY . .

RUN mkdir -p public && npm run build


FROM node:26-bookworm-slim AS runner 

WORKDIR /app

COPY --from=builder --chown=node:node /app/.next/standalone ./
COPY --from=builder --chown=node:node /app/.next/static ./.next/static
COPY --from=builder --chown=node:node /app/public ./public

USER node

EXPOSE 3000

CMD ["node", "server.js"]