FROM node:22-alpine as build
WORKDIR /app

# Accept API URL at build time via Vite's env standard
ARG VITE_API_BASE
ENV VITE_API_BASE=$VITE_API_BASE

COPY package*.json ./
RUN npm ci

COPY . .
# Vite will embed VITE_API_BASE into the static bundle
RUN npm run build

FROM nginx:alpine
# Copy our custom Nginx proxy config
COPY nginx.conf /etc/nginx/conf.d/default.conf
# Copy the built React app from stage 1
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
