#!/usr/bin/env node

/**
 * Get token URI and based on that get grammar and cto.
 *
 * usage: ./get-docs-by-id.js <ADDRESS> <[ID]> <[OUT_GRAMMAR]> <[OUT_CTO]> <[PORT]> <[IPFS_PORT]>
 * usageJS: const { getDocuments } = require('./get-docs-by-id.js'); // ...
 */

async function getDocuments(ADDRESS, ID, OUT_GRAMMAR, OUT_CTO, PORT, IPFS_PORT) {
  const { ethers } = require("ethers");
  const path = require("path");
  const fs = require("fs");
  const crypto = require("crypto");

  const { ipfsGet } = require("./ipfs-get.js");

  const URL = `http://localhost:${PORT}`;
  const PATH_TMP = `/tmp/meta-${crypto.randomUUID().substring(0, 13)}.json`;

  const NAME = "DocumentStore";

  if (!ADDRESS || ID == undefined || !OUT_GRAMMAR || !OUT_CTO || !PORT || !IPFS_PORT) throw new Error(`InvalidArgs`);

  let artifact = null;
  try {
    artifact = await import(`../assets/${NAME}.json`);
  } catch (error) {
    console.error("Error reading contract artifact:", error.message);
    process.exit(1);
  }
  const { abi, bytecode } = artifact;
  const provider = new ethers.JsonRpcProvider(URL);
  const signer = await provider.getSigner();
  const DocumentStore = new ethers.ContractFactory(abi, bytecode, signer);

  let documentStore, tokenURI, cid;
  try {
    documentStore = await DocumentStore.attach(ADDRESS);
    tokenURI = await documentStore.tokenURI(ID);
    cid = tokenURI.replace("ipfs://", "");
  } catch (error) {
    console.log("ErrorCid:", error);
    process.exit(1);
  }

  let pathMeta = null;
  try {
    await new Promise(r => setTimeout(r, 200));
    pathMeta = await ipfsGet(cid, PATH_TMP, IPFS_PORT);
  } catch (error) {
    console.log("ErrorIpfsGetMetadata:", JSON.stringify(error));
    process.exit(1);
  }

  let metaRaw = null, meta = null;
  try {
    await new Promise(r => setTimeout(r, 200));
    metaRaw = fs.readFileSync(path.resolve(pathMeta), "utf8");
    meta = await JSON.parse(metaRaw);
    fs.unlinkSync(path.resolve(pathMeta));
  } catch (error) {
    console.log("ErrorRead:", JSON.stringify(error));
    process.exit(1);
  }

  const grammar_tem_md = meta?.custom_fields?.grammar_tem_md;
  const model_cto = meta?.custom_fields?.model_cto;

  if (!grammar_tem_md || !model_cto) process.exit(1);

  let pathGrammar, pathCto;
  try {
    cid = grammar_tem_md;
    fs.mkdirSync(path.dirname(OUT_GRAMMAR), { recursive: true });
    pathGrammar = await ipfsGet(cid, OUT_GRAMMAR, IPFS_PORT);
    cid  = model_cto;
    fs.mkdirSync(path.dirname(OUT_CTO), { recursive: true });
    pathCto  = await ipfsGet(cid, OUT_CTO, IPFS_PORT);
  } catch (error) {
    console.log("ErrorIpfsGetDoc:", JSON.stringify(error));
    process.exit(1);
  }

  return [pathGrammar, pathCto];
}

module.exports = { getDocuments }

if (!module.parent) {
  const ZERO = `0x${"0".repeat(40)}`;

  const ADDRESS_DEFAULT = ZERO;
  const ID_DEFAULT = 0;
  const OUT_GRAMMAR_DEFAULT = `/tmp/grammar-${require("crypto").randomUUID().substring(0, 13)}`;
  const OUT_CTO_DEFAULT = `/tmp/cto-${require("crypto").randomUUID().substring(0, 13)}`;
  const PORT_DEFAULT = 8545;
  const IPFS_PORT_DEFAULT = 5001;

  const args = process.argv.slice(2);

  const ADDRESS = args.length > 0 ? args[0] : ADDRESS_DEFAULT;
  const ID = args.length > 1 ? parseInt(args[1]) : ID_DEFAULT;
  const OUT_GRAMMAR = args.length > 2 ? args[2] : OUT_GRAMMAR_DEFAULT;
  const OUT_CTO = args.length > 3 ? args[3] : OUT_CTO_DEFAULT;
  const PORT = args.length > 4 ? args[4] : PORT_DEFAULT;
  const IPFS_PORT = args.length > 5 ? args[5] : IPFS_PORT_DEFAULT;

  getDocuments(ADDRESS, ID, OUT_GRAMMAR, OUT_CTO, PORT, IPFS_PORT).then(p=>console.log(`Documents saved to path ${p}`));
}
