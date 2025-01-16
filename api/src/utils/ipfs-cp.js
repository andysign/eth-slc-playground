/**
 * Copy any IPFS files or dirs into the IPFS MFS so that it becomes visible in the UI.
 *
 * usageJS: import { ipfsCp } from "./ipfs-cp"; // ...
 */

import * as fetch from "node-fetch";

export async function ipfsCp(CID, PATH, PORT) {
  if (!CID || !PATH || !PORT) throw new Error(`InvalidArgs`);

  const url = `http://localhost:${PORT}/api/v0/files/cp?arg=/ipfs/${CID}&arg=${PATH}`;

  let res;
  try {
    res = await fetch(url, { method: "POST" });
  } catch (error) {
    console.log(JSON.stringify(error));
    process.exit(1);
  }

  if (!res.ok) {
    if ((await res.json()).Message.includes("already has entry")) return PATH;
    throw new Error(await res.json());
  }

  return PATH;
}
