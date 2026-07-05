import { useEffect, useState } from "react";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { fetchRolesThunk, createRoleThunk, updateRoleThunk, deleteRoleThunk } from "@/redux/slices/roleSlice";
import PageHeader from "@/components/atoms/common/PageHeader";
import Table from "@/components/organism/Table";
import Modal from "@/components/molecules/Modal";
import ConfirmModal from "@/components/molecules/ConfirmModal";
import EmptyState from "@/components/atoms/common/EmptyState";
import { notifySuccess, notifyError } from "@/components/atoms/common/Toast";
import { formatDateTime } from "@/utils/formatDate";
import { Button, Input } from "antd";
import { Plus, Edit2, Trash2 } from "lucide-react";
import type { Role, RoleCreateRequest, RoleUpdateRequest } from "@/types/role";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { roleUpdateSchema } from "@/schemas/role";
import type { z } from "zod";

type RoleFormData = z.infer<typeof roleUpdateSchema>;

const RolesPage = () => {
  const dispatch = useAppDispatch();
  const { roles, loading } = useAppSelector((s) => s.roles);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingRole, setEditingRole] = useState<Role | null>(null);
  const [deletingRole, setDeletingRole] = useState<Role | null>(null);

  const isEditing = !!editingRole;
  const { control, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<RoleFormData>({
    resolver: zodResolver(roleUpdateSchema),
    defaultValues: { name: "", description: "" },
  });

  useEffect(() => { dispatch(fetchRolesThunk()); }, [dispatch]);

  const openCreateModal = () => { setEditingRole(null); reset({ name: "", description: "" }); setModalOpen(true); };
  const openEditModal = (role: Role) => { setEditingRole(role); reset({ name: role.name, description: role.description || undefined }); setModalOpen(true); };
  const closeModal = () => { setModalOpen(false); setEditingRole(null); reset({ name: "", description: "" }); };

  const onSubmit = async (data: RoleFormData) => {
    try {
      if (isEditing) {
        await dispatch(updateRoleThunk({ id: editingRole.id, payload: data })).unwrap();
        notifySuccess("Role updated");
      } else {
        await dispatch(createRoleThunk(data as RoleCreateRequest)).unwrap();
        notifySuccess("Role created");
      }
      closeModal();
    } catch { notifyError(`Failed to ${isEditing ? "update" : "create"} role`); }
  };

  const handleDelete = async () => {
    if (!deletingRole) return;
    try {
      await dispatch(deleteRoleThunk(deletingRole.id)).unwrap();
      notifySuccess("Role deleted");
      setDeletingRole(null);
    } catch { notifyError("Failed to delete role"); }
  };

  const columns = [
    { title: "Name", dataIndex: "name", key: "name", render: (v: string) => <span className="font-medium text-gray-800">{v}</span> },
    { title: "Description", dataIndex: "description", key: "description", render: (v: string | null) => v || <span className="text-gray-300">-</span> },
    { title: "Created", dataIndex: "created_at", key: "created_at", render: (v: string) => <span className="text-sm text-gray-400">{formatDateTime(v)}</span> },
    { title: "", key: "actions", render: (_: unknown, r: Role) => (
      <div className="flex gap-2 justify-end">
        <Button icon={<Edit2 size={14} />} size="small" onClick={() => openEditModal(r)} />
        <Button icon={<Trash2 size={14} />} size="small" danger onClick={() => setDeletingRole(r)} />
      </div>
    )},
  ];

  return (
    <div>
      <PageHeader title="Roles" subtitle="Manage user roles" extra={
        <Button type="primary" icon={<Plus size={16} />} onClick={openCreateModal}>Add Role</Button>
      } />
      {!loading && roles.length === 0 ? (
        <EmptyState title="No roles" />
      ) : (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <Table columns={columns} data={roles} loading={loading} rowKey="id" />
        </div>
      )}
      <Modal title={isEditing ? "Edit Role" : "Create Role"} open={modalOpen} onClose={closeModal} width={460}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Name</label>
            <Controller name="name" control={control} render={({ field }) => <Input {...field} placeholder="Role name" />} />
            {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name.message}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Description</label>
            <Controller name="description" control={control} render={({ field }) => <Input {...field} placeholder="Role description" />} />
            {errors.description && <p className="text-xs text-red-500 mt-1">{errors.description.message}</p>}
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button onClick={closeModal}>Cancel</Button>
            <Button type="primary" htmlType="submit" loading={isSubmitting}>{isEditing ? "Update" : "Create"}</Button>
          </div>
        </form>
      </Modal>
      <ConfirmModal title="Delete Role" description={`Delete role "${deletingRole?.name}"?`}
        open={!!deletingRole} onClose={() => setDeletingRole(null)} onConfirm={handleDelete} />
    </div>
  );
};

export default RolesPage;
