#!/usr/bin/env node

/**
 * Deploy NFT non-transferable contract to a local blockchain net
 *
 * usage: ./nnt-deployer.js <[OPTIONAL_PORT]>
 * usageJS: const { deployNftNonTr } = require('./nnt-deployer.js'); // ...
 */

async function deployNftNonTr(PORT) {
  const hre = require("hardhat");
  const { ethers } = require("ethers");

  // URL of the blockchain network
  const URL = `http://localhost:${PORT}`;

  // Name of the contract
  const NAME = "NftNonTransferable";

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
  const NftNonTransferable = new ethers.ContractFactory(abi, bytecode, signer);
  let nftNonTransferable;
  try {
    nftNonTransferable = await NftNonTransferable.deploy();
  } catch (error) {
    console.error("Error deploying contract.", error.message);
    process.exit(1); // Exit with a non-zero status code on error
  }
  await nftNonTransferable.waitForDeployment();

  return nftNonTransferable.target;
}

module.exports = { deployNftNonTr }

if (!module.parent) {
  const args = process.argv.slice(2);
  const PORT = args.length > 0 ? args[0] : 8545;

  deployNftNonTr(PORT).then(a=>console.log(`NNT deployed at ${a}`));
}
