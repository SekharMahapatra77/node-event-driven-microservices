FROM node:20-alpine

WORKDIR /app

# Install notification-service dependencies
COPY notification-service/package*.json ./notification-service/
WORKDIR /app/notification-service
RUN npm install --omit=dev

# Install uuid at /app level so shared code can use it
WORKDIR /app
RUN npm install uuid@9.0.1 --omit=dev

# Copy source code
COPY notification-service ./notification-service
COPY shared ./shared

WORKDIR /app/notification-service

EXPOSE 3002

CMD ["node", "src/index.js"]