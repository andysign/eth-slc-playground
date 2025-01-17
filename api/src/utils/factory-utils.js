/**
 * Deploy a factory as a non-transferable NFT contract to a local blockchain network
 *
 * usageJS: import { deployFactory } from "./deploy-factory"; // ...
 */

import { ethers } from "ethers";

export async function loadFactory(NAME) {
  if (!NAME) throw new Error(`InvalidArgs`);

  let artifact = null;
  try {
    artifact = await import(`../assets/${NAME}.json`);
  } catch (error) {
    console.error("Error reading contract artifact:", error.message);
    process.exit(1); // Exit with a non-zero status code on error
  }

  const { abi, bytecode } = artifact;

  // Set up the provider and signer
  const URL = `http://localhost:${process.env.NODE_PORT}`;
  const provider = new ethers.JsonRpcProvider(URL);
  const signer = await provider.getSigner();

  // Create a contract factory
  const factory = new ethers.ContractFactory(abi, bytecode, signer);

  return factory;
}

export async function deployFactory(NAME) {
  if (!NAME) throw new Error(`InvalidArgs`);

  const itemStoreFactory = loadFactory(NAME);
  
  // Deploy the contract factory and wait for success
  let itemStore;
  try {
    itemStore = await itemStoreFactory.deploy();
    await itemStore.waitForDeployment();
    return itemStore.target;
  } catch (error) {
    console.error("Error deploying", NAME, "NFT factory contract ", error.message);
    process.exit(1); // Exit with a non-zero status code on error
  }
}

export async function attachFactory(NAME, ADDRESS){
  if (!NAME || !ADDRESS) throw new Error(`InvalidArgs`);
  let factory;
  try {
    factory = await loadFactory(NAME);
    return await factory.attach(ADDRESS);
  } catch (error) {
    console.error("Error attaching", NAME, "NFT factory contract ", error.message);
    process.exit(1); // Exit with a non-zero status code on error
  }
}

export async function getSupply(NAME, ADDRESS) {
  if (!NAME || !ADDRESS) throw new Error(`InvalidArgs`);

  const factory = await attachFactory(NAME, ADDRESS);

  try {
    const totalSupply = await factory.totalSupply();
    return totalSupply;
  } catch (error) {
    console.log(`Error ${NAME}:`, JSON.stringify(error));
    process.exit(1);
  }
}
