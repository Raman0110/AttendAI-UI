import { useState, useEffect, type ReactNode } from "react";
import { useUsers, useUsersCount, useCreateUser, useUpdateUser, useDeleteUser } from "@/hooks/queries/useUsers";
import { useRoles } from "@/hooks/queries/useRoles";
import { usePrograms } from "@/hooks/queries/usePrograms";
import { useTeacherAssignments, useBulkAssignTeacher, useUnassignTeacher } from "@/hooks/queries/useTeacherAssignments";
import { useProgramSemesters } from "@/hooks/queries/useProgramSemesters";
import { useProgramSemesterSubjects } from "@/hooks/queries/useProgramSemesterSubjects";
import PageHeader from "@/components/atoms/common/PageHeader";
import Table from "@/components/organism/Table";
import Modal from "@/components/molecules/Modal";
import ConfirmModal from "@/components/molecules/ConfirmModal";
import StatusTag from "@/components/atoms/common/StatusTag";
import EmptyState from "@/components/atoms/common/EmptyState";
import ActionButton from "@/components/atoms/common/ActionButton";
import FormField from "@/components/atoms/common/FormField";
import FormButton from "@/components/atoms/common/FormButton";
import { notifySuccess, notifyError } from "@/components/atoms/common/Toast";
import { getErrorMessage } from "@/utils/helpers";
import { formatDateTime } from "@/utils/formatDate";
import { Select, Input, Switch, Tag, Tabs } from "antd";
import { Plus, Edit2, Trash2, BookOpen } from "lucide-react";
import type { User } from "@/types/user";
import type { Role } from "@/types/role";
import { Controller, useForm, type FieldErrors } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { userUpdateSchema } from "@/schemas/user";
import { registerSchema } from "@/schemas/auth";
import type { z } from "zod";

type RegisterFormData = z.infer<typeof registerSchema>;
type UpdateFormData = z.infer<typeof userUpdateSchema>;

const FormGrid = ({ children }: { children: ReactNode }) => (
  <div className="grid grid-cols-2 gap-4">{children}</div>
);

const UsersPage = () => {
  const [search, setSearch] = useState("");
  const [debounced, setDebounced] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  // debounce search 300ms
  useEffect(() => { const t = setTimeout(() => { setDebounced(search); setPage(1); }, 300); return () => clearTimeout(t); }, [search]);
  const { data: usersRes, isLoading } = useUsers({ search: debounced || undefined, skip: (page - 1) * pageSize, limit: pageSize });
  const users = usersRes?.data ?? [];
  const { data: countRes } = useUsersCount(debounced || undefined);
  const totalUsers = countRes?.data ?? users.length;
  const { data: rolesRes } = useRoles();
  const roles = rolesRes?.data ?? [];
  const { data: programsRes } = usePrograms();
  const programs = programsRes?.data ?? [];

  const createUser = useCreateUser();
  const updateUser = useUpdateUser();
  const deleteUser = useDeleteUser();
  const bulkAssign = useBulkAssignTeacher();
  const unassign = useUnassignTeacher();

  const [modalOpen, setModalOpen] = useState(false);
  const [addTab, setAddTab] = useState("account");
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
  const [selectedSubject, setSelectedSubject] = useState<string | undefined>(undefined);

  const { data: assignmentsRes } = useTeacherAssignments(assigningUser?.id ?? "");
  const assignments = assignmentsRes?.data ?? [];

  // Assignment modal: semesters filtered by selected program (curriculum),
  // subjects filtered by selected program+semester mapping.
  const { data: assignProgramSemestersRes } = useProgramSemesters(selectedProgram);
  const assignSemesters = assignProgramSemestersRes?.data ?? [];
  const { data: assignSubjectsRes } = useProgramSemesterSubjects(selectedProgram, selectedSemester);
  const assignSubjects = assignSubjectsRes?.data ?? [];

  // Student form: semesters filtered by chosen program.
  const { data: formProgramSemestersRes } = useProgramSemesters(addProgram);
  const formSemesters = formProgramSemestersRes?.data ?? [];

  const isEditing = !!editingUser;
  const isStudent = isEditing ? editingUser?.role === "student" : addRole === "student";

  const addForm = useForm<RegisterFormData>({ resolver: zodResolver(registerSchema), defaultValues: { username: "", email: "", password: "", confirm_password: "", full_name: "", phone_number: "", parent_number: "", parent_email: "" } });
  const editForm = useForm<UpdateFormData>({ resolver: zodResolver(userUpdateSchema), defaultValues: { username: "", email: "", full_name: "", role: "", phone_number: "", parent_number: "", parent_email: "" } });

  const openAddModal = () => {
    setEditingUser(null);
    setAddRole(undefined);
    setAddProgram(undefined);
    setAddSemester(undefined);
    setAddTab("account");
    addForm.reset({ username: "", email: "", password: "", confirm_password: "", full_name: "", phone_number: "", parent_number: "", parent_email: "" });
    setModalOpen(true);
  };

  const openEditModal = (user: User) => {
    setEditingUser(user);
    setAddProgram(user.program_id || undefined);
    setAddSemester(user.semester_id || undefined);
    editForm.reset({ username: user.username, email: user.email, full_name: user.full_name || "", role: user.role || "", phone_number: user.phone_number || "", parent_number: user.parent_number || "", parent_email: user.parent_email || "" });
    setModalOpen(true);
  };

  const closeModal = () => { setModalOpen(false); setEditingUser(null); setAddTab("account"); addForm.reset(); editForm.reset(); setAddProgram(undefined); setAddSemester(undefined); };

  const PARENT_TAB_FIELDS: (keyof RegisterFormData)[] = ["parent_number", "parent_email"];
  const FORM_FIELD_ORDER: (keyof RegisterFormData)[] = ["username", "email", "password", "confirm_password", "full_name", "phone_number", "parent_number", "parent_email"];

  const onAddInvalid = (errors: FieldErrors<RegisterFormData>) => {
    const firstKey = FORM_FIELD_ORDER.find((key) => errors[key]?.message);
    if (firstKey) {
      notifyError(errors[firstKey]?.message as string);
      setAddTab(PARENT_TAB_FIELDS.includes(firstKey) ? "parent" : "account");
    } else {
      notifyError("Please fix the highlighted fields");
      setAddTab("account");
    }
  };

  const onAdd = async (data: RegisterFormData) => {
    // Student requires parent contact
    if (addRole === "student") {
      const pn = data.parent_number?.trim();
      const pe = data.parent_email?.trim();
      if (!pn) {
        addForm.setError("parent_number", { message: "Parent phone number is required for student" });
        notifyError("Parent phone number is required for student");
        setAddTab("parent");
        return;
      }
      if (!pe) {
        addForm.setError("parent_email", { message: "Parent email is required for student" });
        notifyError("Parent email is required for student");
        setAddTab("parent");
        return;
      }
    }
    try {
      const { confirm_password, ...registerData } = data;
      await createUser.mutateAsync({
        ...registerData,
        phone_number: registerData.phone_number || undefined,
        parent_number: registerData.parent_number || undefined,
        parent_email: registerData.parent_email || undefined,
        role: addRole,
        program_id: addRole === "student" ? addProgram : undefined,
        semester_id: addRole === "student" ? addSemester : undefined,
      });
      notifySuccess("User created");
      setPage(1);
      closeModal();
    } catch (error) { notifyError(getErrorMessage(error)); }
  };

  const onEdit = async (data: UpdateFormData) => {
    if (!editingUser) return;
    // Student requires parent contact on update as well
    const finalRole = (data.role || editingUser.role || "").toLowerCase();
    if (finalRole === "student") {
      const pn = data.parent_number?.trim() ?? editingUser.parent_number?.trim();
      const pe = data.parent_email?.trim() ?? editingUser.parent_email?.trim();
      // If payload explicitly has parent fields, validate them; otherwise check existing
      const payloadPn = data.parent_number !== undefined ? data.parent_number?.trim() : editingUser.parent_number;
      const payloadPe = data.parent_email !== undefined ? data.parent_email?.trim() : editingUser.parent_email;
      if (!payloadPn || !String(payloadPn).trim()) {
        editForm.setError("parent_number", { message: "Parent phone number is required for student" });
        notifyError("Parent phone number is required for student");
        return;
      }
      if (!payloadPe || !String(payloadPe).trim()) {
        editForm.setError("parent_email", { message: "Parent email is required for student" });
        notifyError("Parent email is required for student");
        return;
      }
      // Also ensure data has them for API (if not provided but existing has, fill)
      if (!data.parent_number && editingUser.parent_number) data.parent_number = editingUser.parent_number;
      if (!data.parent_email && editingUser.parent_email) data.parent_email = editingUser.parent_email;
    }
    try {
      await updateUser.mutateAsync({
        id: editingUser.id,
        ...data,
        phone_number: data.phone_number || undefined,
        parent_number: data.parent_number || undefined,
        parent_email: data.parent_email || undefined,
        program_id: addProgram,
        semester_id: addSemester,
      });
      notifySuccess("User updated");
      closeModal();
    } catch (error) { notifyError(getErrorMessage(error)); }
  };

  const handleDelete = async () => {
    if (!deletingUser) return;
    setDeleteLoading(true);
    try {
      await deleteUser.mutateAsync(deletingUser.id);
      notifySuccess("User deleted");
      setDeletingUser(null);
    } catch (error) { notifyError(getErrorMessage(error)); }
    setDeleteLoading(false);
  };

  const handleToggleActive = async (user: User, checked: boolean) => {
    try {
      await updateUser.mutateAsync({ id: user.id, is_active: checked } as { id: string } & Record<string, unknown>);
      notifySuccess(`User ${checked ? "activated" : "deactivated"}`);
    } catch (error) { notifyError(getErrorMessage(error)); }
  };

  const openAssignModal = (user: User) => {
    setAssigningUser(user);
    setSelectedProgram(undefined);
    setSelectedSemester(undefined);
    setSelectedSubject(undefined);
    setAssignModalOpen(true);
  };

  const handleAssignProgramChange = (programId: string | undefined) => {
    setSelectedProgram(programId);
    setSelectedSemester(undefined);
    setSelectedSubject(undefined);
  };

  const handleAssignSemesterChange = (semesterId: string | undefined) => {
    setSelectedSemester(semesterId);
    setSelectedSubject(undefined);
  };

  const handleFormProgramChange = (programId: string | undefined) => {
    setAddProgram(programId);
    setAddSemester(undefined);
  };

  const handleAssign = async () => {
    if (!assigningUser || !selectedProgram || !selectedSemester || !selectedSubject) return;
    try {
      await bulkAssign.mutateAsync({
        userId: assigningUser.id,
        assignments: [{ program_id: selectedProgram, semester_id: selectedSemester, subject_id: selectedSubject }],
      });
      notifySuccess("Teacher assigned");
      setSelectedProgram(undefined);
      setSelectedSemester(undefined);
      setSelectedSubject(undefined);
    } catch (error) { notifyError(getErrorMessage(error)); }
  };

  const handleUnassign = async (assignmentId: string) => {
    if (!assigningUser) return;
    try {
      await unassign.mutateAsync({ userId: assigningUser.id, assignmentId });
      notifySuccess("Teacher unassigned");
    } catch (error) { notifyError(getErrorMessage(error)); }
  };

  const columns = [
    { key: "username", title: "Username", dataIndex: "username", sortable: true, render: (v: string) => <span className="font-medium text-text-main">{v}</span> },
    { key: "email", title: "Email", dataIndex: "email", sortable: true, render: (v: string) => <span className="text-text-muted">{v}</span> },
    { key: "full_name", title: "Full Name", dataIndex: "full_name", sortable: true, render: (v: string | null) => v || <span className="text-text-muted">-</span> },
    { key: "role", title: "Role", dataIndex: "role", sortable: true, render: (v: string | null) => v ? <StatusTag status={v} /> : <span className="text-text-muted">-</span> },
    { key: "is_active", title: "Active", dataIndex: "is_active", render: (v: boolean, rec: User) => <Switch checked={v} onChange={(c) => handleToggleActive(rec, c)} size="small" /> },
    { key: "created_at", title: "Created", dataIndex: "created_at", sortable: true, render: (v: string) => <span className="text-sm text-text-muted">{formatDateTime(v)}</span> },
    { key: "actions", title: "", render: (_: unknown, r: User) => (
      <div className="flex gap-1 justify-end">
        {r.role === "teacher" && (
          <ActionButton icon={<BookOpen size={14} />} onClick={() => openAssignModal(r)} title="Manage Assignments" variant="assign" />
        )}
        <ActionButton icon={<Edit2 size={14} />} onClick={() => openEditModal(r)} title="Edit" variant="edit" />
        <ActionButton icon={<Trash2 size={14} />} onClick={() => setDeletingUser(r)} title="Delete" variant="delete" />
      </div>
    )},
  ];

  const roleOptions = roles.map((r: Role) => ({ label: r.name, value: r.name }));

  return (
    <div>
      <PageHeader title="Users" subtitle="Manage system users" extra={
        <FormButton onClick={openAddModal}><Plus size={16} />Add User</FormButton>
      } />
      <div className="mb-4">
        <Input.Search placeholder="Search by username, email or name" allowClear value={search} onChange={(e) => setSearch(e.target.value)} style={{ maxWidth: 360 }} />
      </div>
      {!isLoading && users.length === 0 && !debounced ? (
        <EmptyState title="No users" />
      ) : (
        <div className="bg-surface rounded-2xl border border-border-main shadow-sm overflow-hidden">
          <Table
            columns={columns}
            data={users}
            loading={isLoading}
            rowKey="id"
            pagination={{ current: page, pageSize, total: totalUsers, showSizeChanger: true, pageSizeOptions: ["10", "20", "50", "100"], showTotal: (t: number) => `Total ${t} users`, onChange: (p: number, ps: number) => { setPage(p); setPageSize(ps); } }}
          />
        </div>
      )}

      <Modal title={isEditing ? "Edit User" : "Add User"} open={modalOpen} onClose={closeModal} width={640}>
        {isEditing ? (
          <form onSubmit={editForm.handleSubmit(onEdit)} className="space-y-4">
            <Tabs
              defaultActiveKey="account"
              items={[
                {
                  key: "account",
                  label: "Account",
                  children: (
                    <div className="space-y-4">
                      <FormGrid>
                        <FormField label="Username" error={editForm.formState.errors.username?.message}>
                          <Controller name="username" control={editForm.control} render={({ field }) => <Input {...field} />} />
                        </FormField>
                        <FormField label="Email" error={editForm.formState.errors.email?.message}>
                          <Controller name="email" control={editForm.control} render={({ field }) => <Input {...field} />} />
                        </FormField>
                      </FormGrid>
                      <FormGrid>
                        <FormField label="Full Name">
                          <Controller name="full_name" control={editForm.control} render={({ field }) => <Input {...field} />} />
                        </FormField>
                        <FormField label="Phone Number">
                          <Controller name="phone_number" control={editForm.control} render={({ field }) => <Input {...field} />} />
                        </FormField>
                      </FormGrid>
                      <FormField label="Role">
                        <Controller name="role" control={editForm.control} render={({ field: { value, onChange } }) => (
                          <Select style={{ width: "100%" }} placeholder="Select role" options={roleOptions}
                            value={value || undefined} onChange={onChange} />
                        )} />
                      </FormField>
                      {isStudent && (
                        <FormGrid>
                          <FormField label="Program">
                            <Select style={{ width: "100%" }} placeholder="Select program" allowClear
                              value={addProgram} onChange={handleFormProgramChange}
                              options={programs.map((p) => ({ label: p.name, value: p.id }))} />
                          </FormField>
                          <FormField label="Semester">
                            <Select style={{ width: "100%" }} placeholder={addProgram ? "Select semester of this program" : "Select program first"} allowClear
                              value={addSemester} onChange={setAddSemester} disabled={!addProgram}
                              options={formSemesters.map((a) => ({ label: `${a.semester_code ?? ""} — ${a.semester_name ?? ""}`, value: a.semester_id }))} />
                          </FormField>
                        </FormGrid>
                      )}
                    </div>
                  ),
                },
                {
                    key: "parent",
                    label: "Parent Contact",
                    disabled: !isStudent,
                    children: (
                      <FormGrid>
                        <FormField label="Parent Phone Number *" error={editForm.formState.errors.parent_number?.message}>
                          <Controller name="parent_number" control={editForm.control} render={({ field }) => <Input {...field} placeholder={isStudent ? "Required for student" : ""} />} />
                        </FormField>
                        <FormField label="Parent Email *" error={editForm.formState.errors.parent_email?.message}>
                          <Controller name="parent_email" control={editForm.control} render={({ field }) => <Input {...field} placeholder={isStudent ? "Required for student" : ""} />} />
                        </FormField>
                      </FormGrid>
                    ),
                },
              ]}
            />
            <div className="flex justify-end gap-3 pt-2">
              <FormButton variant="outline" onClick={closeModal}>Cancel</FormButton>
              <FormButton type="submit">Update</FormButton>
            </div>
          </form>
        ) : (
          <form onSubmit={addForm.handleSubmit(onAdd, onAddInvalid)} className="space-y-4">
            <Tabs
              activeKey={addTab}
              onChange={setAddTab}
              items={[
                {
                  key: "account",
                  label: "Account",
                  children: (
                    <div className="space-y-4">
                      <FormGrid>
                        <FormField label="Username" error={addForm.formState.errors.username?.message}>
                          <Controller name="username" control={addForm.control} render={({ field }) => <Input {...field} />} />
                        </FormField>
                        <FormField label="Email" error={addForm.formState.errors.email?.message}>
                          <Controller name="email" control={addForm.control} render={({ field }) => <Input {...field} />} />
                        </FormField>
                      </FormGrid>
                      <FormGrid>
                        <FormField label="Password" error={addForm.formState.errors.password?.message}>
                          <Controller name="password" control={addForm.control} render={({ field }) => <Input.Password {...field} />} />
                        </FormField>
                        <FormField label="Confirm Password" error={addForm.formState.errors.confirm_password?.message}>
                          <Controller name="confirm_password" control={addForm.control} render={({ field }) => <Input.Password {...field} />} />
                        </FormField>
                      </FormGrid>
                      <FormGrid>
                        <FormField label="Full Name">
                          <Controller name="full_name" control={addForm.control} render={({ field }) => <Input {...field} />} />
                        </FormField>
                        <FormField label="Phone Number">
                          <Controller name="phone_number" control={addForm.control} render={({ field }) => <Input {...field} />} />
                        </FormField>
                      </FormGrid>
                      <FormField label="Role">
                        <Select style={{ width: "100%" }} placeholder="Select role" options={roleOptions} value={addRole} onChange={(val) => { setAddRole(val); if (val !== "student") { setAddProgram(undefined); setAddSemester(undefined); } }} />
                      </FormField>
                      {addRole === "student" && (
                        <FormGrid>
                          <FormField label="Program">
                            <Select style={{ width: "100%" }} placeholder="Select program" allowClear
                              value={addProgram} onChange={handleFormProgramChange}
                              options={programs.map((p) => ({ label: p.name, value: p.id }))} />
                          </FormField>
                          <FormField label="Semester">
                            <Select style={{ width: "100%" }} placeholder={addProgram ? "Select semester of this program" : "Select program first"} allowClear
                              value={addSemester} onChange={setAddSemester} disabled={!addProgram}
                              options={formSemesters.map((a) => ({ label: `${a.semester_code ?? ""} — ${a.semester_name ?? ""}`, value: a.semester_id }))} />
                          </FormField>
                        </FormGrid>
                      )}
                    </div>
                  ),
                },
                {
                  key: "parent",
                  label: "Parent Contact",
                  disabled: !isStudent,
                  children: (
                    <FormGrid>
                      <FormField label="Parent Phone Number *" error={addForm.formState.errors.parent_number?.message}>
                        <Controller name="parent_number" control={addForm.control} render={({ field }) => <Input {...field} placeholder={isStudent ? "Required for student" : ""} />} />
                      </FormField>
                      <FormField label="Parent Email *" error={addForm.formState.errors.parent_email?.message}>
                        <Controller name="parent_email" control={addForm.control} render={({ field }) => <Input {...field} placeholder={isStudent ? "Required for student" : ""} />} />
                      </FormField>
                    </FormGrid>
                  ),
                },
              ]}
            />
            <div className="flex justify-end gap-3 pt-2">
              <FormButton variant="outline" onClick={closeModal}>Cancel</FormButton>
              <FormButton type="submit">Create</FormButton>
            </div>
          </form>
        )}
      </Modal>

      <Modal title={`Assignments: ${assigningUser?.full_name || assigningUser?.username || ""}`} open={assignModalOpen} onClose={() => setAssignModalOpen(false)} width={720}>
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="min-w-0">
              <label className="block text-sm font-medium text-text-main mb-1.5">Program</label>
              <Select style={{ width: "100%" }} placeholder="Select program" value={selectedProgram} onChange={handleAssignProgramChange}
                options={programs.map((p) => ({ label: p.name, value: p.id }))} />
            </div>
            <div className="min-w-0">
              <label className="block text-sm font-medium text-text-main mb-1.5">Semester</label>
              <Select style={{ width: "100%" }} placeholder={selectedProgram ? "Select semester of this program" : "Select program first"} value={selectedSemester} onChange={handleAssignSemesterChange} disabled={!selectedProgram}
                options={assignSemesters.map((a) => ({ label: `${a.semester_code ?? ""} — ${a.semester_name ?? ""}`, value: a.semester_id }))} />
            </div>
            <div className="min-w-0">
              <label className="block text-sm font-medium text-text-main mb-1.5">Subject</label>
              <Select style={{ width: "100%" }} placeholder={selectedProgram && selectedSemester ? (assignSubjects.length === 0 ? "No subjects mapped — see Programs page" : "Select subject") : "Select program & semester first"} value={selectedSubject} onChange={setSelectedSubject} disabled={!selectedProgram || !selectedSemester}
                options={assignSubjects.map((m) => ({ label: `${m.subject_name} (${m.subject_code})`, value: m.subject_id }))} />
            </div>
          </div>
          <div className="flex justify-end pt-1">
            <FormButton onClick={handleAssign} disabled={!selectedProgram || !selectedSemester || !selectedSubject} className="!px-4 !py-2 !text-sm shrink-0 whitespace-nowrap">Assign</FormButton>
          </div>
          <div className="border-t pt-4">
            <h4 className="text-sm font-semibold text-text-main mb-3">Current Assignments</h4>
            {assignments.length === 0 ? (
              <p className="text-sm text-text-muted">No assignments yet.</p>
            ) : (
              <div className="space-y-2">
                {assignments.map((a) => (
                  <div key={a.id} className="flex items-center justify-between bg-bg-app rounded-lg px-3 py-2">
                    <div className="flex items-center gap-2">
                      <Tag color="blue">{a.program_name || a.program_id.slice(0, 8)}</Tag>
                      <Tag color="green">{a.semester_name || a.semester_id.slice(0, 8)}</Tag>
                      <Tag color="purple">{a.subject_name || a.subject_id.slice(0, 8)}</Tag>
                    </div>
                    <FormButton variant="outline" onClick={() => handleUnassign(a.id)}>Remove</FormButton>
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

export default UsersPage;
