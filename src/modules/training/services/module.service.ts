import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BaseService } from '../../../common/services/base.service';
import { Module } from '../entities/module.entity';

@Injectable()
export class TrainingModuleService extends BaseService<Module> {
  constructor(
    @InjectRepository(Module)
    private readonly moduleRepository: Repository<Module>,
  ) {
    super(moduleRepository);
  }
}
