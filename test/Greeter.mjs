import { expect } from "chai"
import { ethers } from "ethers"
import hre from "hardhat"

import { loadFixture } from "@nomicfoundation/hardhat-network-helpers"

const URL = "http://localhost:8545"

describe("GreeterMAIN", function () {
  let provider, signer, artifact, abi, bytecode

  beforeEach(async () => {
    artifact = await hre.artifacts.readArtifact("Greeter")
    abi = artifact.abi
    bytecode = artifact.bytecode
    provider = new ethers.JsonRpcProvider(URL)
    signer = await provider.getSigner()
  })

  async function deployGreeterFixture () {
    const Greeter = new ethers.ContractFactory(abi, bytecode, signer)
    const greeter = await Greeter.deploy()
    return { greeter, provider, signer }
  }

  describe("Deployment", async function () {
    it("Should deploy a new Greeter contract", async () => {
      const { greeter } = await loadFixture(deployGreeterFixture)
      expect(greeter.target).to.not.be.null
    })
    it("Should call the greet function after deployment", async () => {
      const { greeter } = await loadFixture(deployGreeterFixture)
      expect(await greeter.greet()).to.equal("Initial Value")
    })
    it("Should be able to change the greeting message", async () => {
      const { greeter } = await loadFixture(deployGreeterFixture)
      await greeter.change("Test")
      expect(await greeter.greet()).to.equal("Test")
    })
  })
})
