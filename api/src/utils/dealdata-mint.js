/**
 * Mints a brand new NFT representing the deal data.
 *
 * usageJS: import { mintDealData } from "./dealdata-mint"; // ...
 */

import { ethers } from "ethers";
import * as fs from "fs";
import * as crypto from "crypto";
import { ipfsAddCopyPin } from "./ipfs-utils";
import { loadFactory } from "./factory-utils";

export async function mintDealData(ADDRESS, PATH_DATA) {
  if (!ADDRESS || !PATH_DATA) throw new Error(`InvalidArgs`);

  const URL = `http://localhost:${process.env.NODE_PORT || 8545}`;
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
  
  const { abi, bytecode, signer } = await loadFactory(NAME);

  let dealData, tx, receipt;
  try {
    const itemStoreFactory = new ethers.ContractFactory(abi, bytecode, signer);
    dealData = await itemStoreFactory.attach(ADDRESS);
    tx = await dealData.safeMint(signer.address, cid);
    receipt = await tx.wait();
    const { tokenId } = receipt.logs.find((l) => l.eventName == "Transfer").args;
    return tokenId.toString();
  } catch (error) {
    console.error("Error minting Data NFT:", error.message);
    process.exit(1); // Exit with a non-zero status code on error
  }
}
