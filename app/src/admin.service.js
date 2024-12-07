import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import * as fs from "fs";

const ZERO = `0x${"0".repeat(40)}`;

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
    const strToSave01 = 'ADDRESS_DOCUMENT_STORE="' + ZERO + '"';
    const strToSave02 = 'ADDRESS_DEAL_DATA="' + ZERO + '"';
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
}
