# Current schema from code

Generated from entity definitions and active `TypeOrmModule.forFeature(...)` registrations on 2026-03-25.

## 1. Scope used in this document

This document follows the **current code**, not the old `erd.dbml` / `erd.md`.

Basis:

- `src/common/databases/database.module.ts`: `autoLoadEntities: true` and `synchronize: true`
- Active module registrations:
  - `src/modules/auth/auth.module.ts`
  - `src/modules/recruitment/recruitment.module.ts`
  - `src/modules/training/training.module.ts`
  - `src/modules/evaluation/evaluation.module.ts`
  - `src/modules/system/system.module.ts`

## 2. Active tables now

These 20 tables are currently active in code and can be auto-created by TypeORM in dev:

1. `users`
2. `recruitment_plans`
3. `job_positions`
4. `candidates`
5. `interviews`
6. `approvals`
7. `interns`
8. `learning_paths`
9. `modules`
10. `module_contents`
11. `quizzes`
12. `quiz_questions`
13. `quiz_attempts`
14. `intern_progress`
15. `tasks`
16. `task_comments`
17. `evaluations`
18. `reports`
19. `email_templates`
20. `system_settings`

## 3. Source-only / unused tables

These entities still exist in source but are commented out from active TypeORM registration, so they are **not active now**:

- `roles`
- `permissions`
- `notifications`
- `email_logs`
- `file_uploads`
- `audit_logs`

Also found in cleanup SQL (`docs/drop-unused-tables.sql`):

- `role_permissions`
- `user_roles`
- `mentor_requests`
- `onboarding_steps`
- `onboarding`

## 4. Important physical-design notes

1. All active tables inherit 4 common columns from `BaseEntity`:
   - `id`
   - `created_at`
   - `updated_at`
   - `deleted_at`

2. Naming is mixed:
   - Many columns use `snake_case`
   - Some columns stay `camelCase` because the entity did not define `name`, for example:
     - `approvals.entityId`
     - `approvals.currentRole`
     - `approvals.proposedRole`
     - `interns.currentStage`

3. Some list-like fields are **not normalized tables**. They are stored as TypeORM `simple-array`, which is physically one text column with comma-separated values:
   - `candidates.skills`
   - `intern_progress.modules_completed`
   - `tasks.attachments`
   - `task_comments.attachments`

4. `approvals.entityId` is a generic business reference, not a real foreign key constraint.

## 5. Logical relationship overview

```mermaid
erDiagram
  USERS ||--o{ CANDIDATES : user_id
  USERS ||--|| INTERNS : user_id
  USERS ||--o{ INTERVIEWS : interviewer_id
  USERS ||--o{ EVALUATIONS : mentor_id
  USERS ||--o{ REPORTS : reviewed_by
  USERS ||--o{ TASKS : mentor_id
  USERS ||--o{ TASK_COMMENTS : user_id
  USERS ||--o{ SYSTEM_SETTINGS : updated_by

  RECRUITMENT_PLANS ||--o{ JOB_POSITIONS : recruitment_plan_id
  JOB_POSITIONS ||--o{ CANDIDATES : applied_for_job_id
  JOB_POSITIONS ||--o{ INTERVIEWS : job_id
  CANDIDATES ||--o{ INTERVIEWS : candidate_id
  CANDIDATES o|--|| INTERNS : candidate_id

  LEARNING_PATHS ||--o{ MODULES : learning_path_id
  MODULES ||--o{ MODULE_CONTENTS : module_id
  MODULES ||--o{ QUIZZES : module_id
  LEARNING_PATHS ||--o{ QUIZZES : learning_path_id
  QUIZZES ||--o{ QUIZ_QUESTIONS : quiz_id
  QUIZZES ||--o{ QUIZ_ATTEMPTS : quiz_id

  INTERNS ||--o{ QUIZ_ATTEMPTS : intern_id
  INTERNS ||--o{ INTERN_PROGRESS : intern_id
  MODULES ||--o{ INTERN_PROGRESS : current_module_id
  LEARNING_PATHS ||--o{ INTERN_PROGRESS : learning_path_id

  INTERNS ||--o{ TASKS : intern_id
  TASKS ||--o{ TASK_COMMENTS : task_id

  INTERNS ||--o{ EVALUATIONS : intern_id
  INTERNS ||--o{ REPORTS : intern_id
```

## 6. Common columns on every active table

| Physical column | Code field | Type | Meaning |
| --- | --- | --- | --- |
| `id` | `id` | `uuid` | Primary key of the row |
| `created_at` | `createdAt` | `timestamp` | Record creation time |
| `updated_at` | `updatedAt` | `timestamp` | Last update time |
| `deleted_at` | `deletedAt` | `timestamp nullable` | Soft-delete marker |

## 7. Table details

### 7.1 `users`

| Physical column | Code field | Type | Constraint / relation | Meaning |
| --- | --- | --- | --- | --- |
| `full_name` | `fullName` | `varchar` | required | User full name |
| `email` | `email` | `varchar` | `unique` | Login email / unique identity |
| `password_hash` | `passwordHash` | `varchar` | required, `select: false` | Hashed password, hidden from normal queries |
| `phone` | `phone` | `varchar nullable` | optional | User phone number |
| `avatar_url` | `avatarUrl` | `varchar nullable` | optional | Avatar image URL |
| `status` | `status` | `enum` | values: `active`, `inactive`, `suspended` | Account status |
| `email_verified` | `emailVerified` | `boolean` | default `false` | Whether email is verified |
| `email_verified_at` | `emailVerifiedAt` | `timestamp nullable` | optional | Time email was verified |
| `last_login_at` | `lastLoginAt` | `timestamp nullable` | optional | Last login time |
| `role` | `role` | `enum` | values: `super_admin`, `admin`, `hr`, `mentor`, `director`, `intern` | Main role used by current auth flow |

### 7.2 `recruitment_plans`

| Physical column | Code field | Type | Constraint / relation | Meaning |
| --- | --- | --- | --- | --- |
| `name` | `name` | `varchar` | required | Recruitment plan name |
| `batch` | `batch` | `varchar` | required | Recruitment batch / campaign code |
| `department` | `department` | `varchar` | required | Department hiring interns |
| `description` | `description` | `text nullable` | optional | Detailed plan description |
| `start_date` | `startDate` | `date` | required | Planned start date |
| `end_date` | `endDate` | `date` | required | Planned end date |
| `status` | `status` | `enum` | values: `draft`, `pending_approval`, `active`, `on_hold`, `closed`, `rejected` | Plan lifecycle status |
| `approved_by` | `approvedBy` | `uuid nullable` | FK -> `users.id` | User who approved the plan |
| `approved_at` | `approvedAt` | `timestamp nullable` | optional | Approval time |
| `rejection_reason` | `rejectionReason` | `text nullable` | optional | Why the plan was rejected |

### 7.3 `job_positions`

| Physical column | Code field | Type | Constraint / relation | Meaning |
| --- | --- | --- | --- | --- |
| `code` | `code` | `varchar` | `unique` | Job code such as `JOB-001` |
| `title` | `title` | `varchar` | required | Position title |
| `recruitment_plan_id` | `recruitmentPlanId` | `uuid` | FK -> `recruitment_plans.id`, cascade delete from plan | Parent recruitment plan |
| `department` | `department` | `varchar` | required | Department owning the position |
| `required_quantity` | `requiredQuantity` | `int` | required | Number of slots needed |
| `filled_quantity` | `filledQuantity` | `int` | default `0` | Number of slots already filled |
| `description` | `description` | `text nullable` | optional | Position description |
| `requirements` | `requirements` | `text nullable` | optional | Skills / requirements |
| `benefits` | `benefits` | `text nullable` | optional | Benefits offered |
| `location` | `location` | `varchar nullable` | optional | Work location |
| `salary_range` | `salaryRange` | `varchar nullable` | optional | Salary or allowance range |
| `posted_date` | `postedDate` | `date nullable` | optional | Date the job was posted |
| `deadline` | `deadline` | `date nullable` | optional | Application deadline |
| `status` | `status` | `enum` | values: `draft`, `open`, `closed`, `unpublished` | Publishing / hiring status |

### 7.4 `candidates`

| Physical column | Code field | Type | Constraint / relation | Meaning |
| --- | --- | --- | --- | --- |
| `user_id` | `userId` | `uuid nullable` | FK -> `users.id` | Optional linked user account |
| `full_name` | `fullName` | `varchar` | required | Candidate full name |
| `email` | `email` | `varchar` | required | Candidate contact email |
| `phone` | `phone` | `varchar nullable` | optional | Candidate phone |
| `location` | `location` | `varchar nullable` | optional | Candidate current location |
| `avatar_url` | `avatarUrl` | `varchar nullable` | optional | Candidate avatar / profile picture |
| `education` | `education` | `text nullable` | optional | Education summary |
| `experience` | `experience` | `text nullable` | optional | Experience summary |
| `skills` | `skills` | `simple-array nullable` | stored as comma-separated text | Skill list |
| `resume_url` | `resumeUrl` | `varchar nullable` | optional | CV / resume file URL |
| `cover_letter` | `coverLetter` | `text nullable` | optional | Cover letter content |
| `applied_for_job_id` | `jobId` | `uuid` | FK -> `job_positions.id` | Job the candidate applied for |
| `applied_date` | `appliedDate` | `date` | default `CURRENT_DATE` | Application date |
| `status` | `status` | `enum` | values include `pending_review`, `shortlisted`, `interview_scheduled`, `offer`, `rejected`, `converted_to_intern` | Candidate pipeline status |
| `match_score` | `matchScore` | `int nullable` | optional | HR/mentor fit score |
| `rejection_reason` | `rejectionReason` | `text nullable` | optional | Why the candidate was rejected |

### 7.5 `interviews`

| Physical column | Code field | Type | Constraint / relation | Meaning |
| --- | --- | --- | --- | --- |
| `candidate_id` | `candidateId` | `uuid` | FK -> `candidates.id` | Candidate being interviewed |
| `job_id` | `jobId` | `uuid` | FK -> `job_positions.id` | Related job position |
| `interview_date` | `interviewDate` | `date` | required | Interview date |
| `interview_time` | `interviewTime` | `time` | required | Interview time |
| `duration_minutes` | `durationMinutes` | `int` | default `45` | Planned duration |
| `format` | `format` | `varchar` | required | Interview format such as `online` or `in_person` |
| `location` | `location` | `text nullable` | optional | Physical room or meeting link |
| `interviewer_id` | `interviewerId` | `uuid nullable` | FK -> `users.id` | User who interviews |
| `status` | `status` | `enum` | values: `scheduled`, `completed`, `cancelled`, `rescheduled` | Interview status |
| `result` | `result` | `varchar nullable` | optional | Business result such as `passed` / `failed` |
| `notes` | `notes` | `text nullable` | optional | Internal notes |
| `feedback` | `feedback` | `text nullable` | optional | Formal interview feedback |

### 7.6 `approvals`

| Physical column | Code field | Type | Constraint / relation | Meaning |
| --- | --- | --- | --- | --- |
| `type` | `type` | `varchar` | required | Approval business type: `Conversion` or `Recruitment` |
| `entityId` | `entityId` | `varchar` | no FK constraint | Generic target business ID, for example plan or candidate |
| `name` | `name` | `varchar` | required | Display name of the target item |
| `title` | `title` | `varchar` | required | Approval title shown to approvers |
| `currentRole` | `currentRole` | `varchar nullable` | optional | Existing role before change |
| `proposedRole` | `proposedRole` | `varchar nullable` | optional | Proposed new role |
| `mentor` | `mentor` | `varchar nullable` | optional | Mentor name or code shown in approval |
| `score` | `score` | `float nullable` | optional | Score used in decision |
| `salary` | `salary` | `decimal nullable` | optional | Proposed salary / allowance |
| `budget` | `budget` | `decimal nullable` | optional | Budget impact |
| `department` | `department` | `varchar nullable` | optional | Owning department |
| `hr` | `hr` | `varchar nullable` | optional | HR owner / contact |
| `priority` | `priority` | `varchar` | default `Normal`; values: `High`, `Normal`, `Low` | Approval priority |
| `status` | `status` | `varchar` | default `Pending`; values: `Pending`, `Approved`, `Rejected`, `Adjusting` | Approval state |
| `notes` | `notes` | `text nullable` | optional | Additional notes |
| `details` | `details` | `json nullable` | optional | Flexible detail payload for approval-specific data |

### 7.7 `interns`

| Physical column | Code field | Type | Constraint / relation | Meaning |
| --- | --- | --- | --- | --- |
| `user_id` | `userId` | `uuid` | logical 1-1 with `users.id` | User account representing the intern |
| `code` | `code` | `varchar` | `unique` | Intern code such as `ITS-001` |
| `candidate_id` | `candidateId` | `uuid nullable` | logical 1-1 with `candidates.id` | Candidate converted into intern |
| `track` | `track` | `varchar nullable` | optional | Learning/program track such as Frontend or Backend |
| `mentor_id` | `mentorId` | `uuid` | FK -> `users.id` | Mentor supervising the intern |
| `department` | `department` | `varchar` | required | Department where the intern works |
| `start_date` | `startDate` | `date` | required | Internship start date |
| `end_date` | `endDate` | `date` | required | Internship end date |
| `currentStage` | `currentStage` | `enum` | values: `stage1`, `stage2`, `final_review`, `completed` | Current internship stage |
| `overall_progress` | `overallProgress` | `int` | default `0` | Overall completion percent |
| `status` | `status` | `enum` | values: `active`, `on_hold`, `completed`, `terminated` | Internship lifecycle status |

### 7.8 `learning_paths`

| Physical column | Code field | Type | Constraint / relation | Meaning |
| --- | --- | --- | --- | --- |
| `track` | `track` | `varchar` | `unique` | Track key, for example `Frontend Development` |
| `title` | `title` | `varchar` | required | Friendly learning path title |
| `description` | `description` | `text nullable` | optional | Learning path description |
| `is_active` | `isActive` | `boolean` | default `true` | Whether the path is active for assignment |

### 7.9 `modules`

| Physical column | Code field | Type | Constraint / relation | Meaning |
| --- | --- | --- | --- | --- |
| `learning_path_id` | `learningPathId` | `uuid` | FK -> `learning_paths.id`, cascade on path delete | Parent learning path |
| `title` | `title` | `varchar` | required | Module title |
| `description` | `description` | `text nullable` | optional | Module description |
| `order_index` | `orderIndex` | `int` | required | Display / sequence order inside the learning path |
| `status` | `status` | `varchar` | default `ready` | Module availability such as `ready`, `in_progress`, `locked` |
| `passing_score` | `passingScore` | `int` | default `80` | Minimum score to pass |
| `is_required` | `isRequired` | `boolean` | default `true` | Whether this module is mandatory |

### 7.10 `module_contents`

| Physical column | Code field | Type | Constraint / relation | Meaning |
| --- | --- | --- | --- | --- |
| `module_id` | `moduleId` | `uuid` | FK -> `modules.id`, cascade on module delete | Parent module |
| `type` | `type` | `varchar` | required | Content kind such as `video`, `document`, `quiz` |
| `title` | `title` | `varchar` | required | Content title |
| `content_url` | `contentUrl` | `varchar nullable` | optional | URL to the material |
| `metadata` | `metadata` | `jsonb nullable` | optional | Extra metadata like duration or file size |
| `order_index` | `orderIndex` | `int` | required | Sequence inside the module |

### 7.11 `quizzes`

| Physical column | Code field | Type | Constraint / relation | Meaning |
| --- | --- | --- | --- | --- |
| `module_id` | `moduleId` | `uuid nullable` | FK -> `modules.id` | Module-scoped quiz |
| `learning_path_id` | `learningPathId` | `uuid nullable` | FK -> `learning_paths.id` | Path-scoped / final quiz |
| `title` | `title` | `varchar` | required | Quiz title |
| `description` | `description` | `text nullable` | optional | Quiz description |
| `type` | `type` | `varchar` | default `module` | Quiz type such as `module` or `final_assessment` |
| `passing_score` | `passingScore` | `int` | default `80` | Score needed to pass |
| `time_limit_minutes` | `timeLimitMinutes` | `int nullable` | optional | Time limit |
| `total_questions` | `totalQuestions` | `int nullable` | optional | Cached total number of questions |

### 7.12 `quiz_questions`

| Physical column | Code field | Type | Constraint / relation | Meaning |
| --- | --- | --- | --- | --- |
| `quiz_id` | `quizId` | `uuid` | FK -> `quizzes.id`, cascade on quiz delete | Parent quiz |
| `question_text` | `questionText` | `text` | required | Question body |
| `question_type` | `questionType` | `varchar` | default `multiple_choice` | Question type such as `multiple_choice`, `true_false`, `short_answer` |
| `options` | `options` | `jsonb nullable` | optional | Choice list payload |
| `correct_answer` | `correctAnswer` | `varchar` | required | Correct answer value/key |
| `points` | `points` | `int` | default `1` | Points for this question |
| `order_index` | `orderIndex` | `int` | required | Order inside the quiz |

### 7.13 `quiz_attempts`

| Physical column | Code field | Type | Constraint / relation | Meaning |
| --- | --- | --- | --- | --- |
| `quiz_id` | `quizId` | `uuid` | FK -> `quizzes.id` | Quiz being attempted |
| `intern_id` | `internId` | `uuid` | FK -> `interns.id` | Intern taking the quiz |
| `started_at` | `startedAt` | `timestamp` | auto timestamp | Time the attempt started |
| `submitted_at` | `submittedAt` | `timestamp nullable` | optional | Time the attempt was submitted |
| `score` | `score` | `int nullable` | optional | Earned score |
| `total_points` | `totalPoints` | `int nullable` | optional | Maximum points of the attempt |
| `status` | `status` | `varchar` | default `in_progress` | Attempt status such as `in_progress`, `submitted`, `passed`, `failed` |
| `answers` | `answers` | `jsonb nullable` | optional | Submitted answers payload keyed by question |

### 7.14 `intern_progress`

| Physical column | Code field | Type | Constraint / relation | Meaning |
| --- | --- | --- | --- | --- |
| `intern_id` | `internId` | `uuid` | FK -> `interns.id`, part of unique pair | Intern owner of the progress row |
| `learning_path_id` | `learningPathId` | `uuid` | FK -> `learning_paths.id`, part of unique pair | Path being tracked |
| `current_module_id` | `currentModuleId` | `uuid nullable` | FK -> `modules.id` | Current module the intern is on |
| `modules_completed` | `modulesCompleted` | `simple-array nullable` | stored as comma-separated text | Module IDs already completed |
| `overall_progress` | `overallProgress` | `int` | default `0` | Path progress percent |

Extra constraint:

- unique pair: (`intern_id`, `learning_path_id`)

### 7.15 `tasks`

| Physical column | Code field | Type | Constraint / relation | Meaning |
| --- | --- | --- | --- | --- |
| `code` | `code` | `varchar` | `unique` | Task code; generated before insert if empty |
| `title` | `title` | `varchar` | required | Task title |
| `description` | `description` | `text nullable` | optional | Task details |
| `intern_id` | `internId` | `uuid` | FK -> `interns.id` | Intern assigned to the task |
| `mentor_id` | `mentorId` | `uuid` | FK -> `users.id` | Mentor assigning/reviewing the task |
| `priority` | `priority` | `varchar` | default `medium` | Business priority such as `low`, `medium`, `high` |
| `due_date` | `dueDate` | `date nullable` | optional | Deadline |
| `status` | `status` | `enum` | values: `to_do`, `in_progress`, `under_review`, `completed`, `need_rework` | Task workflow status |
| `attachments` | `attachments` | `simple-array nullable` | stored as comma-separated text | Attached file URLs/keys |
| `revision_request` | `revisionRequest` | `text nullable` | optional | Reason or note for rework |
| `completed_at` | `completedAt` | `timestamp nullable` | optional | Completion time |

### 7.16 `task_comments`

| Physical column | Code field | Type | Constraint / relation | Meaning |
| --- | --- | --- | --- | --- |
| `task_id` | `taskId` | `uuid` | FK -> `tasks.id`, cascade on task delete | Parent task |
| `user_id` | `userId` | `uuid` | FK -> `users.id` | User who wrote the comment |
| `comment` | `comment` | `text` | required | Comment content |
| `attachments` | `attachments` | `simple-array nullable` | stored as comma-separated text | Files attached to the comment |

### 7.17 `evaluations`

| Physical column | Code field | Type | Constraint / relation | Meaning |
| --- | --- | --- | --- | --- |
| `intern_id` | `internId` | `uuid` | FK -> `interns.id` | Intern being evaluated |
| `mentor_id` | `mentorId` | `uuid` | FK -> `users.id` | Mentor who evaluates |
| `type` | `type` | `varchar` | required | Evaluation phase such as `phase1`, `phase2`, `final` |
| `evaluation_date` | `evaluationDate` | `date` | default `CURRENT_DATE` | Evaluation date |
| `technical_score` | `technicalScore` | `int nullable` | optional | Technical score |
| `attitude_score` | `attitudeScore` | `int nullable` | optional | Attitude score |
| `teamwork_score` | `teamworkScore` | `int nullable` | optional | Teamwork score |
| `progress_score` | `progressScore` | `int nullable` | optional | Progress score |
| `overall_score` | `overallScore` | `int nullable` | optional | Overall score |
| `strengths` | `strengths` | `text nullable` | optional | Strong points |
| `weaknesses` | `weaknesses` | `text nullable` | optional | Weak points |
| `feedback` | `feedback` | `text nullable` | optional | Detailed feedback |
| `decision` | `decision` | `varchar nullable` | optional | Decision such as hire, extend, or end program |
| `decision_reason` | `decisionReason` | `text nullable` | optional | Reason behind the decision |
| `status` | `status` | `varchar` | default `completed` | Record state such as `draft` or `completed` |

### 7.18 `reports`

| Physical column | Code field | Type | Constraint / relation | Meaning |
| --- | --- | --- | --- | --- |
| `intern_id` | `internId` | `uuid` | FK -> `interns.id` | Intern who owns the report |
| `type` | `type` | `varchar` | required | Report type such as `weekly` or `monthly` |
| `period` | `period` | `varchar` | required | Human-readable period label |
| `title` | `title` | `varchar` | required | Report title |
| `content` | `content` | `text nullable` | optional | Main report content |
| `challenges` | `challenges` | `text nullable` | optional | Problems/challenges encountered |
| `next_plan` | `nextPlan` | `text nullable` | optional | Next steps / next plan |
| `submitted_at` | `submittedAt` | `timestamp` | default `CURRENT_TIMESTAMP` | Submission time |
| `status` | `status` | `enum` | values: `pending`, `approved`, `rejected` | Review status |
| `score` | `score` | `int nullable` | optional | Reviewer score |
| `feedback` | `feedback` | `text nullable` | optional | Reviewer feedback |
| `reviewed_by` | `reviewedBy` | `uuid nullable` | FK -> `users.id` | Reviewer user |
| `reviewed_at` | `reviewedAt` | `timestamp nullable` | optional | Review time |

### 7.19 `email_templates`

| Physical column | Code field | Type | Constraint / relation | Meaning |
| --- | --- | --- | --- | --- |
| `code` | `code` | `varchar` | `unique` | Template key such as `interview_invitation` |
| `name` | `name` | `varchar` | required | Human-friendly template name |
| `subject` | `subject` | `varchar` | required | Email subject |
| `body` | `body` | `text` | required | Email HTML/text body with placeholders |
| `variables` | `variables` | `jsonb nullable` | optional | Supported placeholder variables |

### 7.20 `system_settings`

| Physical column | Code field | Type | Constraint / relation | Meaning |
| --- | --- | --- | --- | --- |
| `key` | `key` | `varchar` | `unique` | Setting key |
| `value` | `value` | `text` | required | Setting value stored as text |
| `data_type` | `dataType` | `varchar` | default `string` | Data kind such as `string`, `number`, `boolean`, `json` |
| `description` | `description` | `text nullable` | optional | Meaning / usage of the setting |
| `updated_by` | `updatedBy` | `uuid nullable` | FK -> `users.id` | User who last updated the setting |

## 8. Delta vs existing ERD docs

The current code differs from old ERD docs in several important places:

- `deleted_at` exists on all active tables but is missing in old ERD docs
- `users` now has `status` and `role`
- `recruitment_plans` now has `status`, but no `created_by`
- `job_positions` now has `status`, but no `created_by`
- `candidates` now has `status`
- `interviews` now has `status`
- `interns` now has `currentStage` and `status`
- `tasks` now has `status` and `revision_request`
- `quiz_attempts` now has `started_at`
- `reports` now has `status`
- Several old tables are no longer active

## 9. Recommended next design step

If you want to continue to logical/physical design, the next safe step is:

1. Lock the **active schema** from this document as the current baseline.
2. Normalize the `simple-array` columns into child tables if you need queryability and integrity.
3. Decide whether to standardize all physical column names to `snake_case`.
4. Replace generic `approvals.entityId` with explicit FKs if approvals will become core workflow data.
