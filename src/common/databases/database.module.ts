import { DynamicModule, Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { TypeOrmModule } from '@nestjs/typeorm';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { DatabaseType } from './types/database.type';

/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/restrict-template-expressions */
@Module({})
export class DatabaseModule {
  static forRootAuto(): DynamicModule {
    return {
      module: DatabaseModule,
      imports: [
        TypeOrmModule.forRootAsync({
          imports: [ConfigModule],
          inject: [ConfigService],
          useFactory: (configService: ConfigService) => {
            const driver = String(configService.get<string>('database.driver') || DatabaseType.SQLJS).toLowerCase();
            const synchronize = configService.get<boolean>('database.synchronize') ?? true;

            if (driver === DatabaseType.SQLJS) {
              const sqljsConfig =
                configService.get<{ location?: string; autoSave?: boolean }>('sqljs') || {};
              const location = path.resolve(process.cwd(), sqljsConfig.location || 'data/tts-learning.sqljs');

              fs.mkdirSync(path.dirname(location), { recursive: true });

              return {
                type: 'sqljs',
                location,
                autoSave: sqljsConfig.autoSave ?? true,
                autoLoadEntities: true,
                synchronize,
              };
            }

            const dbConfig = configService.get('postgres.config');
            if (!dbConfig) throw new Error('[Postgres] Missing config for key: postgres.config');

            return {
              type: 'postgres',
              host: dbConfig.host,
              port: dbConfig.port,
              username: dbConfig.username,
              password: dbConfig.password,
              database: dbConfig.database,
              autoLoadEntities: true,
              synchronize,
            };
          },
        }),
      ],
      exports: [TypeOrmModule],
    };
  }

  static forRootAsync(type: DatabaseType, configKey: string, connectionName?: string): DynamicModule {
    if (type === DatabaseType.MONGODB) {
      return {
        module: DatabaseModule,
        imports: [
          MongooseModule.forRootAsync({
            connectionName,
            imports: [ConfigModule],
            inject: [ConfigService],
            useFactory: (configService: ConfigService) => {
              const uri = configService.get<string>(configKey);
              if (!uri) throw new Error(`[MongoDB] Missing URI for key: ${configKey}`);
              return { uri };
            },
          }),
        ],
        exports: [MongooseModule],
      };
    }

    if (type === DatabaseType.POSTGRES) {
      return {
        module: DatabaseModule,
        imports: [
          TypeOrmModule.forRootAsync({
            name: connectionName,
            imports: [ConfigModule],
            inject: [ConfigService],
            useFactory: (configService: ConfigService) => {
              const dbConfig = configService.get(configKey);
              if (!dbConfig) throw new Error(`[Postgres] Missing config for key: ${configKey}`);

              return {
                type: 'postgres',
                host: dbConfig.host,
                port: dbConfig.port,
                username: dbConfig.username,
                password: dbConfig.password,
                database: dbConfig.database,
                autoLoadEntities: true,
                synchronize: true,
              };
            },
          }),
        ],
        exports: [TypeOrmModule],
      };
    }

    throw new Error(`Unsupported Database Type: ${type}`);
  }
}
