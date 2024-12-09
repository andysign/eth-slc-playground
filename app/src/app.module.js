import { Module } from "@nestjs/common";
import { AppController } from "./app.controller";
import { AppService } from "./app.service";
import { ConfigModule } from "@nestjs/config";

import { MulterModule } from "@nestjs/platform-express";

import { AdminController } from "./admin.controller";
import { AdminService } from "./admin.service";

import { CompanyAndClientController } from "./company-and-client.controller";
import { CompanyAndClientService } from "./company-and-client.service";

@Module({
  imports: [
    ConfigModule.forRoot({
      envFilePath: ["./.env", "./.env.deployed-docs", "./.env.deployed-data"],
      isGlobal: true,
    }),
    MulterModule.register({ dest: "uploads" }),
  ],
  controllers: [
    AppController,
    AdminController,
    CompanyAndClientController,
  ],
  providers: [AppService, AdminService, CompanyAndClientService],
})
export class AppModule {}
