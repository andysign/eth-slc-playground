import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";

@Injectable()
export class CompanyService {
  cfg;

  constructor() {
    this.cfg = new ConfigService();
  }
}
