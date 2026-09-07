import { useMemo, useState } from "react";
import { Select, Input } from "antd";
import { Send } from "lucide-react";
import PageHeader from "@/components/atoms/common/PageHeader";
import FormField from "@/components/atoms/common/FormField";
import FormButton from "@/components/atoms/common/FormButton";
import { notifySuccess, notifyError } from "@/components/atoms/common/Toast";
import { getErrorMessage } from "@/utils/helpers";
import { useAuthStore } from "@/stores/authStore";
import { usePrograms } from "@/hooks/queries/usePrograms";
import { useSemesters } from "@/hooks/queries/useSemesters";
import { useUsers } from "@/hooks/queries/useUsers";
import { useTeacherAssignments } from "@/hooks/queries/useTeacherAssignments";
import { useSendNotice } from "@/hooks/queries/useNotices";
import type { NoticeRecipientScope } from "@/types/notice";

const ADMIN_SCOPE_OPTIONS = [
  { label: "All students", value: "all_students" },
  { label: "Program", value: "program" },
  { label: "Program + Semester", value: "semester" },
  { label: "Specific students", value: "custom" },
];

const NoticePage = () => {
  const user = useAuthStore((s) => s.user);
  const isTeacher = user?.role === "teacher";
  const isAdmin = user?.role === "admin";

  const sendNotice = useSendNotice();
  const { data: assignmentsRes } = useTeacherAssignments(isTeacher ? user?.id ?? "" : "");
  const assignments = assignmentsRes?.data ?? [];
  const { data: programsRes } = usePrograms();
  const programs = programsRes?.data ?? [];
  const { data: semestersRes } = useSemesters();
  const semesters = semestersRes?.data ?? [];
  const { data: usersRes } = useUsers();
  const students = (usersRes?.data ?? []).filter((u) => u.role === "student" && u.is_active && !!u.email);

  const teacherClasses = useMemo(() => {
    const map = new Map<string, { key: string; label: string }>();
    assignments.forEach((a) => {
      const key = `${a.program_id}|${a.semester_id}`;
      if (!map.has(key)) {
        map.set(key, {
          key,
          label: `${a.program_name || "Program"} — ${a.semester_name || "Semester"}`,
        });
      }
    });
    return Array.from(map.values());
  }, [assignments]);

  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [scope, setScope] = useState<NoticeRecipientScope>("all_students");
  const [program, setProgram] = useState<string | undefined>(undefined);
  const [semester, setSemester] = useState<string | undefined>(undefined);
  const [userIds, setUserIds] = useState<string[]>([]);
  const [classKeys, setClassKeys] = useState<string[]>([]);
  const [sending, setSending] = useState(false);

  const handleSend = async () => {
    if (!subject.trim() || !body.trim()) {
      notifyError("Subject and body are required");
      return;
    }
    let recipients;
    if (isTeacher) {
      if (classKeys.length === 0) {
        notifyError("Select at least one class");
        return;
      }
      recipients = {
        scope: "classes" as const,
        class_ids: classKeys.map((key) => {
          const [program_id, semester_id] = key.split("|");
          return { program_id, semester_id };
        }),
      };
    } else {
      if (scope === "program" && !program) {
        notifyError("Select a program");
        return;
      }
      if ((scope === "semester") && (!program || !semester)) {
        notifyError("Select a program and semester");
        return;
      }
      if (scope === "custom" && userIds.length === 0) {
        notifyError("Select at least one student");
        return;
      }
      recipients = {
        scope,
        program_id: scope === "program" || scope === "semester" ? program : undefined,
        semester_id: scope === "semester" ? semester : undefined,
        user_ids: scope === "custom" ? userIds : undefined,
      };
    }

    setSending(true);
    try {
      const res = await sendNotice.mutateAsync({ subject: subject.trim(), body, recipients });
      const { sent, failed, skipped, errors } = res.data;
      const skippedNote = skipped?.length ? ` Skipped: ${skipped.slice(0, 3).join(", ")}` : "";
      if (failed === 0) {
        notifySuccess(`Notice sent to ${sent} recipient(s).${skippedNote}`);
        setSubject("");
        setBody("");
        setClassKeys([]);
      } else {
        notifyError(`Sent ${sent}, failed ${failed}: ${errors.slice(0, 3).join("; ")}${skippedNote}`);
      }
    } catch (error) {
      notifyError(getErrorMessage(error));
    } finally {
      setSending(false);
    }
  };

  return (
    <div>
      <PageHeader title="Send Notice" subtitle="Email a notice to students. Composed directly, no template needed." />

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 max-w-3xl">
        <div className="space-y-4">
          <FormField label="Subject">
            <Input
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g. Class rescheduled to Friday"
              maxLength={500}
            />
          </FormField>
          <FormField label="Message">
            <Input.TextArea
              rows={8}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder={
                isTeacher
                  ? "Dear students,\n\n..."
                  : "You can use placeholders like {full_name}, {program_name}, {semester_name}, {institution}"
              }
            />
          </FormField>

          {isTeacher ? (
            <FormField label="Classes">
              <Select
                className="w-full"
                mode="multiple"
                placeholder="Select the classes you teach"
                value={classKeys}
                onChange={setClassKeys}
                options={teacherClasses.map((c) => ({ label: c.label, value: c.key }))}
              />
              <p className="text-xs text-gray-400 mt-1.5">
                You can only send notices to classes you are assigned to.
              </p>
            </FormField>
          ) : isAdmin ? (
            <>
              <FormField label="Recipients">
                <Select
                  className="w-full"
                  value={scope}
                  onChange={(v: NoticeRecipientScope) => {
                    setScope(v);
                    setProgram(undefined);
                    setSemester(undefined);
                    setUserIds([]);
                  }}
                  options={ADMIN_SCOPE_OPTIONS}
                />
              </FormField>
              {(scope === "program" || scope === "semester") && (
                <FormField label="Program">
                  <Select
                    className="w-full"
                    placeholder="Program"
                    value={program}
                    onChange={setProgram}
                    options={programs.map((p) => ({ label: p.name, value: p.id }))}
                  />
                </FormField>
              )}
              {scope === "semester" && (
                <FormField label="Semester">
                  <Select
                    className="w-full"
                    placeholder="Semester"
                    value={semester}
                    onChange={setSemester}
                    options={semesters.map((s) => ({ label: s.name, value: s.id }))}
                  />
                </FormField>
              )}
              {scope === "custom" && (
                <FormField label="Students">
                  <Select
                    className="w-full"
                    mode="multiple"
                    placeholder="Select students"
                    value={userIds}
                    onChange={setUserIds}
                    options={students.map((u) => ({ label: `${u.full_name || u.username} (${u.username})`, value: u.id }))}
                  />
                </FormField>
              )}
            </>
          ) : null}

          <FormButton variant="primary" block icon={<Send size={16} />} onClick={handleSend} loading={sending}>
            Send Notice
          </FormButton>
        </div>
      </div>
    </div>
  );
};

export default NoticePage;