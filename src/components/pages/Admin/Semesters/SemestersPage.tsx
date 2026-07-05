import { useEffect, useState } from "react";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { fetchSemestersThunk, createSemesterThunk, updateSemesterThunk, deleteSemesterThunk } from "@/redux/slices/semesterSlice";
import { fetchProgramsThunk } from "@/redux/slices/programSlice";
import PageHeader from "@/components/atoms/common/PageHeader";
import Table from "@/components/organism/Table";
import Modal from "@/components/molecules/Modal";
import ConfirmModal from "@/components/molecules/ConfirmModal";
import EmptyState from "@/components/atoms/common/EmptyState";
import StatusTag from "@/components/atoms/common/StatusTag";
import { notifySuccess, notifyError } from "@/components/atoms/common/Toast";
import { formatDateTime } from "@/utils/formatDate";
import { Button, Input, Switch, Select } from "antd";
import { Plus, Edit2, Trash2 } from "lucide-react";
import type { Semester, SemesterCreateRequest, SemesterUpdateRequest } from "@/types/semester";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { semesterSchema } from "@/schemas/semester";
import type { z } from "zod";

type SemesterFormData = z.infer<typeof semesterSchema>;

const SemestersPage = () => {
  const dispatch = useAppDispatch();
  const { semesters, loading } = useAppSelector((s) => s.semesters);
  const { programs } = useAppSelector((s) => s.programs);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingSemester, setEditingSemester] = useState<Semester | null>(null);
  const [deletingSemester, setDeletingSemester] = useState<Semester | null>(null);

  const isEditing = !!editingSemester;
  const { control, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<SemesterFormData>({
    resolver: zodResolver(semesterSchema),
    defaultValues: { code: "", name: "", description: "", is_active: true, program_id: undefined },
  });

  useEffect(() => { dispatch(fetchSemestersThunk()); dispatch(fetchProgramsThunk()); }, [dispatch]);

  const openCreateModal = () => { setEditingSemester(null); reset({ code: "", name: "", description: "", is_active: true, program_id: undefined }); setModalOpen(true); };
  const openEditModal = (s: Semester) => { setEditingSemester(s); reset({ code: s.code, name: s.name, description: s.description || "", is_active: s.is_active, program_id: s.program_id || undefined }); setModalOpen(true); };
  const closeModal = () => { setModalOpen(false); setEditingSemester(null); reset({ code: "", name: "", description: "", is_active: true, program_id: undefined }); };

  const onSubmit = async (data: SemesterFormData) => {
    try {
      if (isEditing) {
        await dispatch(updateSemesterThunk({ id: editingSemester.id, payload: data })).unwrap();
        notifySuccess("Semester updated");
      } else {
        await dispatch(createSemesterThunk(data)).unwrap();
        notifySuccess("Semester created");
      }
      closeModal();
    } catch { notifyError(`Failed to ${isEditing ? "update" : "create"} semester`); }
  };

  const handleDelete = async () => {
    if (!deletingSemester) return;
    try {
      await dispatch(deleteSemesterThunk(deletingSemester.id)).unwrap();
      notifySuccess("Semester deleted");
      setDeletingSemester(null);
    } catch { notifyError("Failed to delete semester"); }
  };

  const columns = [
    { title: "Code", dataIndex: "code", key: "code", render: (v: string) => <span className="font-semibold text-indigo-600 text-xs uppercase">{v}</span> },
    { title: "Name", dataIndex: "name", key: "name", render: (v: string) => <span className="font-medium text-gray-800">{v}</span> },
    { title: "Program", dataIndex: "program_name", key: "program_name", render: (v: string | null) => v || <span className="text-gray-300">-</span> },
    { title: "Description", dataIndex: "description", key: "description", render: (v: string | null) => v || <span className="text-gray-300">-</span> },
    { title: "Active", key: "is_active", dataIndex: "is_active", render: (v: boolean) => <StatusTag status={v ? "active" : "inactive"} /> },
    { title: "Created", dataIndex: "created_at", key: "created_at", render: (v: string) => <span className="text-sm text-gray-400">{formatDateTime(v)}</span> },
    { title: "", key: "actions", render: (_: unknown, r: Semester) => (
      <div className="flex gap-2 justify-end">
        <Button icon={<Edit2 size={14} />} size="small" onClick={() => openEditModal(r)} />
        <Button icon={<Trash2 size={14} />} size="small" danger onClick={() => setDeletingSemester(r)} />
      </div>
    )},
  ];

  return (
    <div>
      <PageHeader title="Semesters" subtitle="Manage academic semesters" extra={
        <Button type="primary" icon={<Plus size={16} />} onClick={openCreateModal}>Add Semester</Button>
      } />
      {!loading && semesters.length === 0 ? (
        <EmptyState title="No semesters" />
      ) : (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <Table columns={columns} data={semesters} loading={loading} rowKey="id" />
        </div>
      )}
      <Modal title={isEditing ? "Edit Semester" : "Create Semester"} open={modalOpen} onClose={closeModal} width={460}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Code</label>
            <Controller name="code" control={control} render={({ field }) => <Input {...field} placeholder="e.g. FALL-2025" />} />
            {errors.code && <p className="text-xs text-red-500 mt-1">{errors.code.message}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Name</label>
            <Controller name="name" control={control} render={({ field }) => <Input {...field} placeholder="Fall 2025" />} />
            {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name.message}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Description</label>
            <Controller name="description" control={control} render={({ field }) => <Input {...field} placeholder="Optional description" />} />
            {errors.description && <p className="text-xs text-red-500 mt-1">{errors.description.message}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Program</label>
            <Controller name="program_id" control={control} render={({ field: { value, onChange } }) => (
              <Select style={{ width: "100%" }} placeholder="Select program" allowClear
                value={value || undefined} onChange={onChange}
                options={programs.map((p) => ({ label: p.name, value: p.id }))} />
            )} />
          </div>
          <div className="flex items-center gap-3">
            <label className="text-sm font-medium text-gray-700">Active</label>
            <Controller name="is_active" control={control} render={({ field: { value, onChange } }) => (
              <Switch checked={value} onChange={onChange} />
            )} />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button onClick={closeModal}>Cancel</Button>
            <Button type="primary" htmlType="submit" loading={isSubmitting}>{isEditing ? "Update" : "Create"}</Button>
          </div>
        </form>
      </Modal>
      <ConfirmModal title="Delete Semester" description={`Delete semester "${deletingSemester?.name}"?`}
        open={!!deletingSemester} onClose={() => setDeletingSemester(null)} onConfirm={handleDelete} />
    </div>
  );
};

export default SemestersPage;
