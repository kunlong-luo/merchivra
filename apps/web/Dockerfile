# Next 16 standalone Node runtime: sole authenticated ERP frontend.
FROM node:24-alpine AS deps
WORKDIR /workspace/apps/web
RUN corepack enable
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN --mount=type=cache,target=/pnpm/store,sharing=locked pnpm install --frozen-lockfile --store-dir /pnpm/store

FROM deps AS build
WORKDIR /workspace/apps/web
COPY . .
# Next rewrites are compiled during build. This MUST be the private Compose
# service address, never a public URL or anything client-exposed.
ARG MERCHIVRA_API_INTERNAL_URL=http://server:8080
ENV MERCHIVRA_API_INTERNAL_URL=${MERCHIVRA_API_INTERNAL_URL}
RUN pnpm run build

FROM node:24-alpine AS runtime
# V160: build metadata only; target operator must check immutable image IDs.
ARG MERCHIVRA_BUILD_REVISION=""
LABEL org.opencontainers.image.source="https://github.com/kunlong-luo/merchivra" \
      org.opencontainers.image.revision="${MERCHIVRA_BUILD_REVISION}"
ENV NODE_ENV=production \
    HOSTNAME=0.0.0.0 \
    PORT=3000 \
    NEXT_TELEMETRY_DISABLED=1
WORKDIR /workspace
RUN addgroup -S nextjs && adduser -S -G nextjs nextjs
COPY --from=build --chown=nextjs:nextjs /workspace/apps/web/.next/standalone ./
COPY --from=build --chown=nextjs:nextjs /workspace/apps/web/.next/static ./apps/web/.next/static
COPY --from=build --chown=nextjs:nextjs /workspace/apps/web/healthcheck.cjs ./apps/web/healthcheck.cjs
WORKDIR /workspace/apps/web
USER nextjs
EXPOSE 3000
HEALTHCHECK --interval=15s --timeout=5s --start-period=60s --retries=6 CMD ["node", "/workspace/apps/web/healthcheck.cjs"]
CMD ["node", "server.js"]
