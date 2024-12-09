import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";

@Injectable()
export class CompanyAndClientService {
  cfg;

  constructor() {
    this.cfg = new ConfigService();
  }

  boilerplate() {
    return "TBD";
  }
}
