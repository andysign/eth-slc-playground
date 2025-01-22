/**
 * Initialise the DocStore factory (grammar and cto), then the DealData factory and creates the 1st docs NFT
 *
 * usageJS: import { dataAndDocsInitialiser } from "./slc-initialiser"; // ...
 */

import { deployFactory } from './factory-utils';
import { mintDocStore } from './docstore-mint';

export async function dataAndDocsInitialiser(PATH_GRAMMAR, PATH_CTO) {
  if (!PATH_GRAMMAR || !PATH_CTO) throw new Error(`InvalidArgs`);

  const docStoreFactoryName = "DocumentStore";
  const dealDataFactoryName = "DealData";

  let addressDocStore, addressDealData, id;
  try {
    addressDocStore = await deployFactory(docStoreFactoryName);
    addressDealData = await deployFactory(dealDataFactoryName);
  } catch (error) {
    console.log(`Error while deploying: ${error}`);
    throw new Error(`Error while deploying: ${error}`);
  }

  try {
    id = await mintDocStore(addressDocStore, PATH_GRAMMAR, PATH_CTO);
  } catch (error) {
    console.log(`Error minting document: ${error}`);
    throw new Error(`Error minting document: ${error}`);
  }

  const result = [ addressDocStore, addressDealData, Number(id) ];

  return result;
}
