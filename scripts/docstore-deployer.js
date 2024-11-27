#!/usr/bin/env node

/**
 * Deploy the document store as a non-transferable NFT contract to a local blockchain network
 *
 * usage: ./docstore-deployer.js <[OPTIONAL_PORT]>
 * usageJS: const { deployDocStore } = require('./docstore-deployer.js'); // ...
 */

async function deployDocStore(PORT) {
  const hre = require("hardhat");
  const { ethers } = require("ethers");

  // URL of the blockchain network
  const URL = `http://localhost:${PORT}`;

  // Name of the contract
  const NAME = "DocumentStore";

  if (!PORT) throw new Error(`InvalidArgs`);

  let artifact = null;
  try {
    artifact = hre.artifacts.readArtifactSync(NAME);
  } catch (error) {
    console.error("Error reading contract artifact:", error.message);
    process.exit(1); // Exit with a non-zero status code on error
  }

  const { abi, bytecode } = artifact;

  // Set up the provider and signer for deployment
  const provider = new ethers.JsonRpcProvider(URL);
  const signer = await provider.getSigner();

  // Create a contract factory to then deploy the contract and wait
  const DocumentStore = new ethers.ContractFactory(abi, bytecode, signer);
  let docStore;
  try {
    docStore = await DocumentStore.deploy();
  } catch (error) {
    console.error("Error deploying Document Storage NFT factory contract.", error.message);
    process.exit(1); // Exit with a non-zero status code on error
  }
  await docStore.waitForDeployment();

  return docStore.target;
}

module.exports = { deployDocStore }

if (!module.parent) {
  const args = process.argv.slice(2);
  const PORT = args.length > 0 ? args[0] : 8545;

  deployDocStore(PORT).then(a=>console.log(`Document Storage NFT factory contract deployed at ${a}`));
}
