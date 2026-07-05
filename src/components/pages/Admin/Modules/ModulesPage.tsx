import { useEffect, useState } from "react";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { fetchModulesThunk, createModuleThunk, updateModuleThunk, deleteModuleThunk } from "@/redux/slices/moduleSlice";
import PageHeader from "@/components/atoms/common/PageHeader";
import Table from "@/components/organism/Table";
import Modal from "@/components/molecules/Modal";
import ConfirmModal from "@/components/molecules/ConfirmModal";
import EmptyState from "@/components/atoms/common/EmptyState";
import { notifySuccess, notifyError } from "@/components/atoms/common/Toast";
import { formatDateTime } from "@/utils/formatDate";
import { Button, Input } from "antd";
import { Plus, Edit2, Trash2 } from "lucide-react";
import type { AuthModule, ModuleCreateRequest, ModuleUpdateRequest } from "@/types/module";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { moduleSchema } from "@/schemas/module";
import type { z } from "zod";

type ModuleFormData = z.infer<typeof moduleSchema>;

const ModulesPage = () => {
  const dispatch = useAppDispatch();
  const { modules, loading } = useAppSelector((s) => s.modules);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingModule, setEditingModule] = useState<AuthModule | null>(null);
  const [deletingModule, setDeletingModule] = useState<AuthModule | null>(null);

  const isEditing = !!editingModule;
  const { control, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<ModuleFormData>({
    resolver: zodResolver(moduleSchema),
    defaultValues: { name: "", description: "" },
  });

  useEffect(() => { dispatch(fetchModulesThunk()); }, [dispatch]);

  const openCreateModal = () => { setEditingModule(null); reset({ name: "", description: "" }); setModalOpen(true); };
  const openEditModal = (mod: AuthModule) => { setEditingModule(mod); reset({ name: mod.name, description: mod.description ?? "" }); setModalOpen(true); };
  const closeModal = () => { setModalOpen(false); setEditingModule(null); reset({ name: "", description: "" }); };

  const onSubmit = async (data: ModuleFormData) => {
    try {
      if (isEditing) {
        await dispatch(updateModuleThunk({ id: editingModule.id, payload: data })).unwrap();
        notifySuccess("Module updated");
      } else {
        await dispatch(createModuleThunk(data)).unwrap();
        notifySuccess("Module created");
      }
      closeModal();
    } catch { notifyError(`Failed to ${isEditing ? "update" : "create"} module`); }
  };

  const handleDelete = async () => {
    if (!deletingModule) return;
    try {
      await dispatch(deleteModuleThunk(deletingModule.id)).unwrap();
      notifySuccess("Module deleted");
      setDeletingModule(null);
    } catch { notifyError("Failed to delete module"); }
  };

  const columns = [
    { title: "Name", dataIndex: "name", key: "name", render: (v: string) => <span className="font-medium text-gray-800">{v}</span> },
    { title: "Description", dataIndex: "description", key: "description", render: (v: string | null) => v || <span className="text-gray-300">-</span> },
    { title: "Created", dataIndex: "created_at", key: "created_at", render: (v: string) => <span className="text-sm text-gray-400">{formatDateTime(v)}</span> },
    { title: "", key: "actions", render: (_: unknown, r: AuthModule) => (
      <div className="flex gap-2 justify-end">
        <Button icon={<Edit2 size={14} />} size="small" onClick={() => openEditModal(r)} />
        <Button icon={<Trash2 size={14} />} size="small" danger onClick={() => setDeletingModule(r)} />
      </div>
    )},
  ];

  return (
    <div>
      <PageHeader title="Modules" subtitle="Manage system modules" extra={
        <Button type="primary" icon={<Plus size={16} />} onClick={openCreateModal}>Add Module</Button>
      } />
      {!loading && modules.length === 0 ? (
        <EmptyState title="No modules" />
      ) : (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <Table columns={columns} data={modules} loading={loading} rowKey="id" />
        </div>
      )}
      <Modal title={isEditing ? "Edit Module" : "Create Module"} open={modalOpen} onClose={closeModal} width={460}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Name</label>
            <Controller name="name" control={control} render={({ field }) => <Input {...field} placeholder="Module name" />} />
            {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name.message}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Description</label>
            <Controller name="description" control={control} render={({ field }) => <Input {...field} placeholder="Module description" />} />
            {errors.description && <p className="text-xs text-red-500 mt-1">{errors.description.message}</p>}
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button onClick={closeModal}>Cancel</Button>
            <Button type="primary" htmlType="submit" loading={isSubmitting}>{isEditing ? "Update" : "Create"}</Button>
          </div>
        </form>
      </Modal>
      <ConfirmModal title="Delete Module" description={`Delete module "${deletingModule?.name}"?`}
        open={!!deletingModule} onClose={() => setDeletingModule(null)} onConfirm={handleDelete} />
    </div>
  );
};

export default ModulesPage;
