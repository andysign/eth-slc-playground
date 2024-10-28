# docker build -t ethstats-server -f ./ethstats.dockerfile .

FROM node:lts-alpine AS builder
ENV NODE_ENV production
RUN apk add --no-cache git
RUN apk add --no-cache openssh
RUN git clone https://github.com/goerli/ethstats-server.git
WORKDIR /ethstats-server
RUN npm ci --only=production && npm install -g grunt-cli
RUN grunt poa

FROM node:lts-alpine
RUN apk add dumb-init
WORKDIR /ethstats-server
COPY --chown=node:node --from=builder /ethstats-server .
USER node
EXPOSE 3000

ENV WS_SECRET=secret
CMD ["dumb-init", "node", "./bin/www"]

# docker network create --subnet=172.29.0.0/24 test

# docker run --rm -h ethstats-server --name ethstats-server  -p 0.0.0.0:3000:3000  --network test --ip 172.29.0.100  ethstats-server
