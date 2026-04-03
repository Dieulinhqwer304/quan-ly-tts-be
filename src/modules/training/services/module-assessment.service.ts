import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { StorageService } from '../../../common/storage/storage.service';
import { User } from '../../auth/entities/user.entity';
import { SubmitModuleAssessmentDto, ReviewModuleAssessmentDto } from '../dto/module-assessment.dto';
import { InternProgress } from '../entities/intern-progress.entity';
import { Intern } from '../entities/intern.entity';
import { LearningPath } from '../entities/learning-path.entity';
import { ModuleAssessmentSubmission } from '../entities/module-assessment-submission.entity';
import { Module } from '../entities/module.entity';

@Injectable()
export class ModuleAssessmentService {
  constructor(
    @InjectRepository(Module)
    private readonly moduleRepository: Repository<Module>,
    @InjectRepository(ModuleAssessmentSubmission)
    private readonly submissionRepository: Repository<ModuleAssessmentSubmission>,
    @InjectRepository(Intern)
    private readonly internRepository: Repository<Intern>,
    @InjectRepository(InternProgress)
    private readonly progressRepository: Repository<InternProgress>,
    @InjectRepository(LearningPath)
    private readonly learningPathRepository: Repository<LearningPath>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly storageService: StorageService,
  ) {}

  async getBoardByInternId(internId: string) {
    const intern = await this.internRepository.findOne({
      where: { id: internId },
      relations: ['user', 'mentor', 'progress', 'progress.learningPath'],
    });

    if (!intern) {
      throw new NotFoundException('Intern not found');
    }

    const learningPath = await this.resolveLearningPathForIntern(intern);
    if (!learningPath) {
      return {
        internId: intern.id,
        learningPathId: null,
        learningPathTitle: null,
        internName: intern.user?.fullName || null,
        mentorName: intern.mentor?.fullName || null,
        modules: [],
      };
    }

    const modules = await this.moduleRepository.find({
      where: { learningPathId: learningPath.id },
      order: { orderIndex: 'ASC', createdAt: 'ASC' },
    });
    const submissions = await this.submissionRepository.find({
      where: { internId },
      relations: ['reviewer'],
    });
    const submissionByModuleId = new Map(submissions.map((submission) => [submission.moduleId, submission]));

    return {
      internId: intern.id,
      learningPathId: learningPath.id,
      learningPathTitle: learningPath.title,
      internName: intern.user?.fullName || null,
      mentorName: intern.mentor?.fullName || null,
      modules: await Promise.all(
        modules.map(async (module) => {
          const submission = submissionByModuleId.get(module.id) || null;
          return this.mapBoardItem(module, submission);
        }),
      ),
    };
  }

  async getBoardForCurrentIntern(userId: string) {
    const intern = await this.internRepository.findOne({
      where: { userId },
      relations: ['user', 'mentor', 'progress', 'progress.learningPath'],
    });

    if (!intern) {
      throw new NotFoundException('Intern profile not found');
    }

    return this.getBoardByInternId(intern.id);
  }

  async submitForCurrentIntern(userId: string, dto: SubmitModuleAssessmentDto) {
    const intern = await this.internRepository.findOne({ where: { userId } });

    if (!intern) {
      throw new NotFoundException('Intern profile not found');
    }

    return this.submitForIntern(intern.id, dto);
  }

  async submitForIntern(internId: string, dto: SubmitModuleAssessmentDto) {
    const module = await this.ensureModuleBelongsToInternLearningPath(internId, dto.moduleId);
    const submissionFileUrl = this.normalizeOptionalString(dto.submissionFileUrl);
    const submissionLinkUrl = this.normalizeOptionalString(dto.submissionLinkUrl);
    const submissionDescription = this.normalizeOptionalString(dto.submissionDescription);

    if (!submissionFileUrl && !submissionLinkUrl) {
      throw new BadRequestException('Submission requires at least a file or a link');
    }

    const existingSubmission = await this.submissionRepository.findOne({
      where: { internId, moduleId: module.id },
      relations: ['reviewer'],
    });

    if (existingSubmission) {
      Object.assign(existingSubmission, {
        submissionFileUrl,
        submissionLinkUrl,
        submissionDescription,
        submittedAt: new Date(),
        mentorFeedback: null,
        mentorScore: null,
        reviewedAt: null,
        reviewerId: null,
      });

      const savedSubmission = await this.submissionRepository.save(existingSubmission);
      return this.mapSubmission(savedSubmission);
    }

    const createdSubmission = this.submissionRepository.create({
      moduleId: module.id,
      internId,
      submissionFileUrl,
      submissionLinkUrl,
      submissionDescription,
      submittedAt: new Date(),
    });

    const savedSubmission = await this.submissionRepository.save(createdSubmission);
    return this.mapSubmission(savedSubmission);
  }

  async reviewSubmission(id: string, reviewerId: string, dto: ReviewModuleAssessmentDto) {
    const submission = await this.submissionRepository.findOne({
      where: { id },
      relations: ['reviewer', 'module', 'intern'],
    });

    if (!submission) {
      throw new NotFoundException('Submission not found');
    }

    const mentorFeedback = this.normalizeOptionalString(dto.mentorFeedback);
    const mentorScore = dto.mentorScore === undefined || dto.mentorScore === null ? null : Number(dto.mentorScore);

    if (mentorFeedback === null && mentorScore === null) {
      throw new BadRequestException('Review requires feedback or a score');
    }

    const reviewer = await this.userRepository.findOne({ where: { id: reviewerId } });

    submission.mentorFeedback = mentorFeedback;
    submission.mentorScore = mentorScore;
    submission.reviewedAt = new Date();
    submission.reviewerId = reviewer?.id || reviewerId;
    submission.reviewer = reviewer || null;

    const savedSubmission = await this.submissionRepository.save(submission);
    return this.mapSubmission(savedSubmission);
  }

  private async resolveLearningPathForIntern(intern: Intern): Promise<LearningPath | null> {
    const latestProgress =
      Array.isArray(intern.progress) && intern.progress.length > 0
        ? [...intern.progress].sort(
            (left, right) => new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime(),
          )[0]
        : await this.progressRepository.findOne({
            where: { internId: intern.id },
            relations: ['learningPath'],
            order: { createdAt: 'DESC' },
          });

    if (latestProgress?.learningPath) {
      return latestProgress.learningPath;
    }

    if (latestProgress?.learningPathId) {
      return this.learningPathRepository.findOne({ where: { id: latestProgress.learningPathId } });
    }

    if (intern.track) {
      return this.learningPathRepository.findOne({ where: { track: intern.track } as any });
    }

    return null;
  }

  private async ensureModuleBelongsToInternLearningPath(internId: string, moduleId: string): Promise<Module> {
    const board = await this.getBoardByInternId(internId);
    const allowedModuleIds = new Set(board.modules.map((module) => module.moduleId));

    if (!allowedModuleIds.has(moduleId)) {
      throw new BadRequestException('Module does not belong to the intern learning path');
    }

    const module = await this.moduleRepository.findOne({ where: { id: moduleId } });
    if (!module) {
      throw new NotFoundException('Module not found');
    }

    return module;
  }

  private async mapBoardItem(module: Module, submission: ModuleAssessmentSubmission | null) {
    return {
      moduleId: module.id,
      moduleTitle: module.title,
      moduleDescription: module.description,
      orderIndex: module.orderIndex,
      finalAssessmentDescription: module.finalAssessmentDescription || null,
      finalAssessmentFileUrl: await this.storageService.resolveFileUrl(module.finalAssessmentFileUrl),
      finalAssessmentLinkUrl: this.normalizeOptionalString(module.finalAssessmentLinkUrl),
      submission: submission ? await this.mapSubmission(submission) : null,
    };
  }

  private async mapSubmission(submission: ModuleAssessmentSubmission) {
    return {
      id: submission.id,
      moduleId: submission.moduleId,
      internId: submission.internId,
      submissionFileUrl: await this.storageService.resolveFileUrl(submission.submissionFileUrl),
      submissionLinkUrl: this.normalizeOptionalString(submission.submissionLinkUrl),
      submissionDescription: submission.submissionDescription || null,
      submittedAt: submission.submittedAt,
      mentorFeedback: submission.mentorFeedback || null,
      mentorScore: submission.mentorScore,
      reviewedAt: submission.reviewedAt,
      reviewerId: submission.reviewerId,
      reviewerName: submission.reviewer?.fullName || null,
    };
  }

  private normalizeOptionalString(value?: string | null): string | null {
    if (typeof value !== 'string') {
      return null;
    }

    const normalizedValue = value.trim();
    return normalizedValue ? normalizedValue : null;
  }
}
