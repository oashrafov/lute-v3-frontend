
FROM node:22.21.1-alpine AS builder

WORKDIR /app

COPY package*.json ./

RUN npm ci

COPY . .

RUN npm run build

FROM nginx:stable-alpine

COPY --from=builder /app/dist /usr/share/nginx/html

# The backend's URL, as the container reaches it: by default Lute's port on
# the Docker host. Override with `docker run -e LUTE_BACKEND_URL=...`.
ENV LUTE_BACKEND_URL=http://host.docker.internal:5001

COPY docker/nginx/default.conf.template /etc/nginx/templates/default.conf.template

EXPOSE 1007

CMD ["nginx", "-g", "daemon off;"]