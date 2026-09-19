import { useState } from "react";
import { useMyLeave, useCreateLeave } from "@/hooks/queries/useLeave";
import PageHeader from "@/components/atoms/common/PageHeader";
import Table from "@/components/organism/Table";
import EmptyState from "@/components/atoms/common/EmptyState";
import FormButton from "@/components/atoms/common/FormButton";
import { notifySuccess, notifyError } from "@/components/atoms/common/Toast";
import { getErrorMessage } from "@/utils/helpers";
import { Select, DatePicker, Input, Tag } from "antd";
import { Plus } from "lucide-react";
import dayjs, { Dayjs } from "dayjs";

const { RangePicker } = DatePicker;
const { TextArea } = Input;

// Past dates disabled — leave can only be requested for today onward.
const disablePastDates = (current: Dayjs) =>
  !!current && current.startOf("day").isBefore(dayjs().startOf("day"));

const StudentLeavePage = () => {
  const { data: leaveRes, isLoading } = useMyLeave();
  const leaves = (leaveRes as any)?.data ?? [];
  const createLeave = useCreateLeave();
  const [range, setRange] = useState<[Dayjs, Dayjs] | null>(null);
  const [leaveType, setLeaveType] = useState<string>("sick");
  const [reason, setReason] = useState("");

  const handleSubmit = async () => {
    if (!range) { notifyError("Select leave dates"); return; }
    try {
      await createLeave.mutateAsync({
        start_date: range[0].format("YYYY-MM-DD"),
        end_date: range[1].format("YYYY-MM-DD"),
        leave_type: leaveType as any,
        reason: reason || undefined,
      });
      notifySuccess("Leave submitted");
      setRange(null); setReason("");
    } catch (e) { notifyError(getErrorMessage(e)); }
  };

  const columns = [
    { title: "Scope", key: "scope", render: (_: any, r: any) => r.subject_name || "Full day" },
    { title: "Type", dataIndex: "leave_type", key: "leave_type", render: (v: string) => <Tag color={v==="sick"?"red":"blue"}>{v}</Tag> },
    { title: "Dates", key: "dates", render: (_: any, r: any) => `${r.start_date} to ${r.end_date}` },
    { title: "Status", dataIndex: "status", key: "status", render: (v: string) => <Tag color={v==="approved"?"green":v==="rejected"?"red":"orange"}>{v}</Tag> },
    { title: "Reason", dataIndex: "reason", key: "reason", render: (v: string) => v || "-" },
    { title: "Remarks", dataIndex: "review_remarks", key: "review_remarks", render: (v: string) => v || "-" },
  ];

  return (
    <div>
      <PageHeader title="My Leaves" subtitle="Request sick/casual leave for whole days — approved days are not counted as absent" />
      <div className="bg-surface rounded-2xl border border-border-main p-5 mb-6 shadow-sm">
        <h3 className="font-semibold mb-3">New Leave Request</h3>
        <p className="text-xs text-text-muted mb-3">Your request goes to the teachers of your program and semester.</p>
        <div className="flex flex-wrap gap-3 items-end">
          <Select value={leaveType} onChange={setLeaveType} options={[{ label: "Sick", value: "sick" }, { label: "Casual", value: "casual" }]} style={{ width: 140 }} />
          <RangePicker value={range} onChange={(v) => setRange(v as any)} disabledDate={disablePastDates} />
        </div>
        <div className="mt-3">
          <TextArea placeholder="Reason" value={reason} onChange={(e) => setReason(e.target.value)} rows={2} maxLength={500} />
        </div>
        <div className="mt-3 flex justify-end">
          <FormButton onClick={handleSubmit} loading={createLeave.isPending}><Plus size={16} />Submit</FormButton>
        </div>
      </div>
      <div className="bg-surface rounded-2xl border border-border-main shadow-sm overflow-hidden">
        <Table columns={columns as any} data={leaves} loading={isLoading} rowKey="id" pagination={{ pageSize: 10, showSizeChanger: true, pageSizeOptions: ["10","20","50"] } as any} />
      </div>
    </div>
  );
};
export default StudentLeavePage;
