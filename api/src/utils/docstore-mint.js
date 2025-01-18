/**
 * Mints a brand new non-transferable NFT to represent the document store.
 *
 * usageJS: import { mintDocStore } from "./docstore-mint"; // ...
 */

import { ethers } from "ethers";
import * as fs from "fs";
import * as crypto from "crypto";
import { ipfsAddCopyPin } from "./ipfs-utils";
import { loadFactory } from "./factory-utils";

export async function mintDocStore(ADDRESS, PATH_GRAMMAR, PATH_CTO) {
  if (!ADDRESS || !PATH_GRAMMAR || !PATH_CTO) throw new Error(`InvalidArgs`);

  const URL = `http://localhost:${process.env.NODE_PORT || 8545}`;
  const NAME = "DocumentStore";
  const PATH_TMP = `/tmp/meta-${crypto.randomUUID().substring(0, 13)}.json`;

  const metadata = {
    custom_fields: { grammar_tem_md: null, model_cto: null },
    name: "Docs",
    description: "NFT containing links to two SLC files, grammar.tem.md and model.cto",
    file_url: "javascript:undefined",
  }

  let cid = null;

  cid = await ipfsAddCopyPin(PATH_GRAMMAR);
  metadata.custom_fields.grammar_tem_md = cid;

  cid = await ipfsAddCopyPin(PATH_CTO);
  metadata.custom_fields.model_cto = cid;

  fs.writeFileSync(PATH_TMP, JSON.stringify(metadata, "", "  "));
  cid = await ipfsAddCopyPin(PATH_TMP);
  fs.unlinkSync(PATH_TMP);

  const { abi, bytecode, signer } = await loadFactory(NAME);

  let contractDocs, tx, receipt;
  try {
    const itemStoreFactory = new ethers.ContractFactory(abi, bytecode, signer);
    contractDocs = await itemStoreFactory.attach(ADDRESS);
    tx = await contractDocs.safeMint(signer.address, cid);
    receipt = await tx.wait();
    const { tokenId } = receipt.logs.find((l) => l.eventName == "Transfer").args;
    return tokenId.toString();
  } catch (error) {
    console.error("Error minting DocumentStore NFT:", error.message);
    process.exit(1); // Exit with a non-zero status code on error
  }
}
