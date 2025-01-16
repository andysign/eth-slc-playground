/**
 * Pins an existing IPFS obj to making sure such obj doesn't get cleaned by the garbage collector
 *
 * usageJS: import { ipfsPin } from "./ipfs-pin"; // ...
 */

import * as fetch from "node-fetch";

export async function ipfsPin(CID, ALIAS, PORT) {
  const url = `http://localhost:${PORT}/api/v0/pin/add?arg=${CID}&name=${ALIAS}&recursive=false`;

  if (!CID || !ALIAS || !PORT) throw new Error(`InvalidArgs`);

  let res;
  try {
    res = await fetch(url, { method: "POST" });
  } catch (error) {
    console.log(JSON.stringify(error));
    process.exit(1);
  }

  if (!res.ok) process.exit(1);

  return CID;
}
