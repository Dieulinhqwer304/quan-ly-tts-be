import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { EvaluationService } from '../services/evaluation.service';
import { CreateEvaluationDto, UpdateEvaluationDto } from '../dto/evaluation.dto';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../../common/guards/roles.guard';
import { Roles } from '../../../common/decorators/current-user.decorator';
import { RoleName } from '../../../common/constants/roles.enum';

@ApiTags('Evaluation - Evaluations')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('evaluations')
export class EvaluationController {
  constructor(private readonly service: EvaluationService) {}

  @Post()
  @Roles(RoleName.ADMIN, RoleName.MENTOR)
  @ApiOperation({ summary: 'Tạo phiếu đánh giá mới cho thực tập sinh' })
  create(@Body() dto: CreateEvaluationDto) {
    return this.service.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Lấy danh sách tất cả phiếu đánh giá' })
  findAll() {
    return this.service.findAll({ relations: ['intern', 'mentor'] });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Lấy chi tiết phiếu đánh giá' })
  findOne(@Param('id') id: string) {
    return this.service.findOne(id, { relations: ['intern', 'mentor'] });
  }

  @Patch(':id/decision')
  @Roles(RoleName.ADMIN, RoleName.HR)
  @ApiOperation({ summary: 'Chốt kết quả đánh giá (Decision)' })
  updateDecision(@Param('id') id: string, @Body() body: { decision: string; decisionReason: string }) {
    return this.service.updateDecision(id, body.decision, body.decisionReason);
  }

  @Patch(':id')
  @Roles(RoleName.ADMIN, RoleName.MENTOR)
  @ApiOperation({ summary: 'Cập nhật phiếu đánh giá' })
  update(@Param('id') id: string, @Body() dto: UpdateEvaluationDto) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  @Roles(RoleName.ADMIN)
  @ApiOperation({ summary: 'Xóa phiếu đánh giá' })
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
