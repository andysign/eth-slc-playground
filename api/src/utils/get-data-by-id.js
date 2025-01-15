#!/usr/bin/env node

/**
 * Get token URI and based on it get the data.json.
 *
 * usage: ./get-data-by-id.js <ADDRESS> <[ID]> <[OUT]> <[PORT]> <[IPFS_PORT]>
 * usageJS: const { getData } = require('./get-data-by-id.js'); // ...
 */

async function getData(ADDRESS, ID, OUT, PORT, IPFS_PORT) {
  const { ethers } = require("ethers");
  const path = require("path");
  const fs = require("fs");
  const crypto = require("crypto");

  const { ipfsGet } = require("./ipfs-get.js");

  const URL = `http://localhost:${PORT}`;
  const PATH_TMP = `/tmp/meta-${crypto.randomUUID().substring(0, 13)}.json`;

  const NAME = "DealData";

  if (!ADDRESS || ID == undefined || !OUT || !PORT || !IPFS_PORT) throw new Error(`InvalidArgs`);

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
  const Data = new ethers.ContractFactory(abi, bytecode, signer);

  let data, tokenURI, cid;
  try {
    data = await Data.attach(ADDRESS);
    tokenURI = await data.tokenURI(ID);
    cid = tokenURI.replace("ipfs://", "");
  } catch (error) {
    console.log("ErrorGetCid:", error);
    process.exit(1);
  }

  let metaRaw = null, meta = null, file_url = null;
  try {
    await new Promise(r => setTimeout(r, 200));
    await ipfsGet(cid, PATH_TMP, IPFS_PORT);
    await new Promise(r => setTimeout(r, 200));
    metaRaw = fs.readFileSync(path.resolve(PATH_TMP), "utf8");
    meta = await JSON.parse(metaRaw);
    file_url = meta?.file_url;
    if (!file_url) {
      console.log("NoMetaFileUrl");
      process.exit(1)
    }
    cid = file_url;
    fs.unlinkSync(PATH_TMP);
  } catch (error) {
    console.log("ErrorIpfsGetMeta:", JSON.stringify(error));
    process.exit(1);
  }

  try {
    fs.mkdirSync(path.dirname(OUT), { recursive: true });
    await ipfsGet(cid, OUT, IPFS_PORT);
    metaRaw = fs.readFileSync(path.resolve(OUT), "utf8");
  } catch (error) {
    console.log("ErrorIpfsGetData:", JSON.stringify(error));
    process.exit(1);
  }

  return OUT;
}

module.exports = { getData };

if (!module.parent) {
  const ZERO = `0x${"0".repeat(40)}`;

  const ADDRESS_DEFAULT = ZERO;
  const ID_DEFAULT = 0;
  const OUT_DEFAULT = `/tmp/data-${require("crypto").randomUUID().substring(0, 13)}.json`;
  const PORT_DEFAULT = 8545;
  const IPFS_PORT_DEFAULT = 5001;

  const args = process.argv.slice(2);

  const ADDRESS = args.length > 0 ? args[0] : ADDRESS_DEFAULT;
  const ID = args.length > 1 ? parseInt(args[1]) : ID_DEFAULT;
  const OUT = args.length > 2 ? args[2] : OUT_DEFAULT;
  const PORT = args.length > 3 ? args[3] : PORT_DEFAULT;
  const IPFS_PORT = args.length > 4 ? args[4] : IPFS_PORT_DEFAULT;

  getData(ADDRESS, ID, OUT, PORT, IPFS_PORT).then(p=>console.log(`Deal data saved to path ${p}`));
}
