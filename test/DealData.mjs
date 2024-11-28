import { expect } from "chai"
import { ethers } from "ethers"
import hre from "hardhat"

import { loadFixture } from "@nomicfoundation/hardhat-network-helpers"

const RPC_URL = "http://localhost:8545"
const HH_NETWORK_ID = 31337
const PK = "7b98417687d193e2176e967d4f49e3ca1da48d5c75d72602626e6447fed29899"
const ONE_ETH = ethers.parseEther("1")
const ZERO = "0x0000000000000000000000000000000000000000"

describe("DealData", function () {
  let provider, signer, artifact, abi, bytecode, second, isHH

  async function getIsNetworkHardHat() {
      const netIdHex = await provider.send("eth_chainId")
      const netId = parseInt(netIdHex)
      return netId === HH_NETWORK_ID
  }

  beforeEach(async () => {
      artifact = await hre.artifacts.readArtifact("DealData")
      abi = artifact.abi
      bytecode = artifact.bytecode
      provider = new ethers.JsonRpcProvider(RPC_URL)
      signer = await provider.getSigner()
      second = new ethers.Wallet(PK).connect(provider)
      isHH = await getIsNetworkHardHat()
  })

  async function deployNFT() {
      const NFT = new ethers.ContractFactory(abi, bytecode, signer)
      const nft = await NFT.deploy()
      !isHH && (await nft.waitForDeployment())
      return { nft }
  }

  describe("Contract Deployment", function () {
    it("Should deploy a new deal data factory successfully", async function () {
      const { nft } = isHH ? await loadFixture(deployNFT) : await deployNFT()
      expect(nft.target).to.be.not.null
    })
    it("Should have the correct name and symbol", async () => {
      const { nft } = isHH ? await loadFixture(deployNFT) : await deployNFT()
      expect(await nft.name()).to.equal("DealData")
      expect(await nft.symbol()).to.equal("Data")
    })
  })

  describe("Minting", function () {
    it("Should mint a deal data NFT successfully", async function () {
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
    it("Should not be able to mint a new deal data NFT as a non-owner", async () => {
      const attacker = second
      const to = attacker.address
      const tx = await signer.sendTransaction({ to: to, value: ONE_ETH })
      !isHH && (await tx.wait())
      const { nft } = await deployNFT()
      const meta = "example-metadata"
      await expect(nft.connect(attacker).safeMint(to, meta)).to.be.reverted
    })
    it("Should have the correct token by index", async () => {
      const { nft } = await deployNFT()
      const tx = await nft.safeMint(signer.address, "example-metadata-other")
      !isHH && (await tx.wait())
      expect(await nft.tokenByIndex(0)).to.equal(0)
    })
  })

  describe("Transfer", function () {
    it("Should transfer a deal data NFT successfully", async function () {
      let tx
      const { nft } = await deployNFT()
      tx = await nft.safeMint(signer.address, "example-metadata")
      !isHH && (await tx.wait())
      const to = second.address
      tx = await nft.transferFrom(signer.address, to, 0)
      !isHH && (await tx.wait())
      expect(await nft.balanceOf(to)).to.be.equal(1n)
    })
    it("Should transfer a deal data NFT even as non-minter", async function () {
      const { nft } = await deployNFT()
      let tx = await nft.safeMint(signer.address, "example-metadata") // Mint,FillAcc&Transfer
      !isHH && (await tx.wait())
      tx = await signer.sendTransaction({ to: second.address, value: ONE_ETH })
      !isHH && (await tx.wait())
      tx = await nft.transferFrom(signer.address, second.address, 0)
      !isHH && (await tx.wait())
      expect(await nft.balanceOf(second.address)).to.be.equal(1n) // Verify
      tx = await nft.connect(second).transferFrom(second.address, signer.address, 0) // MoveBack&Verify
      !isHH && (await tx.wait())
      expect(await nft.balanceOf(second.address)).to.be.equal(0n)
    })
    it("Should not transfer a deal data NFT owner by someone else", async function () {
      const { nft } = await deployNFT()
      let tx = await nft.safeMint(signer.address, "example-metadata") // Mint&Transfer
      !isHH && (await tx.wait())
      tx = await nft.transferFrom(signer.address, second.address, 0)
      !isHH && (await tx.wait())
      expect(await nft.balanceOf(second.address)).to.be.equal(1n) // Verify
      const msg = "ERC721: caller is not token owner or approved" // Attempt
      await expect(nft.transferFrom(signer.address, second.address, 0)).to.be.revertedWith(msg)
    })
  })

  describe("Burning", function () {
    it("Should prevent burning a deal data NFT", async function () {
      const { nft } = await deployNFT()
      const tx = await nft.safeMint(signer.address, "example-metadata")
      !isHH && (await tx.wait())
      expect(() => nft.transferFrom(signer.address, ZERO, 0)).to.be.reverted
    })
    it("Should throw error when trying to burn a deal data NFT", async function () {
      const { nft } = await deployNFT()
      const tx = await nft.safeMint(signer.address, "example-metadata")
      !isHH && (await tx.wait())
      const msg = "ERC721: transfer to the zero address"
      await expect(nft.transferFrom(signer.address, ZERO, 0)).to.be.revertedWith(msg)
    })
  })

  describe("TransferFrom", function () {
    it("Should let approved address to transfer a deal data NFT on behalf of user", async function () {
      const { nft } = await deployNFT()
      let tx = await nft.safeMint(signer.address, "example-metadata") // Mint,FillAcc
      !isHH && (await tx.wait())
      tx = await signer.sendTransaction({ to: second.address, value: ONE_ETH })
      !isHH && (await tx.wait())
      tx = await nft.approve(second.address, 0) // Approve
      !isHH && (await tx.wait())
      tx = await nft.connect(second).transferFrom(signer.address, second.address, 0) // Move
      !isHH && (await tx.wait())
      expect(await nft.balanceOf(second.address)).to.be.equal(1n) // Verify
    })
    it("Should not transfer on behalf of user if not approved", async function () {
      const { nft } = await deployNFT()
      let tx = await nft.safeMint(signer.address, "example-metadata") // Mint,FillAcc
      !isHH && (await tx.wait())
      tx = await signer.sendTransaction({ to: second.address, value: ONE_ETH })
      !isHH && (await tx.wait())
      const msg = "ERC721: caller is not token owner or approved" // VerifyRevert
      await expect(nft.connect(second).transferFrom(signer.address, second.address, 0)).to.be.revertedWith(msg)
    })
  })

  describe("URI", async function () {
    it("Should be able to get the URI of a deal data NFT successfully", async () => {
      const { nft } = await deployNFT()
      const tx = await nft.safeMint(signer.address, "example-metadata")
      !isHH && (await tx.wait())
      expect(await nft.tokenURI(0)).to.equal("ipfs://example-metadata")
    })
  })
})
