#!/usr/bin/env node

/**
 * Deploy contract with file embedded in it.
 *
 * usage: ./file-saver.js <FILE_NAME>
 */

const hre = require("hardhat");
const { ethers } = require("ethers");

const path = require("path");
const fs = require("fs");

const URL = "http://localhost:8545";
const NAME = "FileSaver";

const args = process.argv.slice(2);
const FILE_NAME = args.length > 0 ? args[0] : "test.txt";

if (args.length === 0) fs.writeFileSync("test.txt", "Hello");

const getPath = (n) => {
  return n.indexOf("/") > -1 ? n : path.join(process.cwd(), n);
}

async function deployFileSaver() {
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
    console.log(`${target}`);
  } catch (error) {
    // If error during deployment, log and exit with non-zero status code
    console.error("Error deploying Greeter:", error.message);
    process.exit(1); // Exit with a non-zero status code on error
  }

}

deployFileSaver();
