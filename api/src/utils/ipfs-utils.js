/**
 * Ipfs utilities
 *
 * usageJS: import * as ipfsUtils from "./ipfs-utils";
 * OR
 * import { ipfsAdd, ipfsGet, ipfsCp, ipfsPin, ipfsAddCopyPin } from "./ipfs-utils";
 *
 */

import * as fs from "fs";
import { performance } from "perf_hooks";

export async function ipfsAdd(NAME) {
  if (!NAME) throw new Error(`InvalidArgs`);

  const file = await fs.openAsBlob(NAME, { type: "text/plain" });
  const form = new FormData();
  form.append("file", file);

  const url = `http://localhost:${process.env.IPFS_PORT || 5001}/api/v0/add?cid-version=${process.env.CID_VERSION || 0}&pin=false`;

  let body, json;
  try {
    body = await fetch(url, { method: "POST", body: form });
    json = await body.json();
    return json?.Hash || "";
  } catch (error) {
    console.log("ipfsAddError:", error.message);
    throw new Error("ipfsAddError:", error.message);
  }
}

export async function ipfsGet(CID, OUT) {
  if (!CID || !OUT) throw new Error(`InvalidArgs`);

  const url = `http://localhost:${process.env.IPFS_PORT || 5001}/api/v0/cat?arg=${CID}`;

  let body, buffer, output;
  try {
    body = await fetch(url, { method: "POST" });
    buffer = await body.arrayBuffer();
    output = Buffer.from(buffer);
    } catch (error) {
    console.log("ipfsGetError:", error.message);
    throw new Error("ipfsGetError:", error.message);
  }
  
  await fs.promises.createWriteStream(OUT).write(output);

  return OUT;
}

export async function ipfsCp(CID, PATH) {
  if (!CID || !PATH) throw new Error(`InvalidArgs`);

  const url = `http://localhost:${process.env.IPFS_PORT || 5001}/api/v0/files/cp?arg=/ipfs/${CID}&arg=${PATH}`;

  let res;
  try {
    res = await fetch(url, { method: "POST" });
  } catch (error) {
    console.log("ipfsCopyError:", error.message);
    throw new Error("ipfsCopyError:", error.message);
  }

  if (!res.ok) {
    if ((await res.json()).Message.includes("already has entry")) return PATH;
    throw new Error(await res.json());
  }

  return PATH;
}

export async function ipfsPin(CID, ALIAS) {
  if (!CID || !ALIAS) throw new Error(`InvalidArgs`);

  const url = `http://localhost:${process.env.IPFS_PORT || 5001}/api/v0/pin/add?arg=${CID}&name=${ALIAS}&recursive=false`;

  let res;
  try {
    res = await fetch(url, { method: "POST" });
  } catch (error) {
    console.log("ipfsPinError:", error.message);
    throw new Error("ipfsPinError:", error.message);
  }

  if (!res.ok) process.exit(1);

  return CID;
}

export async function ipfsAddCopyPin(PATH) {
  if (!PATH) throw new Error(`InvalidArgs`);

  let CID;
  try {
    CID = await ipfsAdd(PATH);
    await ipfsCp(CID, `/${CID}`);
    await ipfsPin(CID, CID);
  } catch (error) {
    console.log("ipfsAddCopyPinError:", error.message);
    throw new Error("ipfsAddCopyPinError:", error.message);
  }

  return CID;
}
