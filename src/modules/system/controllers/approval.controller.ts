import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { ApprovalService } from '../services/approval.service';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../../common/guards/roles.guard';
import { Roles } from '../../../common/decorators/current-user.decorator';
import { RoleName } from '../../../common/constants/roles.enum';

@ApiTags('System - Approvals')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('approvals')
export class ApprovalController {
  constructor(private readonly service: ApprovalService) {}

  @Get()
  @Roles(RoleName.ADMIN, RoleName.DIRECTOR)
  @ApiOperation({ summary: 'Lấy danh sách yêu cầu phê duyệt (Dành cho Giám đốc)' })
  async findAll(@Query() query: any) {
    const { status, type } = query;
    const where: any = {};
    if (status) where.status = status;
    if (type && type !== 'all') where.type = type;

    const data = await this.service.findAll({
      where,
      order: { createdAt: 'DESC' },
    });

    // Giả lập format mà frontend yêu cầu (có hits và pagination)
    return {
      hits: data,
      pagination: {
        totalRows: data.length,
        totalPages: 1,
      },
    };
  }

  @Get(':id')
  @Roles(RoleName.ADMIN, RoleName.DIRECTOR)
  @ApiOperation({ summary: 'Lấy chi tiết yêu cầu phê duyệt' })
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Patch(':id')
  @Roles(RoleName.ADMIN, RoleName.DIRECTOR)
  @ApiOperation({ summary: 'Cập nhật trạng thái phê duyệt (Approve/Reject)' })
  update(@Param('id') id: string, @Body() dto: any) {
    return this.service.update(id, dto);
  }
}
