import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { RecruitmentPlanService } from '../services/recruitment-plan.service';
import { CreateRecruitmentPlanDto, UpdateRecruitmentPlanDto } from '../dto/recruitment-plan.dto';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../../common/guards/roles.guard';
import { Roles } from '../../../common/decorators/current-user.decorator';
import { RoleName } from '../../../common/constants/roles.enum';

@ApiTags('Recruitment - Plans')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('recruitment-plans')
export class RecruitmentPlanController {
  constructor(private readonly service: RecruitmentPlanService) {}

  @Post()
  @Roles(RoleName.ADMIN, RoleName.HR)
  @ApiOperation({ summary: 'Tạo kế hoạch tuyển dụng mới' })
  create(@Body() dto: CreateRecruitmentPlanDto) {
    return this.service.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Lấy danh sách kế hoạch tuyển dụng' })
  findAll() {
    return this.service.findAll({ relations: ['creator', 'jobPositions'] });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Lấy chi tiết kế hoạch' })
  findOne(@Param('id') id: string) {
    return this.service.findOne(id, { relations: ['creator', 'jobPositions'] });
  }

  @Patch(':id')
  @Roles(RoleName.ADMIN, RoleName.HR, RoleName.DIRECTOR)
  @ApiOperation({ summary: 'Cập nhật kế hoạch (Gồm cả phê duyệt)' })
  update(@Param('id') id: string, @Body() dto: UpdateRecruitmentPlanDto) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  @Roles(RoleName.ADMIN, RoleName.HR)
  @ApiOperation({ summary: 'Xóa kế hoạch' })
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
