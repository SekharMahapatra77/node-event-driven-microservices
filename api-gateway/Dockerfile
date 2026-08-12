FROM node:20-alpine

WORKDIR /app/api-gateway

# Copy package files and install dependencies
COPY api-gateway/package*.json ./
RUN npm install --only=production

# Copy gateway source code
COPY api-gateway/ ./

EXPOSE 3000

CMD ["node", "src/index.js"]
