import { Controller, Dependencies } from "@nestjs/common";
import { Get, Param, Res } from "@nestjs/common";
import { ApiTags, ApiOperation, ApiParam, ApiResponse } from "@nestjs/swagger";
import { BadRequestException } from "@nestjs/common";
import { createReadStream } from "fs";
import { ClientService } from "./client.service";

const sumGetHtmlById = "Retrieves an HTML file for a given data ID";
const descGetHtmlById = (() =>
  "Returns the generated HTML file based on the " +
  "provided data ID. ")();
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
@ApiTags("Client")
@Dependencies(ClientService)
export class ClientController {
  clientService;

  constructor(clientService) {
    this.clientService = clientService;
  }

  @Get(["/client/data/:id"])
  @ApiParam({ name: "id", required: true, schema: { type: "integer" } })
  @ApiOperation({ summary: sumGetHtmlById, description: descGetHtmlById })
  @ApiResponse(getHtmlByIdOkResponse)
  async getDataHtmlById(@Param("id") id, @Res() res) {
    if (id == undefined) throw new BadRequestException("NoIdProvided");
    const p = await this.clientService.getDataHtmlById(id);
    const f = createReadStream(p);
    f.pipe(res.set(getHtmlByIdStreamObj));
  }
}
