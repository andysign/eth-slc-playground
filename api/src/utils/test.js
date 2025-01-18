const ethers = require("ethers");
const fs = require("fs");

const NAME = "DealData";

async function loadFactory(input){
  IPFS_PORT=5001;
  NODE_PORT=8545;

  let artifact = null;
  artifact = await JSON.parse(fs.readFileSync(`./src/assets/${input}.json`,"utf8"));
  const { abi, bytecode } = artifact;

  const URL = `http://localhost:${NODE_PORT}`;
  const provider = new ethers.JsonRpcProvider(URL);
  const signer = await provider.getSigner();

  factory = new ethers.ContractFactory(abi, bytecode, signer);
  return factory;
}

async function test(target){
  const obj = await loadFactory(target);
  console.log(obj);
  return obj;
}

const a = await test(NAME);

