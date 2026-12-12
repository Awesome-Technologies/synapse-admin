# Builder
FROM node:24 AS builder
LABEL org.opencontainers.image.url=https://github.com/Awesome-Technologies/synapse-admin org.opencontainers.image.source=https://github.com/Awesome-Technologies/synapse-admin
# Base path for synapse admin
ARG BASE_PATH=./

WORKDIR /src

# Copy .yarn directory to the working directory (must be on a separate line!)
# Use https://docs.docker.com/engine/reference/builder/#copy---parents when available
COPY .yarn .yarn
COPY package.json .yarnrc.yml yarn.lock ./

# The node image no longer ships yarn (Node 26+), so use the yarn release
# committed to the repository (see yarnPath in .yarnrc.yml)
RUN ln -sf /src/.yarn/releases/yarn-*.cjs /usr/local/bin/yarn

# Disable telemetry and install packages
RUN yarn config set enableTelemetry 0 && yarn install --immutable --network-timeout=300000

COPY . /src
RUN yarn build --base=$BASE_PATH

# App
# Runs nginx as an unprivileged user (uid 101); it listens on port 8080
FROM nginxinc/nginx-unprivileged:stable-alpine

COPY --from=builder /src/dist /app

# Replacing the default web root needs root, so switch back afterwards
USER 0
RUN rm -rf /usr/share/nginx/html \
 && ln -s /app /usr/share/nginx/html
USER 101
