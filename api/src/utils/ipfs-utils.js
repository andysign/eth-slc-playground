/**
 * Ipfs utilities
 *
 * usageJS: import * as ipfsUtils from "./ipfs-utils";
 * OR
 * import { ipfsAdd, ipfsGet, ipfsCp, ipfsPin, ipfsAddCopyPin } from "./ipfs-utils";
 *
 */

import * as fs from "fs";

export async function ipfsAdd(DATA) {
  if (!DATA) throw new Error(`InvalidArgs`);

  // const file = await fs.openAsBlob(DATA, { type: "text/plain" });
  const blob = new Blob([DATA], { type : 'plain/text' });
  const form = new FormData();
  // form.append("file", file);
  form.append("file", blob);

  const url = `http://localhost:${process.env.IPFS_PORT || 5001}/api/v0/add?cid-version=${process.env.CID_VERSION || 0}&pin=false`;

  let body, json;
  try {
    body = await fetch(url, { method: "POST", body: form });
    json = await body.json();
  } catch (error) {
    console.log("ipfsAddError:", JSON.stringify(error));
    throw new Error("ipfsAddError: " + JSON.stringify(error));
  }

  return json?.Hash || "";
}

export async function ipfsGet(CID, OUT) {
  if (!CID || !OUT) throw new Error(`InvalidArgs`);

  const url = `http://localhost:${process.env.IPFS_PORT || 5001}/api/v0/cat?arg=${CID}`;
  // NB using /cat rather than /get (which returns a tarball)
  
  let body, buffer;
  try {
    body = await fetch(url, { method: "POST" });
    buffer = await body.arrayBuffer();
    await fs.promises.writeFile(OUT, Buffer.from(buffer));
  } catch (error) {
    console.log("ipfsGetError:", JSON.stringify(error));
    throw new Error("ipfsGetError: " + JSON.stringify(error));
  }

  return OUT;
}

export async function ipfsCp(CID, PATH) {
  if (!CID || !PATH) throw new Error(`InvalidArgs`);

  const url = `http://localhost:${process.env.IPFS_PORT || 5001}/api/v0/files/cp?arg=/ipfs/${CID}&arg=${PATH}`;

  let res;
  try {
    res = await fetch(url, { method: "POST" });
  } catch (error) {
    console.log("ipfsCopyError:", JSON.stringify(error));
    throw new Error("ipfsCopyError: " + JSON.stringify(error));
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
    console.log("ipfsPinError:", JSON.stringify(error));
    throw new Error("ipfsPinError: " + JSON.stringify(error));
  }

  if (!res.ok) {
    console.log("ipfsPinError");
    throw new Error("ipfsPinError");
  }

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
    console.log("ipfsAddCopyPinError:", JSON.stringify(error));
    throw new Error("ipfsAddCopyPinError: " + JSON.stringify(error));
  }

  return CID;
}
