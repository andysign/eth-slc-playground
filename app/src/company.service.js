import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { InternalServerErrorException } from "@nestjs/common";
import { NotFoundException } from "@nestjs/common";
import * as crypto from "crypto";

import { getDocsTotalSupply } from "./utils/get-docs-supply";
import { getDataTotalSupply } from "./utils/get-data-supply";

import { linkData } from "./utils/data-to-docs-linker";
import { mintDealData } from "./utils/dealdata-mint";

import { getSlcByDataId } from "./utils/get-slc-by-data-id";
import { viewerHtml } from "./utils/slc-viewer-html";

const ZERO = `0x${"0".repeat(40)}`;
const PORT = 8545;
const IPFS_PORT = 5001;

@Injectable()
export class CompanyService {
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
  
  async postDealData(file, body) {
    const par = JSON.parse(body?.params);
    const pathData = file?.path;
    const { docAddress, docTokenId, dataAddress } = par;
    const addressDocAndId = `${docAddress}/${docTokenId}`;
    const pathDataOut = `/tmp/tmp-${crypto.randomUUID().substring(0, 13)}`;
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

  async getDocsTokenIds() {
    const addressData = this.addressDocumentStore;
    let supply;
    try {
      supply = await getDocsTotalSupply(addressData, PORT);
    } catch (error) {
      throw new InternalServerErrorException("InternalError");
    }
    const arr = Array(1 * supply.toString())
      .fill()
      .map((_, i) => i);
    return arr;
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

  async getDataHtmlById(id) {
    const addressData = this.addressDealData;
    let arrIds;
    try {
      arrIds = await this.getDataTokenIds();
    } catch (error) {
      throw new InternalServerErrorException(error);
    }
    const pathSlcOut = `/tmp/template-${crypto.randomUUID().substring(0, 13)}/`;
    const htmlFileName = "sample.html";
    if (arrIds.indexOf(parseInt(id)) === -1) throw new NotFoundException("404");
    try {
      await getSlcByDataId(addressData, id, pathSlcOut, PORT, IPFS_PORT);
    } catch (error) {
      console.log(error);
      throw new InternalServerErrorException(error);
    }
    let pathHtmlOut = "pathHtmlOut";
    try {
      pathHtmlOut = await viewerHtml(pathSlcOut, htmlFileName);
    } catch (error) {
      console.log(error);
      throw new InternalServerErrorException(error);
    }
    return pathHtmlOut;
  }
}
