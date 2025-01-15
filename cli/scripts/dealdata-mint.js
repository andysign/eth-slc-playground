#!/usr/bin/env node

/**
 * Mints a brand new NFT representing the deal data.
 *
 * usage: ./dealdata-mint.js <OPTIONAL_ADDRESS> <[PATH_DATA]> <[PORT]> <[IPFS_PORT]>
 * usageJS: const { mintDealData } = require("./dealdata-mint.js"); // ...
 */

async function mintDealData(ADDRESS, PATH_DATA, PORT, IPFS_PORT) {
    const hre = require("hardhat");
    const { ethers } = require("ethers");
    const fs = require("fs");

    const { ipfsAdd } = require("./ipfs-add.js");
    const { ipfsCp } = require("./ipfs-cp.js");
    const { ipfsPin } = require("./ipfs-pin.js");

    const URL = `http://localhost:${PORT}`;
    const NAME = "DealData";

    const IPFS_CID_V = 0;

    const PATH_TMP = `/tmp/meta-${require("crypto").randomUUID().substring(0, 13)}.json`;

    if (!ADDRESS || !PATH_DATA  || !PORT || !IPFS_PORT) throw new Error(`InvalidArgs`);

    const ipfsAddCopyPin = async (PATH) => {
      try {
        const CID = await ipfsAdd(PATH, IPFS_CID_V, IPFS_PORT);
        await ipfsCp(CID, `/${CID}`, IPFS_PORT);
        await ipfsPin(CID, CID, IPFS_PORT);
        return CID;
      } catch (e) {
        console.log(`Error: ${e}`);
        process.exit(1);
      }
    }

    let cid = null;

    cid = await ipfsAddCopyPin(PATH_DATA);

    const metadata = {
      name: "Data",
      description: "SLC Deal Data data.json file",
      file_url: cid,
    }

    fs.writeFileSync(PATH_TMP, JSON.stringify(metadata, "", "  "));

    cid = await ipfsAddCopyPin(PATH_TMP);

    let artifact = null;
    try {
      artifact = hre.artifacts.readArtifactSync(NAME);
    } catch (error) {
      console.error("Error reading contract artifact:", error.message);
      process.exit(1); // Exit with a non-zero status code on error
    }
    const { abi, bytecode } = artifact;

    const provider = new ethers.JsonRpcProvider(URL);
    const signer = await provider.getSigner();
    try {
      const DealData = new ethers.ContractFactory(abi, bytecode, signer);
      const dealData = await DealData.attach(ADDRESS);

      const tx = await dealData.safeMint(signer.address, cid);
      const receipt = await tx.wait();
      const { tokenId } = receipt.logs.find((l) => l.eventName == "Transfer").args;
      return tokenId.toString();
    } catch (error) {
      console.error("Error minting Data NFT:", error.message);
      process.exit(1); // Exit with a non-zero status code on error
    }
}

module.exports = { mintDealData }

if (!module.parent) {
  const ZERO = `0x${"0".repeat(40)}`;

  const ADDRESS_DEFAULT = ZERO;
  const PATH_DATA_DEFAULT = "../template/data-addressed.json";
  const PORT_DEFAULT = 8545;
  const IPFS_PORT_DEFAULT = 5001;

  const args = process.argv.slice(2);

  const ADDRESS = args.length ? args[0] : ADDRESS_DEFAULT;
  const PATH_DATA = args.length > 1 ? args[1] : PATH_DATA_DEFAULT;
  const PORT = args.length > 2 ? args[2] : PORT_DEFAULT;
  const IPFS_PORT = args.length > 3 ? args[3] : IPFS_PORT_DEFAULT;

  mintDealData(ADDRESS, PATH_DATA, PORT, IPFS_PORT).then(id=>console.log(`Data NFT tokenId ${id}`));
}
