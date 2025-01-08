#!/usr/bin/env node

/**
 * Deploy deal data NFT factory contract to a local blockchain network
 *
 * usage: ./dealdata-deployer.js <[OPTIONAL_PORT]>
 * usageJS: const { deployDealData } = require('./dealdata-deployer.js'); // ...
 */

async function deployDealData(PORT) {
  const hre = require("hardhat");
  const { ethers } = require("ethers");

  // URL of the blockchain network
  const URL = `http://localhost:${PORT}`;

  // Name of the contract
  const NAME = "DealData";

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
  const DealData = new ethers.ContractFactory(abi, bytecode, signer);
  let dealData;
  try {
    dealData = await DealData.deploy();
  } catch (error) {
    console.error("Error deploying deal data NFT factory contract.", error.message);
    process.exit(1); // Exit with a non-zero status code on error
  }
  await dealData.waitForDeployment();

  return dealData.target;
}

module.exports = { deployDealData }

if (!module.parent) {
  const args = process.argv.slice(2);
  const PORT = args.length > 0 ? args[0] : 8545;

  deployDealData(PORT).then(a=>console.log(`Deal data NFT factory deployed at ${a}`));
}
