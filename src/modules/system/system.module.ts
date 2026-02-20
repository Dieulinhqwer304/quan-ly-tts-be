import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Notification } from './entities/notification.entity';
import { EmailTemplate } from './entities/email-template.entity';
import { EmailLog } from './entities/email-log.entity';
import { FileUpload } from './entities/file-upload.entity';
import { AuditLog } from './entities/audit-log.entity';
import { SystemSetting } from './entities/system-setting.entity';

import { NotificationService } from './services/notification.service';
import { EmailTemplateService } from './services/email-template.service';
import { SystemSettingService } from './services/system-setting.service';
import { SeedService } from './services/seed.service';

import { EmailTemplateController } from './controllers/email-template.controller';
import { SystemSettingController } from './controllers/system-setting.controller';
import { SeedController } from './controllers/seed.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Notification, EmailTemplate, EmailLog, FileUpload, AuditLog, SystemSetting])],
  controllers: [EmailTemplateController, SystemSettingController, SeedController],
  providers: [NotificationService, EmailTemplateService, SystemSettingService, SeedService],
  exports: [NotificationService, EmailTemplateService, SystemSettingService, SeedService, TypeOrmModule],
})
export class SystemModule {}
