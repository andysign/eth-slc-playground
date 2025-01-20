/**
 * Mints a brand new NFT representing the deal data.
 *
 * usageJS: import { mintDealData } from "./dealdata-mint"; // ...
 */

import { ethers } from "ethers";
import * as fs from "fs";
import * as crypto from "crypto";
import { ipfsAddCopyPin } from "./ipfs-utils";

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

  let artifact = null;
  try {
    artifact = await import(`../assets/${NAME}.json`);
  } catch (error) {
    console.error("Error reading contract artifact:", error.message);
    throw new Error("Error reading contract artifact:", error.message);
  }
  const { abi, bytecode } = artifact;

  const provider = new ethers.JsonRpcProvider(URL);
  const signer = await provider.getSigner();
  try {
    const DealData = new ethers.ContractFactory(abi, bytecode, signer);
    const dealData = await DealData.attach(ADDRESS);

    const tx = await dealData.safeMint(signer.address, cid);
    const receipt = await tx.wait();
    const { tokenId } = receipt.logs.find((l) => l.eventName == "Transfer").args;
    return tokenId.toString();
  } catch (error) {
    console.error("Error minting Data NFT:", error.message);
    throw new Error("Error minting Data NFT:", error.message);
  }
}
