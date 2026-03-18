# Stage 1: Build
FROM node:20-alpine AS base

WORKDIR /app

# Install dependencies
COPY package*.json ./
RUN npm ci --only=production && npm cache clean --force

# Copy source
COPY . .

# Create necessary directories
RUN mkdir -p uploads logs

# Non-root user
RUN addgroup -g 1001 -S nodejs && adduser -S propfix -u 1001
RUN chown -R propfix:nodejs /app
USER propfix

EXPOSE 5000

HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 \
  CMD node -e "require('http').get('http://localhost:5000/health', (r) => r.statusCode === 200 ? process.exit(0) : process.exit(1))"

CMD ["node", "server.js"]
