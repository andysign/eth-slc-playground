/**
 * Get IPFS data contained by an obj at given CID path, and saved it
 *
 * usageJS: import { ipfsGet } from "./ipfs-get"; // ...
 */

import * as fetch from "node-fetch";
import * as fs from "fs";
import * as tar from "tar";
import * as crypto from "crypto";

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
    console.log(JSON.stringify(error));
    process.exit(1);
  }

  return OUT;
}
