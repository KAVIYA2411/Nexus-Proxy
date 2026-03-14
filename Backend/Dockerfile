FROM node:22-alpine

# Setup app directory
WORKDIR /usr/src/app

# Copy package requirements
COPY package*.json ./

# Install dependencies statically
RUN npm ci

# Bundle app source
COPY . .

# Expose API and WebSocket Port
EXPOSE 3000

# Expose internal MITM Proxy Listening Port
EXPOSE 8080

CMD ["npx", "ts-node", "index.ts"]
