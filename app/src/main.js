import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors();
  app.setGlobalPrefix('/api/v0', { exclude: [ '/' ] } );
  const document = SwaggerModule.createDocument(
    app,
    new DocumentBuilder()
      .setTitle('API')
      .setDescription('The Backend API')
      .setVersion('1.0')
      .addTag('backend')
      .build(),
  );
  SwaggerModule.setup('api/v0', app, document, { jsonDocumentUrl: 'json' });
  await app.listen(process.env.PORT || 3000);
}
bootstrap();
