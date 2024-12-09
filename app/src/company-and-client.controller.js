import { Controller, Dependencies } from "@nestjs/common";
import { Get, Post, Param } from "@nestjs/common";

import { ApiTags, ApiOperation, ApiParam } from "@nestjs/swagger";

import { CompanyAndClientService } from "./company-and-client.service";

@Controller("")
@ApiTags("CompanyAndClient")
@Dependencies(CompanyAndClientService)
export class CompanyAndClientController {
  companyAndClientService;

  constructor(companyAndClientService) {
    this.companyAndClientService = companyAndClientService;
  }

  @Post(["/company/data", "client/data"])
  @ApiOperation({ summary: "TBD", description: "TBD" })
  testPost() {
    return "TBD";
  }

  @Get(["/company/data", "client/data"])
  @ApiOperation({ summary: "TBD", description: "TBD" })
  test() {
    return this.companyAndClientService.boilerplate();
  }

  @Get(["/company/data/:id", "/client/data/:id"])
  @ApiParam({ name: "id", required: true, schema: { type: "integer" } })
  @ApiOperation({ summary: "TBD", description: "TBD" })
  testParam(@Param("id") id) {
    return id;
  }
}
