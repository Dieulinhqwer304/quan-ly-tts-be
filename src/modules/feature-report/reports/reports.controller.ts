import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ReportsService } from './reports.service';
import { AUTH_JWT } from 'src/common/constants/app.constant';
import { AuthzGuard } from 'src/modules/feature-auth/authz/guards/auth.guard';

@ApiTags('Reports')
@ApiBearerAuth(AUTH_JWT)
@UseGuards(AuthzGuard)
@Controller('reports')
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get('health')
  @ApiOperation({ summary: 'Kiểm tra trạng thái API báo cáo' })
  health() {
    return this.reportsService.getHealth();
  }
}
