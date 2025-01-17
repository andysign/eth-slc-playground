import { Injectable } from "@nestjs/common";
import { BadRequestException, ConflictException } from "@nestjs/common";
import { InternalServerErrorException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import * as fs from "fs";
import { dataAndDocsInitialiser } from "./utils/slc-initialiser";
import { getSupply } from "./utils/get-supply";

const ZERO = `0x${"0".repeat(40)}`;
const PORT = 8545;
const IPFS_PORT = 5001;

@Injectable()
export class AdminService {
  cfg;

  addressDocumentStore;
  addressDealData;

  constructor() {
    this.cfg = new ConfigService();

    this.addressDocumentStore = this.cfg.get("ADDRESS_DOCUMENT_STORE", ZERO);
    this.addressDealData = this.cfg.get("ADDRESS_DEAL_DATA", ZERO);
  }

  getAddressDocs() {
    return this.addressDocumentStore;
  }

  getAddressData() {
    return this.addressDealData;
  }

  async resetAdminDocsAndData() {
    const strToSave01 = `'ADDRESS_DOCUMENT_STORE="${ZERO}"`;
    const strToSave02 = `'ADDRESS_DEAL_DATA="${ZERO}"`;
    try {
      fs.writeFileSync(".env.deployed-docs", strToSave01);
      fs.writeFileSync(".env.deployed-data", strToSave02);
    } catch (e) {
      return false;
    }
    this.addressDocumentStore = ZERO;
    this.addressDealData = ZERO;
    return true;
  }

  async deployFactoriesAndMintDoc(pathGrammar, pathCto) {
    if (this.addressDocumentStore !== ZERO && this.addressDealData !== ZERO) {
      throw new ConflictException("Init not required (already done)");
    }
    if (this.addressDocumentStore !== ZERO || this.addressDealData !== ZERO) {
      throw new BadRequestException("Partial init");
    }
    let r = null;
    try {
      r = await dataAndDocsInitialiser(pathGrammar, pathCto, PORT, IPFS_PORT);
    } catch (error) {
      throw new BadRequestException(error);
    }
    const [addressDocumentStore, addressDealData, docsTokenId] = r;

    const strToSave01 = `ADDRESS_DOCUMENT_STORE="${addressDocumentStore}"`;
    const strToSave02 = `ADDRESS_DEAL_DATA="${addressDealData}"`;
    try {
      fs.writeFileSync(".env.deployed-docs", strToSave01);
      fs.writeFileSync(".env.deployed-data", strToSave02);
    } catch (error) {
      throw new BadRequestException(error);
    }

    this.addressDocumentStore = addressDocumentStore;
    this.addressDealData = addressDealData;
    return { addressDocumentStore, addressDealData, docsTokenId };
  }

  async getDocsTokenIds() {
    const address = this.getAddressDocs();
    const factoryName = "DocumentStore";
    let supply;
    try {
      supply = await getSupply(factoryName, address, PORT);
    } catch (error) {
      throw new InternalServerErrorException("InternalError");
    }
    const arr = Array(1 * supply.toString())
      .fill()
      .map((_, i) => i);
    return arr;
  }
}
