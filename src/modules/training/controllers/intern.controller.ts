import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, ForbiddenException } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { InternService } from '../services/intern.service';
import { CreateInternDto, UpdateInternDto } from '../dto/intern.dto';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { RoleName } from '../../../common/constants/roles.enum';

@ApiTags('Training - Interns')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('interns')
export class InternController {
  constructor(private readonly service: InternService) {}

  @Get('me')
  @ApiOperation({ summary: 'Lấy thông tin cá nhân của TTS đang đăng nhập' })
  async getMe(@CurrentUser() user: any) {
    const intern = await this.service.findByUserId(user.id);
    return this.service.findOne(intern.id, { relations: ['user', 'mentor', 'candidate', 'tasks', 'reports'] });
  }

  @Get('me/progress')
  @ApiOperation({ summary: 'Lấy tiến độ học tập cá nhân (Dành cho TTS)' })
  async getMyProgress(@CurrentUser() user: any) {
    const intern = await this.service.findByUserId(user.id);
    return this.service.getProgress(intern.id);
  }

  @Get(':id/progress')
  @ApiOperation({ summary: 'Lấy tiến độ học tập của TTS theo ID' })
  getProgress(@Param('id') id: string) {
    return this.service.getProgress(id);
  }

  @Post()
  @ApiOperation({ summary: 'Tạo hồ sơ thực tập sinh mới' })
  create(@Body() dto: CreateInternDto) {
    return this.service.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Lấy danh sách thực tập sinh' })
  async findAll(@CurrentUser() user: { id: string; role?: string }) {
    const currentRole = String(user?.role || '').toLowerCase();
    const canViewAll = currentRole === RoleName.ADMIN || currentRole === RoleName.SUPER_ADMIN;
    const isMentor = currentRole === RoleName.MENTOR;

    if (!canViewAll && !isMentor) {
      throw new ForbiddenException('Bạn không có quyền xem danh sách thực tập sinh');
    }

    const data = await this.service.findAll({
      where: isMentor ? { mentorId: user.id } : undefined,
      relations: ['user', 'mentor', 'candidate', 'evaluations', 'progress', 'progress.learningPath'],
    });
    return {
      hits: data.map((intern) => ({
        ...intern,
        name: intern.user?.fullName, // UI expects 'name'
        fullName: intern.user?.fullName,
        email: intern.user?.email,
        mentorName: intern.mentor?.fullName || 'N/A',
        status: intern.status.charAt(0).toUpperCase() + intern.status.slice(1), // active -> Active
        learningPathId: intern.progress?.[0]?.learningPathId,
        learningPath: intern.progress?.[0]?.learningPath,
      })),
      pagination: {
        totalRows: data.length,
        totalPages: 1,
      },
    };
  }

  @Get(':id')
  @ApiOperation({ summary: 'Lấy chi tiết thực tập sinh' })
  async findOne(@Param('id') id: string) {
    try {
      return await this.service.findOne(id, {
        relations: ['user', 'mentor', 'candidate', 'tasks', 'reports', 'progress', 'progress.learningPath'],
      });
    } catch (e) {
      // Nếu không tìm thấy bằng ID, thử tìm bằng code
      const intern = await this.service.findAll({
        where: { code: id },
        relations: ['user', 'mentor', 'candidate', 'tasks', 'reports', 'progress', 'progress.learningPath'],
      });
      if (intern.length > 0) return intern[0];
      throw e;
    }
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Cập nhật thông tin/tiến độ thực tập sinh' })
  update(@Param('id') id: string, @Body() dto: UpdateInternDto) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Xóa hồ sơ thực tập sinh' })
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
