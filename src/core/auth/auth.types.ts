export type RoleName = 'Participant' | 'Author' | 'Reviewer' | 'Admin';

export interface UserProfile {
  id: number;
  username: string;
  email: string;
  is_superuser: boolean;
  roles: RoleName[];
}

export interface TokenPair {
  access: string;
  refresh: string;
}

export const INTERNAL_STAFF_ROLES: RoleName[] = ['Author', 'Reviewer', 'Admin'];
export const AUTHOR_ROLES: RoleName[] = ['Author', 'Admin'];
export const REVIEWER_ROLES: RoleName[] = ['Reviewer', 'Admin'];
export const ADMIN_ROLES: RoleName[] = ['Admin'];
export const PARTICIPANT_ROLES: RoleName[] = ['Participant', 'Admin'];
