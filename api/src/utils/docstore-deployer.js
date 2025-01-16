/**
 * Deploy the document store as a non-transferable NFT contract to a local blockchain network
 *
 * usageJS: import { deployDocStore } from "./docstore-deployer"; // ...
 */

import { ethers } from "ethers";

export async function deployDocStore(PORT) {
  const URL = `http://localhost:${PORT}`;
  const NAME = "DocumentStore";

  if (!PORT) throw new Error(`InvalidArgs`);

  let artifact = null;
  try {
    artifact = await import(`../assets/${NAME}.json`);
  } catch (error) {
    console.error("Error reading contract artifact:", error.message);
    process.exit(1); // Exit with a non-zero status code on error
  }

  const { abi, bytecode } = artifact;

  // Set up the provider and signer for deployment
  const provider = new ethers.JsonRpcProvider(URL);
  const signer = await provider.getSigner();

  // Create a contract factory to then deploy the contract and wait
  const DocumentStore = new ethers.ContractFactory(abi, bytecode, signer);
  let docStore;
  try {
    docStore = await DocumentStore.deploy();
  } catch (error) {
    console.error("Error deploying Document Store NFT factory contract", error.message);
    process.exit(1); // Exit with a non-zero status code on error
  }
  await docStore.waitForDeployment();

  return docStore.target;
}
