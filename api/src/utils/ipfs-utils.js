/**
 * Ipfs utilities
 *
 * usageJS: import * as ipfsUtils from "./ipfs-utils";
 * OR
 * import { ipfsAdd, ipfsGet, ipfsCp, ipfsPin, ipfsAddCopyPin } from "./ipfs-utils";
 *
 */

import { default as FormData } from "form-data";
import * as fetch from "node-fetch";
import * as fs from "fs";
import * as tar from "tar";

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
    console.log("ipfsAddError:", JSON.stringify(error));
    process.exit(1);
  }
}

export async function ipfsGet(CID, OUT, PORT) {
  if (!CID || !OUT || !PORT) throw new Error(`InvalidArgs`);

  const url = `http://localhost:${PORT}/api/v0/get?arg=${CID}`;
  const PATH_TAR_TMP = `/tmp/tar-${crypto.randomUUID().substring(0, 13)}`;

  let response, bfr;
  try {
    response = await fetch(url, { method: "POST" });
    bfr = await response.buffer();

    await fs.promises.writeFile(PATH_TAR_TMP, bfr);

    await tar.extract({
      file: PATH_TAR_TMP,
      cwd: "/tmp/",
      onentry(entry) {
        if (entry.path !== CID) entry.resume();
      }
    });

    await fs.promises.rename("/tmp/" + CID, OUT);
    await fs.promises.unlink(PATH_TAR_TMP, { force: true });

    /*
    console.log("OLD EXTRACT USING BUFFER");
    response = await fetch(url, { method: "POST" });

    bfr = await response.buffer();

    await new Promise((res, rej) => {
      tar.extract({
        cwd: "/tmp/",
        onentry(entry) {
          if (entry.path === CID) entry.pipe(fs.createWriteStream(OUT));
          if (entry.path !== CID) entry.resume();
        },
      }).on("finish", res).on("error", rej).end(bfr);
    });
    const accPathTmp = await fs.promises.access("/tmp/" + CID);
    if (accPathTmp === undefined) await fs.promises.unlink("/tmp/" + CID);
    if (fs.existsSync(CID)) fs.unlinkSync(CID);
    */

  } catch (error) {
    console.log("ipfsGetError:", JSON.stringify(error));
    process.exit(1);
  }

  return OUT;
}

export async function ipfsCp(CID, PATH, PORT) {
  if (!CID || !PATH || !PORT) throw new Error(`InvalidArgs`);

  const url = `http://localhost:${PORT}/api/v0/files/cp?arg=/ipfs/${CID}&arg=${PATH}`;

  let res;
  try {
    res = await fetch(url, { method: "POST" });
  } catch (error) {
    console.log("ipfsCopyError:", JSON.stringify(error));
    process.exit(1);
  }

  if (!res.ok) {
    if ((await res.json()).Message.includes("already has entry")) return PATH;
    throw new Error(await res.json());
  }

  return PATH;
}

export async function ipfsPin(CID, ALIAS, PORT) {
  if (!CID || !ALIAS || !PORT) throw new Error(`InvalidArgs`);

  const url = `http://localhost:${PORT}/api/v0/pin/add?arg=${CID}&name=${ALIAS}&recursive=false`;

  let res;
  try {
    res = await fetch(url, { method: "POST" });
  } catch (error) {
    console.log("ipfsPinError:", JSON.stringify(error));
    process.exit(1);
  }

  if (!res.ok) process.exit(1);

  return CID;
}

export async function ipfsAddCopyPin(PATH, CID_VER, PORT) {
  if (!PATH || CID_VER == undefined || !PORT) throw new Error(`InvalidArgs`);

  let CID;
  try {
    CID = await ipfsAdd(PATH, CID_VER, PORT);
    await ipfsCp(CID, `/${CID}`, PORT);
    await ipfsPin(CID, CID, PORT);
  } catch (error) {
    console.log("ipfsAddCopyPinError:", JSON.stringify(error));
    process.exit(1);
  }

  return CID;
}
