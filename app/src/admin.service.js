import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";

const ZERO_ADDRESS = `0x${"0".repeat(40)}`;

@Injectable()
export class AdminService {
  cfg;

  addressDocumentStore;
  addressDealData;

  constructor() {
    this.cfg = new ConfigService();

    this.addressDocumentStore = this.cfg.get(
      "ADDRESS_DOCUMENT_STORE",
      ZERO_ADDRESS,
    );
    this.addressDealData = this.cfg.get(
      "ADDRESS_DEAL_DATA",
      ZERO_ADDRESS
    );
  }

  getAddressDocs() {
    return this.addressDocumentStore;
  }

  getAddressData() {
    return this.addressDealData;
  }
}
