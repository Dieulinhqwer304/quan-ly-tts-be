import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BaseService } from '../../../common/services/base.service';
import { Intern } from '../entities/intern.entity';
import { InternProgress } from '../entities/intern-progress.entity';
import { CreateInternDto } from '../dto/intern.dto';

@Injectable()
export class InternService extends BaseService<Intern> {
  constructor(
    @InjectRepository(Intern)
    private readonly internRepository: Repository<Intern>,
    @InjectRepository(InternProgress)
    private readonly progressRepository: Repository<InternProgress>,
  ) {
    super(internRepository);
  }

  async getProgress(internId: string): Promise<InternProgress | null> {
    return await this.progressRepository.findOne({
      where: { internId },
      relations: ['learningPath', 'currentModule'],
    });
  }

  async create(data: CreateInternDto): Promise<Intern> {
    const count = await this.internRepository.count();
    const code = `ITS-${(count + 1).toString().padStart(3, '0')}`;
    return super.create({ ...data, code } as any);
  }

  async findByUserId(userId: string): Promise<Intern> {
    const intern = await this.internRepository.findOne({ where: { userId } });
    if (!intern) {
      throw new Error(`Không tìm thấy thực tập sinh với User ID: ${userId} đâu bạn ơi!`);
    }
    return intern;
  }
}
