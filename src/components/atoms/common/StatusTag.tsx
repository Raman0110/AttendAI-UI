interface StatusTagProps {
  status: string;
}

const statusColorMap: Record<string, string> = {
  present: "bg-emerald-50 text-emerald-700 border-emerald-200",
  absent: "bg-red-50 text-red-700 border-red-200",
  late: "bg-amber-50 text-amber-700 border-amber-200",
  active: "bg-emerald-50 text-emerald-700 border-emerald-200",
  inactive: "bg-gray-50 text-gray-500 border-gray-200",
  admin: "bg-purple-50 text-purple-700 border-purple-200",
  student: "bg-blue-50 text-blue-700 border-blue-200",
  teacher: "bg-cyan-50 text-cyan-700 border-cyan-200",
};

const StatusTag = ({ status }: StatusTagProps) => {
  const classes = statusColorMap[status.toLowerCase()] || "bg-gray-50 text-gray-600 border-gray-200";
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold border ${classes}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${status.toLowerCase() === "present" || status.toLowerCase() === "active" || status.toLowerCase() === "admin" ? "bg-current" : "bg-current"}`} />
      {status.toUpperCase()}
    </span>
  );
};

export default StatusTag;
