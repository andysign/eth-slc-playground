#!/usr/bin/env node

/**
 * Deploy contract with file embedded in it.
 *
 * usage: ./file-viewer.js <ADDRESS> <[OUTPUT_PATH - optional]>
 */

const hre = require("hardhat");
const { ethers } = require("ethers");

const path = require("path");
const fs = require('fs');

const URL = "http://localhost:8545";
const NAME = "FileSaver";

const args = process.argv.slice(2);
const ZERO = `0x${"0".repeat(40)}`;
const ADDRESS = args.length > 0 ? args[0] : ZERO
const OUT = args.length > 1 ? args[1] : `/tmp/out.txt`;

const getPath = (n) =>
  n.indexOf("/") > -1 ? n : path.join(process.cwd(), n);

async function view() {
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
    console.log(`Saved to: ${getPath(OUT)}`);
  } catch (error) {
    console.log("Error writing file:", error.message);
    process.exit(1);
  }
}

view();
