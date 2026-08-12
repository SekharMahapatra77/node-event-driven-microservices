FROM node:20-alpine

WORKDIR /app

# Install user-service dependencies
COPY user-service/package*.json ./user-service/
WORKDIR /app/user-service
RUN npm install --omit=dev

# Install uuid at /app level so shared code can use it
WORKDIR /app
RUN npm install uuid@9.0.1 --omit=dev

# Copy source code
COPY user-service ./user-service
COPY shared ./shared

WORKDIR /app/user-service

EXPOSE 3001

CMD ["node", "src/index.js"]