/**
 * Get token URI and, based on that, get the grammar and the cto.
 *
 * usageJS: import { getDocuments } from "./get-docs-by-id"; // ...
 */

import { ipfsGet } from "./ipfs-utils";
import { getTokenURI } from "./factory-utils";

export async function getDocuments(ADDRESS, ID) {
  if (!ADDRESS || ID == undefined) throw new Error(`InvalidArgs`);

  const NAME = "DocumentStore";

  let metaDataURI, cid;
  try {
    metaDataURI = await getTokenURI(NAME, ADDRESS, ID);
    cid = metaDataURI.replace("ipfs://", "");
  } catch (error) {
    console.log("ErrorCid:", error);
    throw new Error("ErrorCid: " + error);
  }

  let docsMetadata, json, grammarCID, modelCID;
  try {
    docsMetadata = await ipfsGet(cid);
    json = await JSON.parse(docsMetadata);
    grammarCID = json?.custom_fields?.grammar_tem_md;
    modelCID = json?.custom_fields?.model_cto;
    if (!grammarCID || !modelCID) {
      console.log("ErrGrammarOrCtoNotFound");
      throw new Error("ErrGrammarOrCtoNotFound");
    }
  } catch (error) {
    console.log("ErrorIpfsGetMetadata:", JSON.stringify(error));
    throw new Error("ErrorIpfsGetMetadata: " + JSON.stringify(error));
  }

  let grammar, model;
  try {
    grammar = await ipfsGet(grammarCID);
    model = await ipfsGet(modelCID);
  } catch (error) {
    console.log("ErrorUnableToGetDocuments:", JSON.stringify(error));
    throw new Error("ErrorUnableToGetDocuments: " + JSON.stringify(error));
  }

  return [grammar, model];
}
