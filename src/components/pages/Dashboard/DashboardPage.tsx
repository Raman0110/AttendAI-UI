import { useEffect } from "react";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { fetchDashboardThunk, fetchTeacherDashboardThunk, fetchStudentDashboardThunk } from "@/redux/slices/dashboardSlice";
import PageHeader from "@/components/atoms/common/PageHeader";
import StatsCard from "@/components/molecules/StatsCard";
import Loader from "@/components/atoms/common/Loader";
import EmptyState from "@/components/atoms/common/EmptyState";
import StatusTag from "@/components/atoms/common/StatusTag";
import { Users, UserCheck, UserX, Shield, Clock, BookOpen } from "lucide-react";
import { formatDateTime } from "@/utils/formatDate";

const AdminDashboard = () => {
  const { summary } = useAppSelector((s) => s.dashboard);
  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatsCard title="Total Students" value={summary?.total_students ?? 0} icon={<Users size={20} />} color="from-indigo-500 to-purple-600" />
        <StatsCard title="Present Today" value={summary?.today_present ?? 0} icon={<UserCheck size={20} />} color="from-emerald-500 to-teal-600" />
        <StatsCard title="Absent Today" value={summary?.today_absent ?? 0} icon={<UserX size={20} />} color="from-rose-500 to-pink-600" />
        <StatsCard title="Attendance %" value={summary?.attendance_percentage != null ? `${summary.attendance_percentage}%` : "\u2014"} icon={<Shield size={20} />} color="from-amber-500 to-orange-600" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-gray-100 p-5 lg:p-6 shadow-sm">
          <h3 className="text-base font-semibold text-gray-900 mb-5 flex items-center gap-2">
            <Clock size={16} className="text-gray-300" /> Recent Attendance
          </h3>
          {summary?.recent_attendance && summary.recent_attendance.length > 0 ? (
            <div className="space-y-1">
              {summary.recent_attendance.slice(0, 5).map((record) => (
                <div key={record.id} className="flex items-center justify-between py-3 px-3 rounded-xl hover:bg-gray-50 transition-colors -mx-3">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-100 to-purple-100 flex items-center justify-center text-xs font-bold text-indigo-700">
                      {(record.user_name || "?").charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-800">{record.user_name || "Unknown"}</p>
                      <p className="text-xs text-gray-400">{formatDateTime(record.timestamp)}</p>
                    </div>
                  </div>
                  <StatusTag status={record.status} />
                </div>
              ))}
            </div>
          ) : (
            <EmptyState title="No recent activity" description="Attendance records will appear here." />
          )}
        </div>
      </div>
    </>
  );
};

const TeacherDashboard = () => {
  const dispatch = useAppDispatch();
  const { teacherSummary, loading } = useAppSelector((s) => s.dashboard);

  useEffect(() => {
    dispatch(fetchTeacherDashboardThunk());
  }, [dispatch]);

  if (loading) return <Loader />;

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatsCard title="My Students" value={teacherSummary?.total_students ?? 0} icon={<Users size={20} />} color="from-indigo-500 to-purple-600" />
        <StatsCard title="Present Today" value={teacherSummary?.today_present ?? 0} icon={<UserCheck size={20} />} color="from-emerald-500 to-teal-600" />
        <StatsCard title="Absent Today" value={teacherSummary?.today_absent ?? 0} icon={<UserX size={20} />} color="from-rose-500 to-pink-600" />
        <StatsCard title="Attendance %" value={teacherSummary?.attendance_percentage != null ? `${teacherSummary.attendance_percentage}%` : "\u2014"} icon={<Shield size={20} />} color="from-amber-500 to-orange-600" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-gray-100 p-5 lg:p-6 shadow-sm">
          <h3 className="text-base font-semibold text-gray-900 mb-5 flex items-center gap-2">
            <Clock size={16} className="text-gray-300" /> Recent Attendance
          </h3>
          {teacherSummary?.recent_attendance && teacherSummary.recent_attendance.length > 0 ? (
            <div className="space-y-1">
              {teacherSummary.recent_attendance.slice(0, 5).map((record) => (
                <div key={record.id} className="flex items-center justify-between py-3 px-3 rounded-xl hover:bg-gray-50 transition-colors -mx-3">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-100 to-purple-100 flex items-center justify-center text-xs font-bold text-indigo-700">
                      {(record.user_name || "?").charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-800">{record.user_name || "Unknown"}</p>
                      <p className="text-xs text-gray-400">{formatDateTime(record.timestamp)}</p>
                    </div>
                  </div>
                  <StatusTag status={record.status} />
                </div>
              ))}
            </div>
          ) : (
            <EmptyState title="No recent activity" description="Attendance records will appear here." />
          )}
        </div>
      </div>
    </>
  );
};

const StudentDashboard = () => {
  const dispatch = useAppDispatch();
  const { studentSummary, loading } = useAppSelector((s) => s.dashboard);

  useEffect(() => {
    dispatch(fetchStudentDashboardThunk());
  }, [dispatch]);

  if (loading) return <Loader />;

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <StatsCard title="Total Classes" value={studentSummary?.total_classes ?? 0} icon={<BookOpen size={20} />} color="from-indigo-500 to-purple-600" />
        <StatsCard title="Present" value={studentSummary?.present ?? 0} icon={<UserCheck size={20} />} color="from-emerald-500 to-teal-600" />
        <StatsCard title="Absent" value={studentSummary?.absent ?? 0} icon={<UserX size={20} />} color="from-rose-500 to-pink-600" />
      </div>
      <div className="bg-white rounded-2xl border border-gray-100 p-5 lg:p-6 shadow-sm">
        <h3 className="text-base font-semibold text-gray-900 mb-5 flex items-center gap-2">
          <Shield size={16} className="text-gray-300" /> Attendance Rate
        </h3>
        <div className="text-4xl font-bold text-indigo-600">
          {studentSummary?.attendance_percentage != null ? `${studentSummary.attendance_percentage}%` : "\u2014"}
        </div>
      </div>
    </>
  );
};

const DashboardPage = () => {
  const dispatch = useAppDispatch();
  const { loading } = useAppSelector((s) => s.dashboard);
  const { user } = useAppSelector((s) => s.auth);
  const role = user?.role;

  useEffect(() => {
    if (role === "admin") {
      dispatch(fetchDashboardThunk());
    }
  }, [dispatch, role]);

  if (loading && role === "admin") return <Loader />;

  return (
    <div>
      <PageHeader title="Dashboard" subtitle="Overview of your attendance system" />
      {role === "admin" && <AdminDashboard />}
      {role === "teacher" && <TeacherDashboard />}
      {role === "student" && <StudentDashboard />}
    </div>
  );
};

export default DashboardPage;
