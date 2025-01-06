#!/usr/bin/env node

/**
 * Get total number of items, grammar+cto items, that exist in the docs factory.
 *
 * usage: ./get-docs-supply.js <ADDRESS> <[PORT]>
 * usageJS: const { getDocsTotalSupply } = require('./get-docs-supply.js'); // ...
 */

async function getDocsTotalSupply(ADDRESS, PORT) {
  const hre = require("hardhat");
  const { ethers } = require("ethers");

  const URL = `http://localhost:${PORT}`;
  if (!ADDRESS || !PORT) throw new Error(`InvalidArgs`);
  let artifact = null;
  try {
    artifact = await hre.artifacts.readArtifact("DocumentStore");
  } catch (error) {
    console.error("Error reading contract artifact:", error.message);
    process.exit(1);
  }
  const { abi, bytecode } = artifact;
  const provider = new ethers.JsonRpcProvider(URL);
  const signer = await provider.getSigner();
  const DocumentStore = new ethers.ContractFactory(abi, bytecode, signer);
  let documentStore;
  try {
    documentStore = await DocumentStore.attach(ADDRESS);
  } catch (error) {
    console.log("Error:", error);
    process.exit(1);
  }

  try {
    const totalSupply = await documentStore.totalSupply();
    return totalSupply;
  } catch (error) {
    console.log("Error:", JSON.stringify(error));
    process.exit(1);
  }
}

module.exports = { getDocsTotalSupply }

if (!module.parent) {
  const ZERO = `0x${"0".repeat(40)}`;

  const ADDRESS_DEFAULT = ZERO;
  const PORT_DEFAULT = 8545;

  const args = process.argv.slice(2);

  const ADDRESS = args.length > 0 ? args[0] : ADDRESS_DEFAULT;
  const PORT = args.length > 1 ? parseInt(args[1]) : PORT_DEFAULT;

  getDocsTotalSupply(ADDRESS, PORT).then(n=>console.log(1*n.toString()));
}
