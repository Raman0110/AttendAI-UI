import { useState, useEffect } from "react";
import { useSubjects, useSubjectsCount, useCreateSubject, useUpdateSubject, useDeleteSubject } from "@/hooks/queries/useSubjects";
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
import { Input, InputNumber } from "antd";
import { Plus, Edit2, Trash2 } from "lucide-react";
import type { Subject } from "@/types/attendance";

const SubjectsPage = () => {
  const [search, setSearch] = useState("");
  const [debounced, setDebounced] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  useEffect(() => { const t = setTimeout(() => { setDebounced(search); setPage(1); }, 300); return () => clearTimeout(t); }, [search]);
  const { data: subjectsRes, isLoading } = useSubjects({ search: debounced || undefined, skip: (page - 1) * pageSize, limit: pageSize });
  const subjects = subjectsRes?.data ?? [];
  const { data: countRes } = useSubjectsCount(debounced || undefined);
  const totalSubjects = countRes?.data ?? subjects.length;
  const createSubject = useCreateSubject();
  const updateSubject = useUpdateSubject();
  const deleteSubject = useDeleteSubject();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingSubject, setEditingSubject] = useState<Subject | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Subject | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [description, setDescription] = useState("");
  const [duration, setDuration] = useState<number>(0);
  const [saving, setSaving] = useState(false);

  const openCreateModal = () => {
    setEditingSubject(null);
    setName(""); setCode(""); setDescription(""); setDuration(0);
    setModalOpen(true);
  };

  const openEditModal = (subject: Subject) => {
    setEditingSubject(subject);
    setName(subject.name);
    setCode(subject.code);
    setDescription(subject.description ?? "");
    setDuration(subject.duration);
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingSubject(null);
    setName(""); setCode(""); setDescription(""); setDuration(0);
  };

  const handleSubmit = async () => {
    try {
      if (editingSubject) {
        await updateSubject.mutateAsync({ id: editingSubject.id, name, code, description: description || undefined, duration });
        notifySuccess("Subject updated");
      } else {
        await createSubject.mutateAsync({ name, code, description: description || undefined, duration });
        notifySuccess("Subject created");
      }
      closeModal();
    } catch (error) { notifyError(getErrorMessage(error)); }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteSubject.mutateAsync(deleteTarget.id);
      notifySuccess("Subject deleted");
      setDeleteTarget(null);
    } catch (error) { notifyError(getErrorMessage(error)); }
    setDeleting(false);
  };

  const columns = [
    { title: "Name", dataIndex: "name", key: "name", sortable: true, render: (v: string) => <span className="font-medium text-text-main">{v}</span> },
    { title: "Code", dataIndex: "code", key: "code", sortable: true, render: (v: string) => <span className="font-semibold text-indigo-600 text-xs uppercase">{v}</span> },
    { title: "Description", dataIndex: "description", key: "description", render: (desc: string | null) => desc ?? <span className="text-text-muted">-</span> },
    { title: "Duration", dataIndex: "duration", key: "duration", render: (v: number) => <span className="text-sm font-medium text-text-main">{v} days</span> },
    { title: "Created", dataIndex: "created_at", key: "created_at", render: (date: string) => <span className="text-sm text-text-muted">{formatDateTime(date)}</span> },
    { title: "", key: "actions", render: (_: unknown, r: Subject) => (
      <div className="flex gap-1 justify-end">
        <ActionButton icon={<Edit2 size={14} />} onClick={() => openEditModal(r)} title="Edit" variant="edit" />
        <ActionButton icon={<Trash2 size={14} />} onClick={() => setDeleteTarget(r)} title="Delete" variant="delete" />
      </div>
    )},
  ];

  return (
    <div>
      <PageHeader title="Subjects" subtitle="Manage subjects" extra={
        <FormButton onClick={openCreateModal}><Plus size={16} />Add Subject</FormButton>
      } />
      <div className="mb-4">
        <Input.Search placeholder="Search by name or code" allowClear value={search} onChange={(e) => setSearch(e.target.value)} style={{ maxWidth: 320 }} />
      </div>
      {!isLoading && subjects.length === 0 && !debounced ? (
        <EmptyState title="No subjects" />
      ) : (
        <div className="bg-surface rounded-2xl border border-border-main shadow-sm overflow-hidden">
          <Table
            columns={columns}
            data={subjects}
            loading={isLoading}
            rowKey="id"
            pagination={{ current: page, pageSize, total: totalSubjects, showSizeChanger: true, pageSizeOptions: ["10", "20", "50", "100"], showTotal: (t: number) => `Total ${t} subjects`, onChange: (p: number, ps: number) => { setPage(p); setPageSize(ps); } }}
          />
        </div>
      )}
      <Modal open={modalOpen} onClose={closeModal} title={editingSubject ? "Edit Subject" : "Add Subject"} width={520}>
        <div className="space-y-4">
          <FormField label="Name">
            <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Mathematics" />
          </FormField>
          <FormField label="Code">
            <Input value={code} onChange={(e) => setCode(e.target.value)} placeholder="e.g. MATH101" />
          </FormField>
          <FormField label="Description">
            <Input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Optional description" />
          </FormField>
          <FormField label="Duration (total class days)">
            <InputNumber value={duration} onChange={(v) => setDuration(v ?? 0)} min={0} className="w-full" />
          </FormField>
          <div className="flex justify-end gap-3 pt-2">
            <FormButton variant="outline" onClick={closeModal}>Cancel</FormButton>
            <FormButton type="submit" onClick={handleSubmit} loading={saving}>
              {editingSubject ? "Update" : "Create"}
            </FormButton>
          </div>
        </div>
      </Modal>

      <ConfirmModal title="Delete Subject?" description={`Delete "${deleteTarget?.name}"?`}
        open={!!deleteTarget} onClose={() => setDeleteTarget(null)} onConfirm={handleDelete} loading={deleting} />
    </div>
  );
};

export default SubjectsPage;
