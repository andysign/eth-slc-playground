#!/usr/bin/env node

/**
 * Get IPFS data contained by an obj at given CID path, and saved it
 *
 * usage: ./ipfs-get.js [<CID>] [<OUT>] [<PORT>] [<HOST>]
 * usageJS: const { ipfsGet } = require('./ipfs-get.js'); // ...
 */

async function ipfsGet(CID, OUT, PORT, HOST) {
  const fetch = require("node-fetch");
  const fs = require("fs");

  const tar = require("tar");

  if (!CID || !OUT || !PORT || !HOST) throw new Error(`InvalidArgs`);

  const url = `http://${HOST}:${PORT}/api/v0/get?arg=${CID}`;

  let response, bfr;
  try {
    response = await fetch(url, { method: "POST" });

    bfr = await response.buffer();

    await new Promise((res, rej) => {
      tar.extract({
        onentry(entry) {
          if (entry.path === CID) entry.pipe(fs.createWriteStream(OUT));
          if (entry.path !== CID) entry.resume();
        },
      }).on("finish", res).on("error", rej).end(bfr);
    });
    if (fs.existsSync(CID)) fs.unlinkSync(CID);

  } catch (error) {
    console.log(JSON.stringify(error));
    process.exit(1);
  }

  return OUT;
}

module.exports = { ipfsGet }

if (!module.parent) {
  const EMPTY = "QmbFMke1KXqnYyBBWxB74N4c5SBnJMVAiMNRcGu6x1AwQH";

  const CID_DEFAULT = EMPTY;
  const OUT_DEFAULT = `/tmp/out-${require("crypto").randomUUID().substring(0, 13)}`;
  const PORT_DEFAULT = 5001;
  const HOST_DEFAULT = "localhost";

  const args = process.argv.slice(2);

  const CID = args.length ? args[0] : CID_DEFAULT;
  const OUT = args.length > 1 ? args[1] : OUT_DEFAULT;
  const PORT = args.length > 2 ? args[2] : PORT_DEFAULT;
  const HOST = args.length > 3 ? args[3] : HOST_DEFAULT;

  if (CID === EMPTY && args.length === 0) {
    console.log(`CidNotFound: Pulling known empty file CID ${EMPTY}`);
  }
  if (OUT === OUT_DEFAULT) {
    console.log(`OutPathNotFound: Using default OUT ${OUT}`);
  }

  ipfsGet(CID, OUT, PORT, HOST).then(o=>console.log(`Output ${o}`));
}
