/**
 * Get total number of items from a factory.
 *
 * usageJS: import { getSupply } from "./get-supply"; // ...
 */

import { ethers } from "ethers";

export async function getSupply(NAME, ADDRESS, PORT) {
  const URL = `http://localhost:${PORT}`;

  if (!NAME || !ADDRESS || !PORT) throw new Error(`InvalidArgs`);

  let artifact = null;
  try {
    artifact = await import(`../assets/${NAME}.json`);
  } catch (error) {
    console.error("Error reading contract artifact:", error.message);
    process.exit(1);
  }

  const { abi, bytecode } = artifact;
  const provider = new ethers.JsonRpcProvider(URL);
  const signer = await provider.getSigner();
  const FactoryName = new ethers.ContractFactory(abi, bytecode, signer);
  
  let itemsFactory;
  try {
    itemsFactory = await FactoryName.attach(ADDRESS);
  } catch (error) {
    console.log("Error:", error);
    process.exit(1);
  }

  try {
    const totalSupply = await itemsFactory.totalSupply();
    return totalSupply;
  } catch (error) {
    console.log(`Error ${NAME}:`, JSON.stringify(error));
    process.exit(1);
  }
}
