import { Body, Controller, ForbiddenException, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { RoleName } from '../../../common/constants/roles.enum';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { ReviewModuleAssessmentDto, SubmitModuleAssessmentDto } from '../dto/module-assessment.dto';
import { ModuleAssessmentService } from '../services/module-assessment.service';

@ApiTags('Training - Module Assessments')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('module-assessments')
export class ModuleAssessmentController {
  constructor(private readonly service: ModuleAssessmentService) {}

  @Get('me')
  @ApiOperation({ summary: 'Get the current intern module assessment board' })
  getMyBoard(@CurrentUser() user: { id: string }) {
    return this.service.getBoardForCurrentIntern(user.id);
  }

  @Get('intern/:internId')
  @ApiOperation({ summary: 'Get the module assessment board for a specific intern' })
  async getInternBoard(@Param('internId') internId: string, @CurrentUser() user: { id: string; role?: string }) {
    const currentRole = String(user?.role || '').toLowerCase();

    if (currentRole === RoleName.TTS) {
      const board = await this.service.getBoardForCurrentIntern(user.id);
      if (board.internId !== internId) {
        throw new ForbiddenException('You can only view your own evaluation board');
      }

      return board;
    }

    return this.service.getBoardByInternId(internId);
  }

  @Post('submissions')
  @ApiOperation({ summary: 'Submit or resubmit a module final assessment' })
  submit(@CurrentUser() user: { id: string }, @Body() dto: SubmitModuleAssessmentDto) {
    return this.service.submitForCurrentIntern(user.id, dto);
  }

  @Patch('submissions/:id/review')
  @ApiOperation({ summary: 'Review a submitted module final assessment' })
  review(
    @Param('id') id: string,
    @CurrentUser() user: { id: string; role?: string },
    @Body() dto: ReviewModuleAssessmentDto,
  ) {
    const currentRole = String(user?.role || '').toLowerCase();

    if (currentRole === RoleName.TTS) {
      throw new ForbiddenException('Interns cannot review module assessments');
    }

    return this.service.reviewSubmission(id, user.id, dto);
  }
}
