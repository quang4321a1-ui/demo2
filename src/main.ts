import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { NestExpressApplication } from '@nestjs/platform-express';
import { join } from 'path';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  // Sử dụng process.cwd() để trỏ chính xác vào thư mục uploads ở gốc dự án
  app.useStaticAssets(join(process.cwd(), 'uploads'), {
    prefix: '/public/',
  });

  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    transform: true
  }));

  const config = new DocumentBuilder()
    .setTitle('Blog Project API')
    .setDescription('Tài liệu hướng dẫn sử dụng API cho dự án Blog - Week 3')
    .setVersion('1.0')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        name: 'JWT',
        description: 'Nhập Token của bạn vào đây',
        in: 'header',
      },
      'bearer',
    )
    .build();
    
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document); 

  const port = process.env.PORT ?? 3000;
  await app.listen(port);
  
  console.log(`🚀 Server đang chạy tại: http://localhost:${port}`);
  console.log(`📂 Thư mục ảnh: ${join(process.cwd(), 'uploads')}`);
  console.log(`📖 Tài liệu API: http://localhost:${port}/api/docs`);
}

bootstrap();