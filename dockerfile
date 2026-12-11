# ---------- Stage 1: build ----------
FROM node:20-alpine AS builder
WORKDIR /app
COPY index.html style.css script.js ./
# Kumpulkan aset statis ke folder dist
RUN mkdir -p dist && cp index.html style.css script.js dist/

# ---------- Stage 2: runtime ----------
FROM nginx:1.27-alpine
COPY --from=builder /app/dist /usr/share/nginx/html
EXPOSE 80
HEALTHCHECK --interval=30s --timeout=3s --retries=3 \
  CMD wget -qO- http://127.0.0.1/ >/dev/null || exit 1
