FROM node:20-alpine AS build

WORKDIR /app

# Copy all frontend source
COPY . .

# Build auth-ui MFE first
WORKDIR /app/auth-ui
RUN npm install && npm run build

# Build booking-ui MFE
WORKDIR /app/booking-ui
RUN npm install && npm run build

# Build notifications-ui MFE
WORKDIR /app/notifications-ui
RUN npm install && npm run build

# Build shell (main app) - it imports from ../auth-ui/dist etc.
WORKDIR /app/shell
RUN npm install && npm run build

# Production stage - serve with nginx
FROM nginx:alpine

# Copy built shell app
COPY --from=build /app/shell/dist /usr/share/nginx/html

# Custom nginx config for SPA routing and API proxy
RUN echo 'server { \
    listen 5173; \
    root /usr/share/nginx/html; \
    index index.html; \
    \
    location / { \
        try_files $uri $uri/ /index.html; \
    } \
}' > /etc/nginx/conf.d/default.conf

EXPOSE 5173
CMD ["nginx", "-g", "daemon off;"]
