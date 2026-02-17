import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Evaluation } from './entities/evaluation.entity';
import { Report } from './entities/report.entity';
import { EvaluationService } from './services/evaluation.service';
import { ReportService } from './services/report.service';
import { EvaluationController } from './controllers/evaluation.controller';
import { ReportController } from './controllers/report.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Evaluation, Report])],
  controllers: [EvaluationController, ReportController],
  providers: [EvaluationService, ReportService],
  exports: [EvaluationService, ReportService, TypeOrmModule],
})
export class EvaluationModule {}
