import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { ApprovalService } from '../services/approval.service';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';

@ApiTags('System - Approvals')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('approvals')
export class ApprovalController {
  constructor(private readonly service: ApprovalService) {}

  @Get()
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

    return {
      hits: data.map((item) => ({
        ...item,
        status: item.status.charAt(0).toUpperCase() + item.status.slice(1),
      })),
      pagination: {
        totalRows: data.length,
        totalPages: 1,
      },
    };
  }

  @Get(':id')
  @ApiOperation({ summary: 'Lấy chi tiết yêu cầu phê duyệt' })
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Cập nhật trạng thái phê duyệt (Approve/Reject)' })
  update(@Param('id') id: string, @Body() dto: any) {
    return this.service.update(id, dto);
  }
}
