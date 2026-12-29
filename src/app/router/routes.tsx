import { lazy, Suspense, type ReactElement } from 'react';

import { Box, CircularProgress, Typography } from '@mui/material';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';

import { ProtectedRoute, RoleRoute } from '@/core/auth/AuthGuard';
import {
  ADMIN_ROLES,
  AUTHOR_ROLES,
  INTERNAL_STAFF_ROLES,
  PARTICIPANT_ROLES,
} from '@/core/auth/auth.types';

const AppLayout = lazy(() => import('@/layouts/AppLayout'));
const PublicLayout = lazy(() => import('@/layouts/PublicLayout'));
const LandingPage = lazy(() => import('@/app/pages/LandingPage'));
const FeaturesPage = lazy(() => import('@/app/pages/FeaturesPage'));
const CategoriesPage = lazy(() => import('@/app/pages/CategoriesPage'));
const SolutionsPage = lazy(() => import('@/app/pages/SolutionsPage'));
const NotFoundPage = lazy(() => import('@/app/pages/NotFoundPage'));
const ProductCatalogPage = lazy(() => import('@/app/pages/ProductCatalogPage'));
const LoginPage = lazy(() => import('@/app/pages/LoginPage'));
const RegisterPage = lazy(() => import('@/app/pages/RegisterPage'));
const ForgotPasswordPage = lazy(() => import('@/app/pages/ForgotPasswordPage'));
const ResetPasswordPage = lazy(() => import('@/app/pages/ResetPasswordPage'));
const VerifyEmailPage = lazy(() => import('@/app/pages/VerifyEmailPage'));
const PrivacyPolicyPage = lazy(() => import('@/app/pages/PrivacyPolicyPage'));
const DashboardPage = lazy(() => import('@/app/pages/DashboardPage'));
const ProfilePage = lazy(() => import('@/app/pages/ProfilePage'));
const ExamListPage = lazy(() => import('@/domains/assessment/exam/pages/ExamListPage'));
const ExamDetailPage = lazy(() => import('@/domains/assessment/exam/pages/ExamDetailPage'));
const AttemptHistoryPage = lazy(
  () => import('@/domains/assessment/attempt/pages/AttemptHistoryPage'),
);
const ExamAttemptPage = lazy(() => import('@/domains/assessment/attempt/pages/ExamAttemptPage'));
const AttemptResultPage = lazy(
  () => import('@/domains/assessment/attempt/pages/AttemptResultPage'),
);
const AIGenerationPage = lazy(() => import('@/domains/assessment/staff/pages/AIGenerationPage'));
const QuestionReviewPage = lazy(
  () => import('@/domains/assessment/staff/pages/QuestionReviewPage'),
);
const ExamManagementPage = lazy(
  () => import('@/domains/assessment/staff/pages/ExamManagementPage'),
);
const AdminAuditLogPage = lazy(
  () => import('@/domains/assessment/staff/pages/AdminAuditLogPage'),
);
const OrdersPage = lazy(() => import('@/domains/billing/pages/OrdersPage'));
const AdminOrdersPage = lazy(() => import('@/domains/billing/pages/AdminOrdersPage'));
const AdminBillingOpsPage = lazy(() => import('@/domains/billing/pages/AdminBillingOpsPage'));
const OrgManagementPage = lazy(() => import('@/domains/organization/pages/OrgManagementPage'));
const OrgSubscriptionPage = lazy(() => import('@/domains/organization/pages/OrgSubscriptionPage'));
const OrgQuestionBankPage = lazy(() => import('@/domains/organization/pages/OrgQuestionBankPage'));
const OrgExamsPage = lazy(() => import('@/domains/organization/pages/OrgExamsPage'));
const OrgMySessionsPage = lazy(() => import('@/domains/organization/pages/OrgMySessionsPage'));
const OrgProctorMonitorPage = lazy(
  () => import('@/domains/organization/pages/OrgProctorMonitorPage'),
);
const OrgGradingQueuePage = lazy(
  () => import('@/domains/organization/pages/OrgGradingQueuePage'),
);
const OrgReportsPage = lazy(() => import('@/domains/organization/pages/OrgReportsPage'));
const AdminOrganizationsPage = lazy(
  () => import('@/domains/organization/pages/AdminOrganizationsPage'),
);
const OrgRecruitmentPage = lazy(
  () => import('@/domains/corporate/pages/OrgRecruitmentPage'),
);
const ReadinessPortalPage = lazy(
  () => import('@/domains/readiness/pages/ReadinessPortalPage'),
);
const PublicInvitationPage = lazy(
  () => import('@/domains/corporate/pages/PublicInvitationPage'),
);
const OrgTrainingPage = lazy(() => import('@/domains/training/pages/OrgTrainingPage'));
const OrgMyTrainingsPage = lazy(() => import('@/domains/training/pages/OrgMyTrainingsPage'));
const PublicCertificateVerifyPage = lazy(
  () => import('@/domains/training/pages/PublicCertificateVerifyPage'),
);

function RouteFallback() {
  return (
    <Box
      sx={{
        minHeight: '60vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 1.5,
      }}
    >
      <CircularProgress size={32} />
      <Typography variant="body2" color="text.secondary">
        Memuat halaman...
      </Typography>
    </Box>
  );
}

function withSuspense(element: ReactElement): ReactElement {
  return <Suspense fallback={<RouteFallback />}>{element}</Suspense>;
}

const router = createBrowserRouter([
  {
    element: withSuspense(<PublicLayout />),
    children: [
      {
        path: '/',
        element: withSuspense(<LandingPage />),
      },
      {
        path: '/packages',
        element: withSuspense(<ProductCatalogPage />),
      },
      {
        path: '/fitur',
        element: withSuspense(<FeaturesPage />),
      },
      {
        path: '/kategori',
        element: withSuspense(<CategoriesPage />),
      },
      {
        path: '/solusi',
        element: withSuspense(<SolutionsPage />),
      },
      {
        path: '/login',
        element: withSuspense(<LoginPage />),
      },
      {
        path: '/register',
        element: withSuspense(<RegisterPage />),
      },
      {
        path: '/forgot-password',
        element: withSuspense(<ForgotPasswordPage />),
      },
      {
        path: '/reset-password',
        element: withSuspense(<ResetPasswordPage />),
      },
      {
        path: '/verify-email',
        element: withSuspense(<VerifyEmailPage />),
      },
      {
        path: '/privacy',
        element: withSuspense(<PrivacyPolicyPage />),
      },
      {
        path: '/verify-certificate/:code',
        element: withSuspense(<PublicCertificateVerifyPage />),
      },
    ],
  },
  {
    path: '/invite/:token',
    element: withSuspense(<PublicInvitationPage />),
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: withSuspense(<AppLayout />),
        children: [
          {
            path: 'app',
            element: withSuspense(<DashboardPage />),
          },
          {
            path: 'profile',
            element: withSuspense(<ProfilePage />),
          },
          {
            path: 'orders',
            element: withSuspense(<OrdersPage />),
          },
          {
            path: 'exams',
            element: withSuspense(<ExamListPage />),
          },
          {
            path: 'exams/:id',
            element: withSuspense(<ExamDetailPage />),
          },
          {
            path: 'attempts/history',
            element: withSuspense(
              <RoleRoute allowedRoles={PARTICIPANT_ROLES}>
                <AttemptHistoryPage />
              </RoleRoute>,
            ),
          },
          {
            path: 'readiness',
            element: withSuspense(
              <RoleRoute allowedRoles={PARTICIPANT_ROLES}>
                <ReadinessPortalPage />
              </RoleRoute>,
            ),
          },
          {
            path: 'staff/ai-generation',
            element: withSuspense(
              <RoleRoute allowedRoles={AUTHOR_ROLES}>
                <AIGenerationPage />
              </RoleRoute>,
            ),
          },
          {
            path: 'staff/questions',
            element: withSuspense(
              <RoleRoute allowedRoles={INTERNAL_STAFF_ROLES}>
                <QuestionReviewPage />
              </RoleRoute>,
            ),
          },
          {
            path: 'staff/exams',
            element: withSuspense(
              <RoleRoute allowedRoles={INTERNAL_STAFF_ROLES}>
                <ExamManagementPage />
              </RoleRoute>,
            ),
          },
          {
            path: 'staff/orders',
            element: withSuspense(
              <RoleRoute allowedRoles={ADMIN_ROLES}>
                <AdminOrdersPage />
              </RoleRoute>,
            ),
          },
          {
            path: 'staff/billing',
            element: withSuspense(
              <RoleRoute allowedRoles={ADMIN_ROLES}>
                <AdminBillingOpsPage />
              </RoleRoute>,
            ),
          },
          {
            path: 'staff/organizations',
            element: withSuspense(
              <RoleRoute allowedRoles={ADMIN_ROLES}>
                <AdminOrganizationsPage />
              </RoleRoute>,
            ),
          },
          {
            path: 'org/:orgId/manage',
            element: withSuspense(<OrgManagementPage />),
          },
          {
            path: 'org/:orgId/subscription',
            element: withSuspense(<OrgSubscriptionPage />),
          },
          {
            path: 'org/:orgId/questions',
            element: withSuspense(<OrgQuestionBankPage />),
          },
          {
            path: 'org/:orgId/exams',
            element: withSuspense(<OrgExamsPage />),
          },
          {
            path: 'org/:orgId/my-sessions',
            element: withSuspense(<OrgMySessionsPage />),
          },
          {
            path: 'org/:orgId/sessions/:sessionId/monitor',
            element: withSuspense(<OrgProctorMonitorPage />),
          },
          {
            path: 'org/:orgId/grading',
            element: withSuspense(<OrgGradingQueuePage />),
          },
          {
            path: 'org/:orgId/reports',
            element: withSuspense(<OrgReportsPage />),
          },
          {
            path: 'org/:orgId/recruitment',
            element: withSuspense(<OrgRecruitmentPage />),
          },
          {
            path: 'org/:orgId/training',
            element: withSuspense(<OrgTrainingPage />),
          },
          {
            path: 'org/:orgId/my-trainings',
            element: withSuspense(<OrgMyTrainingsPage />),
          },
          {
            path: 'staff/audit-logs',
            element: withSuspense(
              <RoleRoute allowedRoles={ADMIN_ROLES}>
                <AdminAuditLogPage />
              </RoleRoute>,
            ),
          },
        ],
      },
      {
        path: '/attempts/:attemptId',
        element: withSuspense(
          <RoleRoute allowedRoles={PARTICIPANT_ROLES}>
            <ExamAttemptPage />
          </RoleRoute>,
        ),
      },
      {
        path: '/attempts/:attemptId/result',
        element: withSuspense(
          <RoleRoute allowedRoles={PARTICIPANT_ROLES}>
            <AttemptResultPage />
          </RoleRoute>,
        ),
      },
    ],
  },
  {
    path: '*',
    element: withSuspense(<NotFoundPage />),
  },
]);

export function AppRouter() {
  return <RouterProvider router={router} />;
}
