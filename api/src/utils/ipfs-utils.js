/**
 * Ipfs utilities
 *
 * usageJS: import * as ipfsUtils from "./ipfs-utils";
 * OR
 * import { ipfsAdd, ipfsGet, ipfsCp, ipfsPin, ipfsAddCopyPin } from "./ipfs-utils";
 *
 */

// import { default as FormData } from "form-data";
import * as fs from "fs";
import * as tar from "tar";
import fetch, { FormData } from "node-fetch";

export async function ipfsAdd(NAME) {
  if (!NAME) throw new Error(`InvalidArgs`);

  const file = await fs.openAsBlob(NAME, { type: "text/plain" });
  const form = new FormData();
  form.append("file", file);
  console.log(form);

  const url = `http://localhost:${process.env.IPFS_PORT || 5001}/api/v0/add?cid-version=${process.env.CID_VERSION || 0}&pin=false`;

  let body;
  try {
    body = await fetch(url, { method: "POST", body: form })
    .then(res => res.json());
    return body?.Hash || "";
  } catch (error) {
    console.log("ipfsAddError:", error);
    process.exit(1);
  }
}

export async function ipfsGet(CID, OUT) {
  if (!CID || !OUT) throw new Error(`InvalidArgs`);

  const url = `http://localhost:${process.env.IPFS_PORT || 5001}/api/v0/get?arg=${CID}`;
  const PATH_TAR_TMP = `/tmp/tar-${crypto.randomUUID().substring(0, 13)}`;

  let buffer;
  try {
    buffer = await fetch(url, { method: "POST" })
    .then((response) => {
      if (!response.ok) {
        throw new ErrorEvent(`HTTP error, status = ${response.status}`);
      }
      return response.arrayBuffer();
    })
    // console.log("response:", response);
    console.log("buffer:", buffer);
    // bfr = await response.buffer();
    fs.appendFileSync(PATH_TAR_TMP, Buffer.from(buffer));

    // await fs.promises.writeFile(PATH_TAR_TMP, buffer);
/*
    await tar.extract({
      file: PATH_TAR_TMP,
      cwd: "/tmp/",
      onentry(entry) {
        if (entry.path !== CID) entry.resume();
      }
    });

    await fs.promises.rename("/tmp/" + CID, OUT);
    await fs.promises.unlink(PATH_TAR_TMP, { force: true });
*/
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
  process.exit(1);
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
    process.exit(1);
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
    process.exit(1);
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
    console.log("ipfsAddCopyPinError:", JSON.stringify(error));
    process.exit(1);
  }

  return CID;
}
