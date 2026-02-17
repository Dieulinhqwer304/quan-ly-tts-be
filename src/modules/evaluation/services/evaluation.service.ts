import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BaseService } from '../../../common/services/base.service';
import { Evaluation } from '../entities/evaluation.entity';

@Injectable()
export class EvaluationService extends BaseService<Evaluation> {
  constructor(
    @InjectRepository(Evaluation)
    private readonly evaluationRepository: Repository<Evaluation>,
  ) {
    super(evaluationRepository);
  }

  // Logic tính điểm overallScore tự động
  async create(data: any): Promise<Evaluation> {
    data.overallScore = this.calculateOverallScore(data);
    return super.create(data);
  }

  async update(id: string, data: any): Promise<Evaluation> {
    if (data.technicalScore || data.attitudeScore || data.teamworkScore || data.progressScore) {
      const evaluation = await this.findOne(id);
      const mergedData = { ...evaluation, ...data };
      data.overallScore = this.calculateOverallScore(mergedData);
    }
    return super.update(id, data);
  }

  private calculateOverallScore(data: any): number {
    const scores = [
      data.technicalScore || 0,
      data.attitudeScore || 0,
      data.teamworkScore || 0,
      data.progressScore || 0,
    ];
    return Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
  }
}
