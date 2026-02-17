import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { MentorRequestService } from '../services/mentor-request.service';
import { CreateMentorRequestDto, UpdateMentorRequestDto } from '../dto/mentor-request.dto';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../../common/guards/roles.guard';
import { Roles } from '../../../common/decorators/current-user.decorator';
import { RoleName } from '../../../common/constants/roles.enum';

@ApiTags('Recruitment - Mentor Requests')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('mentor-requests')
export class MentorRequestController {
  constructor(private readonly service: MentorRequestService) {}

  @Post()
  @ApiOperation({ summary: 'Tạo đề xuất tuyển dụng mới (Mentor)' })
  create(@Body() dto: CreateMentorRequestDto) {
    return this.service.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Lấy danh sách đề xuất tuyển dụng' })
  findAll() {
    return this.service.findAll({ relations: ['mentor'] });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Lấy chi tiết đề xuất' })
  findOne(@Param('id') id: string) {
    return this.service.findOne(id, { relations: ['mentor'] });
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Cập nhật đề xuất' })
  update(@Param('id') id: string, @Body() dto: UpdateMentorRequestDto) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Xóa đề xuất (Soft delete)' })
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
