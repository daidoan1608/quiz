FROM node:22-alpine AS build

WORKDIR /app

ARG VITE_API_URL=https://api.quizvnua.com/api/v1/
ARG VITE_ADMIN_BASENAME=/

ENV VITE_API_URL=$VITE_API_URL
ENV VITE_ADMIN_BASENAME=$VITE_ADMIN_BASENAME

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run build

FROM nginxinc/nginx-unprivileged:alpine

COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 3001

CMD ["nginx", "-g", "daemon off;"]
