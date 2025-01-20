/**
 * Deploy a factory as a non-transferable NFT contract to a local blockchain network
 *
 * usageJS: import { deployFactory } from "./deploy-factory"; // ...
 */

import { ethers } from "ethers";

export async function deployFactory(NAME) {
  if (!NAME) throw new Error(`InvalidArgs`);

  let artifact = null;
  try {
    artifact = await import(`../assets/${NAME}.json`);
  } catch (error) {
    console.error("Error reading contract artifact:", error.message);
    throw new Error("Error reading contract artifact:", error.message);
  }

  const { abi, bytecode } = artifact;

  // Set up the provider and signer for deployment
  const URL = `http://localhost:${process.env.NODE_PORT || 8545}`;
  const provider = new ethers.JsonRpcProvider(URL);
  const signer = await provider.getSigner();

  // Create a contract factory to then deploy the contract and wait
  const itemStoreFactory = new ethers.ContractFactory(abi, bytecode, signer);
  let itemStore;
  try {
    itemStore = await itemStoreFactory.deploy();
  } catch (error) {
    console.error("Error deploying", NAME, "NFT factory contract ", error.message);
    throw new Error("Error deploying", NAME, "NFT factory contract ", error.message);
  }
  await itemStore.waitForDeployment();

  return itemStore.target;
}

