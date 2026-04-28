FROM node:22-alpine

WORKDIR /app

# Enable pnpm
RUN corepack enable pnpm

# Copy package files and install dependencies
COPY package.json pnpm-lock.yaml ./
RUN pnpm install

# Copy application source code
COPY . .

# Expose the Vite dev server port
EXPOSE 3000

# Start the dev server
CMD ["pnpm", "run", "dev"]
