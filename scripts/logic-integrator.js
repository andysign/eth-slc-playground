#!/usr/bin/env node

/**
 * Deploy contract to local Ethereum provider.
 * usage: ./logic-integrator.js
 */

const hre = require("hardhat");
const { ethers } = require("ethers");

const URL = "http://localhost:8545"; // Define constant for better readability
const NAME = "Logic"; // Name of the contract to deploy

async function deployLogic() {
  try {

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
    console.log(logic.target);

  } catch (error) {
      console.error("Error deploying Logic.sol:", error.message);
      process.exit(1); // Exit with a non-zero status code on error
  }
}

deployLogic();
