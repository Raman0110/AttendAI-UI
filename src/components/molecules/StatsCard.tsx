interface StatsCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  trend?: "up" | "down";
  trendValue?: string;
  color?: string;
}

const StatsCard = ({ title, value, icon, trend, trendValue, color = "from-indigo-500 to-purple-600" }: StatsCardProps) => (
  <div className="group relative bg-surface rounded-2xl border border-border-main p-5 hover:shadow-lg hover:shadow-gray-200/50 transition-all duration-200">
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-3">
        <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center text-white shadow-lg shadow-${color.split(" ")[0]}/25`}>
          {icon}
        </div>
        <div>
          <p className="text-sm text-text-muted font-medium">{title}</p>
          <p className="text-2xl font-bold text-text-main mt-0.5 tabular-nums">{value}</p>
        </div>
      </div>
      {trend && trendValue && (
        <div className={`flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full ${
          trend === "up" ? "bg-emerald-50 text-emerald-600" : "bg-red-50 text-red-600"
        }`}>
          {trendValue}
        </div>
      )}
    </div>
  </div>
);

export default StatsCard;
