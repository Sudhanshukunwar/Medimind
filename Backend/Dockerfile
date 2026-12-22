FROM node:22-bookworm AS deps
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev

FROM node:22-bookworm-slim
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends python3-venv ca-certificates \
 && rm -rf /var/lib/apt/lists/* \
 && python3 -m venv /opt/pdf \
 && /opt/pdf/bin/pip install --no-cache-dir PyMuPDF==1.26.5 numpy==2.2.6 joblib==1.5.2 \
 && mkdir uploads && chown node:node uploads
ENV PATH="/opt/pdf/bin:$PATH" NODE_ENV=production PORT=8000
COPY --from=deps /app/node_modules ./node_modules
COPY . .
USER node
EXPOSE 8000
CMD ["node","index.js"]
