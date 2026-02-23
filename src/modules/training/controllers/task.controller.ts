import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { TaskService } from '../services/task.service';
import { CreateTaskDto, UpdateTaskDto, CreateTaskCommentDto } from '../dto/task.dto';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../../common/guards/roles.guard';
import { Roles, CurrentUser } from '../../../common/decorators/current-user.decorator';
import { RoleName } from '../../../common/constants/roles.enum';
import { TaskStatus } from '../../../common/constants/status.enum';

@ApiTags('Training - Tasks')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('tasks')
export class TaskController {
  constructor(private readonly service: TaskService) {}

  @Post()
  @Roles(RoleName.ADMIN, RoleName.MENTOR)
  @ApiOperation({ summary: 'Giao nhiệm vụ mới cho thực tập sinh' })
  create(@Body() dto: CreateTaskDto) {
    return this.service.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Lấy danh sách nhiệm vụ' })
  findAll() {
    return this.service.findAll({ relations: ['intern', 'mentor'] });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Lấy chi tiết nhiệm vụ và thảo luận' })
  async findOne(@Param('id') id: string) {
    const task = await this.service.findOne(id, { relations: ['intern', 'mentor'] });
    const comments = await this.service.getComments(id);
    return { ...task, comments };
  }

  @Patch(':id/status')
  @ApiOperation({ summary: 'Cập nhật trạng thái nhiệm vụ (Intern/Mentor)' })
  updateStatus(@Param('id') id: string, @Body('status') status: TaskStatus) {
    return this.service.updateStatus(id, status);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Cập nhật thông tin nhiệm vụ' })
  update(@Param('id') id: string, @Body() dto: UpdateTaskDto) {
    return this.service.update(id, dto);
  }

  @Post(':id/comments')
  @ApiOperation({ summary: 'Thêm thảo luận mới vào nhiệm vụ' })
  addComment(@Param('id') id: string, @Body() dto: CreateTaskCommentDto, @CurrentUser() user: any) {
    return this.service.addComment(id, user.id, dto.content);
  }

  @Delete(':id')
  @Roles(RoleName.ADMIN, RoleName.MENTOR)
  @ApiOperation({ summary: 'Xóa nhiệm vụ' })
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
