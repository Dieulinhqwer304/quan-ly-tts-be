import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { OnboardingService } from '../services/onboarding.service';
import { CreateOnboardingDto, UpdateOnboardingDto } from '../dto/onboarding.dto';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../../common/guards/roles.guard';
import { Roles } from '../../../common/decorators/current-user.decorator';
import { RoleName } from '../../../common/constants/roles.enum';

@ApiTags('Recruitment - Onboarding')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('onboardings')
export class OnboardingController {
  constructor(private readonly service: OnboardingService) {}

  @Post()
  @Roles(RoleName.ADMIN, RoleName.HR)
  @ApiOperation({ summary: 'Khởi tạo quy trình onboarding cho ứng viên trúng tuyển' })
  create(@Body() dto: CreateOnboardingDto) {
    return this.service.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Lấy danh sách các quy trình onboarding' })
  findAll() {
    return this.service.findAll({ relations: ['candidate', 'steps'] });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Lấy chi tiết quy trình onboarding' })
  findOne(@Param('id') id: string) {
    return this.service.findOne(id, { relations: ['candidate', 'steps'] });
  }

  @Patch(':id')
  @Roles(RoleName.ADMIN, RoleName.HR)
  @ApiOperation({ summary: 'Cập nhật trạng thái onboarding' })
  update(@Param('id') id: string, @Body() dto: UpdateOnboardingDto) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  @Roles(RoleName.ADMIN, RoleName.HR)
  @ApiOperation({ summary: 'Xóa quy trình onboarding' })
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
