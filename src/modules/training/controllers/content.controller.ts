import { Controller, Get, Post, Body, Param, UseGuards, Patch, Delete } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { ModuleContentService } from '../services/content.service';
import { CreateModuleContentDto, UpdateModuleContentDto } from '../dto/content.dto';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';

@ApiTags('Training - Content')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('training-content')
export class TrainingContentController {
  constructor(private readonly contentService: ModuleContentService) {}

  @Post('contents')
  @ApiOperation({ summary: 'Thêm tài liệu học tập mới (Video/PDF...)' })
  async createContent(@Body() dto: CreateModuleContentDto) {
    const orderIndex = await this.contentService.getNextOrderIndex(dto.moduleId);
    const metadata: Record<string, unknown> = {};
    if (typeof dto.durationMinutes === 'number') {
      metadata.durationMinutes = dto.durationMinutes;
    }
    if (dto.assessmentFileUrl) {
      metadata.assessmentFileUrl = dto.assessmentFileUrl;
    }

    return this.contentService.create({
      ...dto,
      metadata: Object.keys(metadata).length ? metadata : undefined,
      orderIndex,
    } as any);
  }

  @Get('contents/:moduleId')
  @ApiOperation({ summary: 'Lấy danh sách tài liệu theo module' })
  findContentByModule(@Param('moduleId') moduleId: string) {
    return this.contentService.findAll({ where: { module: { id: moduleId } } as any });
  }

  @Patch('contents/:id')
  @ApiOperation({ summary: 'Cập nhật tài liệu học tập' })
  updateContent(@Param('id') id: string, @Body() dto: UpdateModuleContentDto) {
    const patch: Record<string, unknown> = {
      moduleId: dto.moduleId,
      type: dto.type,
      title: dto.title,
      contentUrl: dto.contentUrl,
    };

    if (typeof dto.durationMinutes === 'number') {
      patch.metadata = {
        ...(patch.metadata as Record<string, unknown>),
        durationMinutes: dto.durationMinutes,
      };
    }

    if (dto.assessmentFileUrl) {
      patch.metadata = {
        ...(patch.metadata as Record<string, unknown>),
        assessmentFileUrl: dto.assessmentFileUrl,
      };
    }

    return this.contentService.update(id, patch as any);
  }

  @Delete('contents/:id')
  @ApiOperation({ summary: 'Xóa tài liệu học tập' })
  removeContent(@Param('id') id: string) {
    return this.contentService.remove(id);
  }
}
