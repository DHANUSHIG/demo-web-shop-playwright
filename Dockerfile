# Official Microsoft Playwright image matching @playwright/test 1.61.1
# Pre-includes Chromium, Firefox, WebKit, and all required Linux OS dependencies
FROM mcr.microsoft.com/playwright:v1.61.1-noble

WORKDIR /app

# Install dependencies first for better Docker layer caching
COPY package.json package-lock.json ./
RUN npm ci

# Copy the rest of the framework source
COPY . .

# Pre-create output directories for reports, artifacts, and Pino logs
RUN mkdir -p playwright-report test-results logs

# Run all configured browser projects (chromium, firefox, webkit) by default
CMD ["npx", "playwright", "test"]
