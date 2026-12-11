import { beforeEach, describe, expect, it } from 'vitest';

import { useOrgContextStore } from '../orgContextStore';
import {
  getOrgRoleLabel,
  hasOrgRole,
  ORG_ADMIN_ROLES,
  ORG_STAFF_ROLES,
  ORG_TEACHING_ROLES,
} from '../../types/organization.types';

describe('orgContextStore & organization RBAC helpers', () => {
  beforeEach(() => {
    window.localStorage.clear();
    useOrgContextStore.getState().clearOrgContext();
  });

  it('persists activeOrgId to localStorage and clears cleanly', () => {
    expect(useOrgContextStore.getState().activeOrgId).toBeNull();

    useOrgContextStore.getState().setActiveOrgId(42);
    expect(useOrgContextStore.getState().activeOrgId).toBe(42);
    expect(window.localStorage.getItem('giras_active_org_id')).toBe('42');

    useOrgContextStore.getState().clearOrgContext();
    expect(useOrgContextStore.getState().activeOrgId).toBeNull();
    expect(window.localStorage.getItem('giras_active_org_id')).toBeNull();
  });

  it('normalizes invalid org ids to null', () => {
    useOrgContextStore.getState().setActiveOrgId(0);
    expect(useOrgContextStore.getState().activeOrgId).toBeNull();

    useOrgContextStore.getState().setActiveOrgId(-5);
    expect(useOrgContextStore.getState().activeOrgId).toBeNull();
  });

  it('evaluates org roles and platform admin override accurately', () => {
    expect(hasOrgRole('ORG_ADMIN', ORG_ADMIN_ROLES)).toBe(true);
    expect(hasOrgRole('TEACHER', ORG_ADMIN_ROLES)).toBe(false);
    expect(hasOrgRole('TEACHER', ORG_TEACHING_ROLES)).toBe(true);
    expect(hasOrgRole('PROCTOR', ORG_STAFF_ROLES)).toBe(true);
    expect(hasOrgRole('STUDENT', ORG_STAFF_ROLES)).toBe(false);
    expect(hasOrgRole(null, ORG_ADMIN_ROLES, true)).toBe(true);

    expect(getOrgRoleLabel('ORG_ADMIN')).toBe('Admin Institusi');
    expect(getOrgRoleLabel(null)).toBe('Admin Platform');
  });
});
