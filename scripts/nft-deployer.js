#!/usr/bin/env node

/**
 * Deploy NFT contract to a local blockchain net
 *
 * usage: ./nft-deployer.js <[OPTIONAL_PORT]>
 * usageJS: const { deployNft } = require('./nft-deployer.js'); // ...
 */

async function deployNft(PORT) {
  const hre = require("hardhat");
  const { ethers } = require("ethers");

  // URL of the blockchain network
  const URL = `http://localhost:${PORT}`;

  // Name of the contract
  const NAME = "Nft";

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
  const Nft = new ethers.ContractFactory(abi, bytecode, signer);
  let nft;
  try {
    nft = await Nft.deploy();
  } catch (error) {
    console.error("Error deploying contract.", error.message);
    process.exit(1); // Exit with a non-zero status code on error
  }
  await nft.waitForDeployment();

  return nft.target;
}

module.exports = { deployNft }

if (!module.parent) {
  const args = process.argv.slice(2);
  const PORT = args.length > 0 ? args[0] : 8545;

  deployNft(PORT).then(a=>console.log(`NFT deployed at ${a}`));
}
