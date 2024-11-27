#!/usr/bin/env node

/**
 * Ipfs file uploader.
 *
 * usage: ./ipfs-add.js <[FILE_NAME]> [<CID_VER>] [<PORT>] [<HOST>]
 * usageJS: const { ipfsAdd } = require('./ipfs-add.js'); // ...
 */

async function ipfsAdd(NAME, CID_VER, PORT, HOST) {
  const FormData = require("form-data");
  const fetch = require("node-fetch");
  const fs = require("fs");

  if (!NAME || CID_VER == undefined || !PORT || !HOST) throw new Error(`InvalidArgs`);

  const form = new FormData();
  form.append("file", fs.createReadStream(NAME));

  const url = `http://${HOST}:${PORT}/api/v0/add?cid-version=${CID_VER}&pin=false`;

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

module.exports = { ipfsAdd }

if (!module.parent) {
  const crypto = require("crypto");

  const NAME_DEFAULT = `/tmp/f-${crypto.randomUUID().substring(0, 13)}.txt`;
  const CID_VER_DEFAULT = 0;
  const PORT_DEFAULT = 5001;
  const HOST_DEFAULT = "localhost";

  const args = process.argv.slice(2);

  const NAME = args.length ? args[0] : NAME_DEFAULT;
  const CID_VER = args.length > 1 ? args[1] : CID_VER_DEFAULT;
  const PORT = args.length > 2 ? args[2] : PORT_DEFAULT;
  const HOST = args.length > 3 ? args[3] : HOST_DEFAULT;

  if (!require("fs").existsSync(NAME)) {
    console.log(`FileNotFound: Creating empty file ${NAME}`);
    require("fs").writeFileSync(NAME, "");
  }

  ipfsAdd(NAME, CID_VER, PORT, HOST).then(cid=>console.log(`Added ${cid}`));
}
