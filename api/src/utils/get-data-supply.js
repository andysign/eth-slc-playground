/**
 * Get total number of data items in the data factory.
 *
 * usageJS: import { getDataTotalSupply } from "./get-data-supply"; // ...
 */

import { ethers } from "ethers";

export async function getDataTotalSupply(ADDRESS, PORT) {
  const URL = `http://localhost:${PORT}`;
  const NAME = "DealData";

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
  const DealData = new ethers.ContractFactory(abi, bytecode, signer);
  
  let dealDataContract;
  try {
    dealDataContract = await DealData.attach(ADDRESS);
  } catch (error) {
    console.log("Error:", error);
    process.exit(1);
  }

  try {
    const totalSupply = await dealDataContract.totalSupply();
    return totalSupply;
  } catch (error) {
    console.log("Error:", JSON.stringify(error));
    process.exit(1);
  }
}
