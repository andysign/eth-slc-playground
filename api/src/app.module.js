import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";

import { AppController } from "./app.controller";
import { AppService } from "./app.service";

import { MulterModule } from "@nestjs/platform-express";

import { AdminController } from "./admin.controller";
import { AdminService } from "./admin.service";

import { CompanyController } from "./company.controller";
import { CompanyService } from "./company.service";

import { ClientController } from "./client.controller";
import { ClientService } from "./client.service";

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
    CompanyController,
    ClientController,
  ],
  providers: [AppService, AdminService, CompanyService, ClientService],
})
export class AppModule {}
