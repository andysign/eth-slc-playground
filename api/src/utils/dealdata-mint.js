/**
 * Mints a brand new NFT representing the deal data.
 *
 * usageJS: import { mintDealData } from "./dealdata-mint"; // ...
 */


import * as fs from "fs";
import * as crypto from "crypto";
import { ipfsAddCopyPin } from "./ipfs-utils";
import { mintToken } from "./factory-utils";

export async function mintDealData(ADDRESS, PATH_DATA) {
  if (!ADDRESS || !PATH_DATA) throw new Error(`InvalidArgs`);

  const NAME = "DealData";
  const PATH_TMP = `/tmp/meta-${crypto.randomUUID().substring(0, 13)}.json`;

  let cid = null;
  cid = await ipfsAddCopyPin(PATH_DATA);

  const metadata = {
    name: "Data",
    description: "SLC Deal Data data.json file",
    file_url: cid,
  }

  fs.writeFileSync(PATH_TMP, JSON.stringify(metadata, "", "  "));

  cid = await ipfsAddCopyPin(PATH_TMP);
  
  return await mintToken(NAME, ADDRESS, cid);
}
