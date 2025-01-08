import { expect } from "chai"
import { ethers } from "ethers"
import hre from "hardhat"

import { loadFixture } from "@nomicfoundation/hardhat-network-helpers"

const RPC_URL = "http://localhost:8545"
const HH_NETWORK_ID = 31337
const PK = "7b98417687d193e2176e967d4f49e3ca1da48d5c75d72602626e6447fed29899"
const ONE_ETH = ethers.parseEther("1")
const ZERO = "0x0000000000000000000000000000000000000000"

describe("DocumentStore", function () {
  let provider, signer, artifact, abi, bytecode, second, isHH

  async function getIsNetworkHardHat() {
    const netIdHex = await provider.send("eth_chainId")
    const netId = parseInt(netIdHex)
    return netId === HH_NETWORK_ID
  }

  beforeEach(async () => {
    artifact = await hre.artifacts.readArtifact("DocumentStore")
    abi = artifact.abi
    bytecode = artifact.bytecode
    provider = new ethers.JsonRpcProvider(RPC_URL)
    signer = await provider.getSigner()
    second = new ethers.Wallet(PK).connect(provider)
    isHH = await getIsNetworkHardHat()
  })

  async function deployNFT () {
    const NFT = new ethers.ContractFactory(abi, bytecode, signer)
    const nft = await NFT.deploy()
    !isHH && (await nft.waitForDeployment())
    return { nft }
  }

  describe("Contract Deployment", async function () {
    it("Should deploy a new document store factory", async () => {
      const { nft } = isHH ? await loadFixture(deployNFT) : await deployNFT()
      expect(nft.address).to.not.be.null
    })
    it("Should have the correct name and symbol", async () => {
      const { nft } = isHH ? await loadFixture(deployNFT) : await deployNFT()
      expect(await nft.name()).to.equal("DocumentStore")
      expect(await nft.symbol()).to.equal("Docs")
    })
  })

  describe("Minting", async function () {
    it("Should be able to mint a new document store NFT as the owner", async () => {
      const { nft } = await deployNFT()
      const tx = await nft.safeMint(signer.address, "example-metadata")
      !isHH && (await tx.wait())
      expect(await nft.balanceOf(signer.address)).to.equal(1)
    })
    it("Should be able to increase the total supply", async () => {
      const { nft } = await deployNFT()
      const oldSupply = await nft.totalSupply()
      const tx = await nft.safeMint(signer.address, "example-metadata-test")
      !isHH && (await tx.wait())
      const newSupply = oldSupply + 1n
      expect(await nft.totalSupply()).to.equal(newSupply)
    })
    it("Should have the correct token by index", async () => {
      const { nft } = await deployNFT()
      const tx = await nft.safeMint(signer.address, "example-metadata-other")
      !isHH && (await tx.wait())
      expect(await nft.tokenByIndex(0)).to.equal(0)
    })
    it("Should not be able to burn document store NFTs", async () => {
      const { nft } = await deployNFT()
      const tx = await nft.safeMint(signer.address, "example-metadata")
      !isHH && (await tx.wait())
      await expect(nft.transferFrom(signer.address, ZERO, 0)).to.be.reverted
    })
    it("Should not be able to mint a new document store NFT as a non-owner", async () => {
      const attacker = second
      const to = attacker.address
      const tx = await signer.sendTransaction({ to: to, value: ONE_ETH })
      !isHH && (await tx.wait())
      const { nft } = await deployNFT()
      const meta = "example-metadata"
      await expect(nft.connect(attacker).safeMint(to, meta)).to.be.reverted
    })
  })

  describe("Transfer", async function () {
    it("Should not be able to transfer a document store NFT", async () => {
      const { nft } = await deployNFT()
      const tx = await nft.safeMint(signer.address, "example-metadata")
      !isHH && (await tx.wait())
      await expect(nft.transferFrom(signer.address, second.address, 0)).to.be.reverted
    })
    it("Should throw error when trying to transfer", async () => {
      const { nft } = await deployNFT()
      const tx = await nft.safeMint(signer.address, "example-metadata")
      !isHH && (await tx.wait())
      const msg = "The NFTs in this contract are non-transferable"
      await expect(nft.transferFrom(signer.address, second.address, 0)).to.be.revertedWith(msg)
    })
  })

  describe("URI", async function () {
    it("Should be able to get the URI of a document store NFT", async () => {
      const { nft } = await deployNFT()
      const tx = await nft.safeMint(signer.address, "example-metadata")
      !isHH && (await tx.wait())
      expect(await nft.tokenURI(0)).to.equal("ipfs://example-metadata")
    })
  })
})
