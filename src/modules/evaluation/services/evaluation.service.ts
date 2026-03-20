import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BaseService } from '../../../common/services/base.service';
import { Evaluation } from '../entities/evaluation.entity';
import { CreateEvaluationDto, UpdateEvaluationDto } from '../dto/evaluation.dto';

@Injectable()
export class EvaluationService extends BaseService<Evaluation> {
  constructor(
    @InjectRepository(Evaluation)
    private readonly evaluationRepository: Repository<Evaluation>,
  ) {
    super(evaluationRepository);
  }

  // Logic tính điểm overallScore tự động
  async create(data: CreateEvaluationDto): Promise<Evaluation> {
    const overallScore =
      data.overallScore !== undefined && data.overallScore !== null ? Number(data.overallScore) : this.calculateOverallScore(data);
    return super.create({ ...data, overallScore } as any);
  }

  async update(id: string, data: UpdateEvaluationDto): Promise<Evaluation> {
    if (
      data.overallScore !== undefined ||
      data.technicalScore !== undefined ||
      data.attitudeScore !== undefined ||
      data.teamworkScore !== undefined ||
      data.progressScore !== undefined
    ) {
      const evaluation = await this.findOne(id);
      const mergedData = { ...evaluation, ...data };
      const overallScore =
        mergedData.overallScore !== undefined && mergedData.overallScore !== null
          ? Number(mergedData.overallScore)
          : this.calculateOverallScore(mergedData);
      return super.update(id, { ...data, overallScore } as any);
    }
    return super.update(id, data as any);
  }

  async updateDecision(id: string, decision: string, reason: string): Promise<Evaluation> {
    return this.update(id, { decision, decisionReason: reason, status: 'completed' } as any);
  }

  async findByIntern(internId: string): Promise<Evaluation[]> {
    return this.evaluationRepository.find({
      where: { internId },
      relations: ['mentor'],
      order: { evaluationDate: 'ASC' },
    });
  }

  private calculateOverallScore(data: any): number {
    const scores = [data.technicalScore, data.attitudeScore, data.teamworkScore, data.progressScore].filter(
      (s) => s !== undefined && s !== null,
    );

    if (scores.length === 0) return 0;
    return Math.round(scores.reduce((a, b) => Number(a) + Number(b), 0) / scores.length);
  }
}
