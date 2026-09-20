import { lazy } from 'react';
import {
  LayoutDashboard, CalendarCheck, Camera, History,
  Users, Shield, BookOpen, GraduationCap, Puzzle, Key, BookText, Mail, FileText, Send, CalendarDays, Bell, ScrollText, Clock,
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
const StudentAttendanceHistoryPage = lazy(() => import('@/components/pages/Attendance/StudentAttendanceHistoryPage'));
const StudentLeavePage = lazy(() => import('@/components/pages/Leave/StudentLeavePage'));
const TeacherLeavePage = lazy(() => import('@/components/pages/Leave/TeacherLeavePage'));
const ChangePasswordPage = lazy(() => import('@/components/pages/Account/ChangePasswordPage'));
const ProfilePage = lazy(() => import('@/components/pages/Account/ProfilePage'));
const HolidaysPage = lazy(() => import('@/components/pages/Admin/Holidays/HolidaysPage'));
const NotificationsPage = lazy(() => import('@/components/pages/Notifications/NotificationsPage'));
const AuditLogsPage = lazy(() => import('@/components/pages/Admin/AuditLogs/AuditLogsPage'));
const SchedulePage = lazy(() => import('@/components/pages/Schedule/SchedulePage'));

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
    path: 'my-attendance',
    element: StudentAttendanceHistoryPage,
    meta: { label: 'Attendance History', icon: <History size={18} />, roles: ['student'] },
  },
  {
    path: 'my-leaves',
    element: StudentLeavePage,
    meta: { label: 'My Leaves', icon: <FileText size={18} />, roles: ['student'] },
  },
  {
    path: 'leave-requests',
    element: TeacherLeavePage,
    meta: { label: 'Leave Requests', icon: <FileText size={18} />, roles: ['teacher'] },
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
    path: 'schedule',
    element: SchedulePage,
    meta: { label: 'Schedule', icon: <Clock size={18} /> },
  },
  {
    path: 'notifications',
    element: NotificationsPage,
    meta: { label: 'Notifications', icon: <Bell size={18} />, hideInMenu: true },
  },
  {
    path: 'change-password',
    element: ChangePasswordPage,
    meta: { hideInMenu: true },
  },
  {
    path: 'profile',
    element: ProfilePage,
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
        meta: { label: 'Modules', icon: <Puzzle size={18} />, roles: ['admin'], hideInMenu: true },
      },
      {
        path: 'admin/permissions',
        element: PermissionsPage,
        meta: { label: 'Permissions', icon: <Key size={18} />, roles: ['admin'], hideInMenu: true },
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
      {
        path: 'admin/holidays',
        element: HolidaysPage,
        meta: { label: 'Academic Calendar', icon: <CalendarDays size={18} />, roles: ['admin'] },
      },
      {
        path: 'admin/audit-logs',
        element: AuditLogsPage,
        meta: { label: 'Audit Log', icon: <ScrollText size={18} />, roles: ['admin'] },
      },
    ],
  },
];
