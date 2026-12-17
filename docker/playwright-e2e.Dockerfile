#syntax=docker/dockerfile:1.20@sha256:26147acbda4f14c5add9946e2fd2ed543fc402884fd75146bd342a7f6271dc1d 

# This file is responsible for building the apps locally, and running playwright
# on them. Used primarily to update Linux snapshots (matching the GitHub Actions
# runners) on other OSes and architectures. This matches what we do in
# .github/worfklows/playwright.yaml, but locally.
FROM node:26.15@sha256:dbb2466ce9312874d6fb2e7424c0b85a11ba3da17d1c322d0760c78c47d031ff AS base

ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"

# Work like in a CI environment
ENV CI=true

# Add pnpm from the official image, as recommended in
# https://pnpm.io/docker#adding-pnpm-to-your-own-image. Keep the version in sync
# with package.json's devEngines.packageManager field (pnpm switches to that
# version otherwise).
COPY --from=ghcr.io/pnpm/pnpm:12.29.0@sha256:c1e1c5314d3d41c540c138073b33094f482ebbff3e8b6f80e3ad62157664377c /opt/pnpm /opt/pnpm
RUN for bin in pnpm pn pnpx pnx; do ln -s "/opt/pnpm/$bin" "/usr/local/bin/$bin"; done

COPY . /app
WORKDIR /app

# Use a per-project virtual store (node_modules/.pnpm) in the image. With the
# global virtual store (see pnpm-workspace.yaml), node_modules link into the
# store, which is a cache mount that later steps cannot see. pnpm ignores
# unknown config overrides silently, so we rewrite the setting, and fail if it
# is not there to rewrite.
RUN grep -qx 'virtualStoreType: global' pnpm-workspace.yaml \
  && sed -i 's/^virtualStoreType: global$/virtualStoreType: project/' pnpm-workspace.yaml

RUN --mount=type=cache,id=pnpm,target=/pnpm/store pnpm install

RUN pnpm --recursive build

# All our tests run in chromium (the new headless mode), so no need for other
# browsers or the outdated chromium headless shell
RUN pnpm exec playwright install --with-deps chromium --no-shell

# Ready to run!