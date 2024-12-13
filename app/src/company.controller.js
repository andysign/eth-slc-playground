import { Controller, Dependencies } from "@nestjs/common";
import { Get, Post, Param, Body, Res } from "@nestjs/common";
import { ApiTags, ApiOperation, ApiParam, ApiResponse } from "@nestjs/swagger";
import { ApiConsumes, ApiBody } from "@nestjs/swagger";
import { BadRequestException } from "@nestjs/common";
import { UseInterceptors, UploadedFile } from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";

import { CompanyService } from "./company.service";

const sumPostData = "Post data item, link it to a contract template, and store it";
const descPostData = (() =>
  "Posts the user data JSON object as a file and " +
  "returns and also pass the docs address and doc id " +
  "as payload. Returns the newly stored ID if OK " +
  "else return error.")();
const exa = {
  docAddress: "0x5FbDB2315678afecb367f032d93F642f64180aa3",
  docTokenId: 0,
  dataAddress: "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512",
};
const par = { type: "object", description: "Parameters", example: exa };
const fle = { type: "string", format: "binary", description: "data.json" };
const postDataBodyObj = {
  schema: {
    type: "object",
    properties: { file: fle, params: par },
    required: ["file", "params"],
  },
};
const postDataOkResponse = {
  status: 201,
  description: "Stored",
  content: {
    "application/json": {
      schema: { type: "integer", example: 0 },
    },
  },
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

const sumDocsGetHtmlById = "Retrieves an HTML version of a given contract template";
const descDocsGetHtmlById = (() =>
  "Returns the generated HTML file based on the " +
  "provided template ID. ")();
const getDocsHtmlByIdOkDes = "File Download";
const getDocsHtmlByIdOkContent = {
  "application/octet-stream": { schema: { example: "" } },
};
const getDocsHtmlByIdOkResponse = {
  status: 200,
  description: getHtmlByIdOkDes,
  content: getHtmlByIdOkContent,
};
const getDocsHtmlByIdStreamObj = {
  "Content-Type": "text/html",
  "Content-Disposition": 'attachment; filename="sample.html"',
};

const sumGetDataArr = "Retrieves an array of all data item IDs";
const descGetDataArr = (() =>
  "Returns an array of items IDs if data have been " +
  "stored, an empty array if nothing has been stored, " +
  "or an error if unable to connect to the node.")();
const getDataArrOkDes = "Array retrieved successfully.";
const getDataArrOkResponse = {
  status: 200,
  description: getDataArrOkDes,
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

const sumGetHtmlById = "Retrieves an HTML version of an SLC from a given data ID";
const descGetHtmlById = (() =>
  "Returns the generated HTML file for the SLC " +
  "based on the provided data ID. ")();
const getHtmlByIdOkDes = "File Download";
const getHtmlByIdOkContent = {
  "application/octet-stream": { schema: { example: "" } },
};
const getHtmlByIdOkResponse = {
  status: 200,
  description: getHtmlByIdOkDes,
  content: getHtmlByIdOkContent,
};
const getHtmlByIdStreamObj = {
  "Content-Type": "text/html",
  "Content-Disposition": 'attachment; filename="sample.html"',
};

@Controller("")
@ApiTags("Company")
@Dependencies(CompanyService)
export class CompanyController {
  companyService;

  constructor(companyService) {
    this.companyService = companyService;
  }

  @Post(["/company/data"])
  @ApiOperation({ summary: sumPostData, description: descPostData })
  @ApiConsumes("multipart/form-data")
  @ApiBody(postDataBodyObj)
  @ApiResponse(postDataOkResponse)
  @ApiResponse({ status: 500, description: "InternalServerError" })
  @UseInterceptors(FileInterceptor("file"))
  async postDealData(@UploadedFile() file, @Body() body) {
    const par = JSON.parse(body?.params);
    if (!file) throw new BadRequestException("NoFileUploaded");
    if (!par) throw new BadRequestException("NoParams");
    if (!par?.docAddress || par?.docTokenId == undefined || !par?.dataAddress) {
      throw new BadRequestException("IncorrectParams");
    }
    let r;
    try {
      r = await this.companyService.postDealData(file, body);
    } catch (error) {
      throw new InternalServerErrorException(error);
    }
    return r;
  }

  @Get(["/company/data"])
  @ApiOperation({ summary: sumGetDataArr, description: descGetDataArr })
  @ApiResponse(getDataArrOkResponse)
  async getDataTokenIds() {
    const arr = await this.companyService.getDataTokenIds();
    return arr;
  }

  @Get(["/company/data/:id"])
  @ApiParam({ name: "id", required: true, schema: { type: "integer" } })
  @ApiOperation({ summary: sumGetHtmlById, description: descGetHtmlById })
  @ApiResponse(getHtmlByIdOkResponse)
  async getDataHtmlById(@Param("id") id, @Res() res) {
    if (id == undefined) throw new BadRequestException("NoIdProvided");
    const p = await this.companyService.getDataHtmlById(id);
    const f = require("fs").createReadStream(p);
    f.pipe(res.set(getHtmlByIdStreamObj));
  }
  
  @Get(["/company/templates"])
  @ApiOperation({ summary: sumGetDocsArr, description: descGetDocsArr })
  @ApiResponse(getDocsArrOkResponse)
  async getDocsTokenIds() {
    const arr = await this.companyService.getDocsTokenIds();
    return arr;
  }

  @Get(["/company/templates/:id"])
  @ApiParam({ name: "id", required: true, schema: { type: "integer" } })
  @ApiOperation({ summary: sumDocsGetHtmlById, description: descDocsGetHtmlById })
  @ApiResponse(getDocsHtmlByIdOkResponse)
  async getDocsHtmlById(@Param("id") id, @Res() res) {
    if (id == undefined) throw new BadRequestException("NoIdProvided");
    const p = await this.companyService.getDocsHtmlById(id);
    const f = require("fs").createReadStream(p);
    f.pipe(res.set(getDocsHtmlByIdStreamObj));
  }
}
