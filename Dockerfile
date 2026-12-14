FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production
# install dependencies first so this layer is cached between code changes
COPY package*.json ./
RUN npm ci --omit=dev
COPY src/ src/
EXPOSE 3000
USER node
HEALTHCHECK --interval=15s --timeout=3s CMD wget -qO- http://localhost:3000/health || exit 1
CMD ["node", "src/server.js"]
