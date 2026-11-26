# Padrões Swagger, CORS, Headers e Cookies no NestJS

## 1. Bootstrap Seguro (`backend/src/main.ts`)

```typescript
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import * as cookieParser from 'cookie-parser';
import helmet from 'helmet';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const expressApp = app.getHttpAdapter().getInstance();

  // Necessário atrás de proxy reverso (Nginx, Cloudflare, Cloud Run) para cookies Secure e IP real
  expressApp.set('trust proxy', 1);

  app.setGlobalPrefix('api');
  app.use(helmet());
  app.use(cookieParser());

  const allowedOrigins = (process.env.CORS_ORIGINS ?? '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  app.enableCors({
    origin: allowedOrigins,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-CSRF-Token'],
    exposedHeaders: ['Location'],
    maxAge: 600,
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  if (process.env.NODE_ENV !== 'production' || process.env.SWAGGER_ENABLED === 'true') {
    const swaggerConfig = new DocumentBuilder()
      .setTitle('API do Projeto Seminário Web')
      .setDescription('Documentação REST com autenticação JWT via Cookie HttpOnly e Bearer')
      .setVersion('1.0.0')
      .addCookieAuth('access_token', {
        type: 'apiKey',
        in: 'cookie',
        name: 'access_token',
      })
      .addBearerAuth(
        { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
        'bearer-jwt',
      )
      .build();

    const document = SwaggerModule.createDocument(app, swaggerConfig);
    SwaggerModule.setup('api/docs', app, document);
  }

  await app.listen(process.env.PORT ? Number(process.env.PORT) : 3000);
}
bootstrap();
```

## 2. Controller REST Documentado com Swagger

```typescript
import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiCookieAuth,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';

@ApiTags('Tarefas')
@ApiCookieAuth('access_token')
@Controller('tasks')
export class TasksController {
  @Get()
  @ApiOperation({ summary: 'Listar tarefas do usuário autenticado' })
  @ApiOkResponse({ description: 'Lista retornada com sucesso.' })
  @ApiUnauthorizedResponse({ description: 'Sessão ausente ou token inválido.' })
  findAll() {
    // Retorna 200 OK
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Criar nova tarefa' })
  @ApiCreatedResponse({ description: 'Tarefa criada com sucesso.' })
  @ApiBadRequestResponse({ description: 'Dados inválidos no corpo da requisição.' })
  @ApiConflictResponse({ description: 'Conflito com recurso existente.' })
  create(@Body() dto: CreateTaskDto) {
    // Retorna 201 Created
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Remover tarefa por ID' })
  @ApiNoContentResponse({ description: 'Tarefa removida.' })
  @ApiNotFoundResponse({ description: 'Tarefa não encontrada.' })
  remove(@Param('id', new ParseUUIDPipe()) id: string) {
    // Retorna 204 No Content
  }
}
```

## 3. Tabela de Referência HTTP

| Operação | Método | Sucesso | Erros Comuns | Headers Relevantes |
| :--- | :--- | :--- | :--- | :--- |
| Listar / Consultar | `GET` | `200 OK` | `401`, `403`, `404` | `Cache-Control: no-store` (dados privados) |
| Criar recurso | `POST` | `201 Created` | `400`, `401`, `409`, `422` | `Location`, `Content-Type: application/json` |
| Substituir recurso | `PUT` | `200 OK` | `400`, `401`, `403`, `404` | `Content-Type: application/json` |
| Atualizar parcial | `PATCH` | `200 OK` | `400`, `401`, `403`, `404` | `Content-Type: application/json` |
| Remover recurso | `DELETE` | `204 No Content` | `401`, `403`, `404` | — |
| Login / Refresh | `POST` | `200 OK` | `400`, `401`, `429` | `Set-Cookie` (`HttpOnly; Secure; SameSite=Lax`), `Cache-Control: no-store` |
