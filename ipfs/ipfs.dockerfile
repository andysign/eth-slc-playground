# docker build -t ipfs-node -f ./ipfs.dockerfile .
FROM ipfs/kubo:release

ENV IPFS_PATH=/data/ipfs

# Enforce private network settings
ENV LIBP2P_FORCE_PNET=1 

# Copy swarm key
COPY swarm.key ${IPFS_PATH}/swarm.key

# Copy WebUI to be incorporated into the local DAG
COPY webui.car ${IPFS_PATH}/

# Copy file which will run on startup
COPY ipfs-startup.sh /container-init.d

# Healthcheck for the container
# QmUNLLsPACCz1vLxQVkXqqLX5R1X345qqfHbsf67hvA3Nn is the CID of empty folder
# HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
#   CMD ipfs --api=/ip4/127.0.0.1/tcp/5001 dag stat /ipfs/QmUNLLsPACCz1vLxQVkXqqLX5R1X345qqfHbsf67hvA3Nn || exit 1

# Execute the daemon subcommand by default
# ENTRYPOINT ["/sbin/tini", "--", "/usr/local/bin/start_ipfs"]
# CMD ["daemon", "--migrate=true", "--agent-version-suffix=docker"]