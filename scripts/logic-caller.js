#!/usr/bin/env node

/**
 * Call logic.
 *
 * usage: ./logic-caller.js <LOGIC_CT_ADDRESS> <[OPTIONAL_PORT]>
 * usageJs: const { getGreet } = require('./logic-caller'); // ...
 */

async function getGreet(ADDRESS, PORT) {
  const hre = require("hardhat");
  const { ethers } = require("ethers");

  const URL = `http://localhost:${PORT}`;
  const NAME = "Logic";

  if (!ADDRESS || !PORT) throw new Error(`InvalidArgs`);

  let artifact = null;
  try {
    artifact = await hre.artifacts.readArtifact(NAME);
  } catch (error) {
    console.error("Error reading contract artifact:", error.message)
    process.exit(1);
  }
  const { abi, bytecode } = artifact;
  const provider = new ethers.JsonRpcProvider(URL)
  const signer = await provider.getSigner();
  const Logic = new ethers.ContractFactory(abi, bytecode, signer);
  const logic = Logic.attach(ADDRESS);
  const greet = await logic.greet();
  console.log(`Greeting: ${greet}`);

  return greet;
}

module.exports = { getGreet }

if (!module.parent) {
  const args = process.argv.slice(2);
  const ADDRESS = args.length > 0 ? args[0] : ZERO;
  const PORT = args.length > 1 ? args[1] : 8545;

  getGreet(ADDRESS, PORT);
}
