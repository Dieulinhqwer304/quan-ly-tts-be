# Schema Usage Audit

Audit date: `2026-03-27`

Scope reviewed:

- Backend: `d:\code_moi\tts-learning-be`
- Frontend: `d:\code_moi\tts-learning`

Goal:

- Map active FE screens to BE resources
- Compare the current code with the reduced DB schema proposed by the team
- Mark tables/columns as `keep`, `optional`, or `can drop`

## 1. FE screen -> table map

Active screens that really drive the current app:

- Public job board:
  - `job_positions`
  - `candidates`
- Recruitment plan management:
  - `recruitment_plans`
  - `job_positions`
  - `approvals`
- Recruitment job management:
  - `job_positions`
  - `recruitment_plans`
- Candidate CV management:
  - `candidates`
  - `job_positions`
  - `users` (mentor selection when converting to intern)
- Interview scheduling:
  - `candidates`
  - mail sending
  - Important: current FE does not persist `interviews` rows
- Intern management:
  - `interns`
  - `users`
  - `learning_paths`
  - `intern_progress`
  - `evaluations`
- Mentor learning path management:
  - `learning_paths`
  - `modules`
  - `module_contents`
  - `quizzes`
  - `quiz_questions`
- Intern dashboard / learning path / test:
  - `interns`
  - `learning_paths`
  - `modules`
  - `module_contents`
  - `intern_progress`
  - `tasks`
  - `quizzes`
  - `quiz_attempts`
- Mentor task management / intern task board:
  - `tasks`
  - `task_comments`
  - `interns`
  - `users`
- Mentor evaluation:
  - `evaluations`
  - `interns`
- Director approvals:
  - `approvals`
  - `recruitment_plans`
  - `job_positions`
- Admin user management / settings:
  - `users`

Legacy or partial screens:

- `onboarding` pages still exist in FE, but BE has no active onboarding module/table flow now
- `mentor_requests` pages still exist in FE, but BE has no active mentor request module/table flow now
- `PermissionManagement` is mock UI only
- `DashboardPage` is partially mock
- `reports` APIs exist in BE, but no active FE screen uses them

## 2. Verdict by table in your reduced schema

| Table | Verdict | Why |
| --- | --- | --- |
| `users` | Keep | Used by auth, settings, admin user management, mentor/intern assignment |
| `recruitment_plans` | Keep | Used by recruitment plan screen and director approval flow |
| `job_positions` | Keep | Used by public jobs, recruitment jobs, candidate applications |
| `candidates` | Keep | Used by public apply, CV list/detail, conversion to intern |
| `interviews` | Optional / can drop | Current FE interview screen does not create/read interview rows |
| `interns` | Keep | Core for training and recruitment intern management |
| `learning_paths` | Keep | Core for mentor learning path and intern learning screens |
| `modules` | Keep | Core for learning path structure |
| `module_contents` | Keep | Core for videos/files/materials |
| `intern_progress` | Keep | Used by intern dashboard, learning path, test flow |
| `tasks` | Keep | Core for mentor task management and intern task board |
| `task_comments` | Keep | Used for task discussion and submission attachments/links |
| `evaluations` | Keep | Used by mentor evaluation flow |
| `reports` | Can drop for current reduced scope | No routed FE screen uses reports now |
| `approvals` | Keep minimal subset | Current app only uses recruitment approval flow, not full generic approval model |

## 3. Column-level recommendations

### `users`

Keep:

- `id`
- `full_name`
- `email`
- `password_hash`
- `phone`
- `avatar_url`
- `status`
- `role`
- `created_at`
- `updated_at`

Used server-side only / optional:

- `last_login_at`
  - backend writes it on login
  - current admin list returns a mock value instead of the real column

Can drop:

- `email_verified`
- `email_verified_at`

### `recruitment_plans`

Keep:

- `id`
- `name`
- `batch`
- `department`
- `description`
- `start_date`
- `end_date`
- `status`
- `created_at`
- `updated_at`

Keep if you keep director approval flow:

- `approved_by`
- `approved_at`
- `rejection_reason`

Notes:

- planned positions are not stored as normalized rows in this table
- FE builds plan positions in the modal, but approval details actually live in `approvals.details`

### `job_positions`

Keep:

- `id`
- `title`
- `recruitment_plan_id`
- `department`
- `required_quantity`
- `description`
- `requirements`
- `benefits`
- `location`
- `salary_range`
- `posted_date`
- `deadline`
- `status`
- `created_at`
- `updated_at`

Optional:

- `code`
  - generated in BE
  - not shown in current FE

Review carefully:

- `filled_quantity`
  - current FE reads it
  - current BE does not really maintain it during candidate/intern flow
  - either implement real updates or remove it and derive counts another way

### `candidates`

Keep:

- `id`
- `full_name`
- `email`
- `phone`
- `location`
- `avatar_url`
- `education`
- `experience`
- `skills`
- `resume_url`
- `cover_letter`
- `applied_for_job_id`
- `applied_date`
- `status`
- `rejection_reason`
- `created_at`
- `updated_at`

Keep if you want link-back after conversion:

- `user_id`

Optional / weakly implemented:

- `match_score`
  - CV detail screen displays it
  - BE currently falls back to random score when value is null
  - keep only if you plan to compute it for real

### `interviews`

Current state:

- BE has full controller/service/entity
- FE `InterviewSchedule` screen only sends mail and patches candidate status
- FE does not call `/interviews` or `/interviews/batch`

If you keep the current FE as-is, you can drop the whole table:

- `interviews`

If you want to keep interview history, keep only the practical core:

- `candidate_id`
- `job_id`
- `interview_date`
- `interview_time`
- `format`
- `location`
- `interviewer_id`
- `status`

Likely removable in the current product:

- `duration_minutes`
- `result`
- `notes`
- `feedback`

### `interns`

Keep:

- `id`
- `user_id`
- `candidate_id`
- `mentor_id`
- `track`
- `department`
- `start_date`
- `end_date`
- `status`
- `created_at`
- `updated_at`

Optional:

- `code`
  - generated in BE
  - mostly used for search/fallback, not really shown in the current UI

Can drop:

- `current_stage`
  - current FE does not use it
  - current BE logic does not depend on it

Review carefully:

- `overall_progress`
  - FE reads it in some intern/evaluation views
  - real training progress already lives in `intern_progress`
  - current BE does not keep `interns.overall_progress` in sync with `intern_progress`
  - best choice is either:
    - remove it and derive from `intern_progress`
    - or keep it and implement synchronization

### `learning_paths`

Keep:

- `id`
- `track`
- `title`
- `description`
- `created_at`
- `updated_at`

Can drop:

- `is_active`
  - current FE does not filter/use it
  - current BE does not enforce it in public/intern flows

### `modules`

Keep:

- `id`
- `learning_path_id`
- `title`
- `description`
- `order_index`
- `created_at`
- `updated_at`

Optional / low-value in current code:

- `passing_score`
  - editable in mentor module modal
  - current training/test flow actually uses `quizzes.passing_score`, not module-level pass logic

Can drop:

- `status`
  - current FE computes module state from progress, not from DB column
- `is_required`
  - no active FE/BE logic depends on it now

### `module_contents`

Keep:

- `id`
- `module_id`
- `type`
- `title`
- `content_url`
- `metadata`
- `order_index`
- `created_at`
- `updated_at`

Metadata keys actually used:

- `assessmentFileUrl`
- `documentUrls`

Optional metadata key:

- `durationMinutes`
  - accepted by BE
  - not really rendered/used by current FE

### `intern_progress`

Keep:

- `id`
- `intern_id`
- `learning_path_id`
- `current_module_id`
- `modules_completed`
- `created_at`
- `updated_at`

Review carefully:

- `overall_progress`
  - FE reads it
  - BE initializes it but does not truly recalculate it when quizzes/modules are completed
  - if you want a simpler schema, drop it and derive progress from `modules_completed`

### `tasks`

Keep:

- `id`
- `title`
- `description`
- `intern_id`
- `mentor_id`
- `priority`
- `due_date`
- `status`
- `attachments`
- `revision_request`
- `created_at`
- `updated_at`

Optional:

- `code`
  - BE generates it
  - current FE task list displays `id`, not `code`

Can drop:

- `completed_at`
  - current FE/BE flow does not use it

### `task_comments`

Keep:

- `id`
- `task_id`
- `user_id`
- `comment`
- `attachments`
- `created_at`
- `updated_at`

No obvious removable columns here.

### `evaluations`

Core fields to keep for the active mentor evaluation screen:

- `id`
- `intern_id`
- `mentor_id`
- `type`
- `evaluation_date`
- `overall_score`
- `strengths`
- `weaknesses`
- `feedback`
- `status`
- `created_at`
- `updated_at`

Legacy / optional fields:

- `technical_score`
- `attitude_score`
- `teamwork_score`
- `progress_score`
- `decision`
- `decision_reason`

Why optional:

- current main screen `MentorEvaluation` mostly uses `overall_score`, `strengths`, `weaknesses`, `feedback`, `status`
- old pages `MentorEvalPhase1`, `MentorEvalPhase2`, `MentorEvalFinal` still exist as routes, but current navigation points to the unified `MentorEvaluation` screen

### `reports`

Current state:

- BE controller/service/entity exist
- no active FE route/page uses report APIs
- intern and mentor flows do not surface report management now

Recommendation:

- drop `reports` for the reduced scope

### `approvals`

Current state:

- current FE uses approvals only for recruitment plan approval
- candidate conversion does not go through approval anymore
- director screen reads a minimal subset plus `details`

Keep:

- `id`
- `type`
- `entity_id` or current code field `entityId`
- `name`
- `title`
- `department`
- `priority`
- `status`
- `notes`
- `details`
- `created_at`
- `updated_at`

Can drop in a recruitment-only approval model:

- `current_role`
- `proposed_role`
- `mentor`
- `score`
- `salary`
- `budget`
- `hr`

Important code note:

- current entity uses camelCase column names like `entityId`, `currentRole`, `proposedRole`
- if you change the physical schema to snake_case (`entity_id`, `current_role`, `proposed_role`), you must also update the entity decorators and any SQL migration

## 4. Tables missing from your reduced schema but still used by code

These are not in your proposed list, but the current code still needs them:

- `quizzes`
- `quiz_questions`
- `quiz_attempts`

If you remove these tables, these screens will break:

- `/training/intern/test`
- `/training/intern/learning-path`
- `/training/intern/dashboard`
- mentor learning path content/quiz flow

If you want to remove quiz tables, also remove or simplify those screens.

## 5. Tables from the larger old scope that can be removed now

Confirmed removable or already inactive:

- `mentor_requests`
- `onboarding`
- `onboarding_steps`
- `roles`
- `permissions`
- `role_permissions`
- `user_roles`
- `notifications`
- `email_logs`
- `file_uploads`
- `audit_logs`

Notes:

- FE still has `MentorRequestList` and `OnboardingList`, but current BE has no active module/table flow for them
- `PermissionManagement` is mock-only UI, so keeping role/permission tables only for that screen is not worth it in the reduced scope

## 6. Recommended reduced schema cut

If you want the safest reduced schema without breaking current real screens, keep:

- `users`
- `recruitment_plans`
- `job_positions`
- `candidates`
- `interns`
- `learning_paths`
- `modules`
- `module_contents`
- `intern_progress`
- `tasks`
- `task_comments`
- `evaluations`
- `approvals`
- `quizzes`
- `quiz_questions`
- `quiz_attempts`

Can remove immediately if you accept current reduced scope:

- `interviews`
- `reports`
- `mentor_requests`
- `onboarding`
- `onboarding_steps`
- role/permission tables
- old inactive system log/upload tables

## 7. Important implementation gaps found during audit

These are not schema blockers, but they matter when you shrink the DB:

- `InterviewSchedule` does not use the `interviews` table at all
- `job_positions.filled_quantity` is read in FE/BE, but current code does not really maintain it
- `candidates.match_score` is displayed, but current controller falls back to random values when DB value is empty
- `intern_progress.overall_progress` is read by FE, but current BE does not really recalculate it
- `interns.overall_progress` duplicates training progress and is easy to let drift out of sync
- `users.last_login_at` is updated in BE, but the admin list currently returns a mock last-login value

## 8. Practical next step

Best next action:

1. Keep the tables in section 6 "safest reduced schema cut"
2. Remove `interviews` and `reports` only if you accept the current FE behavior
3. Remove old larger-scope tables (`mentor_requests`, `onboarding`, role/permission tables, inactive log tables)
4. Clean the FE routes/pages that still reference removed scope so the UI matches the new DB

