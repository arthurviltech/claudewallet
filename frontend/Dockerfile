FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
# Vite incrusta la variable al compilar: cambiarla requiere reconstruir la imagen.
ARG CLAUDEWALLET_API_URL=http://localhost:8080
ENV CLAUDEWALLET_API_URL=$CLAUDEWALLET_API_URL
RUN npm run build

FROM nginx:1.28-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
