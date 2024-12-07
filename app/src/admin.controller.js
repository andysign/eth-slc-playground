import { Controller, Dependencies, Get, Post, Body } from "@nestjs/common";
import { AdminService } from "./admin.service";
import { InternalServerErrorException } from "@nestjs/common";
import { ApiOperation, ApiBody, ApiResponse } from "@nestjs/swagger";

const sumAddrDocs = "Get the address of DocumentStore";
const descAddrDocs = (() =>
  "Returns the address of the newly deployed " +
  "DocumentStore factory if deployed else " +
  "returns address zero.")();

const sumAddrData = "Get the address of DealData";
const descAddrData = (() =>
  "Returns the address of the newly deployed " +
  "DealData factory if deployed else returns " +
  "address zero.")();

const sumReset = "Resets stored addresses";
const descReset = (() =>
  "Resets internally stored addressDocumentStore and addressDealData.")();

@Controller("admin")
@Dependencies(AdminService)
export class AdminController {
  adminService;

  constructor(adminService) {
    this.adminService = adminService;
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

  @Post("/reset-all")
  @ApiOperation({ summary: sumReset, description: descReset })
  @ApiBody({ required: true, type: Object })
  @ApiResponse({ status: 200, description: "Successfully reset data" })
  @ApiResponse({ status: 500, description: "Unable to delete data" })
  async resetAdminDocsAndData(@Body() body) {
    const res = this.adminService.resetAdminDocsAndData(body);
    if (!res) throw new InternalServerErrorException("CannotReset");
    return { message: "Successfully reset data" };
  }
}
