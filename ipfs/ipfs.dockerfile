# docker build -t ipfs-node -f ./ipfs.dockerfile .
FROM ipfs/kubo:v0.31.0

ENV IPFS_PATH=/data/ipfs

# Enforce private network settings
ENV LIBP2P_FORCE_PNET=1 

# Copy swarm key
COPY swarm.key ${IPFS_PATH}/swarm.key

# Copy WebUI to be incorporated into the local DAG
COPY ipfs-webui@v4.3.2.car ${IPFS_PATH}/webui.car

# Copy init script which will run on startup
COPY ipfs-startup.sh /container-init.d

# docker network create --subnet=172.30.0.0/24 eth-slc-infra_test
# docker run --rm -h ipfs-node --name ipfs01 -p 5001:5001 --network eth-slc-infra_test --ip 172.30.0.11 ipfs-node