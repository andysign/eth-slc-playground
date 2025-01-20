import { Controller, Dependencies, Get, Post, Body } from "@nestjs/common";
import { BadRequestException } from "@nestjs/common";
import { InternalServerErrorException } from "@nestjs/common";
import { ApiOperation, ApiBody, ApiResponse } from "@nestjs/swagger";
import { ApiConsumes } from "@nestjs/swagger";
import { UploadedFiles, UseInterceptors } from "@nestjs/common";
import { FilesInterceptor } from "@nestjs/platform-express";
import { AdminService } from "./admin.service";

const sumAddrDocs = "Get the address of the DocumentStore factory";
const descAddrDocs = (() =>
  "Returns the address of the newly deployed " +
  "DocumentStore factory if deployed else " +
  "returns address zero.")();

const sumAddrData = "Get the address of the DealData factory";
const descAddrData = (() =>
  "Returns the address of the newly deployed " +
  "DealData factory if deployed else returns " +
  "address zero.")();

const sumReset = "Resets stored addresses";
const descReset = (() =>
  "Resets internally stored addressDocumentStore and addressDealData.")();

const sumDeployAndMint = "Initialise the two factories and store 1st contract template";
const descDeployAndMint = (() =>
  "Deploys the factories and stores their " +
  "addresses, if those addresses are not already " +
  "stored, then uploads the Grammar-and-CTO item and " +
  "saves the ID if that's not already saved. " +
  "returns object with the 1st address, the 2nd " +
  "and the new ID.")();
const grammarName = "grammar.tem.md";
const ctoName = "model.cto";
const des = `Files required in exact order: ${grammarName}, ${ctoName}`;
const par = { type: "object", description: "AdditionalParams", example: {} };
const itm = { type: "string", format: "binary" };
const tpe = "array";
const f = { description: des, type: tpe, items: itm, minItems: 2, maxItems: 2 };
const initOkResponse = {
  status: 201,
  description: "Init successful",
  content: {
    "application/json": {
      schema: {
        type: "object",
        example: { addressDocumentStore: "", addressDealData: "", tokenId: 0 },
      },
    },
  },
};
const initBodyObj = {
  schema: { type: "object", properties: { files: f, params: par } },
};

const sumGetDocsArr = "Retrieves an array of all contract template IDs";
const descGetDocsArr = (() =>
  "Returns an array of contract template IDs if they have been " +
  "stored, an empty array if nothing has been stored, " +
  "or an error if unable to connect to the node.")();
const getDocsArrOkDes = "Array retrieved successfully.";
const getDocsArrOkResponse = {
  status: 200,
  description: getDocsArrOkDes,
  content: {
    "application/json": {
      schema: {
        type: "array",
        items: { type: "integer" },
        example: [0],
      },
    },
  },
};

@Controller("admin")
@Dependencies(AdminService)
export class AdminController {
  adminService;

  constructor(adminService) {
    this.adminService = adminService;
  }

  @Post("/reset-all")
  @ApiOperation({ summary: sumReset, description: descReset })
  @ApiBody({ required: true, type: Object })
  @ApiResponse({ status: 200, description: "Successfully reset data" })
  @ApiResponse({ status: 500, description: "Unable to delete data" })
  async resetAdminDocsAndData(@Body() body) {
    const res = this.adminService.resetAdminDocsAndData(body);
    if (!res) throw new InternalServerErrorException("CannotResetEnvFile(s)");
    return { message: "Successfully reset data" };
  }
  
  @Post("/init")
  @ApiOperation({ summary: sumDeployAndMint, description: descDeployAndMint })
  @ApiConsumes("multipart/form-data")
  @ApiResponse(initOkResponse)
  @ApiBody(initBodyObj)
  @UseInterceptors(FilesInterceptor("files", 2))
  async deployFactoriesAndMintDoc(@UploadedFiles() files) {
    const getPath = (arr, n) => arr?.find((i) => i.originalname === n)?.path;
    const pathGrammar = getPath(files, grammarName);
    const pathCto = getPath(files, ctoName);
    if (!pathGrammar || !pathCto) throw new BadRequestException("BadUpload(s)");
    let r = null;
    r = await this.adminService.deployFactoriesAndMintDoc(pathGrammar, pathCto);
    return r;
  }

  @Get("/address/docs")
  @ApiOperation({ summary: sumAddrDocs, description: descAddrDocs })
  getAddressDocs() {
    return { address: this.adminService.getAddressDocs() };
  }

  @Get("/address/data")
  @ApiOperation({ summary: sumAddrData, description: descAddrData })
  getAddressData() {
    return { address: this.adminService.getAddressData() };
  }

  @Get("/templates")
  @ApiOperation({ summary: sumGetDocsArr, description: descGetDocsArr })
  @ApiResponse(getDocsArrOkResponse)
  async getDocsTokenIds() {
    const arr = await this.adminService.getDocsTokenIds();
    return arr;
  }
}
