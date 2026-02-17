import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Notification } from './entities/notification.entity';
import { EmailTemplate } from './entities/email-template.entity';
import { EmailLog } from './entities/email-log.entity';
import { FileUpload } from './entities/file-upload.entity';
import { AuditLog } from './entities/audit-log.entity';
import { SystemSetting } from './entities/system-setting.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Notification, EmailTemplate, EmailLog, FileUpload, AuditLog, SystemSetting])],
  controllers: [],
  providers: [],
  exports: [TypeOrmModule],
})
export class SystemModule {}
