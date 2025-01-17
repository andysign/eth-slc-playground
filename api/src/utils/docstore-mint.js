/**
 * Mints a brand new non-transferable NFT to represent the document store.
 *
 * usageJS: import { mintDocStore } from "./docstore-mint"; // ...
 */

import { ethers } from "ethers";
import * as fs from "fs";
import * as crypto from "crypto";
import { ipfsAddCopyPin } from "./ipfs-utils";

export async function mintDocStore(ADDRESS, PATH_GRAMMAR, PATH_CTO, PORT, IPFS_PORT) {
  if (!ADDRESS || !PATH_GRAMMAR || !PATH_CTO) throw new Error(`InvalidArgs`);

  const URL = `http://localhost:${PORT}`;
  const NAME = "DocumentStore";
  const IPFS_CID_VER = 0;
  const PATH_TMP = `/tmp/meta-${crypto.randomUUID().substring(0, 13)}.json`;

  const metadata = {
    custom_fields: { grammar_tem_md: null, model_cto: null },
    name: "Docs",
    description: "NFT containing links to two SLC files, grammar.tem.md and model.cto",
    file_url: "javascript:undefined",
  }

  let cid = null;

  cid = await ipfsAddCopyPin(PATH_GRAMMAR, IPFS_CID_VER, IPFS_PORT);
  metadata.custom_fields.grammar_tem_md = cid;

  cid = await ipfsAddCopyPin(PATH_CTO, IPFS_CID_VER, IPFS_PORT);
  metadata.custom_fields.model_cto = cid;

  fs.writeFileSync(PATH_TMP, JSON.stringify(metadata, "", "  "));
  cid = await ipfsAddCopyPin(PATH_TMP, IPFS_CID_VER, IPFS_PORT);
  fs.unlinkSync(PATH_TMP);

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
    const DOCS = new ethers.ContractFactory(abi, bytecode, signer);
    const contractDocs = await DOCS.attach(ADDRESS);

    const tx = await contractDocs.safeMint(signer.address, cid);
    const receipt = await tx.wait();
    const { tokenId } = receipt.logs.find((l) => l.eventName == "Transfer").args;
    return tokenId.toString();
  } catch (error) {
    console.error("Error minting DocumentStore NFT:", error.message);
    process.exit(1); // Exit with a non-zero status code on error
  }
}
