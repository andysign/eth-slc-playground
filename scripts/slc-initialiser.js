#!/usr/bin/env node

/**
 * Initialise the DocStore factory (grammar and cto), then the DealData factory and creates the 1st docs NFT
 *
 * usage: ./data-n-docs-initialiser.js <PATH_GRAMMAR> <PATH_CTO> <[PORT]> <[IPFS_PORT]>
 * usageJS: const { dataAndDocsInitialiser } = require('./data-n-docs-initialiser.js'); // ...
 */

async function dataAndDocsInitialiser(PATH_GRAMMAR, PATH_CTO, PORT, IPFS_PORT) {
  const { deployDocStore } = require('./docstore-deployer.js');
  const { deployDealData } = require('./dealdata-deployer.js');
  const { mintDocStore } = require("./docstore-mint.js");

  let addressDocStore, addressDealData, id;

  try {
    addressDocStore = await deployDocStore(PORT);
    addressDealData = await deployDealData(PORT);
  } catch (error) {
    console.log(`Error while deploying: ${error}`);
    process.exit(1);
  }

  try {
    id = await mintDocStore(addressDocStore, PATH_GRAMMAR, PATH_CTO, PORT, IPFS_PORT);
  } catch (error) {
    console.log(`Error minting: ${error}`);
    process.exit(1);
  }

  const result = [ addressDocStore, addressDealData, Number(id) ];

  return result;
}

module.exports = { dataAndDocsInitialiser };

if (!module.parent) {
  const PATH_GRAMMAR_DEFAULT = "./template/text/grammar.tem.md";
  const PATH_CTO_DEFAULT = "./template/model/model.cto";
  const PORT_DEFAULT = 8545;
  const IPFS_PORT_DEFAULT = 5001;

  const args = process.argv.slice(2);

  const PATH_GRAMMAR = args.length > 0 ? args[0] : PATH_GRAMMAR_DEFAULT;
  const PATH_CTO = args.length > 1 ? args[1] : PATH_CTO_DEFAULT;
  const PORT = args.length > 2 ? args[2] : PORT_DEFAULT;
  const IPFS_PORT = args.length > 3 ? args[3] : IPFS_PORT_DEFAULT;

  dataAndDocsInitialiser(PATH_GRAMMAR, PATH_CTO, PORT, IPFS_PORT).then(arr=>console.log(`Result arr ${arr}`));
}
