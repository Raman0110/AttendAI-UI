interface PageHeaderProps {
  title: string;
  subtitle?: string;
  extra?: React.ReactNode;
}

const PageHeader = ({ title, subtitle, extra }: PageHeaderProps) => (
  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
    <div>
      <h1 className="text-xl lg:text-2xl font-bold text-text-main tracking-tight">{title}</h1>
      {subtitle && <p className="mt-1 text-sm text-text-muted">{subtitle}</p>}
    </div>
    {extra && <div className="flex items-center gap-3 flex-shrink-0">{extra}</div>}
  </div>
);

export default PageHeader;
