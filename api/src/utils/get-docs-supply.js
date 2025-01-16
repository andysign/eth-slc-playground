/**
 * Get total number of items, grammar+cto items, that exist in the docs factory.
 *
 * usageJS: import { getDocsTotalSupply } from "./get-docs-supply"; // ...
 */

import { ethers } from "ethers";

export async function getDocsTotalSupply(ADDRESS, PORT) {
  const URL = `http://localhost:${PORT}`;
  const NAME = "DocumentStore";

  if (!ADDRESS || !PORT) throw new Error(`InvalidArgs`);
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
  const DocumentStore = new ethers.ContractFactory(abi, bytecode, signer);
  
  let documentStore;
  try {
    documentStore = await DocumentStore.attach(ADDRESS);
  } catch (error) {
    console.log("Error:", error);
    process.exit(1);
  }

  try {
    const totalSupply = await documentStore.totalSupply();
    return totalSupply;
  } catch (error) {
    console.log("Error:", JSON.stringify(error));
    process.exit(1);
  }
}
