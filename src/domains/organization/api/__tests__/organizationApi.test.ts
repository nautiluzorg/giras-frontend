import { beforeEach, describe, expect, it, vi } from 'vitest';

import api from '@/core/api/axios';

import {
  addOrgClassMembers,
  addOrgMember,
  bulkImportOrgMembers,
  createAdminOrgSubscription,
  createOrgExamSession,
  extendOrgAttemptTime,
  forceSubmitOrgAttempt,
  getOrgAcademicReport,
  getOrgSessionMonitor,
  getOrgStudentReport,
  getOrgSubscriptionStatus,
  gradeOrgAttemptResponse,
  listMyOrgSessions,
  listOrganizations,
  listOrgGradingQueue,
  listOrgQuestions,
  listOrgRanking,
  removeOrgClassMember,
} from '../organizationApi';

vi.mock('@/core/api/axios', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    patch: vi.fn(),
    delete: vi.fn(),
  },
}));

describe('organizationApi', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('lists organizations with pagination and filter params', async () => {
    vi.mocked(api.get).mockResolvedValueOnce({
      data: { count: 1, page: 1, page_size: 20, total_pages: 1, next: null, previous: null, results: [] },
    });

    await listOrganizations({ page: 2, page_size: 10, search: 'SMAN', org_type: 'SCHOOL', is_active: true });

    expect(api.get).toHaveBeenCalledWith('/organizations/', {
      params: {
        page: 2,
        page_size: 10,
        search: 'SMAN',
        org_type: 'SCHOOL',
        is_active: true,
      },
    });
  });

  it('uploads CSV bulk import using multipart FormData with dry_run and default class', async () => {
    vi.mocked(api.post).mockResolvedValueOnce({
      data: {
        total_rows: 2,
        valid_rows: 2,
        created_users_count: 1,
        linked_existing_count: 1,
        enrolled_class_count: 2,
        failed_count: 0,
        dry_run: true,
        created_accounts: [],
        errors: [],
      },
    });

    const csvFile = new File(['username,full_name\ns1,Siswa 1'], 'siswa.csv', { type: 'text/csv' });
    const result = await bulkImportOrgMembers(7, csvFile, {
      default_role: 'STUDENT',
      default_class_group_id: 15,
      dry_run: true,
    });

    expect(api.post).toHaveBeenCalledTimes(1);
    const [url, body, config] = vi.mocked(api.post).mock.calls[0];
    expect(url).toBe('/organizations/7/members/import/');
    expect(body).toBeInstanceOf(FormData);
    const form = body as FormData;
    expect(form.get('default_role')).toBe('STUDENT');
    expect(form.get('default_class_group_id')).toBe('15');
    expect(form.get('dry_run')).toBe('true');
    expect(config).toEqual({ headers: { 'Content-Type': 'multipart/form-data' } });
    expect(result.valid_rows).toBe(2);
  });

  it('supports adding org members, managing class members, and B2B subscriptions', async () => {
    vi.mocked(api.post).mockResolvedValueOnce({ data: { id: 10 } });
    await addOrgMember(7, { email: 'siswa@school.id', role: 'STUDENT', member_code: 'NIS001' });
    expect(api.post).toHaveBeenCalledWith('/organizations/7/members/', {
      email: 'siswa@school.id',
      role: 'STUDENT',
      member_code: 'NIS001',
    });

    vi.mocked(api.post).mockResolvedValueOnce({ data: [] });
    await addOrgClassMembers(7, 15, [10, 11]);
    expect(api.post).toHaveBeenCalledWith('/organizations/7/classes/15/members/', {
      member_ids: [10, 11],
    });

    vi.mocked(api.delete).mockResolvedValueOnce({ data: undefined });
    await removeOrgClassMember(7, 15, 10);
    expect(api.delete).toHaveBeenCalledWith('/organizations/7/classes/15/members/10/');

    vi.mocked(api.get).mockResolvedValueOnce({ data: { active_subscription: null, quota_status: {}, history: [] } });
    await getOrgSubscriptionStatus(7);
    expect(api.get).toHaveBeenCalledWith('/organizations/7/subscription/');

    vi.mocked(api.post).mockResolvedValueOnce({ data: { id: 99 } });
    await createAdminOrgSubscription({
      organization: 7,
      plan: 3,
      status: 'ACTIVE',
      seat_limit_override: 500,
    });
    expect(api.post).toHaveBeenCalledWith('/billing/admin/org-subscriptions/', {
      organization: 7,
      plan: 3,
      status: 'ACTIVE',
      seat_limit_override: 500,
    });
  });

  it('supports org question bank include_platform, sessions, my-sessions, monitor, and proctor actions', async () => {
    vi.mocked(api.get).mockResolvedValueOnce({ data: { count: 0, results: [] } });
    await listOrgQuestions(7, { include_platform: true, workflow_status: 'PUBLISHED', search: 'aljabar' });
    expect(api.get).toHaveBeenCalledWith('/organizations/7/questions/', {
      params: {
        include_platform: 'true',
        workflow_status: 'PUBLISHED',
        search: 'aljabar',
      },
    });

    vi.mocked(api.post).mockResolvedValueOnce({ data: { id: 33 } });
    await createOrgExamSession(7, 12, {
      code: 'SUSULAN-1',
      title: 'Sesi Susulan',
      session_type: 'MAKEUP',
      starts_at: '2026-12-12T08:00:00Z',
      ends_at: '2026-12-12T10:00:00Z',
      eligible_users: [101],
    });
    expect(api.post).toHaveBeenCalledWith('/organizations/7/exams/12/sessions/', {
      code: 'SUSULAN-1',
      title: 'Sesi Susulan',
      session_type: 'MAKEUP',
      starts_at: '2026-12-12T08:00:00Z',
      ends_at: '2026-12-12T10:00:00Z',
      eligible_users: [101],
    });

    vi.mocked(api.get).mockResolvedValueOnce({ data: { count: 0, results: [] } });
    await listMyOrgSessions(7, { page: 1, page_size: 12 });
    expect(api.get).toHaveBeenCalledWith('/organizations/7/my-sessions/', {
      params: { page: 1, page_size: 12 },
    });

    vi.mocked(api.get).mockResolvedValueOnce({ data: { summary: {}, participants: [] } });
    await getOrgSessionMonitor(7, 33, { monitor_status: 'IN_PROGRESS', class_group_id: 5 });
    expect(api.get).toHaveBeenCalledWith('/organizations/7/sessions/33/monitor/', {
      params: { monitor_status: 'IN_PROGRESS', class_group_id: 5 },
    });

    vi.mocked(api.post).mockResolvedValueOnce({ data: { id: 501, extra_time_minutes: 15 } });
    await extendOrgAttemptTime(7, 501, {
      minutes: 15,
      reason: 'Gangguan jaringan lab',
      allow_reopen_expired: true,
    });
    expect(api.post).toHaveBeenCalledWith('/organizations/7/attempts/501/extend-time/', {
      minutes: 15,
      reason: 'Gangguan jaringan lab',
      allow_reopen_expired: true,
    });

    vi.mocked(api.post).mockResolvedValueOnce({ data: { attempt: { id: 501 }, score: {} } });
    await forceSubmitOrgAttempt(7, 501, { reason: 'Peserta meninggalkan ruang ujian' });
    expect(api.post).toHaveBeenCalledWith('/organizations/7/attempts/501/force-submit/', {
      reason: 'Peserta meninggalkan ruang ujian',
    });
  });

  it('supports grading queue, manual grading, academic overview, internal ranking, and student report', async () => {
    vi.mocked(api.get).mockResolvedValueOnce({
      data: {
        count: 1,
        results: [],
        summary: { total_count: 1, pending_count: 1, graded_count: 0 },
      },
    });
    await listOrgGradingQueue(7, {
      exam_id: 12,
      graded_filter: 'PENDING',
      manual_only: true,
      page: 1,
      page_size: 20,
    });
    expect(api.get).toHaveBeenCalledWith('/organizations/7/grading-queue/', {
      params: {
        exam_id: 12,
        graded_filter: 'PENDING',
        manual_only: 'true',
        page: 1,
        page_size: 20,
      },
    });

    vi.mocked(api.post).mockResolvedValueOnce({
      data: { response: { id: 901 }, score: { percentage: '85.000' } },
    });
    await gradeOrgAttemptResponse(7, 501, 901, {
      score: 4,
      is_correct: true,
      grading_notes: 'Argumentasi sangat baik',
    });
    expect(api.post).toHaveBeenCalledWith('/organizations/7/attempts/501/responses/901/grade/', {
      score: 4,
      is_correct: true,
      grading_notes: 'Argumentasi sangat baik',
    });

    vi.mocked(api.get).mockResolvedValueOnce({ data: { overview: {}, by_class_group: [] } });
    await getOrgAcademicReport(7, { exam_id: 12, branch_id: 2 });
    expect(api.get).toHaveBeenCalledWith('/organizations/7/reports/overview/', {
      params: { exam_id: 12, branch_id: 2 },
    });

    vi.mocked(api.get).mockResolvedValueOnce({ data: { count: 0, results: [] } });
    await listOrgRanking(7, { session_id: 33, class_group_id: 5, page: 1, page_size: 20 });
    expect(api.get).toHaveBeenCalledWith('/organizations/7/reports/ranking/', {
      params: { session_id: 33, class_group_id: 5, page: 1, page_size: 20 },
    });

    vi.mocked(api.get).mockResolvedValueOnce({ data: { student_user_id: 101, history: [] } });
    await getOrgStudentReport(7, 101, { exam_id: 12 });
    expect(api.get).toHaveBeenCalledWith('/organizations/7/reports/students/101/', {
      params: { exam_id: 12 },
    });
  });
});
