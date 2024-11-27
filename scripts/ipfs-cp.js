#!/usr/bin/env node

/**
 * Copy any IPFS files or dirs into the IPFS MFS so that it becomes visible in the UI.
 *
 * usage: ./ipfs-cp.js [<CID>] [<PATH_WITH_SLASH_PREFIX>] [<PORT>] [<HOST>]
 * usageJS: const { ipfsCp } = require('./ipfs-cp.js'); // ...
 */

async function ipfsCp(CID, PATH, PORT, HOST) {
  const fetch = require("node-fetch");

  if (!CID || !PATH || !PORT || !HOST) throw new Error(`InvalidArgs`)

  const url = `http://${HOST}:${PORT}/api/v0/files/cp?arg=/ipfs/${CID}&arg=${PATH}`;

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

module.exports = { ipfsCp }

if (!module.parent) {
  const EMPTY_FOLDER = "QmUNLLsPACCz1vLxQVkXqqLX5R1X345qqfHbsf67hvA3Nn";

  const CID_DEFAULT = EMPTY_FOLDER;
  const PATH_PREFIX_DEFAULT = "/";
  const PORT_DEFAULT = 5001;
  const HOST_DEFAULT = "localhost";

  const args = process.argv.slice(2);

  const CID = args.length ? args[0] : CID_DEFAULT;
  const PATH = args.length > 1 ? args[1] : PATH_PREFIX_DEFAULT + CID;
  const PORT = args.length > 2 ? args[2] : PORT_DEFAULT;
  const HOST = args.length > 3 ? args[3] : HOST_DEFAULT;

  ipfsCp(CID, PATH, PORT, HOST).then(cid=>console.log(`Path ${cid}`));
}
