import { Controller, Get, Post, Body, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { ModuleContentService } from '../services/content.service';
import { CreateModuleContentDto } from '../dto/content.dto';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';

@ApiTags('Training - Content')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('training-content')
export class TrainingContentController {
  constructor(private readonly contentService: ModuleContentService) {}

  @Post('contents')
  @ApiOperation({ summary: 'Thêm tài liệu học tập mới (Video/PDF...)' })
  createContent(@Body() dto: CreateModuleContentDto) {
    return this.contentService.create(dto);
  }

  @Get('contents/:moduleId')
  @ApiOperation({ summary: 'Lấy danh sách tài liệu theo module' })
  findContentByModule(@Param('moduleId') moduleId: string) {
    return this.contentService.findAll({ where: { module: { id: moduleId } } as any });
  }
}
