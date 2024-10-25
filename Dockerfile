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
ARG ENV_FILE

ENV NODE_ID=${NODE_ID}
ENV NODE_IP=${NODE_IP}
ENV ENV_FILE=${ENV_FILE}

# Step 1: Create a root folder for the node
RUN mkdir -p node${NODE_ID}

# Step 2: Copy the node-specific environment file
COPY ${ENV_FILE} /root/.env

# Step 3: Import the account of the node with a password
RUN source .env && \
    export VARNAME="PRIVKEY${NODE_ID}" && \
    ./geth --datadir node${NODE_ID} account import --password <(echo) <(echo ${!VARNAME})

# # Step 4: Set up the node's key
RUN source .env && \
    mkdir -p node${NODE_ID}/geth && \
    echo $NODEKEY${NODE_ID} > node${NODE_ID}/geth/nodekey

# # Step 5: Create a static JSON file for the peer nodes
RUN source .env && \
    export URL01="enode://${NODEURL01}@${NODEIPA01}:30311" && \
    export URL02="enode://${NODEURL02}@${NODEIPA02}:30312" && \
    export URL03="enode://${NODEURL03}@${NODEIPA03}:30313" && \
    export URL04="enode://${NODEURL04}@${NODEIPA04}:30314" && \
    export URL05="enode://${NODEURL05}@${NODEIPA05}:30315" && \
    export arr="\"$URL01\",\"$URL03\",\"$URL04\",\"$URL05\"" && \
    touch config.toml && \
    echo "[Node.P2P]" >> config.toml && \
    echo "BootstrapNodes = []" >> config.toml && \
    echo "StaticNodes = [" >> config.toml && \
    echo $arr >> config.toml && \
    echo "]" >> config.toml && \
    mv config.toml node${NODE_ID}/

# Step 6: Copy the genesis template
COPY genesis-template.json /root/genesis-template.json

# # Step 7: Create the actual genesis file from the template
RUN source .env && \
    cat genesis-template.json | \
    sed "s/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/${ADDRESS01:2}/g" | \
    sed "s/BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB/${ADDRESS02:2}/g" | \
    sed "s/CCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC/${ADDRESS03:2}/g" | \
    sed "s/DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD/${ADDRESS04:2}/g" | \
    sed "s/EEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEE/${ADDRESS05:2}/g" \
    > genesis.json && rm genesis-template.json

# # # Step 8: Initialize the node
RUN ./geth init --datadir node${NODE_ID} genesis.json

# # # Create a node-specific start script
RUN source .env && \
    export VARNAME1="ADDRESS${NODE_ID}" && \
    touch start${NODE_ID}.sh && \
    chmod +x start${NODE_ID}.sh && \
    echo "touch /tmp/pwd && ./geth \\" >> start${NODE_ID}.sh && \
    echo "  --datadir=node${NODE_ID} \\" >> start${NODE_ID}.sh && \
    echo "  --syncmode \"full\" \\" >> start${NODE_ID}.sh && \
    echo "  --port 3031${NODE_IP} \\" >> start${NODE_ID}.sh && \
    echo "  --networkid 20230901 \\" >> start${NODE_ID}.sh && \
    echo "  --identity ${NODE_ID} \\" >> start${NODE_ID}.sh && \
    echo "  --miner.gasprice 0 \\" >> start${NODE_ID}.sh && \
    echo "  --miner.gaslimit 30000000 \\" >> start${NODE_ID}.sh && \
    echo "  --http \\" >> start${NODE_ID}.sh && \
    echo "  --http.addr 0.0.0.0 \\" >> start${NODE_ID}.sh && \
    echo "  --http.corsdomain \"*\" \\" >> start${NODE_ID}.sh && \
    echo "  --http.port 854${NODE_IP} \\" >> start${NODE_ID}.sh && \
    echo "  --authrpc.port 855${NODE_IP} \\" >> start${NODE_ID}.sh && \
    echo "  --http.vhosts \"*\" \\" >> start${NODE_ID}.sh && \
    echo "  --http.api admin,clique,debug,eth,miner,net,personal,rpc,txpool,web3 \\" >> start${NODE_ID}.sh && \
    echo "  --mine \\" >> start${NODE_ID}.sh && \
    echo "  --gpo.ignoreprice 0 \\" >> start${NODE_ID}.sh && \
    echo "  --allow-insecure-unlock \\" >> start${NODE_ID}.sh && \
    echo "  --rpc.enabledeprecatedpersonal \\" >> start${NODE_ID}.sh && \
    echo "  --unlock ${!VARNAME1} \\" >> start${NODE_ID}.sh && \
    echo "  --miner.etherbase ${!VARNAME1} \\" >> start${NODE_ID}.sh && \
    echo "  --maxpeers 4 \\" >> start${NODE_ID}.sh && \
    echo "  --nodiscover \\" >> start${NODE_ID}.sh && \
    # echo "  --ethstats node${NODE_ID}:secret@172.30.0.100:3000 \\" >> start${NODE_ID}.sh && \
    echo "  --config node${NODE_ID}/config.toml \\" >> start${NODE_ID}.sh && \
    echo "  --password /tmp/pwd \$1" >> start${NODE_ID}.sh

# # # Ports: Expose the node's port and protocol dynamically
EXPOSE 3031${NODE_IP} 3031${NODE_IP}/udp

ENTRYPOINT ["sh", "-c", "/root/start${NODE_ID}.sh"]

# # docker network create --subnet=172.30.0.0/24 eth-slc-infra_test

# # docker run --rm -h node${NODE_ID} --name node${NODE_ID} -p 0.0.0.0:854${NODE_IP}:854${NODE_IP} --network eth-slc-infra_test --ip 172.30.0.10${NODE_IP}  geth-poa-node${NODE_ID}
