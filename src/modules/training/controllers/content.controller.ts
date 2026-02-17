import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { QuizService, ModuleContentService } from '../services/content.service';
import { InternService } from '../services/intern.service';
import { CreateQuizDto, UpdateQuizDto, CreateModuleContentDto, SubmitQuizDto } from '../dto/content.dto';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../../common/guards/roles.guard';
import { Roles, CurrentUser } from '../../../common/decorators/current-user.decorator';
import { RoleName } from '../../../common/constants/roles.enum';

@ApiTags('Training - Content & Quizzes')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('training-content')
export class TrainingContentController {
  constructor(
    private readonly quizService: QuizService,
    private readonly contentService: ModuleContentService,
    private readonly internService: InternService,
  ) {}

  @Post('quizzes')
  @Roles(RoleName.ADMIN, RoleName.MENTOR)
  @ApiOperation({ summary: 'Tạo bài kiểm tra trắc nghiệm mới' })
  createQuiz(@Body() dto: CreateQuizDto) {
    return this.quizService.createWithQuestions(dto);
  }

  @Get('quizzes/:id')
  @ApiOperation({ summary: 'Lấy chi tiết bài kiểm tra' })
  findOneQuiz(@Param('id') id: string) {
    return this.quizService.findOne(id, { relations: ['questions'] });
  }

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

  @Post('quizzes/submit')
  @Roles(RoleName.INTERN)
  @ApiOperation({ summary: 'Nộp bài làm Quiz (Dành cho TTS)' })
  async submitQuiz(@Body() dto: SubmitQuizDto, @CurrentUser() user: any) {
    // Tìm Intern dựa trên userId của người đang đăng nhập
    const intern = await this.internService.findByUserId(user.id);
    return this.quizService.submitQuiz(intern.id, dto);
  }
}
