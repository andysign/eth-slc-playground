# docker build -t geth-poa-node04 -f ./node04.dockerfile .

# Starting From A Stable Alpine Image
FROM alpine:3.13
## To specify a specific platform image you can use the --platform flag shown below
## FROM --platform=linux/arm64 alpine:3.13@sha256:448028a5480dcea5eae6ed1442fb85a44921c41972a405987883aee3abdaf410
## FROM --platform=linux/arm64 alpine:3.13
## FROM alpine:3.13
WORKDIR /root

# Adding the Ethereum GoLang Clinet
COPY --from=ethereum/client-go:v1.13.4 /usr/local/bin/geth .
## To specify a specific platform image you can use the --platform flag shown below
## COPY --from=ethereum/client-go:v1.10.14@sha256:4aa354e5d2b8e0551de5d5f3cc45794a301e3b419369818c6bbb79ab8555d17a /usr/local/bin/geth .
RUN mv geth /usr/local/bin/
RUN ln -s /usr/local/bin/geth .

# Updating and Installing Bash
RUN apk update && \
    apk add bash

# Changing the Shell
SHELL ["/bin/bash", "-c"]

# Building: 1st Time: Step 1: Create a root folder for the node
RUN mkdir -p node04

# Building: 1st Time: Step 2: Create a node specific environment file (.env) that has account and node info and move it to the root folder
COPY ./docker/.env.node04 /root/.env

# Building: 1st Time: Step 3: Importing the corresponding account of the node with password
RUN source .env && \
    ./geth --datadir node04 account import --password <(echo) <(echo $PRIVKEY04)

# Building: 1st Time: Step 4: Set up the key for the node
RUN source .env && \
    mkdir -p node04/geth && \
    echo $NODEKEY04 > node04/geth/nodekey

# Building: 1st Time: Step 5: Creating a static Json for specifying the array of peer nodes
RUN source .env && \
    export URL01="enode://${NODEURL01}@${NODEIPA01}:30311" && \
    export URL02="enode://${NODEURL02}@${NODEIPA02}:30312" && \
    export URL03="enode://${NODEURL03}@${NODEIPA03}:30313" && \
    export URL04="enode://${NODEURL04}@${NODEIPA04}:30314" && \
    export URL05="enode://${NODEURL05}@${NODEIPA05}:30315" && \
    export arr="\"$URL01\",\"$URL02\",\"$URL03\",\"$URL05\"" && \
    touch config.toml && \
    echo "[Node.P2P]" >> config.toml && \
    echo "BootstrapNodes = []" >> config.toml && \
    echo "StaticNodes = [" >> config.toml && \
    echo $arr >> config.toml && \
    echo "]" >> config.toml && \
    mv config.toml node04/

# Building: 1st Time: Step 6: Create a template for the genesis file which can be used to create the actual genesis file later on
COPY ./genesis-template.json /root/genesis-template.json

# Building: 1st Time: Step 7: Creating the actual genesis file from the genesis template created earlier
RUN source .env && \
    cat genesis-template.json | \
    sed "s/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/${ADDRESS01:2}/g" | \
    sed "s/BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB/${ADDRESS02:2}/g" | \
    sed "s/CCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC/${ADDRESS03:2}/g" | \
    sed "s/DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD/${ADDRESS04:2}/g" | \
    sed "s/EEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEE/${ADDRESS05:2}/g" \
    > genesis.json && rm genesis-template.json

# Building: 1st Time: Step 8: Initialising the node with the appropriate data directory
RUN ./geth init --datadir node04 genesis.json

# Starting: Start the shell script to run the node
RUN source .env && \
    touch start04.sh && \
    chmod +x start04.sh && \
    echo "touch /tmp/pwd && ./geth \\" >> start04.sh && \
    echo "  --datadir=node04 \\" >> start04.sh && \
    echo "  --syncmode \"full\" \\" >> start04.sh && \
    echo "  --port 30314 \\" >> start04.sh && \
    echo "  --networkid 20230901 \\" >> start04.sh && \
    echo "  --identity 04 \\" >> start04.sh && \
    echo "  --miner.gasprice 0 \\" >> start04.sh && \
    echo "  --miner.gaslimit 30000000 \\" >> start04.sh && \
    echo "  --http \\" >> start04.sh && \
    echo "  --http.addr 0.0.0.0 \\" >> start04.sh && \
    echo "  --http.corsdomain \"*\" \\" >> start04.sh && \
    echo "  --http.port 8544 \\" >> start04.sh && \
    echo "  --authrpc.port 8554 \\" >> start04.sh && \
    echo "  --http.vhosts \"*\" \\" >> start04.sh && \
    echo "  --http.api admin,clique,debug,eth,miner,net,personal,rpc,txpool,web3 \\" >> start04.sh && \
    echo "  --mine \\" >> start04.sh && \
    echo "  --gpo.ignoreprice 0 \\" >> start04.sh && \
    echo "  --allow-insecure-unlock \\" >> start04.sh && \
    echo "  --rpc.enabledeprecatedpersonal \\" >> start04.sh && \
    echo "  --unlock ${ADDRESS04} \\" >> start04.sh && \
    echo "  --miner.etherbase ${ADDRESS04} \\" >> start04.sh && \
    echo "  --maxpeers 4 \\" >> start04.sh && \
    echo "  --nodiscover \\" >> start04.sh && \
    echo "  --ethstats node04:secret@172.30.0.100:3000 \\" >> start04.sh && \
    echo "  --config node04/config.toml \\" >> start04.sh && \
    echo "  --password /tmp/pwd \$1" >> start04.sh

# Ports: Expose the node in the appropriate port, protocol and entry point
EXPOSE 30314 30314/udp

ENTRYPOINT ["sh", "-c", "/root/start04.sh"]

# docker network create --subnet=172.30.0.0/24 eth-slc-infra_test

# docker run --rm -h node04 --name node04 -p 0.0.0.0:8544:8544  --network eth-slc-infra_test --ip 172.30.0.104  geth-poa-node04
