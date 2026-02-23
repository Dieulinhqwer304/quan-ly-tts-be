import { Injectable, Logger } from '@nestjs/common';
import { DataSource } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from '../../auth/entities/user.entity';
import { Role } from '../../auth/entities/role.entity';
import { Permission } from '../../auth/entities/permission.entity';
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

      // 1. Seed Permissions
      const permissions = [
        { name: 'user.view', displayName: 'Xem người dùng', module: 'admin' },
        { name: 'user.create', displayName: 'Tạo người dùng', module: 'admin' },
        { name: 'recruitment.plan.view', displayName: 'Xem kế hoạch tuyển dụng', module: 'recruitment' },
        { name: 'recruitment.candidate.view', displayName: 'Xem ứng viên', module: 'recruitment' },
      ];

      const savedPermissions: Permission[] = [];
      for (const p of permissions) {
        let perm = await queryRunner.manager.findOne(Permission, { where: { name: p.name } });
        if (!perm) {
          perm = queryRunner.manager.create(Permission, p);
          perm = await queryRunner.manager.save(perm);
        }
        savedPermissions.push(perm);
      }

      // 2. Seed Roles
      const roles = [
        { name: RoleName.ADMIN, displayName: 'Quản trị viên' },
        { name: RoleName.HR, displayName: 'Thành viên HR' },
        { name: RoleName.MENTOR, displayName: 'Người hướng dẫn' },
        { name: RoleName.INTERN, displayName: 'Thực tập sinh' },
        { name: RoleName.CANDIDATE, displayName: 'Ứng viên' },
        { name: RoleName.DIRECTOR, displayName: 'Giám đốc' },
      ];

      const roleMap = new Map<string, Role>();
      for (const r of roles) {
        let role = await queryRunner.manager.findOne(Role, { where: { name: r.name } });
        if (!role) {
          role = queryRunner.manager.create(Role, { ...r, permissions: savedPermissions });
          role = await queryRunner.manager.save(role);
        }
        roleMap.set(r.name, role);
      }

      // 3. Seed Users
      const salt = await bcrypt.genSalt();
      const passwordHash = await bcrypt.hash('123456', salt);

      const users = [
        { fullName: 'Admin System', email: 'admin@system.com', passwordHash, roles: [roleMap.get(RoleName.ADMIN)!] },
        { fullName: 'HR Manager', email: 'hr@system.com', passwordHash, roles: [roleMap.get(RoleName.HR)!] },
        { fullName: 'Mentor John', email: 'mentor@system.com', passwordHash, roles: [roleMap.get(RoleName.MENTOR)!] },
        {
          fullName: 'Director Sam',
          email: 'director@system.com',
          passwordHash,
          roles: [roleMap.get(RoleName.DIRECTOR)!],
        },
        { fullName: 'Intern Bob', email: 'intern@system.com', passwordHash, roles: [roleMap.get(RoleName.INTERN)!] },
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
          department: 'IT',
          startDate: new Date('2025-01-01'),
          endDate: new Date('2025-03-31'),
          status: RecruitmentPlanStatus.PLAN_ACTIVE,
          createdBy: userMap.get('admin@system.com')!.id,
        });
        plan = await queryRunner.manager.save(plan);
      }

      // 5. Seed Job Positions
      let job = await queryRunner.manager.findOne(JobPosition, { where: { code: 'JOB-001' } });
      if (!job) {
        job = queryRunner.manager.create(JobPosition, {
          code: 'JOB-001',
          title: 'Frontend Developer Intern',
          department: 'IT',
          level: 'intern',
          requiredQuantity: 5,
          filledQuantity: 0,
          status: JobPositionStatus.JOB_OPEN,
          recruitmentPlanId: plan.id,
          createdBy: userMap.get('hr@system.com')!.id,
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
          createdBy: userMap.get('admin@system.com')!.id,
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
      let internUser = await queryRunner.manager.findOne(User, { where: { email: 'intern@system.com' } });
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
          department: 'IT',
          startDate: new Date('2025-01-01'),
          endDate: new Date('2025-06-30'),
          currentStage: InternStage.STAGE1,
          overallProgress: 20,
          status: InternStatus.ACTIVE,
        });
        intern = await queryRunner.manager.save(intern);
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
          department: 'IT',
          hr: 'HR Manager',
          priority: 'High',
          status: 'Pending',
          budget: 5000,
          salary: 4500,
          details: {
            totalPositions: 8,
            expectedStart: '2025-06-01',
            positions: [
              { title: 'Frontend Intern', count: 5, requirements: 'React, TS', level: 'Intern' },
              { title: 'Backend Intern', count: 3, requirements: 'Node, Nest', level: 'Intern' },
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
        const Approval = (await import('../entities/approval.entity')).Approval;
        let approval = await queryRunner.manager.findOne(Approval, { where: { name: a.name, type: a.type as any } });
        if (!approval) {
          approval = queryRunner.manager.create(Approval, a);
          await queryRunner.manager.save(approval);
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
