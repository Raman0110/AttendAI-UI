import { useState, useEffect } from "react";
import { useRoles, useRolesCount, useCreateRole, useUpdateRole, useDeleteRole } from "@/hooks/queries/useRoles";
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
import type { Role, RoleCreateRequest, RoleUpdateRequest } from "@/types/role";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { roleUpdateSchema } from "@/schemas/role";
import type { z } from "zod";

type RoleFormData = z.infer<typeof roleUpdateSchema>;

const RolesPage = () => {
  const [search, setSearch] = useState("");
  const [debounced, setDebounced] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  useEffect(() => { const t = setTimeout(() => { setDebounced(search); setPage(1); }, 300); return () => clearTimeout(t); }, [search]);
  const { data: rolesRes, isLoading } = useRoles({ search: debounced || undefined, skip: (page - 1) * pageSize, limit: pageSize });
  const roles = rolesRes?.data ?? [];
  const { data: countRes } = useRolesCount(debounced || undefined);
  const totalRoles = countRes?.data ?? roles.length;
  const createRole = useCreateRole();
  const updateRole = useUpdateRole();
  const deleteRole = useDeleteRole();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingRole, setEditingRole] = useState<Role | null>(null);
  const [deletingRole, setDeletingRole] = useState<Role | null>(null);

  const isEditing = !!editingRole;
  const { control, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<RoleFormData>({
    resolver: zodResolver(roleUpdateSchema),
    defaultValues: { name: "", description: "" },
  });

  const openCreateModal = () => { setEditingRole(null); reset({ name: "", description: "" }); setModalOpen(true); };
  const openEditModal = (role: Role) => { setEditingRole(role); reset({ name: role.name, description: role.description || undefined }); setModalOpen(true); };
  const closeModal = () => { setModalOpen(false); setEditingRole(null); reset({ name: "", description: "" }); };

  const onSubmit = async (data: RoleFormData) => {
    try {
      if (isEditing) {
        await updateRole.mutateAsync({ id: editingRole.id, ...data });
        notifySuccess("Role updated");
      } else {
        await createRole.mutateAsync(data as RoleCreateRequest);
        notifySuccess("Role created");
      }
      closeModal();
    } catch (error) { notifyError(getErrorMessage(error)); }
  };

  const handleDelete = async () => {
    if (!deletingRole) return;
    try {
      await deleteRole.mutateAsync(deletingRole.id);
      notifySuccess("Role deleted");
      setDeletingRole(null);
    } catch (error) { notifyError(getErrorMessage(error)); }
  };

  const columns = [
    { title: "Name", dataIndex: "name", key: "name", sortable: true, render: (v: string) => <span className="font-medium text-text-main">{v}</span> },
    { title: "Description", dataIndex: "description", key: "description", sortable: true, render: (v: string | null) => v || <span className="text-text-muted">-</span> },
    { title: "Created", dataIndex: "created_at", key: "created_at", sortable: true, render: (v: string) => <span className="text-sm text-text-muted">{formatDateTime(v)}</span> },
    { title: "", key: "actions", render: (_: unknown, r: Role) => (
      <div className="flex gap-1 justify-end">
        <ActionButton icon={<Edit2 size={14} />} onClick={() => openEditModal(r)} title="Edit" variant="edit" />
        <ActionButton icon={<Trash2 size={14} />} onClick={() => setDeletingRole(r)} title="Delete" variant="delete" />
      </div>
    )},
  ];

  return (
    <div>
      <PageHeader title="Roles" subtitle="Manage user roles" extra={
        <FormButton onClick={openCreateModal}><Plus size={16} />Add Role</FormButton>
      } />
      <div className="mb-4">
        <Input.Search placeholder="Search roles by name" allowClear value={search} onChange={(e) => setSearch(e.target.value)} style={{ maxWidth: 320 }} />
      </div>
      {!isLoading && roles.length === 0 && !debounced ? (
        <EmptyState title="No roles" />
      ) : (
        <div className="bg-surface rounded-2xl border border-border-main shadow-sm overflow-hidden">
          <Table
            columns={columns}
            data={roles}
            loading={isLoading}
            rowKey="id"
            pagination={{ current: page, pageSize, total: totalRoles, showSizeChanger: true, pageSizeOptions: ["10", "20", "50", "100"], showTotal: (t: number) => `Total ${t} roles`, onChange: (p: number, ps: number) => { setPage(p); setPageSize(ps); } }}
          />
        </div>
      )}
      <Modal title={isEditing ? "Edit Role" : "Create Role"} open={modalOpen} onClose={closeModal} width={460}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <FormField label="Name" error={errors.name?.message}>
            <Controller name="name" control={control} render={({ field }) => <Input {...field} placeholder="Role name" />} />
          </FormField>
          <FormField label="Description" error={errors.description?.message}>
            <Controller name="description" control={control} render={({ field }) => <Input {...field} placeholder="Role description" />} />
          </FormField>
          <div className="flex justify-end gap-3 pt-2">
            <FormButton variant="outline" onClick={closeModal}>Cancel</FormButton>
            <FormButton type="submit" loading={isSubmitting}>{isEditing ? "Update" : "Create"}</FormButton>
          </div>
        </form>
      </Modal>
      <ConfirmModal title="Delete Role" description={`Delete role "${deletingRole?.name}"?`}
        open={!!deletingRole} onClose={() => setDeletingRole(null)} onConfirm={handleDelete} />
    </div>
  );
};

export default RolesPage;
