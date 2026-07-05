import { useEffect, useState } from "react";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { fetchUsersThunk, deleteUserThunk, updateUserThunk } from "@/redux/slices/userSlice";
import { fetchRolesThunk } from "@/redux/slices/roleSlice";
import { fetchProgramsThunk } from "@/redux/slices/programSlice";
import { fetchSemestersThunk } from "@/redux/slices/semesterSlice";
import { fetchTeacherAssignmentsThunk, bulkAssignTeacherThunk, unassignTeacherThunk } from "@/redux/slices/teacherAssignmentSlice";
import PageHeader from "@/components/atoms/common/PageHeader";
import Table from "@/components/organism/Table";
import Modal from "@/components/molecules/Modal";
import ConfirmModal from "@/components/molecules/ConfirmModal";
import StatusTag from "@/components/atoms/common/StatusTag";
import EmptyState from "@/components/atoms/common/EmptyState";
import { notifySuccess, notifyError } from "@/components/atoms/common/Toast";
import { formatDateTime } from "@/utils/formatDate";
import { Button, Select, Input, Switch, Tag } from "antd";
import { Plus, Edit2, Trash2, BookOpen } from "lucide-react";
import type { User } from "@/types/user";
import type { Role } from "@/types/role";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { userUpdateSchema } from "@/schemas/user";
import { registerSchema } from "@/schemas/auth";
import { registerApi } from "@/api/auth";
import type { z } from "zod";

type RegisterFormData = z.infer<typeof registerSchema>;
type UpdateFormData = z.infer<typeof userUpdateSchema>;

const UsersPage = () => {
  const dispatch = useAppDispatch();
  const { users, loading } = useAppSelector((s) => s.users);
  const { roles } = useAppSelector((s) => s.roles);
  const { programs } = useAppSelector((s) => s.programs);
  const { semesters } = useAppSelector((s) => s.semesters);
  const { assignments } = useAppSelector((s) => s.teacherAssignments);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [deletingUser, setDeletingUser] = useState<User | null>(null);
  const [addRole, setAddRole] = useState<string>();
  const [addProgram, setAddProgram] = useState<string | undefined>(undefined);
  const [addSemester, setAddSemester] = useState<string | undefined>(undefined);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [assigningUser, setAssigningUser] = useState<User | null>(null);
  const [selectedProgram, setSelectedProgram] = useState<string | undefined>(undefined);
  const [selectedSemester, setSelectedSemester] = useState<string | undefined>(undefined);

  const isEditing = !!editingUser;

  const addForm = useForm<RegisterFormData>({ resolver: zodResolver(registerSchema), defaultValues: { username: "", email: "", password: "", confirm_password: "", full_name: "" } });
  const editForm = useForm<UpdateFormData>({ resolver: zodResolver(userUpdateSchema), defaultValues: { username: "", email: "", full_name: "", role: "" } });

  useEffect(() => { dispatch(fetchUsersThunk()); dispatch(fetchRolesThunk()); dispatch(fetchProgramsThunk()); dispatch(fetchSemestersThunk()); }, [dispatch]);

  const openAddModal = () => {
    setEditingUser(null);
    setAddRole(undefined);
    setAddProgram(undefined);
    setAddSemester(undefined);
    addForm.reset({ username: "", email: "", password: "", confirm_password: "", full_name: "" });
    setModalOpen(true);
  };

  const openEditModal = (user: User) => {
    setEditingUser(user);
    setAddProgram(user.program_id || undefined);
    setAddSemester(user.semester_id || undefined);
    editForm.reset({ username: user.username, email: user.email, full_name: user.full_name || "", role: user.role || "" });
    setModalOpen(true);
  };

  const closeModal = () => { setModalOpen(false); setEditingUser(null); addForm.reset(); editForm.reset(); setAddProgram(undefined); setAddSemester(undefined); };

  const onAdd = async (data: RegisterFormData) => {
    try {
      const { confirm_password, ...registerData } = data;
      await registerApi({
        ...registerData,
        role: addRole,
        program_id: addRole === "student" ? addProgram : undefined,
        semester_id: addRole === "student" ? addSemester : undefined,
      });
      notifySuccess("User created");
      dispatch(fetchUsersThunk());
      closeModal();
    } catch { notifyError("Failed to create user"); }
  };

  const onEdit = async (data: UpdateFormData) => {
    if (!editingUser) return;
    try {
      await dispatch(updateUserThunk({
        id: editingUser.id,
        payload: { ...data, program_id: addProgram, semester_id: addSemester },
      })).unwrap();
      notifySuccess("User updated");
      closeModal();
    } catch { notifyError("Failed to update user"); }
  };

  const handleDelete = async () => {
    if (!deletingUser) return;
    setDeleteLoading(true);
    try {
      await dispatch(deleteUserThunk(deletingUser.id)).unwrap();
      notifySuccess("User deleted");
      setDeletingUser(null);
    } catch { notifyError("Failed to delete user"); }
    setDeleteLoading(false);
  };

  const handleToggleActive = async (user: User, checked: boolean) => {
    try {
      await dispatch(updateUserThunk({ id: user.id, payload: { is_active: checked } as unknown as UpdateFormData })).unwrap();
      notifySuccess(`User ${checked ? "activated" : "deactivated"}`);
    } catch { notifyError("Failed to update user status"); }
  };

  const openAssignModal = (user: User) => {
    setAssigningUser(user);
    dispatch(fetchTeacherAssignmentsThunk(user.id));
    setSelectedProgram(undefined);
    setSelectedSemester(undefined);
    setAssignModalOpen(true);
  };

  const handleAssign = async () => {
    if (!assigningUser || !selectedProgram || !selectedSemester) return;
    try {
      await dispatch(bulkAssignTeacherThunk({
        userId: assigningUser.id,
        assignments: [{ program_id: selectedProgram, semester_id: selectedSemester }],
      })).unwrap();
      notifySuccess("Teacher assigned");
      dispatch(fetchTeacherAssignmentsThunk(assigningUser.id));
      setSelectedProgram(undefined);
      setSelectedSemester(undefined);
    } catch { notifyError("Failed to assign teacher"); }
  };

  const handleUnassign = async (assignmentId: string) => {
    if (!assigningUser) return;
    try {
      await dispatch(unassignTeacherThunk({ userId: assigningUser.id, assignmentId })).unwrap();
      notifySuccess("Teacher unassigned");
    } catch { notifyError("Failed to unassign teacher"); }
  };

  const columns = [
    { key: "username", title: "Username", dataIndex: "username", render: (v: string) => <span className="font-medium text-gray-800">{v}</span> },
    { key: "email", title: "Email", dataIndex: "email", render: (v: string) => <span className="text-gray-500">{v}</span> },
    { key: "full_name", title: "Full Name", dataIndex: "full_name", render: (v: string | null) => v || <span className="text-gray-300">-</span> },
    { key: "role", title: "Role", dataIndex: "role", render: (v: string | null) => v ? <StatusTag status={v} /> : <span className="text-gray-300">-</span> },
    { key: "is_active", title: "Active", dataIndex: "is_active", render: (v: boolean, rec: User) => <Switch checked={v} onChange={(c) => handleToggleActive(rec, c)} size="small" /> },
    { key: "created_at", title: "Created", dataIndex: "created_at", render: (v: string) => <span className="text-sm text-gray-400">{formatDateTime(v)}</span> },
    { key: "actions", title: "", render: (_: unknown, r: User) => (
      <div className="flex gap-2 justify-end">
        {r.role === "teacher" && (
          <Button icon={<BookOpen size={14} />} size="small" onClick={() => openAssignModal(r)} title="Manage Assignments" />
        )}
        <Button icon={<Edit2 size={14} />} size="small" onClick={() => openEditModal(r)} />
        <Button icon={<Trash2 size={14} />} size="small" danger onClick={() => setDeletingUser(r)} />
      </div>
    )},
  ];

  const roleOptions = roles.map((r: Role) => ({ label: r.name, value: r.name }));

  return (
    <div>
      <PageHeader title="Users" subtitle="Manage system users" extra={
        <Button type="primary" icon={<Plus size={16} />} onClick={openAddModal}>Add User</Button>
      } />
      {!loading && users.length === 0 ? (
        <EmptyState title="No users" />
      ) : (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <Table columns={columns} data={users} loading={loading} rowKey="id" />
        </div>
      )}

      <Modal title={isEditing ? "Edit User" : "Add User"} open={modalOpen} onClose={closeModal} width={520}>
        {isEditing ? (
          <form onSubmit={editForm.handleSubmit(onEdit)} className="space-y-4">
            <FormField label="Username" error={editForm.formState.errors.username?.message}>
              <Controller name="username" control={editForm.control} render={({ field }) => <Input {...field} />} />
            </FormField>
            <FormField label="Email" error={editForm.formState.errors.email?.message}>
              <Controller name="email" control={editForm.control} render={({ field }) => <Input {...field} />} />
            </FormField>
            <FormField label="Full Name">
              <Controller name="full_name" control={editForm.control} render={({ field }) => <Input {...field} />} />
            </FormField>
            <FormField label="Role">
              <Controller name="role" control={editForm.control} render={({ field: { value, onChange } }) => (
                <Select style={{ width: "100%" }} placeholder="Select role" options={roleOptions}
                  value={value || undefined} onChange={onChange} />
              )} />
            </FormField>
            {(editingUser?.role === "student" || addRole === "student") && (
              <>
                <FormField label="Program">
                  <Select style={{ width: "100%" }} placeholder="Select program" allowClear
                    value={addProgram} onChange={setAddProgram}
                    options={programs.map((p) => ({ label: p.name, value: p.id }))} />
                </FormField>
                <FormField label="Semester">
                  <Select style={{ width: "100%" }} placeholder="Select semester" allowClear
                    value={addSemester} onChange={setAddSemester}
                    options={semesters.map((s) => ({ label: s.name, value: s.id }))} />
                </FormField>
              </>
            )}
            <div className="flex justify-end gap-3 pt-2">
              <Button onClick={closeModal}>Cancel</Button>
              <Button type="primary" htmlType="submit">Update</Button>
            </div>
          </form>
        ) : (
          <form onSubmit={addForm.handleSubmit(onAdd)} className="space-y-4">
            <FormField label="Username" error={addForm.formState.errors.username?.message}>
              <Controller name="username" control={addForm.control} render={({ field }) => <Input {...field} />} />
            </FormField>
            <FormField label="Email" error={addForm.formState.errors.email?.message}>
              <Controller name="email" control={addForm.control} render={({ field }) => <Input {...field} />} />
            </FormField>
            <FormField label="Password" error={addForm.formState.errors.password?.message}>
              <Controller name="password" control={addForm.control} render={({ field }) => <Input.Password {...field} />} />
            </FormField>
            <FormField label="Confirm Password" error={addForm.formState.errors.confirm_password?.message}>
              <Controller name="confirm_password" control={addForm.control} render={({ field }) => <Input.Password {...field} />} />
            </FormField>
            <FormField label="Full Name">
              <Controller name="full_name" control={addForm.control} render={({ field }) => <Input {...field} />} />
            </FormField>
            <FormField label="Role">
              <Select style={{ width: "100%" }} placeholder="Select role" options={roleOptions} value={addRole} onChange={(val) => { setAddRole(val); if (val !== "student") { setAddProgram(undefined); setAddSemester(undefined); } }} />
            </FormField>
            {addRole === "student" && (
              <>
                <FormField label="Program">
                  <Select style={{ width: "100%" }} placeholder="Select program" allowClear
                    value={addProgram} onChange={setAddProgram}
                    options={programs.map((p) => ({ label: p.name, value: p.id }))} />
                </FormField>
                <FormField label="Semester">
                  <Select style={{ width: "100%" }} placeholder="Select semester" allowClear
                    value={addSemester} onChange={setAddSemester}
                    options={semesters.map((s) => ({ label: s.name, value: s.id }))} />
                </FormField>
              </>
            )}
            <div className="flex justify-end gap-3 pt-2">
              <Button onClick={closeModal}>Cancel</Button>
              <Button type="primary" htmlType="submit">Create</Button>
            </div>
          </form>
        )}
      </Modal>

      <Modal title={`Assignments: ${assigningUser?.full_name || assigningUser?.username || ""}`} open={assignModalOpen} onClose={() => setAssignModalOpen(false)} width={520}>
        <div className="space-y-4">
          <div className="flex items-end gap-3">
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Program</label>
              <Select style={{ width: "100%" }} placeholder="Select program" value={selectedProgram} onChange={setSelectedProgram}
                options={programs.map((p) => ({ label: p.name, value: p.id }))} />
            </div>
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Semester</label>
              <Select style={{ width: "100%" }} placeholder="Select semester" value={selectedSemester} onChange={setSelectedSemester}
                options={semesters.map((s) => ({ label: s.name, value: s.id }))} />
            </div>
            <Button type="primary" onClick={handleAssign} disabled={!selectedProgram || !selectedSemester}>Assign</Button>
          </div>
          <div className="border-t pt-4">
            <h4 className="text-sm font-semibold text-gray-700 mb-3">Current Assignments</h4>
            {assignments.length === 0 ? (
              <p className="text-sm text-gray-400">No assignments yet.</p>
            ) : (
              <div className="space-y-2">
                {assignments.map((a) => (
                  <div key={a.id} className="flex items-center justify-between bg-gray-50 rounded-lg px-3 py-2">
                    <div className="flex items-center gap-2">
                      <Tag color="blue">{a.program_name || a.program_id.slice(0, 8)}</Tag>
                      <Tag color="green">{a.semester_name || a.semester_id.slice(0, 8)}</Tag>
                    </div>
                    <Button size="small" danger onClick={() => handleUnassign(a.id)}>Remove</Button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </Modal>

      <ConfirmModal title="Delete User" description={`Delete user "${deletingUser?.username}"?`}
        open={!!deletingUser} onClose={() => setDeletingUser(null)} onConfirm={handleDelete} loading={deleteLoading} />
    </div>
  );
};

interface FormFieldProps {
  label: string;
  children: React.ReactNode;
  error?: string;
}

const FormField = ({ label, children, error }: FormFieldProps) => (
  <div>
    <label className="block text-sm font-medium text-gray-700 mb-1.5">{label}</label>
    {children}
    {error && <p className="text-xs text-red-500 mt-1.5">{error}</p>}
  </div>
);

export default UsersPage;
