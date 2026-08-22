FROM node:20-bookworm-slim

WORKDIR /app
COPY frontend/package*.json ./frontend/
RUN cd frontend && npm ci

RUN apt-get update && apt-get install -y --no-install-recommends python3 python3-pip python3-venv && rm -rf /var/lib/apt/lists/*
COPY requirements.txt ./
RUN python3 -m venv /app/.venv && /app/.venv/bin/pip install --no-cache-dir -r requirements.txt

COPY . .
RUN cd frontend && npm run build

ENV NODE_ENV=production
ENV VIDEO_PROVIDER=local
EXPOSE 3000
CMD ["npm", "--prefix", "frontend", "run", "start"]
