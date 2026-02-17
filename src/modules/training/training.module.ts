import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Intern } from './entities/intern.entity';
import { LearningPath } from './entities/learning-path.entity';
import { Module as TrainingModuleEntity } from './entities/module.entity';
import { ModuleContent } from './entities/module-content.entity';
import { Quiz } from './entities/quiz.entity';
import { QuizQuestion } from './entities/quiz-question.entity';
import { QuizAttempt } from './entities/quiz-attempt.entity';
import { InternProgress } from './entities/intern-progress.entity';
import { Task } from './entities/task.entity';
import { TaskComment } from './entities/task-comment.entity';

import { InternService } from './services/intern.service';
import { LearningPathService } from './services/learning-path.service';
import { TrainingModuleService } from './services/module.service';

import { InternController } from './controllers/intern.controller';
import { LearningPathController } from './controllers/learning-path.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Intern,
      LearningPath,
      TrainingModuleEntity,
      ModuleContent,
      Quiz,
      QuizQuestion,
      QuizAttempt,
      InternProgress,
      Task,
      TaskComment,
    ]),
  ],
  controllers: [InternController, LearningPathController],
  providers: [InternService, LearningPathService, TrainingModuleService],
  exports: [InternService, LearningPathService, TrainingModuleService, TypeOrmModule],
})
export class TrainingModule {}
