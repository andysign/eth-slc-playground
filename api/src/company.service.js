import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { InternalServerErrorException } from "@nestjs/common";
import { NotFoundException } from "@nestjs/common";
import * as crypto from "crypto";

import { getSupply } from "./utils/factory-utils";

import { linkData } from "./utils/data-to-docs-linker";
import { mintDealData } from "./utils/dealdata-mint";

import { getSlcByDataId } from "./utils/get-slc-by-data-id";
import { viewerHtml } from "./utils/slc-viewer-html";

const ZERO = `0x${"0".repeat(40)}`;

@Injectable()
export class CompanyService {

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
    const pathDataOut = `/tmp/tmp-${crypto.randomUUID().substring(0, 13)}`;

    try {
      await linkData(addressDocAndId, pathData, pathDataOut);
    } catch (error) {
      throw new InternalServerErrorException(`ErrorPostData: ${error}`);
    }
    let r;
    try {
      r = await mintDealData(dataAddress, pathDataOut);
    } catch (error) {
      throw new InternalServerErrorException(`ErrorPostData: ${error}`);
    }
    return r;
  }

  async getDocsTokenIds() {
    const factoryName = "DocumentStore";

    let supply;
    try {
      supply = await getSupply(factoryName, this.addressDocumentStore);
    } catch (error) {
      throw new InternalServerErrorException(`ErrorGetDocsIDs: ${error}`);
    }
    const arr = Array(1 * supply.toString())
      .fill()
      .map((_, i) => i);
    return arr;
  }

  async getDataTokenIds() {
    const factoryName = "DealData";

    let supply;
    try {
      supply = await getSupply(factoryName, this.addressDealData);
    } catch (error) {
      throw new InternalServerErrorException(`ErrorGetDataIDs: ${error}`);
    }
    const arr = Array(1 * supply.toString())
      .fill()
      .map((_, i) => i);
    return arr;
  }

  async getDataHtmlById(id) {
    const pathSlcOut = `/tmp/template-${crypto.randomUUID().substring(0, 13)}/`;
    const htmlFileName = "sample.html";

    let arrIds;
    try {
      arrIds = await this.getDataTokenIds();
    } catch (error) {
      throw new InternalServerErrorException(`ErrGetHtmlById: ${error}`);
    }
    if (arrIds.indexOf(parseInt(id)) === -1) throw new NotFoundException("404");
    try {
      await getSlcByDataId(this.addressDealData, id, pathSlcOut);
    } catch (error) {
      console.log(error);
      throw new InternalServerErrorException(`ErrGetHtmlById: ${error}`);
    }
    let pathHtmlOut = "pathHtmlOut";
    try {
      pathHtmlOut = await viewerHtml(pathSlcOut, htmlFileName);
    } catch (error) {
      console.log(error);
      throw new InternalServerErrorException(`ErrGetHtmlById: ${error}`);
    }
    return pathHtmlOut;
  }
}
