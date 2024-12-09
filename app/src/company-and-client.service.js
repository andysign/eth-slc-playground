import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { InternalServerErrorException } from "@nestjs/common";
import { getDataTotalSupply } from "./utils/get-data-supply";

const ZERO = `0x${"0".repeat(40)}`;
const PORT = 8545;

@Injectable()
export class CompanyAndClientService {
  cfg;

  addressDocumentStore;
  addressDealData;

  constructor() {
    this.cfg = new ConfigService();

    this.addressDocumentStore = this.cfg.get("ADDRESS_DOCUMENT_STORE", ZERO);
    this.addressDealData = this.cfg.get("ADDRESS_DEAL_DATA", ZERO);
  }

  boilerplate() {
    return "TBD";
  }

  async getDataTokenIds() {
    const address = this.addressDealData;
    let supply;
    try {
      supply = await getDataTotalSupply(address, PORT);
    } catch (error) {
      throw new InternalServerErrorException("InternalError");
    }
    const arr = Array(1 * supply.toString())
      .fill()
      .map((_, i) => i);
    return arr;
  }
}
