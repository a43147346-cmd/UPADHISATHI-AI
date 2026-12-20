FROM node:20-alpine

WORKDIR /app
COPY package.json server.js index.html manifest.json sw.js ./
COPY css ./css
COPY js ./js
COPY src ./src
COPY data/village-mgnrega-sample.json ./data/village-mgnrega-sample.json
COPY scripts ./scripts
COPY tests ./tests

ENV NODE_ENV=production
ENV PORT=3000
ENV HOST=0.0.0.0
EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=5s \
  CMD node -e "fetch('http://127.0.0.1:3000/api/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

CMD ["node", "server.js"]
