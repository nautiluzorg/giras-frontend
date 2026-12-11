import { useQuery } from '@tanstack/react-query';

import { useAuthStore } from '@/core/auth/authStore';

import { getOrganization, listOrganizations } from '../api/organizationApi';
import { useOrgContextStore } from '../stores/orgContextStore';
import type { OrganizationRecord } from '../types/organization.types';

export function useMyOrganizations() {
  const user = useAuthStore((state) => state.user);

  return useQuery({
    queryKey: ['my-organizations', user?.id ?? 'anon'],
    queryFn: () => listOrganizations({ page: 1, page_size: 100 }),
    enabled: Boolean(user),
    staleTime: 60_000,
  });
}

export function useOrganizationDetail(orgId: number | null) {
  return useQuery({
    queryKey: ['organization-detail', orgId],
    queryFn: () => getOrganization(orgId as number),
    enabled: Boolean(orgId && orgId > 0),
    staleTime: 30_000,
  });
}

export function useActiveOrganization(): {
  organizations: OrganizationRecord[];
  activeOrg: OrganizationRecord | null;
  activeOrgId: number | null;
  setActiveOrgId: (orgId: number | null) => void;
  isLoading: boolean;
} {
  const activeOrgId = useOrgContextStore((state) => state.activeOrgId);
  const setActiveOrgId = useOrgContextStore((state) => state.setActiveOrgId);
  const query = useMyOrganizations();
  const organizations = query.data?.results ?? [];

  const activeOrg =
    activeOrgId !== null
      ? organizations.find((org) => org.id === activeOrgId) ?? null
      : null;

  return {
    organizations,
    activeOrg,
    activeOrgId: activeOrg ? activeOrg.id : null,
    setActiveOrgId,
    isLoading: query.isLoading,
  };
}
