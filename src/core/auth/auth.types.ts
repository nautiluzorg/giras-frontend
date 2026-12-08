export type RoleName = 'Participant' | 'Author' | 'Reviewer' | 'Admin';

export type TargetAssessment =
  | 'CPNS'
  | 'UTBK'
  | 'KEDINASAN'
  | 'SD'
  | 'SMP'
  | 'SMA'
  | 'GENERAL';

export interface ParticipantProfileData {
  full_name: string;
  phone_number: string;
  target_assessment: TargetAssessment;
  province: string;
  city: string;
  institution_name: string;
  email_verified: boolean;
  email_verified_at: string | null;
  privacy_consent_accepted_at: string | null;
  privacy_policy_version: string;
}

export interface UserProfile {
  id: number;
  username: string;
  email: string;
  is_superuser: boolean;
  roles: RoleName[];
  profile?: ParticipantProfileData;
}

export interface TokenPair {
  access: string;
  refresh: string;
}

export interface RegisterPayload {
  full_name: string;
  email: string;
  username?: string;
  password: string;
  phone_number?: string;
  target_assessment?: TargetAssessment;
  province?: string;
  city?: string;
  institution_name?: string;
  privacy_consent: boolean;
}

export interface RegisterResponse extends TokenPair {
  user: UserProfile;
  detail: string;
}

export const INTERNAL_STAFF_ROLES: RoleName[] = ['Author', 'Reviewer', 'Admin'];
export const AUTHOR_ROLES: RoleName[] = ['Author', 'Admin'];
export const REVIEWER_ROLES: RoleName[] = ['Reviewer', 'Admin'];
export const ADMIN_ROLES: RoleName[] = ['Admin'];
export const PARTICIPANT_ROLES: RoleName[] = ['Participant', 'Admin'];
