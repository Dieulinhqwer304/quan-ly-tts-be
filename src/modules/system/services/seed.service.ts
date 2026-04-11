import { Injectable, Logger } from '@nestjs/common';
import { DataSource } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from '../../auth/entities/user.entity';
import { RoleName } from '../../../common/constants/roles.enum';
import { RecruitmentPlan } from '../../recruitment/entities/recruitment-plan.entity';
import { JobPosition } from '../../recruitment/entities/job-position.entity';
import { Candidate } from '../../recruitment/entities/candidate.entity';
import {
  CandidateStatus,
  JobPositionStatus,
  RecruitmentPlanStatus,
  TaskStatus,
  InternStage,
  InternStatus,
} from '../../../common/constants/status.enum';
import { Intern } from '../../training/entities/intern.entity';
import { LearningPath } from '../../training/entities/learning-path.entity';
import { Module } from '../../training/entities/module.entity';
import { Task } from '../../training/entities/task.entity';
import { Evaluation } from '../../evaluation/entities/evaluation.entity';
import { Department } from '../entities/department.entity';
import { Approval } from '../entities/approval.entity';

@Injectable()
export class SeedService {
  private readonly logger = new Logger(SeedService.name);

  constructor(private dataSource: DataSource) {}

  async seed() {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      this.logger.log('Seeding started...');

      // 1. Seed Users
      const salt = await bcrypt.genSalt();
      const passwordHash = await bcrypt.hash('123456', salt);

      const users = [
        { fullName: 'Super Admin', email: 'superadmin@system.com', passwordHash, role: RoleName.SUPER_ADMIN },
        { fullName: 'Admin System', email: 'admin@system.com', passwordHash, role: RoleName.ADMIN },
        { fullName: 'HR Manager', email: 'hr@system.com', passwordHash, role: RoleName.HR },
        { fullName: 'Mentor John', email: 'mentor@system.com', passwordHash, role: RoleName.MENTOR },
        {
          fullName: 'Director Sam',
          email: 'director@system.com',
          passwordHash,
          role: RoleName.DIRECTOR,
        },
        { fullName: 'Intern Bob', email: 'intern@system.com', passwordHash, role: RoleName.TTS },
      ];

      const userMap = new Map<string, User>();
      for (const u of users) {
        let user = await queryRunner.manager.findOne(User, { where: { email: u.email } });
        if (!user) {
          user = queryRunner.manager.create(User, u);
          user = await queryRunner.manager.save(user);
        }
        userMap.set(u.email, user);
      }

      // 4. Seed Recruitment Plans
      let plan = await queryRunner.manager.findOne(RecruitmentPlan, {
        where: { name: 'Kế hoạch tuyển dụng đợt 1 2025' },
      });
      if (!plan) {
        plan = queryRunner.manager.create(RecruitmentPlan, {
          name: 'Kế hoạch tuyển dụng đợt 1 2025',
          batch: 'BATCH-2025-01',
          department: 'Engineering',
          startDate: new Date('2025-01-01'),
          endDate: new Date('2025-03-31'),
          status: RecruitmentPlanStatus.PLAN_ACTIVE,
        });
        plan = await queryRunner.manager.save(plan);
      }

      // 5. Seed Job Positions
      let job = await queryRunner.manager.findOne(JobPosition, { where: { code: 'JOB-001' } });
      if (!job) {
        job = queryRunner.manager.create(JobPosition, {
          code: 'JOB-001',
          title: 'Frontend Developer Intern',
          department: 'Engineering',
          requiredQuantity: 5,
          filledQuantity: 0,
          status: JobPositionStatus.JOB_OPEN,
          recruitmentPlanId: plan.id,
        });
        job = await queryRunner.manager.save(job);
      }

      // 6. Seed Candidates
      let candidate = await queryRunner.manager.findOne(Candidate, { where: { email: 'candidate1@gmail.com' } });
      if (!candidate) {
        candidate = queryRunner.manager.create(Candidate, {
          fullName: 'Nguyễn Văn A',
          email: 'candidate1@gmail.com',
          phone: '0987654331',
          status: CandidateStatus.PENDING_REVIEW,
          jobId: job.id,
          appliedDate: new Date(),
        });
        candidate = await queryRunner.manager.save(candidate);
      }

      // 7. Seed Learning Path & Modules
      let learningPath = await queryRunner.manager.findOne(LearningPath, { where: { track: 'Frontend Development' } });
      if (!learningPath) {
        learningPath = queryRunner.manager.create(LearningPath, {
          track: 'Frontend Development',
          title: 'Lộ trình phát triển Frontend',
          description: 'Học React, NextJS và các công cụ hiện đại',
        });
        learningPath = await queryRunner.manager.save(learningPath);

        const modules = [
          { title: 'HTML, CSS & JS Cơ bản', orderIndex: 1, learningPathId: learningPath.id },
          { title: 'React & Hooks', orderIndex: 2, learningPathId: learningPath.id },
          { title: 'NextJS & SSR', orderIndex: 3, learningPathId: learningPath.id },
        ];
        for (const m of modules) {
          const module = queryRunner.manager.create(Module, m);
          await queryRunner.manager.save(module);
        }
      }

      // 8. Seed Interns
      const internUser = await queryRunner.manager.findOne(User, { where: { email: 'intern@system.com' } });
      let intern = await queryRunner.manager.findOne(Intern, { where: { code: 'ITS-001' } });
      if (!intern && internUser && candidate) {
        intern = queryRunner.manager.create(Intern, {
          user: internUser,
          userId: internUser.id,
          code: 'ITS-001',
          candidate: candidate,
          candidateId: candidate.id,
          track: 'Frontend Development',
          mentor: userMap.get('mentor@system.com')!,
          mentorId: userMap.get('mentor@system.com')!.id,
          department: 'Engineering',
          startDate: new Date('2025-01-01'),
          endDate: new Date('2025-06-30'),
          currentStage: InternStage.STAGE1,
          overallProgress: 20,
          status: InternStatus.ACTIVE,
        });
        intern = await queryRunner.manager.save(intern);

        candidate.status = CandidateStatus.CONVERTED_TO_INTERN;
        candidate.userId = internUser.id;
        candidate = await queryRunner.manager.save(candidate);
      }

      // 9. Seed Tasks
      if (intern) {
        let task = await queryRunner.manager.findOne(Task, { where: { code: 'TSK-001' } });
        if (!task) {
          task = queryRunner.manager.create(Task, {
            code: 'TSK-001',
            title: 'Tìm hiểu React hooks',
            description: 'Nghiên cứu useState, useEffect, và viết một component đếm số đơn giản.',
            intern: intern,
            internId: intern.id,
            mentor: userMap.get('mentor@system.com')!,
            mentorId: userMap.get('mentor@system.com')!.id,
            priority: 'high',
            dueDate: new Date(new Date().getTime() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
            status: TaskStatus.IN_PROGRESS,
            attachments: [],
          });
          task = await queryRunner.manager.save(task);
        }
      }

      // 10. Seed Evaluation
      if (intern) {
        let evaluation = await queryRunner.manager.findOne(Evaluation, {
          where: { internId: intern.id, type: 'phase1' },
        });
        if (!evaluation) {
          evaluation = queryRunner.manager.create(Evaluation, {
            intern: intern,
            internId: intern.id,
            mentor: userMap.get('mentor@system.com')!,
            mentorId: userMap.get('mentor@system.com')!.id,
            type: 'phase1',
            evaluationDate: new Date(),
            technicalScore: 8,
            attitudeScore: 9,
            teamworkScore: 8,
            progressScore: 7,
            overallScore: 8,
            strengths: 'Ham học hỏi, thái độ tốt, làm quen cấu trúc dự án nhanh.',
            weaknesses: 'Cần cải thiện tốc độ code, và cách quản lý state phức tạp.',
            feedback: 'Cần tập trung vào việc áp dụng Redux trong state management.',
            decision: 'extend_internship',
            decisionReason: 'Thực tập sinh thể hiện tốt, cần thêm thời gian để nâng cao kiến thức Technical.',
            status: 'completed',
          });
          await queryRunner.manager.save(evaluation);
        }
      }

      // 11. Seed Approvals
      const approvals: any[] = [
        {
          type: 'Recruitment',
          entityId: plan.id,
          name: 'Kế hoạch tuyển dụng IT 2025',
          title: 'Frontend/Backend Interns',
          department: 'Human Resources',
          hr: 'HR Manager',
          priority: 'High',
          status: 'Pending',
          budget: 5000,
          salary: 4500,
          details: {
            totalPositions: 8,
            expectedStart: '2025-06-01',
            positions: [
              { title: 'Frontend Intern', count: 5, requirements: 'React, TS' },
              { title: 'Backend Intern', count: 3, requirements: 'Node, Nest' },
            ],
            justification: 'Cần bổ sung nhân lực cho dự án mới G-Tech. Các ứng viên sẽ hỗ trợ team core.',
          },
        },
        {
          type: 'Conversion',
          entityId: candidate.id,
          name: 'Nguyễn Văn A',
          title: 'Chuyển đổi Thực tập sinh',
          currentRole: 'Ứng viên',
          proposedRole: 'Thực tập sinh Frontend',
          mentor: 'Mentor John',
          score: 4.5,
          salary: 500,
          budget: 600,
          department: 'IT',
          priority: 'Normal',
          status: 'Pending',
          details: {
            justification: 'Ứng viên có tiềm năng lớn, vượt qua bài test frontend với số điểm 95/100.',
          },
        },
      ];

      for (const a of approvals) {
        let approval = await queryRunner.manager.findOne(Approval, { where: { name: a.name, type: a.type } });
        if (!approval) {
          approval = queryRunner.manager.create(Approval, a);
          await queryRunner.manager.save(approval);
        }
      }

      // 12. Seed Departments
      const departments = [
        { value: 'Engineering', label: 'Engineering' },
        { value: 'Marketing', label: 'Marketing' },
        { value: 'Design', label: 'Design' },
        { value: 'Data Science', label: 'Data Science' },
        { value: 'Human Resources', label: 'Human Resources' },
      ];

      for (const d of departments) {
        const exist = await queryRunner.manager.findOne(Department, {
          where: { value: d.value },
        });

        if (!exist) {
          const dept = queryRunner.manager.create(Department, d);
          await queryRunner.manager.save(dept);
        }
      }
      await queryRunner.commitTransaction();
      this.logger.log('Seeding completed successfully!');
    } catch (err) {
      this.logger.error('Seeding failed: ' + err.message);
      await queryRunner.rollbackTransaction();
      throw err;
    } finally {
      await queryRunner.release();
    }
  }
}
