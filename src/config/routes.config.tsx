import { lazy } from 'react';
import {
  LayoutDashboard, CalendarCheck, Camera, History,
  Users, Shield, BookOpen, GraduationCap, Puzzle, Key, BookText, Mail, FileText, Send,
} from 'lucide-react';
import type { RouteDefinition } from '@/types/route.types';

const LoginPage = lazy(() => import('@/components/pages/Login/LoginPage'));
const RegisterPage = lazy(() => import('@/components/pages/Register/RegisterPage'));
const DashboardPage = lazy(() => import('@/components/pages/Dashboard/DashboardPage'));
const AttendancePage = lazy(() => import('@/components/pages/Attendance/AttendancePage'));
const AttendanceHistoryPage = lazy(() => import('@/components/pages/Attendance/AttendanceHistoryPage'));
const FaceEncodingPage = lazy(() => import('@/components/pages/FaceEncoding/FaceEncodingPage'));
const UsersPage = lazy(() => import('@/components/pages/Admin/Users/UsersPage'));
const RolesPage = lazy(() => import('@/components/pages/Admin/Roles/RolesPage'));
const ProgramsPage = lazy(() => import('@/components/pages/Admin/Programs/ProgramsPage'));
const SemestersPage = lazy(() => import('@/components/pages/Admin/Semesters/SemestersPage'));
const SubjectsPage = lazy(() => import('@/components/pages/Admin/Subjects/SubjectsPage'));
const ModulesPage = lazy(() => import('@/components/pages/Admin/Modules/ModulesPage'));
const PermissionsPage = lazy(() => import('@/components/pages/Admin/Permissions/PermissionsPage'));
const EmailSettingsPage = lazy(() => import('@/components/pages/Admin/EmailSettings/EmailSettingsPage'));
const EmailTemplatesPage = lazy(() => import('@/components/pages/Admin/EmailTemplates/EmailTemplatesPage'));
const NoticePage = lazy(() => import('@/components/pages/Notice/NoticePage'));
const ChangePasswordPage = lazy(() => import('@/components/pages/Account/ChangePasswordPage'));

export const publicRoutes: RouteDefinition[] = [
  {
    path: 'login',
    element: LoginPage,
    meta: { hideInMenu: true, auth: false },
  },
  {
    path: 'register',
    element: RegisterPage,
    meta: { hideInMenu: true, auth: false },
  },
];

export const protectedRoutes: RouteDefinition[] = [
  {
    path: 'dashboard',
    element: DashboardPage,
    meta: { label: 'Dashboard', icon: <LayoutDashboard size={18} /> },
  },
  {
    path: 'attendance',
    element: AttendancePage,
    meta: { label: 'Attendance', icon: <CalendarCheck size={18} />, roles: ['teacher'] },
  },
  {
    path: 'attendance-history',
    element: AttendanceHistoryPage,
    meta: { label: 'Attendance History', icon: <History size={18} />, roles: ['teacher', 'admin'] },
  },
  {
    path: 'face-encoding',
    element: FaceEncodingPage,
    meta: { label: 'Face Encoding', icon: <Camera size={18} />, roles: ['admin'] },
  },
  {
    path: 'notice',
    element: NoticePage,
    meta: { label: 'Send Notice', icon: <Send size={18} />, roles: ['teacher', 'admin'] },
  },
  {
    path: 'change-password',
    element: ChangePasswordPage,
    meta: { hideInMenu: true },
  },
  {
    meta: { label: 'Administration', icon: <Shield size={18} />, roles: ['admin'] },
    children: [
      {
        path: 'admin/users',
        element: UsersPage,
        meta: { label: 'Users', icon: <Users size={18} />, roles: ['admin'] },
      },
      {
        path: 'admin/roles',
        element: RolesPage,
        meta: { label: 'Roles', icon: <Shield size={18} />, roles: ['admin'] },
      },
      {
        path: 'admin/programs',
        element: ProgramsPage,
        meta: { label: 'Programs', icon: <BookOpen size={18} />, roles: ['admin'] },
      },
      {
        path: 'admin/semesters',
        element: SemestersPage,
        meta: { label: 'Semesters', icon: <GraduationCap size={18} />, roles: ['admin'] },
      },
      {
        path: 'admin/subjects',
        element: SubjectsPage,
        meta: { label: 'Subjects', icon: <BookText size={18} />, roles: ['admin'] },
      },
      {
        path: 'admin/modules',
        element: ModulesPage,
        meta: { label: 'Modules', icon: <Puzzle size={18} />, roles: ['admin'] },
      },
      {
        path: 'admin/permissions',
        element: PermissionsPage,
        meta: { label: 'Permissions', icon: <Key size={18} />, roles: ['admin'] },
      },
      {
        path: 'admin/email-settings',
        element: EmailSettingsPage,
        meta: { label: 'Email Settings', icon: <Mail size={18} />, roles: ['admin'] },
      },
      {
        path: 'admin/email-templates',
        element: EmailTemplatesPage,
        meta: { label: 'Email Templates', icon: <FileText size={18} />, roles: ['admin'] },
      },
    ],
  },
];
