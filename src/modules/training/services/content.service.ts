import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BaseService } from '../../../common/services/base.service';
import { Quiz } from '../entities/quiz.entity';
import { QuizQuestion } from '../entities/quiz-question.entity';
import { ModuleContent } from '../entities/module-content.entity';
import { CreateQuizDto } from '../dto/content.dto';

@Injectable()
export class QuizService extends BaseService<Quiz> {
  constructor(
    @InjectRepository(Quiz)
    private readonly quizRepository: Repository<Quiz>,
    @InjectRepository(QuizQuestion)
    private readonly questionRepository: Repository<QuizQuestion>,
  ) {
    super(quizRepository);
  }

  async createWithQuestions(data: CreateQuizDto): Promise<Quiz> {
    const { questions, ...quizData } = data;
    const quiz = await this.create(quizData);

    if (questions && questions.length > 0) {
      const questionEntities = questions.map((q) => this.questionRepository.create({ ...q, quiz }));
      await this.questionRepository.save(questionEntities);
    }

    return this.findOne(quiz.id, { relations: ['questions'] });
  }
}

@Injectable()
export class ModuleContentService extends BaseService<ModuleContent> {
  constructor(
    @InjectRepository(ModuleContent)
    private readonly contentRepository: Repository<ModuleContent>,
  ) {
    super(contentRepository);
  }
}
