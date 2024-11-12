#!/usr/bin/env node

/**
 * Deploy contract with file embedded in it.
 *
 * usage: ./file-saver.js <FILE_NAME> <[OPTIONAL_PORT]>
 * usageJS: const { deployFile } = require('./file-saver.js'); // ...
 */

async function deployFile(FILE_NAME, PORT) {
  const hre = require("hardhat");
  const { ethers } = require("ethers");

  const path = require("path");
  const fs = require("fs");

  const URL = `http://localhost:${PORT}`;
  const NAME = "FileSaver";

  const getPath = (n) => {
    return n.indexOf("/") > -1 ? n : path.join(process.cwd(), n);
  }

  if (!FILE_NAME || !PORT) throw new Error(`InvalidArgs`);

  let artifact;
  try {
    artifact = hre.artifacts.readArtifactSync(NAME);
  } catch (error) {
    // If error, log and exit with non-zero status code
    console.error("Error reading contract artifact:", error.message);
    process.exit(1); // Exit with a non-zero status code on error
  }
  const { abi, bytecode } = artifact;
  const provider = new ethers.JsonRpcProvider(URL);
  const signer = await provider.getSigner();

  if (!fs.existsSync(getPath(FILE_NAME))) {
    console.log("CannotReadFile", FILE_NAME);
    process.exit(1);
  }
  let bfr;
  try {
    const p = getPath(FILE_NAME);
    bfr = fs.readFileSync(p);
  } catch (error) {
    // If error, log and exit with non-zero status code
    console.error("Error reading the provided file:", error.message);
    process.exit(1); // Exit with a non-zero status code on error
  }

  try {
    // Create an instance of FileSaver contract using artifacts and deploy it
    const FileSaver = new ethers.ContractFactory(abi, bytecode, signer);
    const fileSaver = await FileSaver.deploy(bfr);
    await fileSaver.waitForDeployment();
    const { target } = fileSaver;

    return target;
  } catch (error) {
    // If error during deployment, log and exit with non-zero status code
    console.error("Error deploying Greeter:", error.message);
    process.exit(1); // Exit with a non-zero status code on error
  }

}

module.exports = { deployFile }

if (!module.parent) {
  const args = process.argv.slice(2);
  const FILE_NAME = args.length > 0 ? args[0] : "test.txt";
  const PORT = args.length > 1 ? args[1] : 8545;

  if (args.length === 0) require("fs").writeFileSync("test.txt", "Hello");

  deployFile(FILE_NAME, PORT).then(console.log);
}
