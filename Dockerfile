# docker build -t geth-poa-node -f ./Dockerfile .

# Starting From A Stable Alpine Image
FROM alpine:3.13
## Optionally specify a specific platform image
## FROM --platform=linux/arm64 alpine:3.13@sha256:448028a5480dcea5eae6ed1442fb85a44921c41972a405987883aee3abdaf410
## FROM --platform=linux/arm64 alpine:3.13
## FROM alpine:3.13

WORKDIR /root

# Adding the Ethereum GoLang Client
COPY --from=ethereum/client-go:v1.13.4 /usr/local/bin/geth .
## Optionally specify a specific platform image
## COPY --from=ethereum/client-go:v1.10.14@sha256:4aa354e5d2b8e0551de5d5f3cc45794a301e3b419369818c6bbb79ab8555d17a /usr/local/bin/geth .
RUN mv geth /usr/local/bin/
RUN ln -s /usr/local/bin/geth .

# Updating and Installing Bash
RUN apk update && \
    apk add bash

# Changing the Shell
SHELL ["/bin/bash", "-c"]

# Build-time arguments for dynamic node configuration
ARG NODE_ID
ARG NODE_IP

# ENV is at runtime, ARG is buildtime
ENV NODE_ID=${NODE_ID}
ENV NODE_IP=${NODE_IP}

# Step 1: Create a root folder for the node
RUN mkdir -p node

# Step 2: Copy the node environment file
COPY .nodes.env /root/.env

# Step 3: Import the account of the node with a password
RUN <<EOF
    set -ex
    source .env
    export TEMP=PRIVKEY$NODE_ID
    ./geth --datadir node account import --password <(echo) <(echo ${!TEMP})
EOF

# Step 4: Set up the node's key
RUN <<EOF
    set -ex
    source .env
    mkdir -p node/geth
    export TEMP=NODEKEY$NODE_ID
    echo ${!TEMP} >> node/geth/nodekey
EOF

# Step 5: Create a static JSON file for the peer nodes
RUN <<EOF
    set -ex
    source .env
    touch config.toml
    echo "[Node.P2P]" >> config.toml
    echo "BootstrapNodes = []" >> config.toml
    echo "StaticNodes = [" >> config.toml
    export TEMP=ARRAY$NODE_ID
    echo ${!TEMP} >> config.toml
    echo "]" >> config.toml
    mv config.toml node
EOF

# Step 6: Copy the genesis template
COPY genesis-template.json /root/genesis-template.json

# Step 7: Create the actual genesis file from the template
RUN <<EOF
    set -ex
    source .env
    cat genesis-template.json | \
    sed "s/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/${ADDRESS01:2}/g" | \
    sed "s/BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB/${ADDRESS02:2}/g" | \
    sed "s/CCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC/${ADDRESS03:2}/g" | \
    sed "s/DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD/${ADDRESS04:2}/g" | \
    sed "s/EEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEE/${ADDRESS05:2}/g" \
    > genesis.json && rm genesis-template.json
EOF

# Step 8: Initialize the node
RUN ./geth init --datadir node genesis.json

# Step 9: Create a node-specific start script
RUN <<EOF
    set -ex
    source .env
    export TEMP="ADDRESS${NODE_ID}"
    touch start.sh
    chmod +x start.sh
    echo "touch /tmp/pwd && ./geth \\" >> start.sh
    echo "  --datadir=node \\" >> start.sh
    echo "  --syncmode \"full\" \\" >> start.sh
    echo "  --port 3031${NODE_IP} \\" >> start.sh
    echo "  --networkid 20230901 \\" >> start.sh
    echo "  --identity ${NODE_ID} \\" >> start.sh
    echo "  --miner.gasprice 0 \\" >> start.sh
    echo "  --miner.gaslimit 30000000 \\" >> start.sh
    echo "  --http \\" >> start.sh
    echo "  --http.addr 0.0.0.0 \\" >> start.sh
    echo "  --http.corsdomain \"*\" \\" >> start.sh
    echo "  --http.port 854${NODE_IP} \\" >> start.sh
    echo "  --authrpc.port 855${NODE_IP} \\" >> start.sh
    echo "  --http.vhosts \"*\" \\" >> start.sh
    echo "  --http.api admin,clique,debug,eth,miner,net,personal,rpc,txpool,web3 \\" >> start.sh
    echo "  --mine \\" >> start.sh
    echo "  --gpo.ignoreprice 0 \\" >> start.sh
    echo "  --allow-insecure-unlock \\" >> start.sh
    echo "  --rpc.enabledeprecatedpersonal \\" >> start.sh
    echo "  --unlock ${!TEMP} \\" >> start.sh
    echo "  --miner.etherbase ${!TEMP} \\" >> start.sh
    echo "  --maxpeers 4 \\" >> start.sh
    echo "  --nodiscover \\" >> start.sh
    echo "  --config node/config.toml \\" >> start.sh
    echo "  --password /tmp/pwd \$1" >> start.sh
EOF

# Step 10: Clean up the unnecessary .env file
RUN rm /root/.env

# Ports: Expose the node's port and protocol dynamically
EXPOSE 3031${NODE_IP} 3031${NODE_IP}/udp

ENTRYPOINT ["sh", "-c", "/root/start.sh"]

# docker network create --subnet=172.30.0.0/24 eth-slc-infra_test
# docker run --rm -h node${NODE_ID} --name node${NODE_ID} -p 0.0.0.0:854${NODE_IP}:854${NODE_IP} --network eth-slc-infra_test --ip 172.30.0.10${NODE_IP}  geth-poa-node${NODE_ID}

## Put the following line back into Step 9 to reactivate Ethstats
# echo "  --ethstats node${NODE_ID}:secret@172.30.0.100:3000 \\" >> start.sh

