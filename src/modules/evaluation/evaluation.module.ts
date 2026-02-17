import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Evaluation } from './entities/evaluation.entity';
import { Report } from './entities/report.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Evaluation, Report])],
  controllers: [],
  providers: [],
  exports: [TypeOrmModule],
})
export class EvaluationModule {}
