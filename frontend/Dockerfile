# ---- Build the React app ----
FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm install --no-audit --no-fund
COPY . .
# Accessibility lint runs as part of the build: a11y errors fail the image.
RUN npm run lint && npm run build

# ---- Tiny image that only holds the built static files ----
# On start it copies them into a shared volume that the backend serves.
FROM alpine:3.20
COPY --from=build /app/dist /dist
CMD ["sh", "-c", "rm -rf /out/* && cp -r /dist/. /out/ && echo 'Frontend build published to shared volume.'"]
