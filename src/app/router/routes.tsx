import { createBrowserRouter, RouterProvider } from 'react-router-dom';

import DashboardPage from '@/app/pages/DashboardPage';
import ForgotPasswordPage from '@/app/pages/ForgotPasswordPage';
import LandingPage from '@/app/pages/LandingPage';
import LoginPage from '@/app/pages/LoginPage';
import PrivacyPolicyPage from '@/app/pages/PrivacyPolicyPage';
import ProductCatalogPage from '@/app/pages/ProductCatalogPage';
import ProfilePage from '@/app/pages/ProfilePage';
import RegisterPage from '@/app/pages/RegisterPage';
import ResetPasswordPage from '@/app/pages/ResetPasswordPage';
import VerifyEmailPage from '@/app/pages/VerifyEmailPage';
import { ProtectedRoute, RoleRoute } from '@/core/auth/AuthGuard';
import {
  AUTHOR_ROLES,
  INTERNAL_STAFF_ROLES,
  PARTICIPANT_ROLES,
} from '@/core/auth/auth.types';
import AttemptHistoryPage from '@/domains/assessment/attempt/pages/AttemptHistoryPage';
import AttemptResultPage from '@/domains/assessment/attempt/pages/AttemptResultPage';
import ExamAttemptPage from '@/domains/assessment/attempt/pages/ExamAttemptPage';
import ExamDetailPage from '@/domains/assessment/exam/pages/ExamDetailPage';
import ExamListPage from '@/domains/assessment/exam/pages/ExamListPage';
import AIGenerationPage from '@/domains/assessment/staff/pages/AIGenerationPage';
import ExamManagementPage from '@/domains/assessment/staff/pages/ExamManagementPage';
import QuestionReviewPage from '@/domains/assessment/staff/pages/QuestionReviewPage';
import AppLayout from '@/layouts/AppLayout';

const router = createBrowserRouter([
  {
    path: '/',
    element: <LandingPage />,
  },
  {
    path: '/packages',
    element: <ProductCatalogPage />,
  },
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    path: '/register',
    element: <RegisterPage />,
  },
  {
    path: '/forgot-password',
    element: <ForgotPasswordPage />,
  },
  {
    path: '/reset-password',
    element: <ResetPasswordPage />,
  },
  {
    path: '/verify-email',
    element: <VerifyEmailPage />,
  },
  {
    path: '/privacy',
    element: <PrivacyPolicyPage />,
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <AppLayout />,
        children: [
          {
            path: 'app',
            element: <DashboardPage />,
          },
          {
            path: 'profile',
            element: <ProfilePage />,
          },
          {
            path: 'exams',
            element: <ExamListPage />,
          },
          {
            path: 'exams/:id',
            element: <ExamDetailPage />,
          },
          {
            path: 'attempts/history',
            element: (
              <RoleRoute allowedRoles={PARTICIPANT_ROLES}>
                <AttemptHistoryPage />
              </RoleRoute>
            ),
          },
          {
            path: 'staff/ai-generation',
            element: (
              <RoleRoute allowedRoles={AUTHOR_ROLES}>
                <AIGenerationPage />
              </RoleRoute>
            ),
          },
          {
            path: 'staff/questions',
            element: (
              <RoleRoute allowedRoles={INTERNAL_STAFF_ROLES}>
                <QuestionReviewPage />
              </RoleRoute>
            ),
          },
          {
            path: 'staff/exams',
            element: (
              <RoleRoute allowedRoles={INTERNAL_STAFF_ROLES}>
                <ExamManagementPage />
              </RoleRoute>
            ),
          },
        ],
      },
      {
        path: '/attempts/:attemptId',
        element: (
          <RoleRoute allowedRoles={PARTICIPANT_ROLES}>
            <ExamAttemptPage />
          </RoleRoute>
        ),
      },
      {
        path: '/attempts/:attemptId/result',
        element: (
          <RoleRoute allowedRoles={PARTICIPANT_ROLES}>
            <AttemptResultPage />
          </RoleRoute>
        ),
      },
    ],
  },
]);

export function AppRouter() {
  return <RouterProvider router={router} />;
}
