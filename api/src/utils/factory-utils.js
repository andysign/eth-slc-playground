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
    console.error(`Error reading contract artifact ${target}: `, JSON.stringify(error));
    throw new Error(`Error reading contract artifact ${target}: ` + JSON.stringify(error));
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
  } catch (error) {
    console.log(`Error deploying ${NAME} factory: `, JSON.stringify(error));
    throw new Error(`Error deploying ${NAME} factory: ` + JSON.stringify(error));
  }

  return itemStore.target;
}

export async function getSupply(NAME, ADDRESS) {
  if (!NAME || !ADDRESS) throw new Error(`InvalidArgs`);

  const { abi, bytecode, signer } = await loadFactory(NAME);

  let itemStore, totalSupply;
  try {
    const itemStoreFactory = new ethers.ContractFactory(abi, bytecode, signer);
    itemStore = await itemStoreFactory.attach(ADDRESS);
    const totalSupply = await itemStore.totalSupply();
  } catch (error) {
    console.log(`Error ${NAME}: `, JSON.stringify(error));
    throw new Error(`Error ${NAME}: ` + JSON.stringify(error));
  }

  return totalSupply;
}

export async function mintToken(NAME, ADDRESS, CID){
  if (!NAME || !ADDRESS || !CID) throw new Error(`InvalidArgs`);

  const { abi, bytecode, signer } = await loadFactory(NAME);

  let itemStore, tx, receipt, ID;
  try {
    const itemStoreFactory = new ethers.ContractFactory(abi, bytecode, signer);
    itemStore = await itemStoreFactory.attach(ADDRESS);
    tx = await itemStore.safeMint(signer.address, CID);
    receipt = await tx.wait();
    const { tokenId } = receipt.logs.find((l) => l.eventName == "Transfer").args;
    ID = tokenId.toString();
  } catch (error) {
    console.log(`Error minting ${NAME}: `, JSON.stringify(error));
    throw new Error(`Error minting ${NAME}: ` + JSON.stringify(error));
  }

  return ID;
}

export async function getTokenURI(NAME, ADDRESS, ID){
  if (!NAME || !ADDRESS || !ID) throw new Error(`InvalidArgs`);

  const { abi, bytecode, signer } = await loadFactory(NAME);

  let itemStore, tokenURI;
  try {
    const itemStoreFactory = new ethers.ContractFactory(abi, bytecode, signer);
    itemStore = await itemStoreFactory.attach(ADDRESS);
    tokenURI = await itemStore.tokenURI(ID);
  } catch (error) {
    console.error(`Error getting ${NAME} token URI`, JSON.stringify(error));
    throw new Error(`Error getting ${NAME} token URI` + JSON.stringify(error));
  }

  return tokenURI;
}
