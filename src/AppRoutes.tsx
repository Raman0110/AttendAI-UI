import { Routes, Route, Navigate, Outlet } from "react-router-dom";
import { ROUTES } from "@/constants/routes";
import Layout from "@/components/organism/Layout";
import ProtectedRoute from "@/components/organism/ProtectedRoute";
import LoginPage from "@/components/pages/Login/LoginPage";
import RegisterPage from "@/components/pages/Register/RegisterPage";
import DashboardPage from "@/components/pages/Dashboard/DashboardPage";
import AttendancePage from "@/components/pages/Attendance/AttendancePage";
import FaceEncodingPage from "@/components/pages/FaceEncoding/FaceEncodingPage";
import UsersPage from "@/components/pages/Admin/Users/UsersPage";
import RolesPage from "@/components/pages/Admin/Roles/RolesPage";
import ProgramsPage from "@/components/pages/Admin/Programs/ProgramsPage";
import SemestersPage from "@/components/pages/Admin/Semesters/SemestersPage";
import ModulesPage from "@/components/pages/Admin/Modules/ModulesPage";
import PermissionsPage from "@/components/pages/Admin/Permissions/PermissionsPage";

const AdminGuard = () => (
  <ProtectedRoute requireAdmin>
    <Outlet />
  </ProtectedRoute>
);

const AppRoutes = () => (
  <Routes>
    <Route path={ROUTES.LOGIN} element={<LoginPage />} />
    <Route path={ROUTES.REGISTER} element={<RegisterPage />} />

    <Route
      element={
        <ProtectedRoute>
          <Layout />
        </ProtectedRoute>
      }
    >
      <Route path={ROUTES.DASHBOARD} element={<DashboardPage />} />
      <Route path={ROUTES.ATTENDANCE} element={<ProtectedRoute requireRole={["teacher"]}><AttendancePage /></ProtectedRoute>} />
      <Route path={ROUTES.FACE_ENCODING} element={<FaceEncodingPage />} />

      <Route element={<AdminGuard />}>
        <Route path={ROUTES.ADMIN.USERS} element={<UsersPage />} />
        <Route path={ROUTES.ADMIN.ROLES} element={<RolesPage />} />
        <Route path={ROUTES.ADMIN.PROGRAMS} element={<ProgramsPage />} />
        <Route path={ROUTES.ADMIN.SEMESTERS} element={<SemestersPage />} />
        <Route path={ROUTES.ADMIN.MODULES} element={<ModulesPage />} />
        <Route path={ROUTES.ADMIN.PERMISSIONS} element={<PermissionsPage />} />
      </Route>
    </Route>

    <Route path="/" element={<Navigate to={ROUTES.DASHBOARD} replace />} />
    <Route path="*" element={<Navigate to={ROUTES.DASHBOARD} replace />} />
  </Routes>
);

export default AppRoutes;
