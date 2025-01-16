/**
 * Mints a brand new NFT representing the deal data.
 *
 * usageJS: import { mintDealData } from "./dealdata-mint"; // ...
 */

import { ethers } from "ethers";
import * as fs from "fs";
import * as crypto from "crypto";
import { ipfsAdd } from "./ipfs-add";
import { ipfsCp } from "./ipfs-cp";
import { ipfsPin } from "./ipfs-pin";

export async function mintDealData(ADDRESS, PATH_DATA, PORT, IPFS_PORT) {
  const URL = `http://localhost:${PORT}`;
  const NAME = "DealData";

  const IPFS_CID_V = 0;

  const PATH_TMP = `/tmp/meta-${crypto.randomUUID().substring(0, 13)}.json`;

  if (!ADDRESS || !PATH_DATA  || !PORT || !IPFS_PORT) throw new Error(`InvalidArgs`);

  const ipfsAddCopyPin = async (PATH) => {
    try {
      const CID = await ipfsAdd(PATH, IPFS_CID_V, IPFS_PORT);
      await ipfsCp(CID, `/${CID}`, IPFS_PORT);
      await ipfsPin(CID, CID, IPFS_PORT);
      return CID;
    } catch (e) {
      console.log(`Error: ${e}`);
      process.exit(1);
    }
  }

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
    process.exit(1); // Exit with a non-zero status code on error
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
    process.exit(1); // Exit with a non-zero status code on error
  }
}
