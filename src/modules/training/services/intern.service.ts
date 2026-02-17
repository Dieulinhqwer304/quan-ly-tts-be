import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BaseService } from '../../../common/services/base.service';
import { Intern } from '../entities/intern.entity';

@Injectable()
export class InternService extends BaseService<Intern> {
  constructor(
    @InjectRepository(Intern)
    private readonly internRepository: Repository<Intern>,
  ) {
    super(internRepository);
  }

  async create(data: any): Promise<Intern> {
    const count = await this.internRepository.count();
    data.code = `ITS-${(count + 1).toString().padStart(3, '0')}`;
    return super.create(data);
  }
}
