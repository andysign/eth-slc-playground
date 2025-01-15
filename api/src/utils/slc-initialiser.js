/**
 * Initialise the DocStore factory (grammar and cto), then the DealData factory and creates the 1st docs NFT
 *
 * usageJS: import { dataAndDocsInitialiser } from "./slc-initialiser"; // ...
 */

import { deployDocStore } from './docstore-deployer';
import { deployDealData } from './dealdata-deployer';
import { mintDocStore } from './docstore-mint';

export async function dataAndDocsInitialiser(PATH_GRAMMAR, PATH_CTO, PORT, IPFS_PORT) {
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
