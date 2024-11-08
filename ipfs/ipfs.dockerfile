# docker build -t ipfs-node -f ./ipfs.dockerfile .
FROM ipfs/kubo:release

ENV IPFS_PATH=/data/ipfs

# Enforce private network settings
ENV LIBP2P_FORCE_PNET=1 

# Copy swarm key
COPY swarm.key ${IPFS_PATH}/swarm.key

# Copy WebUI to be incorporated into the local DAG
COPY webui.car ${IPFS_PATH}/

# Copy init script which will run on startup
COPY ipfs-startup.sh /container-init.d