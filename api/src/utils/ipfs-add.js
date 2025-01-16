/**
 * Ipfs file uploader.
 *
 * usageJS: import { ipfsAdd } from "./ipfs-add"; // ...
 */

import { default as FormData } from "form-data";
import * as fetch from "node-fetch";
import * as fs from "fs";

export async function ipfsAdd(NAME, CID_VER, PORT) {
  if (!NAME || CID_VER == undefined || !PORT) throw new Error(`InvalidArgs`);

  const form = new FormData();
  form.append("file", fs.createReadStream(NAME));

  const url = `http://localhost:${PORT}/api/v0/add?cid-version=${CID_VER}&pin=false`;

  let body, json;
  try {
    body = await fetch(url, { method: "POST", body: form });
    json = await body.json();
    return json?.Hash || "";
  } catch (error) {
    console.log(JSON.stringify(error));
    process.exit(1);
  }
}
