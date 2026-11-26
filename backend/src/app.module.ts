import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { TypeOrmModule } from '@nestjs/typeorm';
import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { JwtAuthGuard } from './common/guards/jwt-auth.guard';
import { RolesGuard } from './common/guards/roles.guard';
import { validateEnv } from './config/env.validation';
import { InitialUserManagementSchema1764190000000 } from './database/migrations/1764190000000-InitialUserManagementSchema';
import { SeedService } from './database/seed.service';
import { AccessGroupsModule } from './modules/access-groups/access-groups.module';
import { GrupoAcessoEntity } from './modules/access-groups/entities/grupo-acesso.entity';
import { GrupoUsuarioEntity } from './modules/access-groups/entities/grupo-usuario.entity';
import { AuthModule } from './modules/auth/auth.module';
import { AuditoriaEventoEntity } from './modules/auth/entities/auditoria-evento.entity';
import { SessaoRefreshEntity } from './modules/auth/entities/sessao-refresh.entity';
import { HealthModule } from './modules/health/health.module';
import { PreferenciaPerfilEntity } from './modules/profile/entities/preferencia-perfil.entity';
import { ProfileModule } from './modules/profile/profile.module';
import { UsuarioEntity } from './modules/users/entities/usuario.entity';
import { UsersModule } from './modules/users/users.module';

const ENTITIES = [
  UsuarioEntity,
  GrupoAcessoEntity,
  GrupoUsuarioEntity,
  PreferenciaPerfilEntity,
  SessaoRefreshEntity,
  AuditoriaEventoEntity,
];

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validate: validateEnv,
    }),
    ThrottlerModule.forRoot([
      {
        ttl: 60000,
        limit: 100,
      },
    ]),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const dbType = config.get<'sqljs' | 'postgres'>('DB_TYPE') ?? 'sqljs';
        const nodeEnv = config.get<string>('NODE_ENV');

        if (dbType === 'postgres') {
          return {
            type: 'postgres',
            url: config.getOrThrow<string>('DATABASE_URL'),
            ssl: nodeEnv === 'production' ? { rejectUnauthorized: true } : false,
            entities: ENTITIES,
            migrations: [InitialUserManagementSchema1764190000000],
            migrationsRun: true,
            synchronize: false,
          };
        }

        const sqljsPath = resolve(process.cwd(), config.get<string>('SQLJS_PATH') ?? 'data/userflow.sqlite');
        const isMemoryTest = nodeEnv === 'test';
        if (!isMemoryTest) {
          mkdirSync(dirname(sqljsPath), { recursive: true });
        }

        return {
          type: 'sqljs',
          location: isMemoryTest ? undefined : sqljsPath,
          autoSave: !isMemoryTest,
          entities: ENTITIES,
          migrations: [InitialUserManagementSchema1764190000000],
          migrationsRun: true,
          synchronize: false,
        };
      },
    }),
    TypeOrmModule.forFeature([UsuarioEntity]),
    HealthModule,
    AuthModule,
    UsersModule,
    AccessGroupsModule,
    ProfileModule,
  ],
  providers: [
    SeedService,
    { provide: APP_GUARD, useClass: ThrottlerGuard },
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
  ],
})
export class AppModule {}
