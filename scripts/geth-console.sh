ln -sf geth-$(uname -s)-$(uname -m) geth;

if [ -n "$(find ./geth-data/keystore/ -type f -name 'UTC*' | head -n 1)" ] && [ -d "./geth-data/geth/chaindata/" ]; then
  echo "Continue";
else
  echo "PreparingChain";
  rm -rf geth-data/history;
  rm -rf geth-data/geth/LOCK;
  rm -rf geth-data/geth/nodekey;
  rm -rf geth-data/geth/*.rlp;
  rm -rf geth-data/geth/nodes/;
  rm -rf geth-data/geth/triecache/;
  cp geth-node-artifacts/UTC* geth-data/keystore/;
  cp geth-node-artifacts/nodekey geth-data/geth/;
fi;

echo "Starting";
./geth --config geth-node-artifacts/config.toml \
       --dev \
       --datadir geth-data/ \
       --allow-insecure-unlock \
       --unlock 0x010394e95e108465e438fd0af870f44ca47b87df \
       --password geth-node-artifacts/pwd.txt \
       console
