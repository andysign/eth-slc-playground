/**
 * Get token URI and based on it get the data.json.
 *
 * usageJS: import { getData } from "./get-data-by-id"; // ...
 */

import { ipfsGet } from "./ipfs-utils";
import { getTokenURI } from "./factory-utils";

export async function getData(ADDRESS, ID) {
  if (!ADDRESS || ID == undefined) throw new Error(`InvalidArgs`);

  const NAME = "DealData";
  
  let tokenURI, cid;
  try {
    tokenURI = await getTokenURI(NAME, ADDRESS, ID);
    cid = tokenURI.replace("ipfs://", "");
  } catch (error) {
    console.log("ErrorGetCid:", error);
    throw new Error("ErrorGetCid: " + error);
  }

  let dealDataMetadata, json, dataCID;
  try {
    dealDataMetadata = await ipfsGet(cid);
    json = await JSON.parse(dealDataMetadata);
    dataCID = json?.file_url;
    if (!dataCID) {
      console.log("NoMetaFileURL");
      throw new Error("NoMetaFileURL");
    }
  } catch (error) {
    console.log("ErrorIpfsGetMeta:", JSON.stringify(error));
    throw new Error("ErrorIpfsGetMeta: " + JSON.stringify(error));
  }

  let dataWithAddress;
  try {
    dataWithAddress = await ipfsGet(dataCID);
  } catch (error) {
    console.log("ErrorIpfsGetData:", JSON.stringify(error));
    throw new Error("ErrorIpfsGetData: " + JSON.stringify(error));
  }

  return dataWithAddress;
}
