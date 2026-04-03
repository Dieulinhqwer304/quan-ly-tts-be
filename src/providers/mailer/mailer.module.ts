import { Global, Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MailerModule as NestMailerModule } from '@nestjs-modules/mailer';
import { MailerService } from './mailer.service';

@Global()
@Module({
  imports: [
    ConfigModule,
    NestMailerModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const host = configService.get<string>('mailer.host');
        const port = configService.get<number>('mailer.port');
        const secure = configService.get<boolean>('mailer.secure') ?? false;
        const from = configService.get<string>('mailer.from');
        const user = configService.get<string>('mailer.user');
        const pass = configService.get<string>('mailer.pass');
        const previewOnly = configService.get<boolean>('mailer.previewOnly') ?? false;

        if (previewOnly) {
          console.warn('[MailerModule] SMTP config is incomplete or preview mode is enabled. Using preview transport.');
          return {
            transport: {
              jsonTransport: true,
            },
            defaults: {
              from,
            },
          };
        }

        return {
          transport: {
            host,
            port,
            secure,
            auth:
              user && pass
                ? {
                    user,
                    pass,
                  }
                : undefined,
          },
          defaults: {
            from,
          },
        };
      },
    }),
  ],
  providers: [MailerService],
  exports: [MailerService],
})
export class MailProviderModule {}
