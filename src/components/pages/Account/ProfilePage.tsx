import { useAuthStore } from "@/stores/authStore";
import { usePrograms } from "@/hooks/queries/usePrograms";
import { useSemesters } from "@/hooks/queries/useSemesters";
import { useTeacherAssignments } from "@/hooks/queries/useTeacherAssignments";
import PageHeader from "@/components/atoms/common/PageHeader";
import Loader from "@/components/atoms/common/Loader";
import StatusTag from "@/components/atoms/common/StatusTag";
import EmptyState from "@/components/atoms/common/EmptyState";
import { Tag } from "antd";

const InfoRow = ({ label, value }: { label: string; value: React.ReactNode }) => (
  <div className="flex justify-between gap-4 py-2.5 border-b border-gray-50 last:border-0">
    <span className="text-sm text-text-muted">{label}</span>
    <span className="text-sm font-medium text-text-main text-right">{value || "—"}</span>
  </div>
);

const ProfilePage = () => {
  const user = useAuthStore((s) => s.user);
  const role = user?.role;

  const { data: programsRes } = usePrograms();
  const { data: semestersRes } = useSemesters();
  const programs = (programsRes as any)?.data ?? [];
  const semesters = (semestersRes as any)?.data ?? [];

  const isTeacher = role === "teacher";
  const { data: assignmentsRes, isLoading: assignmentsLoading } = useTeacherAssignments(
    isTeacher ? user?.id ?? "" : ""
  );
  const assignments = (assignmentsRes as any)?.data ?? [];

  if (!user) return <Loader />;

  const initials = user.full_name
    ? user.full_name.split(" ").map((n) => n.charAt(0)).join("").toUpperCase().slice(0, 2)
    : user.username?.charAt(0).toUpperCase() || "U";

  const programName = programs.find((p: any) => p.id === user.program_id)?.name;
  const semesterName = semesters.find((s: any) => s.id === user.semester_id)?.name;

  return (
    <div>
      <PageHeader title="Profile" subtitle="View your account information" />

      <div className="bg-surface rounded-2xl border border-border-main shadow-sm p-6 mb-6 flex items-center gap-4">
        <div className="w-14 h-14 rounded-full bg-gradient-to-br from-indigo-100 to-purple-100 flex items-center justify-center text-lg font-bold text-indigo-700 shrink-0">
          {initials}
        </div>
        <div className="min-w-0">
          <p className="text-base font-semibold text-text-main truncate">{user.full_name || user.username}</p>
          <p className="text-sm text-text-muted truncate">{user.email}</p>
          <div className="mt-1.5">
            <StatusTag status={role || "unknown"} />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-surface rounded-2xl border border-border-main shadow-sm p-6">
          <h3 className="text-base font-semibold text-text-main mb-3">Personal Information</h3>
          <InfoRow label="Username" value={user.username} />
          <InfoRow label="Email" value={user.email} />
          <InfoRow label="Full Name" value={user.full_name} />
          <InfoRow label="Phone" value={user.phone_number} />
        </div>

        {role === "student" ? (
          <div className="bg-surface rounded-2xl border border-border-main shadow-sm p-6">
            <h3 className="text-base font-semibold text-text-main mb-3">Academic & Parent Contact</h3>
            <InfoRow label="Program" value={programName} />
            <InfoRow label="Semester" value={semesterName} />
            <InfoRow label="Parent Phone" value={user.parent_number} />
            <InfoRow label="Parent Email" value={user.parent_email} />
          </div>
        ) : isTeacher ? (
          <div className="bg-surface rounded-2xl border border-border-main shadow-sm p-6">
            <h3 className="text-base font-semibold text-text-main mb-3">My Assignments</h3>
            {assignmentsLoading ? (
              <Loader />
            ) : assignments.length === 0 ? (
              <EmptyState title="No assignments" description="Contact admin to assign subjects." />
            ) : (
              <div className="space-y-2">
                {assignments.map((a: any) => (
                  <div key={a.id} className="flex items-center gap-2 flex-wrap">
                    <Tag color="blue">{a.program_name || a.program_id?.slice(0, 8)}</Tag>
                    <Tag color="green">{a.semester_name || a.semester_id?.slice(0, 8)}</Tag>
                    <Tag color="purple">{a.subject_name || a.subject_id?.slice(0, 8)}</Tag>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="bg-surface rounded-2xl border border-border-main shadow-sm p-6">
            <h3 className="text-base font-semibold text-text-main mb-3">Account</h3>
            <InfoRow label="Superuser" value={user.is_superuser ? "Yes" : "No"} />
            <InfoRow label="Active" value={user.is_active ? "Yes" : "No"} />
          </div>
        )}
      </div>

      <p className="text-xs text-text-muted mt-4">Contact admin to update information.</p>
    </div>
  );
};

export default ProfilePage;
