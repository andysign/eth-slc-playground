/**
 * Get token URI and based on it get the data.json.
 *
 * usageJS: import { getData } from "./get-data-by-id"; // ...
 */

import { ethers } from "ethers";
import * as path from "path";
import * as fs from "fs";
import * as crypto from "crypto";
import { loadFactory } from "./factory-utils";
import { ipfsGet } from "./ipfs-utils";

export async function getData(ADDRESS, ID, OUT) {
  if (!ADDRESS || ID == undefined || !OUT) throw new Error(`InvalidArgs`);

  const PATH_TMP = `/tmp/meta-${crypto.randomUUID().substring(0, 13)}.json`;
  const NAME = "DealData";

  const { abi, bytecode, signer } = await loadFactory(NAME);
  
  let data, tokenURI, cid;
  try {
    const itemStoreFactory = new ethers.ContractFactory(abi, bytecode, signer);
    data = await itemStoreFactory.attach(ADDRESS);
    console.log("Data:",data);
    tokenURI = await data.tokenURI(ID);
    console.log("URI:",tokenURI);
    cid = tokenURI.replace("ipfs://", "");
  } catch (error) {
    console.log("ErrorGetCid:", error);
    process.exit(1);
  }

  let metaRaw = null, meta = null, file_url = null;
  try {
    await ipfsGet(cid, PATH_TMP);
    metaRaw = await fs.promises.readFile(path.resolve(PATH_TMP), "utf8");
    meta = await JSON.parse(metaRaw);
    file_url = meta?.file_url;
    if (!file_url) {
      console.log("NoMetaFileUrl");
      process.exit(1)
    }
    cid = file_url;
    await fs.promises.unlink(PATH_TMP, { force: true });
  } catch (error) {
    console.log("ErrorIpfsGetMeta:", JSON.stringify(error));
    process.exit(1);
  }

  try {
    await fs.promises.mkdir(path.dirname(OUT), { recursive: true });
    await ipfsGet(cid, OUT);
    metaRaw = await fs.promises.readFile(path.resolve(OUT), "utf8");
  } catch (error) {
    console.log("ErrorIpfsGetData:", JSON.stringify(error));
    process.exit(1);
  }

  return OUT;
}
