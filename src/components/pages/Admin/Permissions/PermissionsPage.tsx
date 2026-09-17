import { useState } from "react";
import { usePermissions, useCreatePermission, useUpdatePermission, useDeletePermission } from "@/hooks/queries/usePermissions";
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
import type { Permission, PermissionCreateRequest } from "@/types/permission";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { permissionSchema } from "@/schemas/permission";
import type { z } from "zod";

type PermissionFormData = z.infer<typeof permissionSchema>;

const PermissionsPage = () => {
  const { data: permissionsRes, isLoading } = usePermissions();
  const createPermission = useCreatePermission();
  const updatePermission = useUpdatePermission();
  const deletePermission = useDeletePermission();
  const permissions = permissionsRes?.data ?? [];
  const [modalOpen, setModalOpen] = useState(false);
  const [editingPermission, setEditingPermission] = useState<Permission | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Permission | null>(null);

  const isEditing = !!editingPermission;
  const { control, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<PermissionFormData>({
    resolver: zodResolver(permissionSchema),
    defaultValues: { name: "", description: "" },
  });

  const openAddModal = () => { setEditingPermission(null); reset({ name: "", description: "" }); setModalOpen(true); };
  const openEditModal = (p: Permission) => { setEditingPermission(p); reset({ name: p.name, description: p.description || undefined }); setModalOpen(true); };
  const closeModal = () => { setModalOpen(false); setEditingPermission(null); reset({ name: "", description: "" }); };

  const onSubmit = async (data: PermissionFormData) => {
    try {
      if (editingPermission) {
        await updatePermission.mutateAsync({ id: editingPermission.id, ...data } as any);
        notifySuccess("Permission updated");
      } else {
        await createPermission.mutateAsync(data as PermissionCreateRequest);
        notifySuccess("Permission created");
      }
      closeModal();
    } catch (error) { notifyError(getErrorMessage(error)); }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deletePermission.mutateAsync(deleteTarget.id);
      notifySuccess("Permission deleted");
      setDeleteTarget(null);
    } catch (error) { notifyError(getErrorMessage(error)); }
  };

  const columns = [
    { title: "Name", dataIndex: "name", key: "name", sortable: true, render: (v: string) => <span className="font-medium text-text-main">{v}</span> },
    { title: "Description", dataIndex: "description", key: "description", sortable: true, render: (v: string | null) => v || <span className="text-text-muted">-</span> },
    { title: "Created", dataIndex: "created_at", key: "created_at", render: (v: string) => <span className="text-sm text-text-muted">{formatDateTime(v)}</span> },
    { title: "", key: "actions", render: (_: unknown, r: Permission) => (
      <div className="flex gap-1 justify-end">
        <ActionButton icon={<Edit2 size={14} />} onClick={() => openEditModal(r)} title="Edit" variant="edit" />
        <ActionButton icon={<Trash2 size={14} />} onClick={() => setDeleteTarget(r)} title="Delete" variant="delete" />
      </div>
    )},
  ];

  return (
    <div>
      <PageHeader title="Permissions" subtitle="Manage system permissions" extra={
        <FormButton onClick={openAddModal}><Plus size={16} />Add Permission</FormButton>
      } />
      {!isLoading && permissions.length === 0 ? (
        <EmptyState title="No permissions" />
      ) : (
        <div className="bg-surface rounded-2xl border border-border-main shadow-sm overflow-hidden">
          <Table columns={columns} data={permissions} loading={isLoading} rowKey="id" />
        </div>
      )}
      <Modal title={isEditing ? "Edit Permission" : "Add Permission"} open={modalOpen} onClose={closeModal} width={460}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <FormField label="Name" error={errors.name?.message}>
            <Controller name="name" control={control} render={({ field }) => <Input {...field} placeholder="Permission name" />} />
          </FormField>
          <FormField label="Description" error={errors.description?.message}>
            <Controller name="description" control={control} render={({ field }) => <Input {...field} placeholder="Permission description" />} />
          </FormField>
          <div className="flex justify-end gap-3 pt-2">
            <FormButton variant="outline" onClick={closeModal}>Cancel</FormButton>
            <FormButton type="submit" loading={isSubmitting}>{isEditing ? "Update" : "Create"}</FormButton>
          </div>
        </form>
      </Modal>
      <ConfirmModal title="Delete Permission" description={`Delete permission "${deleteTarget?.name}"?`}
        open={!!deleteTarget} onClose={() => setDeleteTarget(null)} onConfirm={handleDelete} />
    </div>
  );
};

export default PermissionsPage;
