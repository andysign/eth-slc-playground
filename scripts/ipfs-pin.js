#!/usr/bin/env node

/**
 * Pins an existing IPFS obj to making sure such obj doesn't get cleaned by the garbage collector
 *
 * usage: ./ipfs-pin.js [<CID>] [<ALIAS>] [<PORT>] [<HOST>]
 * usageJS: const { ipfsPin } = require('./ipfs-pin.js'); // ...
 */

async function ipfsPin(CID, ALIAS, PORT, HOST) {
  const fetch = require("node-fetch");

  const url = `http://${HOST}:${PORT}/api/v0/pin/add?arg=${CID}&name=${ALIAS}&recursive=false`;

  if (!CID || !ALIAS || !PORT || !HOST) throw new Error(`InvalidArgs`);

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

module.exports = { ipfsPin }

if (!module.parent) {
  const EMPTY = "QmbFMke1KXqnYyBBWxB74N4c5SBnJMVAiMNRcGu6x1AwQH";

  const CID_DEFAULT = EMPTY;
  const ALIAS_DEFAULT = EMPTY;
  const PORT_DEFAULT = 5001;
  const HOST_DEFAULT = "localhost";

  const args = process.argv.slice(2);

  const CID = args.length ? args[0] : CID_DEFAULT;
  const ALIAS = args.length > 1 ? args[1] : ALIAS_DEFAULT;
  const PORT = args.length > 2 ? args[2] : PORT_DEFAULT;
  const HOST = args.length > 3 ? args[3] : HOST_DEFAULT;

  ipfsPin(CID, ALIAS, PORT, HOST).then(cid=>console.log(`Pinned ${cid}`));
}
