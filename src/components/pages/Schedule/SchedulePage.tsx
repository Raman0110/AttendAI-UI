import { useMemo, useState } from "react";
import { Select, TimePicker, Empty } from "antd";
import { Plus, Pencil, Trash2 } from "lucide-react";
import dayjs, { Dayjs } from "dayjs";
import PageHeader from "@/components/atoms/common/PageHeader";
import Modal from "@/components/molecules/Modal";
import ConfirmModal from "@/components/molecules/ConfirmModal";
import FormField from "@/components/atoms/common/FormField";
import FormButton from "@/components/atoms/common/FormButton";
import Loader from "@/components/atoms/common/Loader";
import { notifySuccess, notifyError } from "@/components/atoms/common/Toast";
import { getErrorMessage } from "@/utils/helpers";
import { useAuthStore } from "@/stores/authStore";
import { usePrograms } from "@/hooks/queries/usePrograms";
import { useProgramSemesters } from "@/hooks/queries/useProgramSemesters";
import { useProgramSemesterSubjects } from "@/hooks/queries/useProgramSemesterSubjects";
import { useUsers } from "@/hooks/queries/useUsers";
import {
  useSchedule,
  useMySchedule,
  useCreateScheduleSlot,
  useUpdateScheduleSlot,
  useDeleteScheduleSlot,
} from "@/hooks/queries/useSchedule";
import type { ScheduleSlot } from "@/types/schedule";
import { WEEK_DAYS } from "@/types/schedule";

const fmtTime = (t: string) => (t ? t.slice(0, 5) : "-");

const SchedulePage = () => {
  const user = useAuthStore((s) => s.user);
  const isAdmin = user?.role === "admin";

  // Admin picks program+semester; teacher/student see their own week.
  const [programId, setProgramId] = useState<string | undefined>(undefined);
  const [semesterId, setSemesterId] = useState<string | undefined>(undefined);

  const { data: programsRes } = usePrograms();
  const programs = programsRes?.data ?? [];
  const { data: progSemestersRes } = useProgramSemesters(isAdmin ? programId : undefined);
  const progSemesters = progSemestersRes?.data ?? [];

  const adminQuery = useSchedule(isAdmin ? programId : undefined, isAdmin ? semesterId : undefined);
  const myQuery = useMySchedule();
  const slots: ScheduleSlot[] = isAdmin
    ? (adminQuery.data?.data ?? [])
    : (myQuery.data?.data ?? []);
  const isLoading = isAdmin ? adminQuery.isLoading : myQuery.isLoading;

  const byDay = useMemo(() => {
    const grouped: ScheduleSlot[][] = Array.from({ length: 7 }, () => []);
    for (const s of slots) {
      if (s.day_of_week >= 0 && s.day_of_week < 7) grouped[s.day_of_week].push(s);
    }
    for (const g of grouped) g.sort((a, b) => a.start_time.localeCompare(b.start_time));
    return grouped;
  }, [slots]);

  const todayIdx = (new Date().getDay() + 6) % 7; // Mon=0

  // ---- Admin manage ----
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ScheduleSlot | null>(null);
  const [deleting, setDeleting] = useState<ScheduleSlot | null>(null);
  const [day, setDay] = useState<number | undefined>(undefined);
  const [start, setStart] = useState<Dayjs | null>(null);
  const [end, setEnd] = useState<Dayjs | null>(null);
  const [subjectId, setSubjectId] = useState<string | undefined>(undefined);
  const [teacherId, setTeacherId] = useState<string | undefined>(undefined);

  const { data: mappingRes } = useProgramSemesterSubjects(
    isAdmin ? programId : undefined,
    isAdmin ? semesterId : undefined
  );
  const mappedSubjects = mappingRes?.data ?? [];
  const { data: usersRes } = useUsers(isAdmin ? { limit: 100 } : undefined);
  const teachers = ((usersRes as any)?.data ?? []).filter((u: any) => u.role === "teacher" && u.is_active);

  const createSlot = useCreateScheduleSlot();
  const updateSlot = useUpdateScheduleSlot();
  const deleteSlot = useDeleteScheduleSlot();

  const openAdd = () => {
    if (!programId || !semesterId) {
      notifyError("Select a program and semester first");
      return;
    }
    setEditing(null);
    setDay(undefined);
    setStart(null);
    setEnd(null);
    setSubjectId(undefined);
    setTeacherId(undefined);
    setModalOpen(true);
  };

  const openEdit = (slot: ScheduleSlot) => {
    setEditing(slot);
    setDay(slot.day_of_week);
    setStart(dayjs(slot.start_time, "HH:mm:ss"));
    setEnd(dayjs(slot.end_time, "HH:mm:ss"));
    setSubjectId(slot.subject_id);
    setTeacherId(slot.teacher_id);
    setModalOpen(true);
  };

  const handleSave = async () => {
    if (day === undefined || !start || !end || !subjectId || !teacherId) {
      notifyError("Fill day, times, subject, and teacher");
      return;
    }
    if (!start.isBefore(end)) {
      notifyError("Start time must be before end time");
      return;
    }
    try {
      if (editing) {
        await updateSlot.mutateAsync({
          id: editing.id,
          subject_id: subjectId,
          teacher_id: teacherId,
          day_of_week: day,
          start_time: start.format("HH:mm"),
          end_time: end.format("HH:mm"),
        });
        notifySuccess("Class updated");
      } else {
        await createSlot.mutateAsync({
          program_id: programId!,
          semester_id: semesterId!,
          subject_id: subjectId,
          teacher_id: teacherId,
          day_of_week: day,
          start_time: start.format("HH:mm"),
          end_time: end.format("HH:mm"),
        });
        notifySuccess("Class added to timetable");
      }
      setModalOpen(false);
    } catch (e) {
      notifyError(getErrorMessage(e));
    }
  };

  const handleDelete = async () => {
    if (!deleting) return;
    try {
      await deleteSlot.mutateAsync(deleting.id);
      notifySuccess("Class removed from timetable");
      setDeleting(null);
    } catch (e) {
      notifyError(getErrorMessage(e));
    }
  };

  if (isLoading) return <Loader />;

  return (
    <div>
      <PageHeader
        title="Class Schedule"
        subtitle={
          isAdmin
            ? "Build the weekly timetable per program and semester"
            : "Your classes for the week"
        }
        extra={
          isAdmin ? (
            <FormButton variant="primary" icon={<Plus size={16} />} onClick={openAdd}>
              Add Class
            </FormButton>
          ) : undefined
        }
      />

      {isAdmin && (
        <div className="flex flex-wrap gap-3 mb-4">
          <Select
            placeholder="Program"
            style={{ width: 240 }}
            value={programId}
            onChange={(v) => {
              setProgramId(v);
              setSemesterId(undefined);
            }}
            options={programs.map((p) => ({ label: p.name, value: p.id }))}
          />
          <Select
            placeholder={programId ? "Semester of this program" : "Select program first"}
            style={{ width: 240 }}
            value={semesterId}
            onChange={setSemesterId}
            disabled={!programId}
            options={progSemesters.map((a) => ({
              label: `${a.semester_code ?? ""} — ${a.semester_name ?? ""}`,
              value: a.semester_id,
            }))}
          />
        </div>
      )}

      {isAdmin && !semesterId ? (
        <div className="bg-surface rounded-2xl border border-border-main shadow-sm p-10 text-center text-sm text-text-muted">
          Select a program and semester to view its weekly timetable.
        </div>
      ) : slots.length === 0 ? (
        <div className="bg-surface rounded-2xl border border-border-main shadow-sm p-10 text-center">
          <p className="text-sm font-medium text-text-main">No classes scheduled</p>
          <p className="text-xs text-text-muted mt-1">
            {isAdmin ? "Add the first class with the button above." : "Check back later."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-7 gap-3">
          {WEEK_DAYS.map((dayName, idx) => (
            <div
              key={dayName}
              className={`bg-surface rounded-2xl border shadow-sm overflow-hidden ${
                idx === todayIdx ? "border-brand-primary/50" : "border-border-main"
              }`}
            >
              <div
                className={`px-3 py-2 text-xs font-bold uppercase tracking-wider border-b border-border-main ${
                  idx === todayIdx ? "bg-brand-primary/10 text-brand-primary" : "text-text-muted"
                }`}
              >
                {dayName.slice(0, 3)}
                {idx === todayIdx && " • Today"}
              </div>
              <div className="p-2 space-y-2 min-h-[64px]">
                {byDay[idx].length === 0 ? (
                  <p className="text-[11px] text-text-muted px-1 py-2">—</p>
                ) : (
                  byDay[idx].map((s) => (
                    <div key={s.id} className="rounded-xl bg-bg-app px-2.5 py-2 group">
                      <p className="text-[11px] font-bold text-brand-primary">
                        {fmtTime(s.start_time)} – {fmtTime(s.end_time)}
                      </p>
                      <p className="text-xs font-semibold text-text-main leading-tight mt-0.5">
                        {s.subject_name || "Subject"}
                      </p>
                      <p className="text-[11px] text-text-muted truncate">
                        {isAdmin || user?.role === "student"
                          ? s.teacher_name || "Teacher"
                          : `${s.program_name ?? ""} • ${s.semester_name ?? ""}`}
                      </p>
                      {isAdmin && (
                        <div className="hidden group-hover:flex gap-1 mt-1.5">
                          <button
                            onClick={() => openEdit(s)}
                            className="p-1 rounded-md text-text-muted hover:text-text-main hover:bg-surface cursor-pointer"
                            title="Edit"
                          >
                            <Pencil size={12} />
                          </button>
                          <button
                            onClick={() => setDeleting(s)}
                            className="p-1 rounded-md text-text-muted hover:text-red-600 hover:bg-surface cursor-pointer"
                            title="Delete"
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? "Edit Class" : "Add Class"} width={480}>
        <div className="space-y-4 py-2">
          <FormField label="Day">
            <Select
              className="w-full"
              placeholder="Day of week"
              value={day}
              onChange={setDay}
              options={WEEK_DAYS.map((d, i) => ({ label: d, value: i }))}
            />
          </FormField>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Start">
              <TimePicker className="w-full" format="HH:mm" value={start} onChange={setStart} />
            </FormField>
            <FormField label="End">
              <TimePicker className="w-full" format="HH:mm" value={end} onChange={setEnd} />
            </FormField>
          </div>
          <FormField label="Subject">
            <Select
              className="w-full"
              placeholder={mappedSubjects.length === 0 ? "No subjects mapped — see Programs page" : "Subject of this semester"}
              value={subjectId}
              onChange={setSubjectId}
              options={mappedSubjects.map((m) => ({
                label: `${m.subject_name} (${m.subject_code})`,
                value: m.subject_id,
              }))}
            />
          </FormField>
          <FormField label="Teacher">
            <Select
              className="w-full"
              placeholder="Assigned teacher"
              value={teacherId}
              onChange={setTeacherId}
              showSearch
              optionFilterProp="label"
              options={teachers.map((t: any) => ({
                label: `${t.full_name || t.username} (${t.username})`,
                value: t.id,
              }))}
            />
          </FormField>
          <div className="flex justify-end gap-3 pt-2">
            <FormButton variant="outline" onClick={() => setModalOpen(false)}>Cancel</FormButton>
            <FormButton
              variant="primary"
              onClick={handleSave}
              loading={createSlot.isPending || updateSlot.isPending}
            >
              {editing ? "Update" : "Add"}
            </FormButton>
          </div>
        </div>
      </Modal>

      <ConfirmModal
        title="Remove Class?"
        description="This removes the class from the weekly timetable."
        open={!!deleting}
        onClose={() => setDeleting(null)}
        onConfirm={handleDelete}
        loading={deleteSlot.isPending}
      />
    </div>
  );
};

export default SchedulePage;
