FROM node:20-alpine as base
WORKDIR /app
COPY package.json package-lock.json* ./
RUN npm ci || npm install
COPY . .
RUN npm run build || true
CMD ["npm", "run", "start"]
