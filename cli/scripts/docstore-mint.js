#!/usr/bin/env node

/**
 * Mints a brand new non-transferable NFT to represent the document store.
 *
 * usage: ./docstore-mint.js <OPTIONAL_ADDRESS> <[PATH_GRAMMAR]> <[PATH_CTO]> <[PORT]> <[IPFS_PORT]>
 * usageJS: const { mintDocStore } = require("./docstore-mint.js"); // ...
 */

async function mintDocStore(ADDRESS, PATH_GRAMMAR, PATH_CTO, PORT, IPFS_PORT) {
  const hre = require("hardhat");
  const { ethers } = require("ethers");
  const fs = require("fs");

  const { ipfsAdd } = require("./ipfs-add.js");
  const { ipfsCp } = require("./ipfs-cp.js");
  const { ipfsPin } = require("./ipfs-pin.js");

  const URL = `http://localhost:${PORT}`;
  const NAME = "DocumentStore";

  const IPFS_CID_V = 0;

  const PATH_TMP = `/tmp/meta-${require("crypto").randomUUID().substring(0, 13)}.json`;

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

  if (!ADDRESS || !PATH_GRAMMAR || !PATH_CTO) throw new Error(`InvalidArgs`);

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

  let artifact = null;
  try {
    artifact = hre.artifacts.readArtifactSync(NAME);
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

module.exports = { mintDocStore }

if (!module.parent) {
  const ZERO = `0x${"0".repeat(40)}`;

  const ADDRESS_DEFAULT = ZERO;
  const PATH_GRAMMAR_DEFAULT = "../template/text/grammar.tem.md";
  const PATH_CTO_DEFAULT = "../template/model/model.cto";
  const PORT_DEFAULT = 8545;
  const IPFS_PORT_DEFAULT = 5001;

  const args = process.argv.slice(2);

  const ADDRESS = args.length ? args[0] : ADDRESS_DEFAULT;
  const PATH_GRAMMAR = args.length > 1 ? args[1] : PATH_GRAMMAR_DEFAULT;
  const PATH_CTO = args.length > 2 ? args[2] : PATH_CTO_DEFAULT;
  const PORT = args.length > 3 ? args[3] : PORT_DEFAULT;
  const IPFS_PORT = args.length > 4 ? args[4] : IPFS_PORT_DEFAULT;

  mintDocStore(ADDRESS, PATH_GRAMMAR, PATH_CTO, PORT, IPFS_PORT).then(id=>console.log(`Docs NFT tokenId ${id}`));
}
