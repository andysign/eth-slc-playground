#!/usr/bin/env node

/**
 * Deploy contract to local Ethereum provider.
 *
 * @requires hre
 * @requires ethers
 */

const hre = require("hardhat");
const { ethers } = require("ethers");

const URL = "http://localhost:8545"; // Define constant for better readability
const NAME = "Greeter"; // Name of the contract to deploy

async function deployGreeter() {
  try {

    // Read artifact for Greeter contract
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
    const Greeter = new ethers.ContractFactory(abi, bytecode, signer);
    const greeter = await Greeter.deploy();
    console.log("Deployed at: ", greeter.target);

  } catch (error) {
      console.error("Error deploying Greeter:", error.message);
      process.exit(1); // Exit with a non-zero status code on error
  }
}

deployGreeter();
