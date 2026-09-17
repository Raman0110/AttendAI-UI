import { useState } from "react";
import { useSemesters, useCreateSemester, useUpdateSemester, useDeleteSemester } from "@/hooks/queries/useSemesters";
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
import { Input, Switch } from "antd";
import { Plus, Edit2, Trash2 } from "lucide-react";
import type { Semester } from "@/types/semester";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { semesterSchema } from "@/schemas/semester";
import type { z } from "zod";

type SemesterFormData = z.infer<typeof semesterSchema>;

const SemestersPage = () => {
  const { data: semestersRes, isLoading } = useSemesters();
  const createSemester = useCreateSemester();
  const updateSemester = useUpdateSemester();
  const deleteSemester = useDeleteSemester();
  const semesters = semestersRes?.data ?? [];
  const [modalOpen, setModalOpen] = useState(false);
  const [editingSemester, setEditingSemester] = useState<Semester | null>(null);
  const [deletingSemester, setDeletingSemester] = useState<Semester | null>(null);

  const isEditing = !!editingSemester;
  const { control, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<SemesterFormData>({
    resolver: zodResolver(semesterSchema),
    defaultValues: { code: "", name: "", description: "", is_active: true },
  });

  const openCreateModal = () => { setEditingSemester(null); reset({ code: "", name: "", description: "", is_active: true }); setModalOpen(true); };
  const openEditModal = (s: Semester) => { setEditingSemester(s); reset({ code: s.code, name: s.name, description: s.description || "", is_active: s.is_active }); setModalOpen(true); };
  const closeModal = () => { setModalOpen(false); setEditingSemester(null); reset({ code: "", name: "", description: "", is_active: true }); };

  const onSubmit = async (data: SemesterFormData) => {
    try {
      if (isEditing) {
        await updateSemester.mutateAsync({ id: editingSemester.id, ...data } as any);
        notifySuccess("Semester updated");
      } else {
        await createSemester.mutateAsync(data as any);
        notifySuccess("Semester created");
      }
      closeModal();
    } catch (error) { notifyError(getErrorMessage(error)); }
  };

  const handleDelete = async () => {
    if (!deletingSemester) return;
    try {
      await deleteSemester.mutateAsync(deletingSemester.id);
      notifySuccess("Semester deleted");
      setDeletingSemester(null);
    } catch (error) { notifyError(getErrorMessage(error)); }
  };

  const columns = [
    { title: "Code", dataIndex: "code", key: "code", sortable: true, render: (v: string) => <span className="font-semibold text-indigo-600 text-xs uppercase">{v}</span> },
    { title: "Name", dataIndex: "name", key: "name", sortable: true, render: (v: string) => <span className="font-medium text-text-main">{v}</span> },
    { title: "Description", dataIndex: "description", key: "description", render: (v: string | null) => v || <span className="text-text-muted">-</span> },
    { title: "Active", key: "is_active", dataIndex: "is_active", render: (v: boolean) => <StatusTag status={v ? "active" : "inactive"} /> },
    { title: "Created", dataIndex: "created_at", key: "created_at", render: (v: string) => <span className="text-sm text-text-muted">{formatDateTime(v)}</span> },
    { title: "", key: "actions", render: (_: unknown, r: Semester) => (
      <div className="flex gap-1 justify-end">
        <ActionButton icon={<Edit2 size={14} />} onClick={() => openEditModal(r)} title="Edit" variant="edit" />
        <ActionButton icon={<Trash2 size={14} />} onClick={() => setDeletingSemester(r)} title="Delete" variant="delete" />
      </div>
    )},
  ];

  return (
    <div>
      <PageHeader title="Semesters" subtitle="Manage academic semesters" extra={
        <FormButton onClick={openCreateModal}><Plus size={16} />Add Semester</FormButton>
      } />
      {!isLoading && semesters.length === 0 ? (
        <EmptyState title="No semesters" />
      ) : (
        <div className="bg-surface rounded-2xl border border-border-main shadow-sm overflow-hidden">
          <Table columns={columns} data={semesters} loading={isLoading} rowKey="id" />
        </div>
      )}
      <Modal title={isEditing ? "Edit Semester" : "Create Semester"} open={modalOpen} onClose={closeModal} width={460}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <FormField label="Code" error={errors.code?.message}>
            <Controller name="code" control={control} render={({ field }) => <Input {...field} placeholder="e.g. FALL-2025" />} />
          </FormField>
          <FormField label="Name" error={errors.name?.message}>
            <Controller name="name" control={control} render={({ field }) => <Input {...field} placeholder="Fall 2025" />} />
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
            <FormButton type="submit" loading={isSubmitting}>{isEditing ? "Update" : "Create"}</FormButton>
          </div>
        </form>
      </Modal>
      <ConfirmModal title="Delete Semester" description={`Delete semester "${deletingSemester?.name}"?`}
        open={!!deletingSemester} onClose={() => setDeletingSemester(null)} onConfirm={handleDelete} />
    </div>
  );
};

export default SemestersPage;