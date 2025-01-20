/**
 * Deploy a factory as a non-transferable NFT contract to a local blockchain network
 *
 * usageJS: import { deployFactory, getSupply, mintToken, getTokenURI } from "./deploy-factory"; // ...
 */

import { ethers } from "ethers";
import * as fs from "fs";

async function loadFactory(target) {
  if (!target) throw new Error(`InvalidArgs`);

  let artifact = null;
  try {
    artifact = await JSON.parse(fs.readFileSync(`./src/assets/${target}.json`,"utf8"));
  } catch (error) {
    console.error("Error reading contract artifact:", error.message);
    throw new Error(`Error reading contract artifact: ${target}`, error.message);
  }

  const { abi, bytecode } = artifact;

  // Set up the provider and signer
  const URL = `http://localhost:${process.env.NODE_PORT}`;
  const provider = new ethers.JsonRpcProvider(URL);
  const signer = await provider.getSigner();

  return { abi, bytecode, signer};
}

export async function deployFactory(NAME) {
  if (!NAME) throw new Error(`InvalidArgs`);

  const { abi, bytecode, signer } = await loadFactory(NAME);
  
  let itemStore;
  try {
    const itemStoreFactory = new ethers.ContractFactory(abi, bytecode, signer);
    itemStore = await itemStoreFactory.deploy();
    await itemStore.waitForDeployment();
    return itemStore.target;
  } catch (error) {
    console.error(`Error deploying ${NAME} NFT factory contract `, error.message);
    throw new Error(`Error deploying ${NAME} NFT factory contract `, error.message);
  }
}

export async function getSupply(NAME, ADDRESS) {
  if (!NAME || !ADDRESS) throw new Error(`InvalidArgs`);

  const { abi, bytecode, signer } = await loadFactory(NAME);

  let itemStore;
  try {
    const itemStoreFactory = new ethers.ContractFactory(abi, bytecode, signer);
    itemStore = await itemStoreFactory.attach(ADDRESS);
    const totalSupply = await itemStore.totalSupply();
    return totalSupply;
  } catch (error) {
    console.log(`Error ${NAME}:`, JSON.stringify(error));
    throw new Error(`Error ${NAME}:`, JSON.stringify(error));
  }
}

export async function mintToken(NAME, ADDRESS, CID){
  if (!NAME || !ADDRESS || !CID) throw new Error(`InvalidArgs`);

  const { abi, bytecode, signer } = await loadFactory(NAME);

  let itemStore, tx, receipt;
  try {
    const itemStoreFactory = new ethers.ContractFactory(abi, bytecode, signer);
    itemStore = await itemStoreFactory.attach(ADDRESS);
    tx = await itemStore.safeMint(signer.address, CID);
    receipt = await tx.wait();
    const { tokenId } = receipt.logs.find((l) => l.eventName == "Transfer").args;
    return tokenId.toString();
  } catch (error) {
    console.error("Error minting Data NFT:", error.message);
    throw new Error("Error minting Data NFT:", error.message);
  }
}

export async function getTokenURI(NAME, ADDRESS, ID){
  if (!NAME || !ADDRESS || !ID) throw new Error(`InvalidArgs`);

  const { abi, bytecode, signer } = await loadFactory(NAME);

  let itemStore, tokenURI;
  try {
    const itemStoreFactory = new ethers.ContractFactory(abi, bytecode, signer);
    itemStore = await itemStoreFactory.attach(ADDRESS);
    tokenURI = await itemStore.tokenURI(ID);
    return tokenURI;
  } catch (error) {
    console.error(`Error minting ${NAME} token`, error.message);
    throw new Error(`Error minting ${NAME} token`, error.message);
  }
}
