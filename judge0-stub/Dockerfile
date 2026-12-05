FROM node:20-alpine
RUN apk add --no-cache python3 g++ openjdk17-jdk
WORKDIR /app
COPY package.json ./
RUN npm install --omit=dev
COPY index.js ./
RUN chown -R node:node /app
USER node
EXPOSE 2358
CMD ["node", "index.js"]
