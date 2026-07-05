import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { fetchProgramsThunk, createProgramThunk, updateProgramThunk, deleteProgramThunk } from "@/redux/slices/programSlice";
import PageHeader from "@/components/atoms/common/PageHeader";
import Table from "@/components/organism/Table";
import Modal from "@/components/molecules/Modal";
import ConfirmModal from "@/components/molecules/ConfirmModal";
import EmptyState from "@/components/atoms/common/EmptyState";
import StatusTag from "@/components/atoms/common/StatusTag";
import { notifySuccess, notifyError } from "@/components/atoms/common/Toast";
import { formatDateTime } from "@/utils/formatDate";
import { Button, Input, Switch } from "antd";
import { Plus, Edit2, Trash2 } from "lucide-react";
import type { Program, ProgramCreateRequest, ProgramUpdateRequest } from "@/types/program";
import { programSchema } from "@/schemas/program";

const ProgramsPage = () => {
  const dispatch = useAppDispatch();
  const { programs, loading } = useAppSelector((s) => s.programs);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProgram, setEditingProgram] = useState<Program | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Program | null>(null);
  const [deleting, setDeleting] = useState(false);

  const { control, handleSubmit, reset, formState: { errors } } = useForm<ProgramCreateRequest>({
    resolver: zodResolver(programSchema),
    defaultValues: { code: "", name: "", description: "", is_active: true },
  });

  useEffect(() => { dispatch(fetchProgramsThunk()); }, [dispatch]);

  const openCreateModal = () => { setEditingProgram(null); reset({ code: "", name: "", description: "", is_active: true }); setModalOpen(true); };
  const openEditModal = (program: Program) => { setEditingProgram(program); reset({ code: program.code, name: program.name, description: program.description ?? "", is_active: program.is_active }); setModalOpen(true); };
  const closeModal = () => { setModalOpen(false); setEditingProgram(null); reset({ code: "", name: "", description: "", is_active: true }); };

  const onSubmit = async (data: ProgramCreateRequest) => {
    if (editingProgram) {
      const result = await dispatch(updateProgramThunk({ id: editingProgram.id, payload: data as ProgramUpdateRequest }));
      if (updateProgramThunk.fulfilled.match(result)) { notifySuccess("Program updated"); closeModal(); }
      else { notifyError("Failed to update program"); }
    } else {
      const result = await dispatch(createProgramThunk(data));
      if (createProgramThunk.fulfilled.match(result)) { notifySuccess("Program created"); closeModal(); }
      else { notifyError("Failed to create program"); }
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    const result = await dispatch(deleteProgramThunk(deleteTarget.id));
    if (deleteProgramThunk.fulfilled.match(result)) { notifySuccess("Program deleted"); setDeleteTarget(null); }
    else { notifyError("Failed to delete program"); }
    setDeleting(false);
  };

  const columns = [
    { title: "Code", dataIndex: "code", key: "code", render: (v: string) => <span className="font-semibold text-indigo-600 text-xs uppercase">{v}</span> },
    { title: "Name", dataIndex: "name", key: "name", render: (v: string) => <span className="font-medium text-gray-800">{v}</span> },
    { title: "Description", dataIndex: "description", key: "description", render: (desc: string | null) => desc ?? <span className="text-gray-300">-</span> },
    { title: "Active", key: "is_active", render: (_: unknown, r: Program) => <StatusTag status={r.is_active ? "active" : "inactive"} /> },
    { title: "Created", dataIndex: "created_at", key: "created_at", render: (date: string) => <span className="text-sm text-gray-400">{formatDateTime(date)}</span> },
    { title: "", key: "actions", render: (_: unknown, r: Program) => (
      <div className="flex gap-2 justify-end">
        <Button icon={<Edit2 size={14} />} size="small" onClick={() => openEditModal(r)} />
        <Button icon={<Trash2 size={14} />} size="small" danger onClick={() => setDeleteTarget(r)} />
      </div>
    )},
  ];

  return (
    <div>
      <PageHeader title="Programs" subtitle="Manage academic programs" extra={
        <Button type="primary" icon={<Plus size={16} />} onClick={openCreateModal}>Add Program</Button>
      } />
      {!loading && programs.length === 0 ? (
        <EmptyState title="No programs" />
      ) : (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <Table columns={columns} data={programs} loading={loading} rowKey="id" />
        </div>
      )}
      <Modal open={modalOpen} onClose={closeModal} title={editingProgram ? "Edit Program" : "Add Program"} width={520}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Code</label>
            <Controller name="code" control={control} render={({ field }) => <Input {...field} placeholder="e.g. CS101" />} />
            {errors.code && <p className="text-xs text-red-500 mt-1">{errors.code.message}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
            <Controller name="name" control={control} render={({ field }) => <Input {...field} placeholder="Computer Science" />} />
            {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name.message}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <Controller name="description" control={control} render={({ field }) => <Input {...field} placeholder="Optional description" />} />
            {errors.description && <p className="text-xs text-red-500 mt-1">{errors.description.message}</p>}
          </div>
          <div className="flex items-center gap-3">
            <label className="text-sm font-medium text-gray-700">Active</label>
            <Controller name="is_active" control={control} render={({ field: { value, onChange } }) => (
              <Switch checked={value} onChange={onChange} />
            )} />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button onClick={closeModal}>Cancel</Button>
            <Button type="primary" htmlType="submit">{editingProgram ? "Update" : "Create"}</Button>
          </div>
        </form>
      </Modal>
      <ConfirmModal title="Delete Program?" description={`Delete "${deleteTarget?.name}"?`}
        open={!!deleteTarget} onClose={() => setDeleteTarget(null)} onConfirm={handleDelete} loading={deleting} />
    </div>
  );
};

export default ProgramsPage;
