import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { usePrograms, useProgramsCount, useCreateProgram, useUpdateProgram, useDeleteProgram } from "@/hooks/queries/usePrograms";
import { useProgramSemesters, useAssignProgramSemesters, useRemoveProgramSemester } from "@/hooks/queries/useProgramSemesters";
import { useProgramSubjectMappings, useAssignProgramSemesterSubjects, useRemoveProgramSemesterSubject } from "@/hooks/queries/useProgramSemesterSubjects";
import { useSemesters } from "@/hooks/queries/useSemesters";
import { useSubjects } from "@/hooks/queries/useSubjects";
import PageHeader from "@/components/atoms/common/PageHeader";
import Table from "@/components/organism/Table";
import Modal from "@/components/molecules/Modal";
import ConfirmModal from "@/components/molecules/ConfirmModal";
import EmptyState from "@/components/atoms/common/EmptyState";
import StatusTag from "@/components/atoms/common/StatusTag";
import ActionButton from "@/components/atoms/common/ActionButton";
import FormField from "@/components/atoms/common/FormField";
import FormButton from "@/components/atoms/common/FormButton";
import { notifySuccess, notifyError } from "@/components/atoms/common/Toast";
import { getErrorMessage } from "@/utils/helpers";
import { formatDateTime } from "@/utils/formatDate";
import { Checkbox, Input, Switch } from "antd";
import { Plus, Edit2, Trash2, BookOpen, ChevronDown } from "lucide-react";
import type { Program, ProgramCreateRequest, ProgramUpdateRequest } from "@/types/program";
import { programSchema } from "@/schemas/program";

const ProgramsPage = () => {
  const [search, setSearch] = useState("");
  const [debounced, setDebounced] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  useEffect(() => { const t = setTimeout(() => { setDebounced(search); setPage(1); }, 300); return () => clearTimeout(t); }, [search]);
  const { data: programsRes, isLoading } = usePrograms({ search: debounced || undefined, skip: (page - 1) * pageSize, limit: pageSize });
  const programs = programsRes?.data ?? [];
  const { data: countRes } = useProgramsCount(debounced || undefined);
  const totalPrograms = countRes?.data ?? programs.length;
  const createProgram = useCreateProgram();
  const updateProgram = useUpdateProgram();
  const deleteProgram = useDeleteProgram();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProgram, setEditingProgram] = useState<Program | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Program | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [semesterModalOpen, setSemesterModalOpen] = useState(false);
  const [semesterProgram, setSemesterProgram] = useState<Program | null>(null);
  const { data: semestersRes } = useSemesters();
  const allSemesters = semestersRes?.data ?? [];
  const { data: assignedSemestersRes } = useProgramSemesters(semesterProgram?.id);
  const assignedSemesters = assignedSemestersRes?.data ?? [];
  const assignSemesters = useAssignProgramSemesters();
  const [selectedSemesterIds, setSelectedSemesterIds] = useState<string[]>([]);

  // Subjects mapped per program+semester (curriculum)
  const { data: subjectsRes } = useSubjects({ limit: 100 });
  const allSubjects = subjectsRes?.data ?? [];
  const { data: subjectMappingsRes } = useProgramSubjectMappings(semesterProgram?.id);
  const assignSubjects = useAssignProgramSemesterSubjects();
  const removeSubjectMapping = useRemoveProgramSemesterSubject();
  // semesterId -> selected subject ids (initialized from server mappings)
  const [subjectSel, setSubjectSel] = useState<Record<string, string[]>>({});
  const [expandedSemesterId, setExpandedSemesterId] = useState<string | null>(null);
  const [savingAll, setSavingAll] = useState(false);

  useEffect(() => {
    if (semesterModalOpen && assignedSemesters.length > 0) {
      setSelectedSemesterIds(assignedSemesters.map((a) => a.semester_id));
    }
  }, [semesterModalOpen, assignedSemesters]);

  // Group server mappings by semester; equality-guarded to avoid render loops.
  useEffect(() => {
    const grouped: Record<string, string[]> = {};
    for (const m of subjectMappingsRes?.data ?? []) {
      (grouped[m.semester_id] ??= []).push(m.subject_id);
    }
    setSubjectSel((prev) => {
      const pk = Object.keys(prev).sort();
      const nk = Object.keys(grouped).sort();
      const same =
        pk.length === nk.length &&
        pk.every(
          (k, i) =>
            k === nk[i] &&
            prev[k].length === grouped[k].length &&
            prev[k].every((id) => grouped[k].includes(id))
        );
      return same ? prev : grouped;
    });
  }, [semesterModalOpen, subjectMappingsRes]);

  const { control, handleSubmit, reset, formState: { errors } } = useForm<ProgramCreateRequest>({
    resolver: zodResolver(programSchema),
    defaultValues: { code: "", name: "", description: "", is_active: true },
  });

  const openCreateModal = () => { setEditingProgram(null); reset({ code: "", name: "", description: "", is_active: true }); setModalOpen(true); };
  const openEditModal = (program: Program) => { setEditingProgram(program); reset({ code: program.code, name: program.name, description: program.description ?? "", is_active: program.is_active }); setModalOpen(true); };
  const closeModal = () => { setModalOpen(false); setEditingProgram(null); reset({ code: "", name: "", description: "", is_active: true }); };

  const openSemesterModal = (program: Program) => {
    setSemesterProgram(program);
    setSubjectSel({});
    setExpandedSemesterId(null);
    setSemesterModalOpen(true);
  };

  const closeSemesterModal = () => {
    setSemesterModalOpen(false);
    setSemesterProgram(null);
    setSelectedSemesterIds([]);
    setSubjectSel({});
    setExpandedSemesterId(null);
  };

  const toggleSemester = (semesterId: string) => (checked: boolean) => {
    if (checked) {
      setSelectedSemesterIds((prev) => [...prev, semesterId]);
      setExpandedSemesterId(semesterId);
    } else {
      setSelectedSemesterIds((prev) => prev.filter((sid) => sid !== semesterId));
      setExpandedSemesterId((prev) => (prev === semesterId ? null : prev));
    }
  };

  const toggleSubject = (semesterId: string, subjectId: string) => (checked: boolean) => {
    setSubjectSel((prev) => {
      const current = prev[semesterId] ?? [];
      return {
        ...prev,
        [semesterId]: checked ? [...current, subjectId] : current.filter((sid) => sid !== subjectId),
      };
    });
  };

  const mappedCountFor = (semesterId: string): number =>
    (subjectMappingsRes?.data ?? []).filter((m) => m.semester_id === semesterId).length;

  const removeProgramSemester = useRemoveProgramSemester();

  const handleSaveAll = async () => {
    if (!semesterProgram) return;
    setSavingAll(true);
    try {
      const programId = semesterProgram.id;
      const currentlyAssigned = assignedSemesters.map((a) => a.semester_id);
      const toRemove = currentlyAssigned.filter((sid) => !selectedSemesterIds.includes(sid));
      const toAdd = selectedSemesterIds.filter((sid) => !currentlyAssigned.includes(sid));

      // Phase 1: semester links (removals cascade their subject mappings server-side)
      const removals = toRemove.map((sid) => {
        const assignment = assignedSemesters.find((a) => a.semester_id === sid);
        return assignment
          ? removeProgramSemester.mutateAsync({ programId, assignmentId: assignment.id })
          : Promise.resolve();
      });
      await Promise.all([
        ...removals,
        ...(toAdd.length > 0 ? [assignSemesters.mutateAsync({ programId, semesterIds: toAdd })] : []),
      ]);

      // Phase 2: subject mappings for kept + newly added semesters
      const serverBySemester: Record<string, string[]> = {};
      for (const m of subjectMappingsRes?.data ?? []) {
        (serverBySemester[m.semester_id] ??= []).push(m.subject_id);
      }
      const keptOrAdded = selectedSemesterIds.filter((sid) => !toRemove.includes(sid));
      const ops: Promise<unknown>[] = [];
      for (const sid of keptOrAdded) {
        const current = serverBySemester[sid] ?? [];
        const selected = subjectSel[sid] ?? [];
        for (const subId of current.filter((id) => !selected.includes(id))) {
          const mapping = (subjectMappingsRes?.data ?? []).find(
            (m) => m.semester_id === sid && m.subject_id === subId
          );
          if (mapping) {
            ops.push(
              removeSubjectMapping.mutateAsync({ programId, semesterId: sid, mappingId: mapping.id })
            );
          }
        }
        const added = selected.filter((id) => !current.includes(id));
        if (added.length > 0) {
          ops.push(assignSubjects.mutateAsync({ programId, semesterId: sid, subjectIds: added }));
        }
      }
      await Promise.all(ops);
      notifySuccess("Program curriculum updated");
      closeSemesterModal();
    } catch (error) {
      notifyError(getErrorMessage(error));
    }
    setSavingAll(false);
  };

  const onSubmit = async (data: ProgramCreateRequest) => {
    try {
      if (editingProgram) {
        await updateProgram.mutateAsync({ id: editingProgram.id, ...data } as Parameters<typeof updateProgram.mutateAsync>[0]);
        notifySuccess("Program updated");
      } else {
        await createProgram.mutateAsync(data);
        notifySuccess("Program created");
      }
      closeModal();
    } catch (error) { notifyError(getErrorMessage(error)); }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteProgram.mutateAsync(deleteTarget.id);
      notifySuccess("Program deleted");
      setDeleteTarget(null);
    } catch (error) { notifyError(getErrorMessage(error)); }
    setDeleting(false);
  };

  const columns = [
    { title: "Code", dataIndex: "code", key: "code", sortable: true, render: (v: string) => <span className="font-semibold text-indigo-600 text-xs uppercase">{v}</span> },
    { title: "Name", dataIndex: "name", key: "name", sortable: true, render: (v: string) => <span className="font-medium text-text-main">{v}</span> },
    { title: "Description", dataIndex: "description", key: "description", sortable: true, render: (desc: string | null) => desc ?? <span className="text-text-muted">-</span> },
    { title: "Active", key: "is_active", render: (_: unknown, r: Program) => <StatusTag status={r.is_active ? "active" : "inactive"} /> },
    { title: "Created", dataIndex: "created_at", key: "created_at", render: (date: string) => <span className="text-sm text-text-muted">{formatDateTime(date)}</span> },
    { title: "", key: "actions", render: (_: unknown, r: Program) => (
      <div className="flex gap-1 justify-end">
        <ActionButton icon={<BookOpen size={14} />} onClick={() => openSemesterModal(r)} title="Semesters" variant="edit" />
        <ActionButton icon={<Edit2 size={14} />} onClick={() => openEditModal(r)} title="Edit" variant="edit" />
        <ActionButton icon={<Trash2 size={14} />} onClick={() => setDeleteTarget(r)} title="Delete" variant="delete" />
      </div>
    )},
  ];

  const getCheckboxValue = (semesterId: string) => selectedSemesterIds.includes(semesterId);

  return (
    <div>
      <PageHeader title="Programs" subtitle="Manage academic programs" extra={
        <FormButton onClick={openCreateModal}><Plus size={16} />Add Program</FormButton>
      } />
      <div className="mb-4">
        <Input.Search placeholder="Search by name or code" allowClear value={search} onChange={(e) => setSearch(e.target.value)} style={{ maxWidth: 320 }} />
      </div>
      {!isLoading && programs.length === 0 && !debounced ? (
        <EmptyState title="No programs" />
      ) : (
        <div className="bg-surface rounded-2xl border border-border-main shadow-sm overflow-hidden">
          <Table
            columns={columns}
            data={programs}
            loading={isLoading}
            rowKey="id"
            pagination={{ current: page, pageSize, total: totalPrograms, showSizeChanger: true, pageSizeOptions: ["10", "20", "50", "100"], showTotal: (t: number) => `Total ${t} programs`, onChange: (p: number, ps: number) => { setPage(p); setPageSize(ps); } }}
          />
        </div>
      )}
      <Modal open={modalOpen} onClose={closeModal} title={editingProgram ? "Edit Program" : "Add Program"} width={520}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <FormField label="Code" error={errors.code?.message}>
            <Controller name="code" control={control} render={({ field }) => <Input {...field} placeholder="e.g. CS101" />} />
          </FormField>
          <FormField label="Name" error={errors.name?.message}>
            <Controller name="name" control={control} render={({ field }) => <Input {...field} placeholder="Computer Science" />} />
          </FormField>
          <FormField label="Description" error={errors.description?.message}>
            <Controller name="description" control={control} render={({ field }) => <Input {...field} placeholder="Optional description" />} />
          </FormField>
          <div className="flex items-center gap-3">
            <label className="text-sm font-medium text-text-main">Active</label>
            <Controller name="is_active" control={control} render={({ field: { value, onChange } }) => (
              <Switch checked={value} onChange={onChange} />
            )} />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <FormButton variant="outline" onClick={closeModal}>Cancel</FormButton>
            <FormButton type="submit">{editingProgram ? "Update" : "Create"}</FormButton>
          </div>
        </form>
      </Modal>

      <Modal open={semesterModalOpen} onClose={closeSemesterModal} title={`Curriculum — ${semesterProgram?.name ?? ""}`} width={560}>
        <p className="text-sm text-text-muted mb-4">
          Check semesters to include them, expand one to choose its subjects. One save applies everything.
        </p>
        {allSemesters.length === 0 ? (
          <EmptyState title="No semesters available" description="Create semesters first." />
        ) : (
          <div className="space-y-1.5 max-h-[50vh] overflow-y-auto pr-1">
            {allSemesters.map((sem) => {
              const checked = getCheckboxValue(sem.id);
              const expanded = expandedSemesterId === sem.id;
              const selCount = (subjectSel[sem.id] ?? []).length;
              return (
                <div key={sem.id} className={`rounded-xl border transition-colors ${checked ? "border-brand-primary/40 bg-brand-primary/10" : "border-border-main"}`}>
                  <div className="flex items-center gap-2 px-3 py-2">
                    <Checkbox checked={checked} onChange={(e) => toggleSemester(sem.id)(e.target.checked)} />
                    <button
                      className="flex-1 flex items-center gap-2 text-left cursor-pointer disabled:cursor-default min-w-0"
                      disabled={!checked}
                      onClick={() => setExpandedSemesterId((prev) => (prev === sem.id ? null : sem.id))}
                    >
                      <span className="text-sm font-semibold text-text-main shrink-0">{sem.code}</span>
                      <span className="text-sm text-text-muted truncate">{sem.name}</span>
                      {checked && selCount > 0 && (
                        <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-brand-primary/15 text-brand-primary shrink-0">
                          {selCount} subject{selCount === 1 ? "" : "s"}
                        </span>
                      )}
                    </button>
                    <button
                      disabled={!checked}
                      onClick={() => setExpandedSemesterId((prev) => (prev === sem.id ? null : sem.id))}
                      className="p-1 rounded-md text-text-muted hover:bg-bg-app disabled:opacity-30 disabled:pointer-events-none cursor-pointer shrink-0"
                      aria-label={expanded ? "Collapse subjects" : "Expand subjects"}
                    >
                      <ChevronDown size={16} className={`transition-transform ${expanded ? "rotate-180" : ""}`} />
                    </button>
                  </div>
                  {expanded && checked && (
                    <div className="px-3 pb-3 pt-1 ml-6 border-l-2 border-brand-primary/30">
                      {allSubjects.length === 0 ? (
                        <p className="text-xs text-text-muted">No subjects available — create subjects first.</p>
                      ) : (
                        allSubjects.map((sub) => (
                          <label key={sub.id} className="flex items-center gap-2.5 px-2 py-1.5 rounded-lg hover:bg-bg-app cursor-pointer transition-colors">
                            <Checkbox
                              checked={(subjectSel[sem.id] ?? []).includes(sub.id)}
                              onChange={(e) => toggleSubject(sem.id, sub.id)(e.target.checked)}
                            />
                            <span className="text-[13px] font-medium text-text-main">{sub.name}</span>
                            <span className="text-xs text-text-muted">({sub.code})</span>
                          </label>
                        ))
                      )}
                    </div>
                  )}
                  {!checked && mappedCountFor(sem.id) > 0 && (
                    <p className="px-3 pb-2 ml-6 text-xs text-amber-600">
                      Unchecked — saving removes this semester plus its {mappedCountFor(sem.id)} mapped subject{mappedCountFor(sem.id) === 1 ? "" : "s"}.
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}
        <div className="flex justify-end gap-3 pt-4 border-t border-border-main mt-4">
          <FormButton variant="outline" onClick={closeSemesterModal}>Cancel</FormButton>
          <FormButton onClick={handleSaveAll} loading={savingAll}>Save</FormButton>
        </div>
      </Modal>

      <ConfirmModal title="Delete Program?" description={`Delete "${deleteTarget?.name}"?`}
        open={!!deleteTarget} onClose={() => setDeleteTarget(null)} onConfirm={handleDelete} loading={deleting} />
    </div>
  );
};

export default ProgramsPage;