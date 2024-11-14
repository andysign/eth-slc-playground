# docker build -t geth-poa-node -f ./cluster.dockerfile .

# Use the official Ethereum GoLang Client
FROM ethereum/client-go:v1.13.4

# Updating and Installing Bash
RUN apk add --no-cache bash

ENV GETHDIR = /.ethereum/geth

# Changing the Shell
SHELL ["/bin/bash", "-c"]

# Build-time arguments for dynamic node configuration
ARG NODE_NUMBER

# ENV is at runtime, ARG is buildtime
ENV NODE_NUMBER=${NODE_NUMBER}

# Step 1: Create a root folder for the node
RUN mkdir -p node

# Step 2: Copy the node environment file
COPY .env.nodes /root/.env

# Step 3: Import the account of the node with a password
RUN <<EOF
    set -ex
    source .env
    export TEMP=PRIVKEY0$NODE_NUMBER
    ./geth --datadir node account import --password <(echo) <(echo ${!TEMP})
EOF

# Step 4: Set up the node's key
RUN <<EOF
    set -ex
    source .env
    mkdir -p node/geth
    export TEMP=NODEKEY0$NODE_NUMBER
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
    export TEMP=ARRAY0$NODE_NUMBER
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
    export TEMP="ADDRESS0$NODE_NUMBER"
    touch start.sh
    chmod +x start.sh
    echo "touch /tmp/pwd && ./geth \\" >> start.sh
    echo "  --datadir=node \\" >> start.sh
    echo "  --syncmode \"full\" \\" >> start.sh
    echo "  --port 3031${NODE_NUMBER} \\" >> start.sh
    echo "  --networkid 20230901 \\" >> start.sh
    echo "  --identity 0$NODE_NUMBER \\" >> start.sh
    echo "  --miner.gasprice 0 \\" >> start.sh
    echo "  --miner.gaslimit 30000000 \\" >> start.sh
    echo "  --http \\" >> start.sh
    echo "  --http.addr 0.0.0.0 \\" >> start.sh
    echo "  --http.corsdomain \"*\" \\" >> start.sh
    echo "  --http.port 854$NODE_NUMBER \\" >> start.sh
    echo "  --authrpc.port 855$NODE_NUMBER \\" >> start.sh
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
    echo "  --ethstats node0$NODE_NUMBER:secret@172.30.0.100:3000 \\" >> start.sh
    echo "  --config node/config.toml \\" >> start.sh
    echo "  --password /tmp/pwd \$1" >> start.sh
EOF

# Step 10: Clean up the unnecessary .env file
RUN rm /root/.env

# Ports: Expose the node's port and protocol dynamically
EXPOSE 3031${NODE_NUMBER} 3031${NODE_NUMBER}/udp

ENTRYPOINT ["sh", "-c", "/root/start.sh"]

# docker network create --subnet=172.30.0.0/24 eth-slc-infra_test
# docker run --rm -h node0$NODE_NUMBER --name node0$NODE_NUMBER -p 0.0.0.0:854$NODE_NUMBER:854$NODE_NUMBER --network eth-slc-infra_test --ip 172.30.0.10$NODE_NUMBER  geth-poa-node0$NODE_NUMBER

