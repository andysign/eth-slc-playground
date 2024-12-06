import { Controller, Dependencies, Get } from "@nestjs/common";
import { AdminService } from "./admin.service";
import { ApiOperation } from "@nestjs/swagger";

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
}
