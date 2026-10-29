import { createBrowserRouter, RouterProvider } from "react-router-dom";
import LandingPage from "@/app/pages/LandingPage";
import ProductCatalogPage from "@/app/pages/ProductCatalogPage";
import LoginPage from "@/app/pages/LoginPage";
import RegisterPage from "@/app/pages/RegisterPage";
import AppLayout from "@/layouts/AppLayout";
import ExamListPage from "@/domains/assessment/exam/pages/ExamListPage";
import ExamDetailPage from "@/domains/assessment/exam/pages/ExamDetailPage";
import ExamAttemptPage from "@/domains/assessment/attempt/pages/ExamAttemptPage";

const router = createBrowserRouter([
  {
    path: "/",
    element: <LandingPage />,
  },
  {
    path: "/packages",
    element: <ProductCatalogPage />,
  },
  {
    path: "/login",
    element: <LoginPage />,
  },
  {
    path: "/register",
    element: <RegisterPage />,
  },
  {
    element: <AppLayout />,
    children: [
      {
        path: "app",
        element: <div>Dashboard Giras</div>,
      },
      {
        path: "exams",
        element: <ExamListPage />,
      },
      {
        path: "exams/:id",
        element: <ExamDetailPage />,
      },

    ],
  },
  {
    path: "/attempts/:attemptId",
    element: <ExamAttemptPage />,
  },
]);

export function AppRouter() {
  return <RouterProvider router={router} />;
}
