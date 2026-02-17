import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import configuration from './common/configs/configuration';
import { FeatureAuthzModule } from './modules/feature-auth/feature-auth.module';
import { DatabaseModule } from './common/databases/database.module';
import { DatabaseType } from './common/databases/types/database.type';
import { FeatureProductModule } from './modules/feature-product/feature-product.module';
import { FeatureCustomerModule } from './modules/feature-customer/feature-customer.module';
import { FeatureOrderModule } from './modules/feature-order/feature-order.module';
import { FeatureReportModule } from './modules/feature-report/feature-report.module';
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

    DatabaseModule.forRootAsync(DatabaseType.MONGODB, 'mongo.uri'),

    //- Main module
    FeatureAuthzModule,

    FeatureProductModule,
    FeatureCustomerModule,
    FeatureOrderModule,
    FeatureReportModule,
    SocketModule,
    MailProviderModule,
  ],
})
export class AppModule {}
