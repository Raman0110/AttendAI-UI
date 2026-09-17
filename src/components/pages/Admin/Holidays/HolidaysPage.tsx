import { useState, useMemo } from "react";
import { useHolidays, useCreateHoliday, useDeleteHoliday } from "@/hooks/queries/useHolidays";
import { usePrograms } from "@/hooks/queries/usePrograms";
import PageHeader from "@/components/atoms/common/PageHeader";
import Table from "@/components/organism/Table";
import Modal from "@/components/molecules/Modal";
import ConfirmModal from "@/components/molecules/ConfirmModal";
import EmptyState from "@/components/atoms/common/EmptyState";
import ActionButton from "@/components/atoms/common/ActionButton";
import FormButton from "@/components/atoms/common/FormButton";
import { notifySuccess, notifyError } from "@/components/atoms/common/Toast";
import { getErrorMessage } from "@/utils/helpers";
import { formatDateTime } from "@/utils/formatDate";
import { Input, Select, DatePicker, Tag, Calendar } from "antd";
import { Plus, Trash2, CalendarDays, Filter } from "lucide-react";
import type { Holiday } from "@/types/holiday";
import dayjs, { Dayjs } from "dayjs";

const HolidaysPage = () => {
  const { data: progRes } = usePrograms();
  const programs = (progRes as any)?.data ?? [];

  const [selectedYear, setSelectedYear] = useState<number>(dayjs().year());
  const [filterProgram, setFilterProgram] = useState<string | undefined>(undefined);
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Holiday | null>(null);
  const [deleting, setDeleting] = useState(false);

  // form state
  const [formDate, setFormDate] = useState<Dayjs | null>(null);
  const [formTitle, setFormTitle] = useState("");
  const [formDesc, setFormDesc] = useState("");
  const [formProgram, setFormProgram] = useState<string | undefined>(undefined);
  const [saving, setSaving] = useState(false);

  const { data: holidaysRes, isLoading } = useHolidays({
    program_id: filterProgram,
    start_date: `${selectedYear}-01-01`,
    end_date: `${selectedYear}-12-31`,
    limit: 200,
  });
  const holidays: Holiday[] = (holidaysRes as any)?.data ?? [];

  const createHoliday = useCreateHoliday();
  const deleteHoliday = useDeleteHoliday();

  const holidayMap = useMemo(() => {
    const map = new Map<string, Holiday[]>();
    for (const h of holidays) {
      const key = h.date;
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(h);
    }
    return map;
  }, [holidays]);

  const openCreate = () => {
    setFormDate(dayjs());
    setFormTitle("");
    setFormDesc("");
    setFormProgram(undefined);
    setModalOpen(true);
  };

  const handleCreate = async () => {
    if (!formDate || !formTitle.trim()) {
      notifyError("Date and title required");
      return;
    }
    setSaving(true);
    try {
      await createHoliday.mutateAsync({
        date: formDate.format("YYYY-MM-DD"),
        title: formTitle.trim(),
        description: formDesc.trim() || undefined,
        program_id: formProgram || null,
        is_recurring: false,
      });
      notifySuccess("Holiday created");
      setModalOpen(false);
    } catch (e) {
      notifyError(getErrorMessage(e));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteHoliday.mutateAsync(deleteTarget.id);
      notifySuccess("Holiday deleted");
      setDeleteTarget(null);
    } catch (e) {
      notifyError(getErrorMessage(e));
    } finally {
      setDeleting(false);
    }
  };

  const columns = [
    {
      title: "Date",
      dataIndex: "date",
      key: "date",
      sortable: true,
      render: (v: string) => <span className="font-medium text-text-main">{v}</span>,
    },
    {
      title: "Title",
      dataIndex: "title",
      key: "title",
      sortable: true,
      render: (v: string) => <span className="font-medium">{v}</span>,
    },
    {
      title: "Scope",
      dataIndex: "program_name",
      key: "program_name",
      render: (_: unknown, r: Holiday) => r.program_name ? <Tag color="blue">{r.program_name}</Tag> : <Tag color="green">Institute-wide</Tag>,
    },
    {
      title: "Description",
      dataIndex: "description",
      key: "description",
      render: (v: string | null) => v ? <span className="text-sm text-text-muted">{v}</span> : <span className="text-text-muted">-</span>,
    },
    {
      title: "Created",
      dataIndex: "created_date",
      key: "created_date",
      render: (v: string) => <span className="text-xs text-text-muted">{formatDateTime(v)}</span>,
    },
    {
      title: "",
      key: "actions",
      render: (_: unknown, r: Holiday) => (
        <div className="flex justify-end">
          <ActionButton icon={<Trash2 size={14} />} onClick={() => setDeleteTarget(r)} title="Delete" variant="delete" />
        </div>
      ),
    },
  ];

  const dateCellRender = (value: Dayjs) => {
    const key = value.format("YYYY-MM-DD");
    const items = holidayMap.get(key);
    if (!items || items.length === 0) return null;
    return (
      <div className="space-y-1">
        {items.map((h) => (
          <div key={h.id} className="text-[10px] leading-tight px-1 py-0.5 rounded bg-red-500 text-white truncate">
            {h.title}
          </div>
        ))}
      </div>
    );
  };

  return (
    <div>
      <PageHeader
        title="Academic Calendar"
        subtitle="Mark institute holidays — attendance % automatically excludes these days. Institute-wide or program-specific."
        extra={
          <FormButton onClick={openCreate}>
            <Plus size={16} /> Add Holiday
          </FormButton>
        }
      />

      <div className="bg-surface rounded-2xl border border-border-main p-4 mb-6 shadow-sm flex flex-wrap gap-3 items-center">
        <div className="flex items-center gap-2 text-sm font-medium text-text-main">
          <Filter size={16} /> Filters
        </div>
        <DatePicker
          picker="year"
          value={dayjs(`${selectedYear}-01-01`)}
          onChange={(v) => v && setSelectedYear(v.year())}
          allowClear={false}
          style={{ width: 140 }}
        />
        <Select
          placeholder="All Programs (institute-wide)"
          allowClear
          style={{ minWidth: 220 }}
          value={filterProgram}
          onChange={(v) => setFilterProgram(v)}
          options={[{ label: "All Programs", value: undefined } as any, ...programs.map((p: any) => ({ label: p.name, value: p.id }))]}
        />
        <span className="text-xs text-text-muted ml-auto">
          {holidays.length} holiday{holidays.length !== 1 ? "s" : ""} in {selectedYear} • Institute-wide holidays apply to all programs
        </span>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mb-6">
        <div className="xl:col-span-2 bg-surface rounded-2xl border border-border-main shadow-sm p-4 overflow-hidden">
          <div className="flex items-center gap-2 mb-3">
            <CalendarDays size={16} className="text-indigo-600" />
            <h3 className="font-semibold text-text-main">Calendar View – {selectedYear}</h3>
          </div>
          <Calendar fullscreen={false} cellRender={dateCellRender} />
          <p className="text-xs text-text-muted mt-2">Red badges = holidays. Create a holiday and it appears instantly on the calendar.</p>
        </div>
        <div className="bg-surface rounded-2xl border border-border-main shadow-sm p-5">
          <h3 className="font-semibold text-text-main mb-3">Upcoming Holidays</h3>
          {holidays.length === 0 ? (
            <EmptyState title="No holidays this year" description="Add Dashain, Tihar, Saturdays, or TU foundation day." />
          ) : (
            <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
              {holidays
                .slice()
                .sort((a, b) => a.date.localeCompare(b.date))
                .slice(0, 10)
                .map((h) => (
                  <div key={h.id} className="flex items-center gap-3 p-3 rounded-xl bg-bg-app hover:bg-gray-100 transition-colors">
                    <div className="w-10 h-10 rounded-lg bg-red-500 text-white flex flex-col items-center justify-center text-[10px] font-bold leading-none">
                      <span>{dayjs(h.date).format("MMM")}</span>
                      <span className="text-sm">{dayjs(h.date).format("D")}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-text-main truncate">{h.title}</p>
                      <p className="text-xs text-text-muted truncate">{h.program_name || "Institute-wide"} • {h.date}</p>
                    </div>
                  </div>
                ))}
            </div>
          )}
        </div>
      </div>

      <div className="bg-surface rounded-2xl border border-border-main shadow-sm overflow-hidden">
        <Table columns={columns as any} data={holidays} loading={isLoading} rowKey="id" pagination={{ pageSize: 10, showSizeChanger: true } as any} />
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Add Holiday" width={520}>
        <div className="space-y-4 py-2">
          <div>
            <label className="block text-sm font-medium text-text-main mb-1.5">Date *</label>
            <DatePicker className="w-full" value={formDate} onChange={setFormDate} />
          </div>
          <div>
            <label className="block text-sm font-medium text-text-main mb-1.5">Title *</label>
            <Input placeholder="e.g. Dashain Holiday, Saturday, TU Foundation Day" value={formTitle} onChange={(e) => setFormTitle(e.target.value)} maxLength={100} />
          </div>
          <div>
            <label className="block text-sm font-medium text-text-main mb-1.5">Description</label>
            <Input.TextArea placeholder="Optional note" value={formDesc} onChange={(e) => setFormDesc(e.target.value)} rows={2} maxLength={500} />
          </div>
          <div>
            <label className="block text-sm font-medium text-text-main mb-1.5">Scope</label>
            <Select
              className="w-full"
              placeholder="Institute-wide (all programs)"
              allowClear
              value={formProgram}
              onChange={setFormProgram}
              options={programs.map((p: any) => ({ label: `${p.name} (${p.code})`, value: p.id }))}
            />
            <p className="text-xs text-text-muted mt-1">Leave empty for institute-wide. Select a program for program-specific holiday (e.g., CS festival).</p>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <FormButton variant="outline" onClick={() => setModalOpen(false)}>Cancel</FormButton>
            <FormButton onClick={handleCreate} loading={saving} disabled={!formDate || !formTitle.trim()}>
              Create Holiday
            </FormButton>
          </div>
        </div>
      </Modal>

      <ConfirmModal
        title="Delete Holiday?"
        description={deleteTarget ? `Delete "${deleteTarget.title}" on ${deleteTarget.date}? Attendance % will recalculate.` : ""}
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
      />
    </div>
  );
};

export default HolidaysPage;
