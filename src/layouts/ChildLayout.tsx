import { memo, useMemo, type ReactNode } from 'react';
import { Breadcrumb, Flex } from 'antd';
import { Link, useLocation } from 'react-router-dom';
import { HomeOutlined } from '@ant-design/icons';

interface Props {
  children: ReactNode;
  extra?: ReactNode;
  title?: string;
}

const ChildLayout = memo(({ children, extra }: Props) => {
  const location = useLocation();

  const pathnames = useMemo(
    () => location.pathname.split('/').filter((x) => x),
    [location.pathname],
  );

  const breadcrumbItems = useMemo(() => {
    const items = [
      {
        title: (
          <Link to="/">
            <HomeOutlined style={{ fontSize: 16 }} />
          </Link>
        ),
      },
    ];

    for (let i = 0; i < pathnames.length; i++) {
      const segment = pathnames[i];
      const isLast = i === pathnames.length - 1;
      const to = `/${pathnames.slice(0, i + 1).join('/')}`;
      const label = segment
        .split(/[-_]/)
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
        .join(' ');

      items.push({
        title: isLast ? (
          <span className="text-brand-primary font-semibold">{label}</span>
        ) : (
          <Link to={to} className="text-text-muted hover:text-brand-primary transition-colors">
            {label}
          </Link>
        ),
      });
    }

    return items;
  }, [pathnames]);

  return (
    <div className="flex flex-col gap-4 shadow-md p-4 rounded-md bg-surface w-full max-w-7xl mx-auto">
      <div className="flex justify-between items-center gap-16 pb-3 border-b border-border-main/50">
        <Breadcrumb items={breadcrumbItems} separator="›" />
        <Flex align="center" justify="end" gap={16}>
          {extra}
        </Flex>
      </div>
      <main className="overflow-auto">{children}</main>
    </div>
  );
});

ChildLayout.displayName = 'ChildLayout';

export default ChildLayout;
