import { create } from 'zustand';

const ACTIVE_ORG_STORAGE_KEY = 'giras_active_org_id';

function readInitialOrgId(): number | null {
  try {
    const raw = window.localStorage.getItem(ACTIVE_ORG_STORAGE_KEY);
    if (!raw) return null;
    const parsed = Number(raw);
    return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
  } catch {
    return null;
  }
}

function persistOrgId(orgId: number | null) {
  try {
    if (orgId === null) {
      window.localStorage.removeItem(ACTIVE_ORG_STORAGE_KEY);
    } else {
      window.localStorage.setItem(ACTIVE_ORG_STORAGE_KEY, String(orgId));
    }
  } catch {
    // Ignore storage errors in restricted environments
  }
}

interface OrgContextState {
  activeOrgId: number | null;
  setActiveOrgId: (orgId: number | null) => void;
  clearOrgContext: () => void;
}

export const useOrgContextStore = create<OrgContextState>((set) => ({
  activeOrgId: readInitialOrgId(),

  setActiveOrgId: (orgId) => {
    const normalized = orgId && Number.isInteger(orgId) && orgId > 0 ? orgId : null;
    persistOrgId(normalized);
    set({ activeOrgId: normalized });
  },

  clearOrgContext: () => {
    persistOrgId(null);
    set({ activeOrgId: null });
  },
}));
