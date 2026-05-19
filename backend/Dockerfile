FROM node:20-alpine AS base
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

FROM node:20-alpine AS production
WORKDIR /app
COPY --from=base /app/node_modules ./node_modules
COPY . .
RUN mkdir -p src/logs

EXPOSE 5000
USER node
CMD ["node", "server.js"]
