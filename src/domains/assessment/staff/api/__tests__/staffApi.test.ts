import { beforeEach, describe, expect, it, vi } from 'vitest';

import api from '@/core/api/axios';

import {
  createExamRevision,
  createExamSession,
  listAdminAuditLogs,
  listExamBlueprints,
  listQuestionIssueReports,
  updateExamSession,
  updateQuestionIssueReport,
} from '../staffApi';

vi.mock('@/core/api/axios', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    patch: vi.fn(),
  },
}));

describe('staffApi FE-3 endpoints', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('lists question issue reports with query filters', async () => {
    vi.mocked(api.get).mockResolvedValueOnce({
      data: { count: 0, next: null, previous: null, results: [] },
    });

    await listQuestionIssueReports({
      report_status: 'OPEN',
      in_active_revision: true,
      page: 1,
      page_size: 10,
    });

    expect(api.get).toHaveBeenCalledWith('/questions/issues/', {
      params: {
        report_status: 'OPEN',
        in_active_revision: true,
        page: 1,
        page_size: 10,
      },
    });
  });

  it('patches question issue report with retire_version flag', async () => {
    vi.mocked(api.patch).mockResolvedValueOnce({
      data: { report: { id: 9, report_status: 'RESOLVED' }, version_retired: true, active_revision_usages: [] },
    });

    const result = await updateQuestionIssueReport(9, {
      report_status: 'RESOLVED',
      resolution_notes: 'Kunci dikoreksi di versi baru',
      retire_version: true,
    });

    expect(api.patch).toHaveBeenCalledWith('/questions/issues/9/', {
      report_status: 'RESOLVED',
      resolution_notes: 'Kunci dikoreksi di versi baru',
      retire_version: true,
    });
    expect(result.version_retired).toBe(true);
  });

  it('lists active exam blueprints and creates revision from blueprint_id', async () => {
    vi.mocked(api.get).mockResolvedValueOnce({
      data: { count: 1, next: null, previous: null, results: [{ id: 5, code: 'BP-SKD' }] },
    });
    vi.mocked(api.post).mockResolvedValueOnce({
      data: { id: 12, exam: 3, blueprint: 5, revision_number: 2, status: 'DRAFT', item_count: 10 },
    });

    const blueprints = await listExamBlueprints({ is_active: true });
    expect(api.get).toHaveBeenCalledWith('/exams/blueprints/', { params: { is_active: true } });
    expect(blueprints.results[0].id).toBe(5);

    const rev = await createExamRevision(3, { blueprint_id: 5, seed: 42 });
    expect(api.post).toHaveBeenCalledWith('/exams/3/revisions/', { blueprint_id: 5, seed: 42 });
    expect(rev.blueprint).toBe(5);
  });

  it('lists admin audit logs with filters', async () => {
    vi.mocked(api.get).mockResolvedValueOnce({
      data: { count: 1, next: null, previous: null, results: [{ id: 1, action: 'ORDER_REFUNDED' }] },
    });

    const res = await listAdminAuditLogs({
      action: 'ORDER_REFUNDED',
      target_type: 'Order',
      page: 1,
      page_size: 20,
    });

    expect(api.get).toHaveBeenCalledWith('/admin/audit-logs/', {
      params: {
        action: 'ORDER_REFUNDED',
        target_type: 'Order',
        page: 1,
        page_size: 20,
      },
    });
    expect(res.results[0].action).toBe('ORDER_REFUNDED');
  });

  it('creates and updates exam sessions', async () => {
    vi.mocked(api.post).mockResolvedValueOnce({
      data: { id: 21, exam: 4, code: 'GEL-1', title: 'Gelombang 1', session_status: 'OPEN', requires_token: true },
    });
    vi.mocked(api.patch).mockResolvedValueOnce({
      data: { id: 21, exam: 4, code: 'GEL-1', title: 'Gelombang 1', session_status: 'CLOSED', requires_token: true },
    });

    const created = await createExamSession(4, {
      code: 'GEL-1',
      title: 'Gelombang 1',
      access_token: 'TOKEN1',
      session_status: 'OPEN',
    });
    expect(api.post).toHaveBeenCalledWith('/exams/4/sessions/', {
      code: 'GEL-1',
      title: 'Gelombang 1',
      access_token: 'TOKEN1',
      session_status: 'OPEN',
    });
    expect(created.id).toBe(21);

    const updated = await updateExamSession(21, { session_status: 'CLOSED' });
    expect(api.patch).toHaveBeenCalledWith('/exams/sessions/21/', { session_status: 'CLOSED' });
    expect(updated.session_status).toBe('CLOSED');
  });
});
