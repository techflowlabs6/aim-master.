# =============================================================================
# MULTI-STAGE PRODUCTION DOCKERFILE FOR AIM MASTER
# =============================================================================

# --- Stage 1: Build Environment ---
FROM node:22-alpine AS builder

WORKDIR /app

# Install dependencies
COPY package.json package-lock.json* ./
RUN npm install

# Copy source & config files
COPY tsconfig*.json vite.config.ts .oxlintrc.json index.html ./
COPY src ./src

# Run Lint, Tests & Production Build
RUN npm run lint
RUN npm test
RUN npm run build

# --- Stage 2: Production Runtime ---
FROM nginxinc/nginx-unprivileged:1.27-alpine AS runtime

# Copy custom Nginx configuration
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copy compiled assets from builder
COPY --from=builder /app/dist /usr/share/nginx/html

# Expose non-root port
EXPOSE 8080

# Health check
HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 \
  CMD wget --quiet --tries=1 --spider http://localhost:8080/healthz || exit 1

CMD ["nginx", "-g", "daemon off;"]
