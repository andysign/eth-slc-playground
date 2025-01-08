import { Injectable } from "@nestjs/common";

@Injectable()
export class AppService {
  getHello() {
    return "Hello World ! Go to /api/v0/ pls !";
  }

  async health() {
    return "OK";
  }
}
