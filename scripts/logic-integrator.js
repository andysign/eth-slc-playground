#!/usr/bin/env node

/**
 * Deploy contract to local Ethereum provider.
 *
 * usage: ./logic-integrator.js <[OPTIONAL_PORT]>
 * usageJS: const { deployLogic } = require('./logic-integrator'); // ...
 */

async function deployLogic(PORT) {
  try {
    const hre = require("hardhat")
    const { ethers } = require("ethers")

    const URL = `http://localhost:${PORT}`; // Define constant for better readability
    const NAME = "Logic"; // Name of the contract to deploy

    if (!PORT) throw new Error(`InvalidArgs`);

    // Read artifact for Logic contract
    let artifact = null;
    try {
      artifact = hre.artifacts.readArtifactSync(NAME);
    } catch (error) {
      console.error("Error reading contract artifact:", error.message);
      process.exit(1); // Exit with a non-zero status code on error
    }
    const { abi, bytecode } = artifact;

    // Create a new provider and signer
    const provider = new ethers.JsonRpcProvider(URL);
    const signer = await provider.getSigner();

    // Create a contract instance and deploy it
    const Logic = new ethers.ContractFactory(abi, bytecode, signer);
    const logic = await Logic.deploy();
    await logic.waitForDeployment();

    return logic.target;
  } catch (error) {
      console.error("Error deploying Logic.sol:", error.message);
      process.exit(1); // Exit with a non-zero status code on error
  }
}

module.exports = { deployLogic }

if (!module.parent) {
  const args = process.argv.slice(2);
  const PORT = args.length > 0 ? args[0] : 8545;

  deployLogic(PORT).then(console.log);
}
