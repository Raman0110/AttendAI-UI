interface StatusTagProps {
  status: string;
}

const statusColorMap: Record<string, string> = {
  present: "bg-emerald-50 text-emerald-600",
  absent: "bg-red-50 text-red-600",
  late: "bg-amber-50 text-amber-600",
  active: "bg-emerald-50 text-emerald-600",
  inactive: "bg-gray-100 text-gray-500",
  admin: "bg-purple-50 text-purple-600",
  student: "bg-blue-50 text-blue-600",
  teacher: "bg-cyan-50 text-cyan-600",
  not_enrolled: "bg-gray-50 text-gray-500",
};

const StatusTag = ({ status }: StatusTagProps) => {
  const s = status.toLowerCase();
  const classes = statusColorMap[s] || "bg-gray-50 text-gray-600";
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${classes}`}>
      {status}
    </span>
  );
};

export default StatusTag;
