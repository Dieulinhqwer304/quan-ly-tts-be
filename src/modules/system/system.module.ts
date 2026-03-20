import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Notification } from './entities/notification.entity';
import { EmailTemplate } from './entities/email-template.entity';
import { EmailLog } from './entities/email-log.entity';
import { FileUpload } from './entities/file-upload.entity';
import { AuditLog } from './entities/audit-log.entity';
import { SystemSetting } from './entities/system-setting.entity';
import { Approval } from './entities/approval.entity';
import { RecruitmentPlan } from '../recruitment/entities/recruitment-plan.entity';
import { Candidate } from '../recruitment/entities/candidate.entity';
import { JobPosition } from '../recruitment/entities/job-position.entity';

import { NotificationService } from './services/notification.service';
import { EmailTemplateService } from './services/email-template.service';
import { SystemSettingService } from './services/system-setting.service';
import { SeedService } from './services/seed.service';
import { ApprovalService } from './services/approval.service';

import { EmailTemplateController } from './controllers/email-template.controller';
import { SystemSettingController } from './controllers/system-setting.controller';
import { SeedController } from './controllers/seed.controller';
import { ApprovalController } from './controllers/approval.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Notification,
      EmailTemplate,
      EmailLog,
      FileUpload,
      AuditLog,
      SystemSetting,
      Approval,
      RecruitmentPlan,
      Candidate,
      JobPosition,
    ]),
  ],
  controllers: [EmailTemplateController, SystemSettingController, SeedController, ApprovalController],
  providers: [NotificationService, EmailTemplateService, SystemSettingService, SeedService, ApprovalService],
  exports: [
    NotificationService,
    EmailTemplateService,
    SystemSettingService,
    SeedService,
    ApprovalService,
    TypeOrmModule,
  ],
})
export class SystemModule {}
