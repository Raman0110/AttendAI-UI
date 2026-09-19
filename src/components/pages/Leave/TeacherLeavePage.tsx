import { usePendingLeaves, useReviewLeave, useLeaveHistory } from "@/hooks/queries/useLeave";
import PageHeader from "@/components/atoms/common/PageHeader";
import Table from "@/components/organism/Table";
import EmptyState from "@/components/atoms/common/EmptyState";
import { notifySuccess, notifyError } from "@/components/atoms/common/Toast";
import { getErrorMessage } from "@/utils/helpers";
import { Tag, Input, Modal, Tabs, Select, DatePicker } from "antd";
import FormButton from "@/components/atoms/common/FormButton";
import { useState } from "react";
import dayjs, { Dayjs } from "dayjs";

const TeacherLeavePage = () => {
  const [activeTab, setActiveTab] = useState<string>("pending");
  const { data: pendingRes, isLoading: pendingLoading } = usePendingLeaves();
  const pendingLeaves = (pendingRes as any)?.data ?? [];
  // Single full-history fetch; counts + per-tab rows derived client-side.
  const { data: historyRes, isLoading: historyLoading } = useLeaveHistory({ limit: 1000 } as any);
  const allHistory = (historyRes as any)?.data ?? [];
  const approvedLeaves = allHistory.filter((l: any) => l.status === "approved");
  const rejectedLeaves = allHistory.filter((l: any) => l.status === "rejected");
  const counts: Record<string, number> = {
    pending: pendingLeaves.length,
    approved: approvedLeaves.length,
    rejected: rejectedLeaves.length,
    all: allHistory.length,
  };
  // Filters (client-side, apply to every tab)
  const [nameFilter, setNameFilter] = useState("");
  const [dateFilter, setDateFilter] = useState<Dayjs | null>(null);
  const [typeFilter, setTypeFilter] = useState<string | undefined>(undefined);
  const hasFilters = !!nameFilter.trim() || !!dateFilter || !!typeFilter;
  const applyFilters = (rows: any[]) =>
    rows.filter((l: any) => {
      if (nameFilter.trim() && !(l.student_name || "").toLowerCase().includes(nameFilter.trim().toLowerCase())) return false;
      if (typeFilter && l.leave_type !== typeFilter) return false;
      if (dateFilter) {
        const d = dateFilter.format("YYYY-MM-DD");
        if (!(l.start_date <= d && d <= l.end_date)) return false;
      }
      return true;
    });
  const leaves = applyFilters(
    activeTab === "pending" ? pendingLeaves
    : activeTab === "approved" ? approvedLeaves
    : activeTab === "rejected" ? rejectedLeaves
    : allHistory
  );
  const clearFilters = () => { setNameFilter(""); setDateFilter(null); setTypeFilter(undefined); };
  const tabLabel = (label: string, key: string) => (
    <span className="inline-flex items-center gap-1.5">
      {label}
      <span className="text-[11px] font-semibold px-1.5 py-px rounded-full bg-brand-primary/15 text-brand-primary">
        {counts[key] ?? 0}
      </span>
    </span>
  );
  const isLoading = activeTab === "pending" ? pendingLoading : historyLoading;
  const review = useReviewLeave();
  const [rejectId, setRejectId] = useState<string | null>(null);
  const [remarks, setRemarks] = useState("");
  const handle = async (id: string, status: "approved" | "rejected", remarksText?: string) => {
    try { await review.mutateAsync({ id, status, remarks: remarksText } as any); notifySuccess(`Leave ${status}`); setRejectId(null); setRemarks(""); } catch (e) { notifyError(getErrorMessage(e)); }
  };
  const columns = [
    { title: "Student", dataIndex: "student_name", key: "student_name", render: (v: string) => v },
    { title: "Scope", key: "scope", render: (_: any, r: any) => r.subject_name || "Full day" },
    { title: "Type", dataIndex: "leave_type", key: "leave_type", render: (v: string) => <Tag color={v==="sick"?"red":"blue"}>{v}</Tag> },
    { title: "Dates", key: "dates", render: (_: any, r: any) => `${r.start_date} to ${r.end_date}` },
    { title: "Reason", dataIndex: "reason", key: "reason", render: (v: string) => v || "-" },
    { title: "Status", dataIndex: "status", key: "status", render: (v: string) => <Tag color={v==="approved"?"green":v==="rejected"?"red":"orange"}>{v}</Tag> },
    ...(activeTab === "pending" ? [{ title: "Actions", key: "actions", render: (_: any, r: any) => (
      <div className="flex gap-2">
        <FormButton variant="primary" onClick={() => handle(r.id, "approved")} loading={review.isPending}>Approve</FormButton>
        <FormButton variant="outline" onClick={() => setRejectId(r.id)}>Reject</FormButton>
      </div>
    )}] : [{ title: "Remarks", dataIndex: "review_remarks", key: "review_remarks", render: (v: string) => v || "-" }]),
  ];
  return (
    <div>
      <PageHeader title="Leave Requests" subtitle="Approve/reject full-day leaves for students in your assigned programs and semesters" />
      <Tabs activeKey={activeTab} onChange={setActiveTab} items={[
        { key: "pending", label: tabLabel("Pending", "pending") },
        { key: "approved", label: tabLabel("Approved", "approved") },
        { key: "rejected", label: tabLabel("Rejected", "rejected") },
        { key: "all", label: tabLabel("All", "all") },
      ]} />
      <div className="flex flex-wrap gap-3 items-center mb-4">
        <Input
          placeholder="Search student name"
          allowClear
          value={nameFilter}
          onChange={(e) => setNameFilter(e.target.value)}
          style={{ maxWidth: 220 }}
        />
        <DatePicker
          placeholder="Filter by date"
          value={dateFilter}
          onChange={(v) => setDateFilter(v as Dayjs | null)}
          allowClear
        />
        <Select
          placeholder="Leave type"
          allowClear
          value={typeFilter}
          onChange={setTypeFilter}
          style={{ width: 150 }}
          options={[{ label: "Sick", value: "sick" }, { label: "Casual", value: "casual" }]}
        />
        {hasFilters && (
          <FormButton variant="outline" onClick={clearFilters}>Clear</FormButton>
        )}
      </div>
      {leaves.length === 0 && !isLoading ? <EmptyState title={hasFilters ? `No ${activeTab} leaves match filters` : `No ${activeTab} leaves`} description={activeTab === "pending" && !hasFilters ? "All caught up." : `No ${activeTab} leaves.`} /> : (
        <div className="bg-surface rounded-2xl border border-border-main shadow-sm overflow-hidden">
          <Table columns={columns as any} data={leaves} loading={isLoading} rowKey="id" pagination={{ pageSize: 10, showSizeChanger: true, pageSizeOptions: ["10","20","50"] } as any} />
        </div>
      )}
      <Modal title="Reject Leave" open={!!rejectId} onCancel={() => { setRejectId(null); setRemarks(""); }} footer={null}>
        <p className="text-sm text-text-muted mb-3">Please provide reason for rejection (required).</p>
        <Input.TextArea value={remarks} onChange={(e) => setRemarks(e.target.value)} rows={3} maxLength={500} placeholder="e.g. Insufficient documentation" />
        <div className="flex justify-end gap-2 mt-4">
          <FormButton variant="outline" onClick={() => { setRejectId(null); setRemarks(""); }}>Cancel</FormButton>
          <FormButton variant="primary" disabled={!remarks.trim()} onClick={() => rejectId && handle(rejectId, "rejected", remarks)} loading={review.isPending}>Submit Rejection</FormButton>
        </div>
      </Modal>
    </div>
  );
};
export default TeacherLeavePage;
