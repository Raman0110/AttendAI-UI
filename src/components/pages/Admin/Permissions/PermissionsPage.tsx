import { useEffect, useState } from "react";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { fetchPermissionsThunk, createPermissionThunk, updatePermissionThunk, deletePermissionThunk } from "@/redux/slices/permissionSlice";
import PageHeader from "@/components/atoms/common/PageHeader";
import Table from "@/components/organism/Table";
import Modal from "@/components/molecules/Modal";
import ConfirmModal from "@/components/molecules/ConfirmModal";
import EmptyState from "@/components/atoms/common/EmptyState";
import { notifySuccess, notifyError } from "@/components/atoms/common/Toast";
import { formatDateTime } from "@/utils/formatDate";
import { Button, Input } from "antd";
import { Plus, Edit2, Trash2 } from "lucide-react";
import type { Permission, PermissionCreateRequest, PermissionUpdateRequest } from "@/types/permission";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { permissionSchema } from "@/schemas/permission";
import type { z } from "zod";

type PermissionFormData = z.infer<typeof permissionSchema>;

const PermissionsPage = () => {
  const dispatch = useAppDispatch();
  const { permissions, loading } = useAppSelector((s) => s.permissions);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingPermission, setEditingPermission] = useState<Permission | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Permission | null>(null);

  const isEditing = !!editingPermission;
  const { control, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<PermissionFormData>({
    resolver: zodResolver(permissionSchema),
    defaultValues: { name: "", description: "" },
  });

  useEffect(() => { dispatch(fetchPermissionsThunk()); }, [dispatch]);

  const openAddModal = () => { setEditingPermission(null); reset({ name: "", description: "" }); setModalOpen(true); };
  const openEditModal = (p: Permission) => { setEditingPermission(p); reset({ name: p.name, description: p.description || undefined }); setModalOpen(true); };
  const closeModal = () => { setModalOpen(false); setEditingPermission(null); reset({ name: "", description: "" }); };

  const onSubmit = async (data: PermissionFormData) => {
    try {
      if (editingPermission) {
        await dispatch(updatePermissionThunk({ id: editingPermission.id, payload: data })).unwrap();
        notifySuccess("Permission updated");
      } else {
        await dispatch(createPermissionThunk(data)).unwrap();
        notifySuccess("Permission created");
      }
      closeModal();
    } catch { notifyError("Failed to save permission"); }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await dispatch(deletePermissionThunk(deleteTarget.id)).unwrap();
      notifySuccess("Permission deleted");
      setDeleteTarget(null);
    } catch { notifyError("Failed to delete permission"); }
  };

  const columns = [
    { title: "Name", dataIndex: "name", key: "name", render: (v: string) => <span className="font-medium text-gray-800">{v}</span> },
    { title: "Description", dataIndex: "description", key: "description", render: (v: string | null) => v || <span className="text-gray-300">-</span> },
    { title: "Created", dataIndex: "created_at", key: "created_at", render: (v: string) => <span className="text-sm text-gray-400">{formatDateTime(v)}</span> },
    { title: "", key: "actions", render: (_: unknown, r: Permission) => (
      <div className="flex gap-2 justify-end">
        <Button icon={<Edit2 size={14} />} size="small" onClick={() => openEditModal(r)} />
        <Button icon={<Trash2 size={14} />} size="small" danger onClick={() => setDeleteTarget(r)} />
      </div>
    )},
  ];

  return (
    <div>
      <PageHeader title="Permissions" subtitle="Manage system permissions" extra={
        <Button type="primary" icon={<Plus size={16} />} onClick={openAddModal}>Add Permission</Button>
      } />
      {!loading && permissions.length === 0 ? (
        <EmptyState title="No permissions" />
      ) : (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <Table columns={columns} data={permissions} loading={loading} rowKey="id" />
        </div>
      )}
      <Modal title={isEditing ? "Edit Permission" : "Add Permission"} open={modalOpen} onClose={closeModal} width={460}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Name</label>
            <Controller name="name" control={control} render={({ field }) => <Input {...field} placeholder="Permission name" />} />
            {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name.message}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Description</label>
            <Controller name="description" control={control} render={({ field }) => <Input {...field} placeholder="Permission description" />} />
            {errors.description && <p className="text-xs text-red-500 mt-1">{errors.description.message}</p>}
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button onClick={closeModal}>Cancel</Button>
            <Button type="primary" htmlType="submit" loading={isSubmitting}>{isEditing ? "Update" : "Create"}</Button>
          </div>
        </form>
      </Modal>
      <ConfirmModal title="Delete Permission" description={`Delete permission "${deleteTarget?.name}"?`}
        open={!!deleteTarget} onClose={() => setDeleteTarget(null)} onConfirm={handleDelete} />
    </div>
  );
};

export default PermissionsPage;
