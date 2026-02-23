import { Controller, Get, Post, Body, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { ModuleContentService } from '../services/content.service';
import { CreateModuleContentDto } from '../dto/content.dto';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../../common/guards/roles.guard';
import { Roles } from '../../../common/decorators/current-user.decorator';
import { RoleName } from '../../../common/constants/roles.enum';

@ApiTags('Training - Content')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('training-content')
export class TrainingContentController {
  constructor(private readonly contentService: ModuleContentService) {}

  @Post('contents')
  @Roles(RoleName.ADMIN, RoleName.MENTOR)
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
