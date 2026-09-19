import { useState } from "react";
import { Select, Switch, Input, Tag, Segmented } from "antd";
import { FileText, Plus, Send, Pencil, Trash2, Braces } from "lucide-react";
import PageHeader from "@/components/atoms/common/PageHeader";
import Table from "@/components/organism/Table";
import EmptyState from "@/components/atoms/common/EmptyState";
import Modal from "@/components/molecules/Modal";
import ConfirmModal from "@/components/molecules/ConfirmModal";
import FormField from "@/components/atoms/common/FormField";
import FormButton from "@/components/atoms/common/FormButton";
import { notifySuccess, notifyError } from "@/components/atoms/common/Toast";
import { getErrorMessage } from "@/utils/helpers";
import {
  useEmailTemplates,
  useCreateEmailTemplate,
  useUpdateEmailTemplate,
  useDeleteEmailTemplate,
  useSendEmailTemplate,
} from "@/hooks/queries/useEmailTemplates";
import { useUsers } from "@/hooks/queries/useUsers";
import { usePrograms } from "@/hooks/queries/usePrograms";
import { useSemesters } from "@/hooks/queries/useSemesters";
import { useSendNotice } from "@/hooks/queries/useNotices";
import type { EmailTemplate, RecipientScope } from "@/types/emailTemplate";
import dayjs from "dayjs";

const TYPE_OPTIONS = [
  { label: "Absent", value: "absent" },
  { label: "Late", value: "late" },
  { label: "Welcome", value: "welcome" },
  { label: "Notice", value: "notice" },
  { label: "Leave Request", value: "leave_request" },
  { label: "Leave Review", value: "leave_review" },
];

const TYPE_COLORS: Record<string, string> = {
  absent: "red",
  late: "gold",
  welcome: "green",
  notice: "geekblue",
  leave_request: "purple",
  leave_review: "cyan",
};

const TOKENS = [
  "{full_name}", "{student_name}", "{username}", "{email}", "{password}",
  "{subject_name}", "{date}", "{time}", "{program_name}", "{semester_name}", "{institution}",
  "{leave_type}", "{start_date}", "{end_date}", "{status}", "{reviewer_name}", "{remarks}", "{reason}",
];

const SEND_SCOPE_OPTIONS = [
  { label: "All students", value: "all_students" },
  { label: "Program", value: "program" },
  { label: "Program + Semester", value: "semester" },
  { label: "Specific students", value: "custom" },
];

const emptyDraft = { name: "", template_type: "notice", subject: "", body: "", is_active: true };

const EmailTemplatesPage = () => {
  const [typeFilter, setTypeFilter] = useState<string | undefined>(undefined);
  const { data: templatesRes, isLoading } = useEmailTemplates(typeFilter);
  const templates = templatesRes?.data ?? [];

  const createTemplate = useCreateEmailTemplate();
  const updateTemplate = useUpdateEmailTemplate();
  const deleteTemplate = useDeleteEmailTemplate();
  const sendTemplate = useSendEmailTemplate();
  const sendNotice = useSendNotice();

  const { data: usersRes } = useUsers({ limit: 100 });
  const students = (usersRes?.data ?? []).filter((u) => u.role === "student" && u.is_active && !!u.email);
  const { data: programsRes } = usePrograms();
  const programs = programsRes?.data ?? [];
  const { data: semestersRes } = useSemesters();
  const semesters = semestersRes?.data ?? [];

  const [draft, setDraft] = useState(emptyDraft);
  const [editing, setEditing] = useState<EmailTemplate | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<EmailTemplate | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const [sendOpen, setSendOpen] = useState(false);
  const [sendMode, setSendMode] = useState<"template" | "direct">("template");
  const [noticeSubject, setNoticeSubject] = useState("");
  const [noticeBody, setNoticeBody] = useState("");
  const [sendTemplateId, setSendTemplateId] = useState<string | undefined>(undefined);
  const [sendScope, setSendScope] = useState<RecipientScope>("all_students");
  const [sendProgram, setSendProgram] = useState<string | undefined>(undefined);
  const [sendSemester, setSendSemester] = useState<string | undefined>(undefined);
  const [sendUserIds, setSendUserIds] = useState<string[]>([]);

  const openCreate = () => {
    setEditing(null);
    setDraft(emptyDraft);
    setModalOpen(true);
  };

  const openEdit = (tpl: EmailTemplate) => {
    setEditing(tpl);
    setDraft({
      name: tpl.name,
      template_type: tpl.template_type,
      subject: tpl.subject,
      body: tpl.body,
      is_active: tpl.is_active,
    });
    setModalOpen(true);
  };

  const insertToken = (token: string) => {
    setDraft((d) => ({ ...d, body: `${d.body}${d.body && !d.body.endsWith("\n") ? "\n" : ""}${token}\n` }));
  };

  const handleSave = async () => {
    if (!draft.name.trim() || !draft.subject.trim() || !draft.body.trim()) {
      notifyError("Name, subject and body are required");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        name: draft.name.trim(),
        template_type: draft.template_type,
        subject: draft.subject.trim(),
        body: draft.body,
        is_active: draft.is_active,
      };
      if (editing) {
        await updateTemplate.mutateAsync({ id: editing.id, payload });
        notifySuccess("Template updated");
      } else {
        await createTemplate.mutateAsync(payload);
        notifySuccess("Template created");
      }
      setModalOpen(false);
    } catch (error) {
      notifyError(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleting) return;
    setDeleteLoading(true);
    try {
      await deleteTemplate.mutateAsync(deleting.id);
      notifySuccess("Template deleted");
      setDeleting(null);
    } catch (error) {
      notifyError(getErrorMessage(error));
    } finally {
      setDeleteLoading(false);
    }
  };

  const openSend = () => {
    setSendOpen(true);
    setSendMode("template");
    setNoticeSubject("");
    setNoticeBody("");
    setSendTemplateId(undefined);
    setSendScope("all_students");
    setSendProgram(undefined);
    setSendSemester(undefined);
    setSendUserIds([]);
  };

  const handleSend = async () => {
    if (sendMode === "template" && !sendTemplateId) {
      notifyError("Select a template");
      return;
    }
    if (sendMode === "direct" && (!noticeSubject.trim() || !noticeBody.trim())) {
      notifyError("Subject and body are required");
      return;
    }
    if ((sendScope === "program" || sendScope === "semester") && !sendProgram) {
      notifyError("Select a program");
      return;
    }
    if (sendScope === "semester" && !sendSemester) {
      notifyError("Select a semester");
      return;
    }
    if (sendScope === "custom" && sendUserIds.length === 0) {
      notifyError("Select at least one student");
      return;
    }
    const recipients = {
      scope: sendScope,
      program_id: sendScope === "program" || sendScope === "semester" ? sendProgram : undefined,
      semester_id: sendScope === "semester" ? sendSemester : undefined,
      user_ids: sendScope === "custom" ? sendUserIds : undefined,
    };
    try {
      const res =
        sendMode === "template"
          ? await sendTemplate.mutateAsync({ template_id: sendTemplateId!, recipients })
          : await sendNotice.mutateAsync({ subject: noticeSubject.trim(), body: noticeBody, recipients });
      const { sent, failed, skipped, errors } = res.data;
      const skippedNote = skipped?.length ? ` Skipped: ${skipped.slice(0, 3).join(", ")}` : "";
      if (failed === 0) {
        notifySuccess(`Email sent to ${sent} recipient(s).${skippedNote}`);
        setSendOpen(false);
      } else {
        notifyError(`Sent ${sent}, failed ${failed}: ${errors.slice(0, 3).join("; ")}${skippedNote}`);
      }
    } catch (error) {
      notifyError(getErrorMessage(error));
    }
  };

  const columns = [
    {
      title: "Name",
      dataIndex: "name",
      key: "name",
      sortable: true,
      render: (name: string) => (
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600">
            <FileText size={15} />
          </div>
          <span className="text-sm font-medium text-text-main">{name}</span>
        </div>
      ),
    },
    {
      title: "Type",
      dataIndex: "template_type",
      key: "template_type",
      sortable: true,
      render: (t: string) => (
        <Tag color={TYPE_COLORS[t] || "default"} className="capitalize">
          {t}
        </Tag>
      ),
    },
    {
      title: "Subject",
      dataIndex: "subject",
      key: "subject",
      render: (s: string) => <span className="text-sm text-text-muted">{s}</span>,
    },
    {
      title: "Status",
      dataIndex: "is_active",
      key: "is_active",
      render: (active: boolean) =>
        active ? (
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> Active
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-text-muted bg-gray-100 px-2.5 py-1 rounded-full">
            <span className="w-1.5 h-1.5 rounded-full bg-gray-300" /> Inactive
          </span>
        ),
    },
    {
      title: "Updated",
      dataIndex: "updated_at",
      key: "updated_at",
      render: (v: string | null) => (
        <span className="text-sm text-text-muted">{v ? dayjs(v).format("MMM D, YYYY") : "-"}</span>
      ),
    },
    {
      title: "Actions",
      key: "actions",
      render: (_: unknown, record: EmailTemplate) => (
        <div className="flex items-center gap-2">
          <button
            className="text-indigo-500 hover:text-indigo-700 transition-colors"
            title="Edit"
            onClick={() => openEdit(record)}
          >
            <Pencil size={15} />
          </button>
          <button
            className="text-red-400 hover:text-red-600 transition-colors"
            title="Delete"
            onClick={() => setDeleting(record)}
          >
            <Trash2 size={15} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Email Templates"
        subtitle="Build reusable email templates for absent, late, welcome and notices"
        extra={
          <div className="flex gap-3">
            <FormButton variant="outline" icon={<Send size={16} />} onClick={openSend}>
              Send Notice
            </FormButton>
            <FormButton variant="primary" icon={<Plus size={16} />} onClick={openCreate}>
              New Template
            </FormButton>
          </div>
        }
      />

      <div className="flex items-center gap-3 mb-4">
        <Select
          placeholder="All types"
          allowClear
          style={{ width: 200 }}
          value={typeFilter}
          onChange={setTypeFilter}
          options={TYPE_OPTIONS}
        />
        <p className="text-sm text-text-muted">
          Auto-used by: absent (parent on absence), late (parent on late arrival), welcome (new users).
        </p>
      </div>

      {isLoading ? (
        <div className="text-center py-16 text-text-muted">Loading templates...</div>
      ) : templates.length === 0 ? (
        <EmptyState title="No templates" description="Create your first email template to get started." />
      ) : (
        <div className="bg-surface rounded-2xl border border-border-main shadow-sm overflow-hidden">
          <Table<EmailTemplate> columns={columns} data={templates} rowKey="id" pagination={false} />
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? "Edit Template" : "New Template"} width={640}>
        <div className="space-y-4 py-2">
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Name">
              <Input
                value={draft.name}
                onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))}
                placeholder="e.g. Absence Notification"
              />
            </FormField>
            <FormField label="Type">
              <Select
                className="w-full"
                value={draft.template_type}
                onChange={(v) => setDraft((d) => ({ ...d, template_type: v }))}
                options={TYPE_OPTIONS}
              />
            </FormField>
          </div>
          <FormField label="Subject">
            <Input
              value={draft.subject}
              onChange={(e) => setDraft((d) => ({ ...d, subject: e.target.value }))}
              placeholder="e.g. Absence Notification - {student_name}"
            />
          </FormField>
          <FormField label="Body">
            <Input.TextArea
              rows={8}
              value={draft.body}
              onChange={(e) => setDraft((d) => ({ ...d, body: e.target.value }))}
              placeholder={
                "Dear Parent/Guardian,\n\n{student_name} was marked {subject_name} on {date} at {time}.\n\nRegards,\n{institution}"
              }
            />
          </FormField>
          <div>
            <p className="mb-1.5 text-sm font-medium text-text-main dark:text-text-muted flex items-center gap-1.5">
              <Braces size={14} className="text-text-muted" /> Placeholders (click to insert into body)
            </p>
            <div className="flex flex-wrap gap-1.5">
              {TOKENS.map((token) => (
                <button
                  key={token}
                  type="button"
                  onClick={() => insertToken(token)}
                  className="text-xs font-mono text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-lg px-2 py-1 transition-colors"
                >
                  {token}
                </button>
              ))}
            </div>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm text-text-muted">
              <Switch
                checked={draft.is_active}
                onChange={(c) => setDraft((d) => ({ ...d, is_active: c }))}
              />
              Active
            </div>
            <FormButton variant="primary" onClick={handleSave} loading={saving}>
              {editing ? "Save Changes" : "Create Template"}
            </FormButton>
          </div>
        </div>
      </Modal>

      <Modal open={sendOpen} onClose={() => setSendOpen(false)} title="Send Email" width={560}>
        <div className="space-y-4 py-2">
          <Segmented
            block
            value={sendMode}
            onChange={(v) => setSendMode(v as "template" | "direct")}
            options={[
              { label: "Use Template", value: "template" },
              { label: "Write Directly", value: "direct" },
            ]}
          />
          {sendMode === "template" ? (
            <FormField label="Template">
              <Select
                className="w-full"
                placeholder="Choose a template"
                value={sendTemplateId}
                onChange={setSendTemplateId}
                options={templates.filter((t) => t.is_active).map((t) => ({
                  value: t.id,
                  label: `${t.name} (${t.template_type})`,
                }))}
              />
            </FormField>
          ) : (
            <>
              <FormField label="Subject">
                <Input
                  value={noticeSubject}
                  onChange={(e) => setNoticeSubject(e.target.value)}
                  placeholder="e.g. Campus closed on Thursday"
                  maxLength={500}
                />
              </FormField>
              <FormField label="Message">
                <Input.TextArea
                  rows={6}
                  value={noticeBody}
                  onChange={(e) => setNoticeBody(e.target.value)}
                  placeholder="You can use placeholders like {full_name}, {program_name}, {semester_name}, {institution}"
                />
              </FormField>
            </>
          )}
          <FormField label="Recipients">
            <Select
              className="w-full"
              value={sendScope}
              onChange={(v: RecipientScope) => { setSendScope(v); setSendProgram(undefined); setSendSemester(undefined); setSendUserIds([]); }}
              options={SEND_SCOPE_OPTIONS}
            />
          </FormField>
          {(sendScope === "program" || sendScope === "semester") && (
            <FormField label="Program">
              <Select
                className="w-full"
                placeholder="Program"
                value={sendProgram}
                onChange={setSendProgram}
                options={programs.map((p) => ({ label: p.name, value: p.id }))}
              />
            </FormField>
          )}
          {sendScope === "semester" && (
            <FormField label="Semester">
              <Select
                className="w-full"
                placeholder="Semester"
                value={sendSemester}
                onChange={setSendSemester}
                options={semesters.map((s) => ({ label: s.name, value: s.id }))}
              />
            </FormField>
          )}
          {sendScope === "custom" && (
            <FormField label="Students">
              <Select
                className="w-full"
                mode="multiple"
                placeholder="Select students"
                value={sendUserIds}
                onChange={setSendUserIds}
                options={students.map((u) => ({ label: `${u.full_name || u.username} (${u.username})`, value: u.id }))}
              />
            </FormField>
          )}
          <FormButton variant="primary" block icon={<Send size={16} />} onClick={handleSend} loading={sendTemplate.isPending || sendNotice.isPending}>
            Send Email
          </FormButton>
        </div>
      </Modal>

      <ConfirmModal
        title="Delete Template"
        description={`Delete template "${deleting?.name}"? This cannot be undone.`}
        open={!!deleting}
        onClose={() => setDeleting(null)}
        onConfirm={handleDelete}
        loading={deleteLoading}
      />
    </div>
  );
};

export default EmailTemplatesPage;