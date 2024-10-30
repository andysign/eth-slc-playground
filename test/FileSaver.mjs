import { expect } from "chai"

import { ethers } from "ethers"
import hre from "hardhat"

import { randomUUID } from "crypto"
import { default as fs } from "fs"
import { default as path } from "path"

import { loadFixture } from "@nomicfoundation/hardhat-network-helpers"

const URL = "http://localhost:8545"

describe("FileSaverMAIN", function () {
  let provider, signer, artifact, abi, bytecode

  beforeEach(async () => {
    artifact = await hre.artifacts.readArtifact("FileSaver")
    abi = artifact.abi
    bytecode = artifact.bytecode
    provider = new ethers.JsonRpcProvider(URL)
    signer = await provider.getSigner()
  })

  async function deployFileSaverFixture() {
    const bfr = Buffer.from(["0x42"])
    const FileSaver = new ethers.ContractFactory(abi, bytecode, signer)
    const fileSaver = await FileSaver.deploy(bfr)
    return { fileSaver }
  }

  function getRndPath() {
    return path.join("/tmp/", `test-${randomUUID()}.txt`)
  }

  describe("Deployment", async function () {
    it("Should deploy a new FileSaver contract with a buffer of length one", async () => {
      const { fileSaver } = await loadFixture(deployFileSaverFixture)
      const data = await fileSaver.getData()
      expect(data).to.be.equal("0x42")
    })
  })

  describe("Getters", async function () {
    it("Should return the length of the data after deploy", async () => {
      const { fileSaver } = await loadFixture(deployFileSaverFixture)
      const len = await fileSaver.getLengthOfData()
      expect(len).to.be.equal(1n)
    })
  })

  describe("StressTests", async function () {
    it("Should deploy with a real file and then read it", async () => {
      const pth = getRndPath()
      const lineOne = "Test file - first line"
      const lineTwo = "This is a multi-line text file - second line"
      const content = `${lineOne}\n${lineTwo}\n`
      expect(fs.writeFileSync(pth, content)).to.not.throw
      const FileSaver = new ethers.ContractFactory(abi, bytecode, signer)
      const fileSaver = await FileSaver.deploy(fs.readFileSync(pth))
      const str = await fileSaver.getData()
      expect(str).to.be.eq("0x" + fs.readFileSync(pth).toString("hex"))
    })
    it("Should deploy with a large real file and read the size of it", async () => {
      const pth = getRndPath()
      const beginning = "Test file - first line"
      const line = "This is a simple line in a multi-line text file"
      const maxLinesGeth = 300
      fs.writeFileSync(pth, `${beginning}\n`)
      for (let i = 0; i <= maxLinesGeth; i++) fs.appendFileSync(pth, `${line}\n`)
      const FileSaver = new ethers.ContractFactory(abi, bytecode, signer)
      const fileSaver = await FileSaver.deploy(fs.readFileSync(pth))
      const lenSaved = await fileSaver.getLengthOfData()
      const lenReal = fs.readFileSync(pth).length
      expect(lenSaved).to.be.eq(BigInt(lenReal))
    })
  })

  describe("Restrictions", async function () {
    it("Should revert when trying to deploy with a zero len buffer", async () => {
      const FileSaver = new ethers.ContractFactory(abi, bytecode, signer)
      const bfr = Buffer.from([])
      await expect(FileSaver.deploy(bfr)).to.be.revertedWith("Failed2ConstructWithNothing")
    })
    it("Should revert when trying to deploy with a zero byte buffer", async () => {
      const FileSaver = new ethers.ContractFactory(abi, bytecode, signer)
      const bfr = Buffer.from(["0x00"])
      await expect(FileSaver.deploy(bfr)).to.be.revertedWith("Failed2ConstructWithZero")
    })
  })

})
