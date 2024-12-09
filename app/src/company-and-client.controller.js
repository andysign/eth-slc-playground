import { Controller, Dependencies } from "@nestjs/common";
import { Get, Post, Param } from "@nestjs/common";
import { ApiTags, ApiOperation, ApiParam, ApiResponse } from "@nestjs/swagger";

import { CompanyAndClientService } from "./company-and-client.service";

const sumGetDataArr = "Retrieves an array of all data token IDs";
const descGetDataArr = (() =>
  "Returns an array of token IDs if data have been " +
  "minted, an empty array if nothing has been minted, " +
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

@Controller("")
@ApiTags("CompanyAndClient")
@Dependencies(CompanyAndClientService)
export class CompanyAndClientController {
  companyAndClientService;

  constructor(companyAndClientService) {
    this.companyAndClientService = companyAndClientService;
  }

  @Post(["/company/data", "/client/data"])
  @ApiOperation({ summary: "TBD", description: "TBD" })
  testPost() {
    return "TBD";
  }

  @Get(["/company/data", "/client/data"])
  @ApiOperation({ summary: sumGetDataArr, description: descGetDataArr })
  @ApiResponse(getDataArrOkResponse)
  async getDataTokenIds() {
    const arr = await this.companyAndClientService.getDataTokenIds();
    return arr;
  }

  @Get(["/company/data/:id", "/client/data/:id"])
  @ApiParam({ name: "id", required: true, schema: { type: "integer" } })
  @ApiOperation({ summary: "TBD", description: "TBD" })
  testParam(@Param("id") id) {
    return id;
  }
}
