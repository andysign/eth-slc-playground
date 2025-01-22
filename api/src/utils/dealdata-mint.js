/**
 * Mints a brand new NFT representing the deal data.
 *
 * usageJS: import { mintDealData } from "./dealdata-mint"; // ...
 */


import * as fs from "fs";
import * as crypto from "crypto";
import { ipfsAddCopyPin } from "./ipfs-utils";
import { mintToken } from "./factory-utils";

export async function mintDealData(ADDRESS, DATA) {
  if (!ADDRESS || !DATA) throw new Error(`InvalidArgs`);

  const NAME = "DealData";
  // const PATH_TMP = `/tmp/meta-${crypto.randomUUID().substring(0, 13)}.json`;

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
