/**
 * Initialise the DocStore factory (grammar and cto), then the DealData factory and creates the 1st docs NFT
 *
 * usageJS: import { dataAndDocsInitialiser } from "./slc-initialiser"; // ...
 */

import { deployFactory } from './deploy-factory';
import { mintDocStore } from './docstore-mint';

export async function dataAndDocsInitialiser(PATH_GRAMMAR, PATH_CTO, PORT, IPFS_PORT) {
  let addressDocStore, addressDealData, id;
  const docStoreFactoryName = "DocumentStore";
  const dealDataFactoryName = "DealData";

  try {
    addressDocStore = await deployFactory(docStoreFactoryName, PORT);
    addressDealData = await deployFactory(dealDataFactoryName, PORT);
  } catch (error) {
    console.log(`Error while deploying: ${error}`);
    process.exit(1);
  }

  try {
    id = await mintDocStore(addressDocStore, PATH_GRAMMAR, PATH_CTO, PORT, IPFS_PORT);
  } catch (error) {
    console.log(`Error minting document: ${error}`);
    process.exit(1);
  }

  const result = [ addressDocStore, addressDealData, Number(id) ];

  return result;
}
