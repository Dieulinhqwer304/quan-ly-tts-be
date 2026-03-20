import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RecruitmentPlanService } from './recruitment-plan.service';
import { RecruitmentPlan } from '../entities/recruitment-plan.entity';
import { Approval } from '../../system/entities/approval.entity';
import { JobPosition } from '../entities/job-position.entity';
import { RecruitmentPlanStatus } from '../../../common/constants/status.enum';

describe('RecruitmentPlanService', () => {
  let service: RecruitmentPlanService;
  let recruitmentPlanRepository: jest.Mocked<Pick<Repository<RecruitmentPlan>, 'find' | 'findOne'>>;
  let approvalRepository: jest.Mocked<Pick<Repository<Approval>, 'findOne'>>;
  let jobPositionRepository: jest.Mocked<
    Pick<Repository<JobPosition>, 'count' | 'create' | 'save' | 'createQueryBuilder'>
  >;

  beforeEach(async () => {
    recruitmentPlanRepository = {
      find: jest.fn(),
      findOne: jest.fn(),
    };

    approvalRepository = {
      findOne: jest.fn(),
    };

    jobPositionRepository = {
      count: jest.fn(),
      create: jest.fn((payload) => payload as JobPosition),
      save: jest.fn(async (payload) => payload as JobPosition[]),
      createQueryBuilder: jest.fn(),
    };

    jobPositionRepository.createQueryBuilder.mockReturnValue({
      withDeleted: jest.fn().mockReturnThis(),
      select: jest.fn().mockReturnThis(),
      where: jest.fn().mockReturnThis(),
      getRawOne: jest.fn().mockResolvedValue({ maxCode: '0' }),
    } as never);

    const moduleRef: TestingModule = await Test.createTestingModule({
      providers: [
        RecruitmentPlanService,
        {
          provide: getRepositoryToken(RecruitmentPlan),
          useValue: recruitmentPlanRepository,
        },
        {
          provide: getRepositoryToken(Approval),
          useValue: approvalRepository,
        },
        {
          provide: getRepositoryToken(JobPosition),
          useValue: jobPositionRepository,
        },
      ],
    }).compile();

    service = moduleRef.get(RecruitmentPlanService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('backfills missing job positions for active recruitment plans using the latest approved request data', async () => {
    recruitmentPlanRepository.find.mockResolvedValueOnce([
      {
        id: '0e077b17-fd77-4229-812e-961e88207179',
        name: 'Frontend batch',
        department: 'Engineering',
        description: 'Frontend interns',
        status: RecruitmentPlanStatus.PLAN_ACTIVE,
      },
    ] as RecruitmentPlan[]);

    jobPositionRepository.count.mockResolvedValueOnce(0);
    approvalRepository.findOne.mockResolvedValueOnce({
      id: 'approval-id',
      details: {
        positions: [
          {
            title: 'Frontend Intern',
            department: 'Engineering',
            count: 2,
            requirements: 'React',
          },
        ],
      },
    } as Approval);

    await service.backfillActivePlansMissingJobPositions();

    expect(jobPositionRepository.create).toHaveBeenCalledWith([
      expect.objectContaining({
        title: 'Frontend Intern',
        recruitmentPlanId: '0e077b17-fd77-4229-812e-961e88207179',
        requiredQuantity: 2,
      }),
    ]);
    expect(jobPositionRepository.save).toHaveBeenCalled();
  });
});
