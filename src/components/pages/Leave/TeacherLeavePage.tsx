import { usePendingLeaves, useReviewLeave, useLeaveHistory } from "@/hooks/queries/useLeave";
import PageHeader from "@/components/atoms/common/PageHeader";
import Table from "@/components/organism/Table";
import EmptyState from "@/components/atoms/common/EmptyState";
import { notifySuccess, notifyError } from "@/components/atoms/common/Toast";
import { getErrorMessage } from "@/utils/helpers";
import { Tag, Input, Modal, Tabs } from "antd";
import FormButton from "@/components/atoms/common/FormButton";
import { useState } from "react";

const TeacherLeavePage = () => {
  const [activeTab, setActiveTab] = useState<string>("pending");
  const { data: pendingRes, isLoading: pendingLoading } = usePendingLeaves();
  const pendingLeaves = (pendingRes as any)?.data ?? [];
  const historyParams = activeTab === "pending" ? undefined : activeTab === "all" ? {} : { status: activeTab as any };
  const { data: historyRes, isLoading: historyLoading } = useLeaveHistory(historyParams as any);
  const historyLeaves = (historyRes as any)?.data ?? [];
  const leaves = activeTab === "pending" ? pendingLeaves : historyLeaves;
  const isLoading = activeTab === "pending" ? pendingLoading : historyLoading;
  const review = useReviewLeave();
  const [rejectId, setRejectId] = useState<string | null>(null);
  const [remarks, setRemarks] = useState("");
  const handle = async (id: string, status: "approved" | "rejected", remarksText?: string) => {
    try { await review.mutateAsync({ id, status, remarks: remarksText } as any); notifySuccess(`Leave ${status}`); setRejectId(null); setRemarks(""); } catch (e) { notifyError(getErrorMessage(e)); }
  };
  const columns = [
    { title: "Student", dataIndex: "student_name", key: "student_name", render: (v: string) => v },
    { title: "Subject", dataIndex: "subject_name", key: "subject_name", render: (v: string, r: any) => v || r.subject_id.slice(0,8) },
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
      <PageHeader title="Leave Requests" subtitle="Approve/reject leaves for your assigned subjects (any one teacher of that subject can approve)" />
      <Tabs activeKey={activeTab} onChange={setActiveTab} items={[{ key: "pending", label: "Pending" }, { key: "approved", label: "Approved" }, { key: "rejected", label: "Rejected" }, { key: "all", label: "All" }]} />
      {leaves.length === 0 && !isLoading ? <EmptyState title={`No ${activeTab} leaves`} description={activeTab === "pending" ? "All caught up." : `No ${activeTab} leaves.`} /> : (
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
