FROM oven/bun:1

WORKDIR /app

RUN bun init -y --react

ENV NODE_ENV=production
CMD ["bun", "src/index.ts"]