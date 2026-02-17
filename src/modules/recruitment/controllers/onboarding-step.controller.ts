import { Controller, Get, Patch, Param, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { OnboardingStepService } from '../services/onboarding-step.service';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../../common/guards/roles.guard';
import { Roles } from '../../../common/decorators/current-user.decorator';
import { RoleName } from '../../../common/constants/roles.enum';
import { OnboardingStepStatus } from '../../../common/constants/status.enum';

@ApiTags('Recruitment - Onboarding Steps')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('onboarding-steps')
export class OnboardingStepController {
  constructor(private readonly service: OnboardingStepService) {}

  @Patch(':id/status')
  @Roles(RoleName.ADMIN, RoleName.HR)
  @ApiOperation({ summary: 'Cập nhật trạng thái của một bước onboarding (VD: Đã cấp máy tính)' })
  updateStatus(@Param('id') id: string, @Body('status') status: OnboardingStepStatus) {
    return this.service.update(id, { status } as any);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Lấy chi tiết một bước onboarding' })
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }
}
