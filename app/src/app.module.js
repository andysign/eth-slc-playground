import { Module } from "@nestjs/common";
import { AppController } from "./app.controller";
import { AppService } from "./app.service";
import { ConfigModule } from "@nestjs/config";

import { AdminModule } from "./admin.module";

@Module({
  imports: [
    ConfigModule.forRoot({
      envFilePath: ["./.env", "./.env.deployed-docs", "./.env.deployed-data"],
      isGlobal: true,
    }),
    AdminModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
