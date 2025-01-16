/**
 * Get token URI and based on it get the data.json.
 * 
 * usageJS: import { getData } from "./get-data-by-id"; // ...
 */

import { ethers } from "ethers";
import * as path from "path";
import * as fs from "fs";
import * as crypto from "crypto";
import { ipfsGet } from "./ipfs-utils";

export async function getData(ADDRESS, ID, OUT, PORT, IPFS_PORT) {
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
