FROM node:24-alpine AS build
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY tsconfig.json vite.config.ts index.html ./
COPY public ./public
COPY src ./src
RUN npm run build

FROM node:24-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3000
ENV HOST=0.0.0.0

COPY package.json ./
COPY server.js ./
COPY --from=build /app/dist ./dist
COPY src/engine ./src/engine
COPY src/logic ./src/logic
COPY src/i18n ./src/i18n
COPY src/styles ./src/styles
COPY src/components ./src/components
COPY src/pages ./src/pages
COPY src/demo ./src/demo
COPY tests ./tests

RUN chown -R node:node /app
USER node

EXPOSE 3000
CMD ["node", "server.js"]
