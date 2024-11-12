#!/usr/bin/env node

/**
 * Deploy contract with file embedded in it.
 *
 * usage: ./file-viewer.js <ADDRESS> <[OUTPUT_PATH]> <[OPTIONAL_PATH]>
 * usageJS: const { view } = require('./file-viewer'); // ...
 */

async function view(ADDRESS, OUT, PORT) {
  const hre = require("hardhat");
  const { ethers } = require("ethers");

  const path = require("path");
  const fs = require('fs');

  const URL = `http://localhost:${PORT}`;
  const NAME = "FileSaver";

  const getPath = (n) => n.indexOf("/") > -1 ? n : path.join(process.cwd(), n);

  if (!ADDRESS || !OUT || !PORT) throw new Error(`InvalidArgs`);

  let artifact = null;
  try {
    artifact = await hre.artifacts.readArtifact(NAME);
  } catch (error) {
    console.error("Error reading contract artifact:", error.message)
    process.exit(1);
  }
  const { abi, bytecode } = artifact;
  const provider = new ethers.JsonRpcProvider(URL);
  const signer = await provider.getSigner();
  const FileSaver = new ethers.ContractFactory(abi, bytecode, signer);
  const fileSaver = FileSaver.attach(ADDRESS);
  const data = await fileSaver.getData();
  const bfr = Buffer.from(data.replace("0x", ""), "hex");
  try {
    fs.writeFileSync(getPath(OUT), bfr);

    return getPath(OUT);
  } catch (error) {
    console.log("Error writing file:", error.message);
    process.exit(1);
  }
}

module.exports = { view }

if (!module.parent) {
  const args = process.argv.slice(2);
  const ZERO = `0x${"0".repeat(40)}`;
  const ADDRESS = args.length > 0 ? args[0] : ZERO;
  const OUT = args.length > 1 ? args[1] : `/tmp/out.txt`;
  const PORT = args.length > 2 ? args[2] : 8545;

  view(ADDRESS, OUT, PORT).then(console.log);
}
