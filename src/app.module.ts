import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import configuration from './common/configs/configuration';
import { FeatureAuthzModule } from './modules/feature-auth/feature-auth.module';
import { DatabaseModule } from './common/databases/database.module';
import { DatabaseType } from './common/databases/types/database.type';
import { AuthModule } from './modules/auth/auth.module';
import { RecruitmentModule } from './modules/recruitment/recruitment.module';
import { TrainingModule } from './modules/training/training.module';
import { EvaluationModule } from './modules/evaluation/evaluation.module';
import { SystemModule } from './modules/system/system.module';
import { SocketModule } from './providers/socket/socket.module';
import { MailProviderModule } from './providers/mailer/mailer.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
      load: [configuration],
      expandVariables: true,
    }),

    DatabaseModule.forRootAsync(DatabaseType.POSTGRES, 'postgres.config'),

    //- TTS Learning Modules
    AuthModule,
    RecruitmentModule,
    TrainingModule,
    EvaluationModule,
    SystemModule,

    SocketModule,
    MailProviderModule,
  ],
})
export class AppModule {}
