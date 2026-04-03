import { CanActivate, ExecutionContext, INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { RecruitmentMailController } from './recruitment-mail.controller';
import { BatchMailService } from '../services/batch-mail.service';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../../common/guards/roles.guard';

class MockJwtGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest();
    const roleHeader = req.headers['x-test-role'];

    req.user = {
      role: Array.isArray(roleHeader) ? roleHeader[0] : roleHeader ?? 'hr',
    };

    return true;
  }
}

describe('RecruitmentMailController', () => {
  let app: INestApplication;

  const batchMailService = {
    sendBatchEmail: jest.fn(),
    sendDirectBatchEmail: jest.fn(),
    previewInterviewInvitations: jest.fn(),
    sendInterviewInvitationEmails: jest.fn(),
  };

  beforeAll(async () => {
    const moduleBuilder = Test.createTestingModule({
      controllers: [RecruitmentMailController],
      providers: [
        RolesGuard,
        {
          provide: BatchMailService,
          useValue: batchMailService,
        },
      ],
    }).overrideGuard(JwtAuthGuard)
      .useClass(MockJwtGuard);

    const moduleRef: TestingModule = await moduleBuilder.compile();

    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  afterAll(async () => {
    await app.close();
  });

  it('rejects malformed recipient emails for direct mail', async () => {
    await request(app.getHttpServer())
      .post('/recruitment/mail/send')
      .set('x-test-role', 'hr')
      .send({
        subject: 'Test subject',
        recipients: [
          {
            email: 'not-an-email',
            fullName: 'Mail Test',
            htmlBody: '<p>Hello</p>',
          },
        ],
      })
      .expect(400);

    expect(batchMailService.sendDirectBatchEmail).not.toHaveBeenCalled();
  });

  it('forbids non-recruitment roles from sending mail', async () => {
    await request(app.getHttpServer())
      .post('/recruitment/mail/send')
      .set('x-test-role', 'intern')
      .send({
        subject: 'Test subject',
        recipients: [
          {
            email: 'test@example.com',
            fullName: 'Mail Test',
            htmlBody: '<p>Hello</p>',
          },
        ],
      })
      .expect(403);
  });

  it('rejects undeclared recipient fields', async () => {
    await request(app.getHttpServer())
      .post('/recruitment/mail/send')
      .set('x-test-role', 'hr')
      .send({
        subject: 'Test subject',
        recipients: [
          {
            email: 'test@example.com',
            fullName: 'Mail Test',
            htmlBody: '<p>Hello</p>',
            injectedPlaceholder: 'unexpected',
          },
        ],
      })
      .expect(400);

    expect(batchMailService.sendDirectBatchEmail).not.toHaveBeenCalled();
  });

  it('accepts preview requests for interview-driven mail tab', async () => {
    batchMailService.previewInterviewInvitations.mockResolvedValue({
      total: 1,
      schedules: [
        {
          id: 'c3f51879-b5f8-4718-a7e4-74f6ca53e4cc',
          candidateId: '2a95cd9f-c6ef-4cd4-b7cb-98e5f2cf1bf8',
          candidateName: 'Mail Test',
          candidateEmail: 'test@example.com',
          jobTitle: 'Business Analyst',
          interviewDate: '2026-04-10',
          interviewTime: '08:00',
          scheduledAt: '2026-04-10 08:00',
          interviewerName: 'Tran Van B',
          format: 'online',
          location: 'Google Meet',
          invitationMailStatus: 'pending',
          invitationSentAt: null,
          invitationMailError: null,
        },
      ],
    });

    await request(app.getHttpServer())
      .post('/recruitment/mail/interviews/preview')
      .set('x-test-role', 'hr')
      .send({
        interviewIds: ['c3f51879-b5f8-4718-a7e4-74f6ca53e4cc'],
      })
      .expect(200);

    expect(batchMailService.previewInterviewInvitations).toHaveBeenCalledWith([
      'c3f51879-b5f8-4718-a7e4-74f6ca53e4cc',
    ]);
  });

  it('accepts sending invitation emails from interview ids', async () => {
    batchMailService.sendInterviewInvitationEmails.mockResolvedValue({
      total: 1,
      success: 1,
      failed: 0,
      details: [{ email: 'test@example.com', status: 'sent' }],
      schedules: [],
    });

    await request(app.getHttpServer())
      .post('/recruitment/mail/interviews/send')
      .set('x-test-role', 'hr')
      .send({
        interviewIds: ['c3f51879-b5f8-4718-a7e4-74f6ca53e4cc'],
      })
      .expect(200);

    expect(batchMailService.sendInterviewInvitationEmails).toHaveBeenCalledWith({
      interviewIds: ['c3f51879-b5f8-4718-a7e4-74f6ca53e4cc'],
    });
  });

  it('requires interview date and time for interview invitation emails', async () => {
    await request(app.getHttpServer())
      .post('/recruitment/mail/send')
      .set('x-test-role', 'hr')
      .send({
        subject: 'Thu moi phong van',
        mailType: 'interview',
        recipients: [
          {
            email: 'test@example.com',
            fullName: 'Mail Test',
            htmlBody: '<p>Ngay: {Interview_Date}</p><p>Gio: {Interview_Time}</p>',
          },
        ],
      })
      .expect(400);

    expect(batchMailService.sendDirectBatchEmail).not.toHaveBeenCalled();
  });

  it('rejects interview invitation dates in the past', async () => {
    await request(app.getHttpServer())
      .post('/recruitment/mail/send')
      .set('x-test-role', 'hr')
      .send({
        subject: 'Thu moi phong van',
        mailType: 'interview',
        recipients: [
          {
            email: 'test@example.com',
            fullName: 'Mail Test',
            htmlBody: '<p>Ngay: {Interview_Date}</p><p>Gio: {Interview_Time}</p>',
            interviewDate: '01/01/2020',
            interviewTime: '08:00',
          },
        ],
      })
      .expect(400);

    expect(batchMailService.sendDirectBatchEmail).not.toHaveBeenCalled();
  });

  it('accepts a valid HR direct mail request', async () => {
    batchMailService.sendDirectBatchEmail.mockResolvedValue({
      total: 1,
      success: 1,
      failed: 0,
      details: [{ email: 'test@example.com', status: 'sent' }],
    });

    await request(app.getHttpServer())
      .post('/recruitment/mail/send')
      .set('x-test-role', 'hr')
      .send({
        subject: 'Test subject',
        recipients: [
          {
            email: 'test@example.com',
            fullName: 'Mail Test',
            htmlBody: '<p>Hello</p>',
          },
        ],
      })
      .expect(200);

    expect(batchMailService.sendDirectBatchEmail).toHaveBeenCalledWith('Test subject', [
      {
        email: 'test@example.com',
        fullName: 'Mail Test',
        htmlBody: '<p>Hello</p>',
      },
    ]);
  });
});
