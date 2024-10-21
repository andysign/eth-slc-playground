GETH="geth-$(uname -s)-$(uname -m)"
./$GETH --config geth-node-artifacts/config.toml \
        --dev \
        --datadir geth-data/ \
        --allow-insecure-unlock \
        --unlock 0x010394e95e108465e438fd0af870f44ca47b87df \
        --password geth-node-artifacts/pwd.txt \
        console
