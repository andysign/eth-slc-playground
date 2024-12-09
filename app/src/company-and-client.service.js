import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { InternalServerErrorException } from "@nestjs/common";

import { getDataTotalSupply } from "./utils/get-data-supply";

import { linkData } from "./utils/data-to-docs-linker.js";
import { mintDealData } from "./utils/dealdata-mint.js";

const ZERO = `0x${"0".repeat(40)}`;
const PORT = 8545;
const IPFS_PORT = 5001;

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

  async postDealData(file, body) {
    const par = JSON.parse(body?.params);
    const pathData = file?.path;
    const { docAddress, docTokenId, dataAddress } = par;
    const addressDocAndId = `${docAddress}/${docTokenId}`;
    const pathDataOut = `uploads/tmp-${String(1 * new Date()).slice(-6)}`;
    try {
      await linkData(addressDocAndId, pathData, pathDataOut);
    } catch (error) {
      throw new InternalServerErrorException(error);
    }
    let r;
    try {
      r = await mintDealData(dataAddress, pathDataOut, PORT, IPFS_PORT);
    } catch (error) {
      throw new InternalServerErrorException(error);
    }
    return r;
  }

  async getDataTokenIds() {
    const addressData = this.addressDealData;
    let supply;
    try {
      supply = await getDataTotalSupply(addressData, PORT);
    } catch (error) {
      throw new InternalServerErrorException("InternalError");
    }
    const arr = Array(1 * supply.toString())
      .fill()
      .map((_, i) => i);
    return arr;
  }
}
