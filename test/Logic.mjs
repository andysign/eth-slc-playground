import { expect } from "chai"
import { ethers } from "ethers"
import hre from "hardhat"

import { loadFixture } from "@nomicfoundation/hardhat-network-helpers"

const URL = "http://localhost:8545"

describe("LogicMAIN", function () {
  let provider, signer, artifact, abi, bytecode

  beforeEach(async () => {
    artifact = await hre.artifacts.readArtifact("Logic")
    abi = artifact.abi
    bytecode = artifact.bytecode
    provider = new ethers.JsonRpcProvider(URL)
    signer = await provider.getSigner()
  })

  async function deployLogicFixture () {
    const Logic = new ethers.ContractFactory(abi, bytecode, signer)
    const logic = await Logic.deploy()
    return { logic, provider, signer }
  }

  describe("Deployment", async function () {
    it("Should deploy a new Logic contract", async () => {
      const { logic } = await loadFixture(deployLogicFixture)
      expect(logic.target).to.not.be.null
    })
    it("Should call the greet function after deployment", async () => {
      const { logic } = await loadFixture(deployLogicFixture)
      expect(await logic.greet()).to.equal("Initial Value")
    })
    it("Should be able to change the greeting message", async () => {
      const { logic } = await loadFixture(deployLogicFixture)
      await logic.change("Test")
      expect(await logic.greet()).to.equal("Test")
    })
  })
})
