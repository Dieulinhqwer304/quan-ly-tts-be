import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { EvaluationService } from './evaluation.service';
import { Evaluation } from '../entities/evaluation.entity';

describe('EvaluationService', () => {
  let service: EvaluationService;
  let evaluationRepository: jest.Mocked<Pick<Repository<Evaluation>, 'create' | 'save' | 'findOne' | 'find'>>;

  beforeEach(async () => {
    evaluationRepository = {
      create: jest.fn((payload) => payload as Evaluation),
      save: jest.fn(async (payload) => payload as Evaluation),
      findOne: jest.fn(),
      find: jest.fn(),
    };

    const moduleRef: TestingModule = await Test.createTestingModule({
      providers: [
        EvaluationService,
        {
          provide: getRepositoryToken(Evaluation),
          useValue: evaluationRepository,
        },
      ],
    }).compile();

    service = moduleRef.get(EvaluationService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('keeps the provided overall score when creating a simplified evaluation', async () => {
    await service.create({
      internId: '0e077b17-fd77-4229-812e-961e88207179',
      mentorId: '11111111-1111-4111-8111-111111111111',
      type: 'Probation',
      overallScore: 8,
      strengths: 'Điểm mạnh',
      weaknesses: 'Điểm cần cải thiện',
      feedback: 'Ghi chú',
    });

    expect(evaluationRepository.create).toHaveBeenCalledWith(
      expect.objectContaining({
        overallScore: 8,
      }),
    );
  });
});
