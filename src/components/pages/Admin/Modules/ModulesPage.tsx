import { useState } from "react";
import { useModules, useCreateModule, useUpdateModule, useDeleteModule } from "@/hooks/queries/useModules";
import PageHeader from "@/components/atoms/common/PageHeader";
import Table from "@/components/organism/Table";
import Modal from "@/components/molecules/Modal";
import ConfirmModal from "@/components/molecules/ConfirmModal";
import EmptyState from "@/components/atoms/common/EmptyState";
import ActionButton from "@/components/atoms/common/ActionButton";
import FormField from "@/components/atoms/common/FormField";
import FormButton from "@/components/atoms/common/FormButton";
import { notifySuccess, notifyError } from "@/components/atoms/common/Toast";
import { getErrorMessage } from "@/utils/helpers";
import { formatDateTime } from "@/utils/formatDate";
import { Input } from "antd";
import { Plus, Edit2, Trash2 } from "lucide-react";
import type { AuthModule, ModuleCreateRequest } from "@/types/module";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { moduleSchema } from "@/schemas/module";
import type { z } from "zod";

type ModuleFormData = z.infer<typeof moduleSchema>;

const ModulesPage = () => {
  const { data: modulesRes, isLoading } = useModules();
  const createModule = useCreateModule();
  const updateModule = useUpdateModule();
  const deleteModule = useDeleteModule();
  const modules = modulesRes?.data ?? [];
  const [modalOpen, setModalOpen] = useState(false);
  const [editingModule, setEditingModule] = useState<AuthModule | null>(null);
  const [deletingModule, setDeletingModule] = useState<AuthModule | null>(null);

  const isEditing = !!editingModule;
  const { control, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<ModuleFormData>({
    resolver: zodResolver(moduleSchema),
    defaultValues: { name: "", description: "" },
  });

  const openCreateModal = () => { setEditingModule(null); reset({ name: "", description: "" }); setModalOpen(true); };
  const openEditModal = (mod: AuthModule) => { setEditingModule(mod); reset({ name: mod.name, description: mod.description ?? "" }); setModalOpen(true); };
  const closeModal = () => { setModalOpen(false); setEditingModule(null); reset({ name: "", description: "" }); };

  const onSubmit = async (data: ModuleFormData) => {
    try {
      if (isEditing) {
        await updateModule.mutateAsync({ id: editingModule.id, ...data } as any);
        notifySuccess("Module updated");
      } else {
        await createModule.mutateAsync(data as ModuleCreateRequest);
        notifySuccess("Module created");
      }
      closeModal();
    } catch (error) { notifyError(getErrorMessage(error)); }
  };

  const handleDelete = async () => {
    if (!deletingModule) return;
    try {
      await deleteModule.mutateAsync(deletingModule.id);
      notifySuccess("Module deleted");
      setDeletingModule(null);
    } catch (error) { notifyError(getErrorMessage(error)); }
  };

  const columns = [
    { title: "Name", dataIndex: "name", key: "name", sortable: true, render: (v: string) => <span className="font-medium text-text-main">{v}</span> },
    { title: "Description", dataIndex: "description", key: "description", sortable: true, render: (v: string | null) => v || <span className="text-text-muted">-</span> },
    { title: "Created", dataIndex: "created_at", key: "created_at", render: (v: string) => <span className="text-sm text-text-muted">{formatDateTime(v)}</span> },
    { title: "", key: "actions", render: (_: unknown, r: AuthModule) => (
      <div className="flex gap-1 justify-end">
        <ActionButton icon={<Edit2 size={14} />} onClick={() => openEditModal(r)} title="Edit" variant="edit" />
        <ActionButton icon={<Trash2 size={14} />} onClick={() => setDeletingModule(r)} title="Delete" variant="delete" />
      </div>
    )},
  ];

  return (
    <div>
      <PageHeader title="Modules" subtitle="Manage system modules" extra={
        <FormButton onClick={openCreateModal}><Plus size={16} />Add Module</FormButton>
      } />
      {!isLoading && modules.length === 0 ? (
        <EmptyState title="No modules" />
      ) : (
        <div className="bg-surface rounded-2xl border border-border-main shadow-sm overflow-hidden">
          <Table columns={columns} data={modules} loading={isLoading} rowKey="id" />
        </div>
      )}
      <Modal title={isEditing ? "Edit Module" : "Create Module"} open={modalOpen} onClose={closeModal} width={460}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <FormField label="Name" error={errors.name?.message}>
            <Controller name="name" control={control} render={({ field }) => <Input {...field} placeholder="Module name" />} />
          </FormField>
          <FormField label="Description" error={errors.description?.message}>
            <Controller name="description" control={control} render={({ field }) => <Input {...field} placeholder="Module description" />} />
          </FormField>
          <div className="flex justify-end gap-3 pt-2">
            <FormButton variant="outline" onClick={closeModal}>Cancel</FormButton>
            <FormButton type="submit" loading={isSubmitting}>{isEditing ? "Update" : "Create"}</FormButton>
          </div>
        </form>
      </Modal>
      <ConfirmModal title="Delete Module" description={`Delete module "${deletingModule?.name}"?`}
        open={!!deletingModule} onClose={() => setDeletingModule(null)} onConfirm={handleDelete} />
    </div>
  );
};

export default ModulesPage;
