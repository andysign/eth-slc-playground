/**
 * Get total number of items from a factory.
 *
 * usageJS: import { getSupply } from "./get-supply"; // ...
 */

import { ethers } from "ethers";

export async function getSupply(NAME, ADDRESS) {
  const URL = `http://localhost:${process.env.NODE_PORT || 8545}`;

  if (!NAME || !ADDRESS) throw new Error(`InvalidArgs`);

  let artifact = null;
  try {
    artifact = await import(`../assets/${NAME}.json`);
  } catch (error) {
    console.error("Error reading contract artifact:", error.message);
    throw new Error("Error reading contract artifact:", error.message);
  }

  const { abi, bytecode } = artifact;
  const provider = new ethers.JsonRpcProvider(URL);
  const signer = await provider.getSigner();
  const itemStoreFactory = new ethers.ContractFactory(abi, bytecode, signer);

  let itemStore;
  try {
    itemStore = await itemStoreFactory.attach(ADDRESS);
  } catch (error) {
    console.log("Error:", error);
    throw new Error("Error:", error);
  }

  try {
    const totalSupply = await itemStore.totalSupply();
    return totalSupply;
  } catch (error) {
    console.log(`Error ${NAME}:`, JSON.stringify(error));
    throw new Error(`Error ${NAME}:`, JSON.stringify(error));
  }
}
