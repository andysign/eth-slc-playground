/**
 * Mints a brand new NFT representing the deal data.
 *
 * usageJS: import { mintDealData } from "./dealdata-mint"; // ...
 */

import { ipfsAddCopyPin } from "./ipfs-utils";
import { mintToken } from "./factory-utils";

export async function mintDealData(ADDRESS, DATA) {
  if (!ADDRESS || !DATA) throw new Error(`InvalidArgs`);

  const NAME = "DealData";

  let cid = null;
  cid = await ipfsAddCopyPin(DATA);

  const metadata = {
    name: "Data",
    description: "SLC Deal Data data.json file",
    file_url: cid,
  }

  const data = JSON.stringify(metadata, "", "  ");

  cid = await ipfsAddCopyPin(data);
  
  const token = await mintToken(NAME, ADDRESS, cid);
  
  return token;
}
