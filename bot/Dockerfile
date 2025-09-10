# Bot Dockerfile
FROM node:18-alpine

# Install system dependencies for whatsapp-web.js
RUN apk add --no-cache \
    chromium \
    nss \
    freetype \
    freetype-dev \
    harfbuzz \
    ca-certificates \
    ttf-freefont \
    && rm -rf /var/cache/apk/*

# Set Puppeteer to skip downloading Chromium
ENV PUPPETEER_SKIP_CHROMIUM_DOWNLOAD=true \
    PUPPETEER_EXECUTABLE_PATH=/usr/bin/chromium-browser

# Create app directory
WORKDIR /app

# Copy package files
COPY package*.json ./
COPY tsconfig.json ./

# Install dependencies
RUN npm ci

# Copy source code
COPY src/ ./src/

# Create necessary directories
RUN mkdir -p .wwebjs_auth media logs

# Build the application
RUN npm run build

# Expose port (if needed)
EXPOSE 9222

# Set user
USER node

# Start the bot
CMD ["npm", "start"]
