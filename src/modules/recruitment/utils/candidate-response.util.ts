import { Candidate } from '../entities/candidate.entity';

export function stripDeprecatedCandidateFields<T extends Record<string, unknown>>(candidate: T): Omit<T, 'education' | 'coverLetter'> {
  const { education, coverLetter, ...rest } = candidate;
  return rest;
}

export function getCandidateAvatarSource(candidate?: Partial<Candidate> | null): string | null | undefined {
  if (!candidate) {
    return null;
  }

  return candidate.avatarUrl;
}
