#!/usr/bin/env node

/**
 * Call logic.
 *
 * usage: ./logic-caller.js <LOGIC_CT_ADDRESS>
 */

const hre = require("hardhat");
const { ethers } = require("ethers");

const URL = "http://localhost:8545";
const NAME = "Logic";

const args = process.argv.slice(2);
const ZERO = `0x${"0".repeat(40)}`;
const ADDRESS = args.length > 0 ? args[0] : ZERO;

async function view() {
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
}

view();
