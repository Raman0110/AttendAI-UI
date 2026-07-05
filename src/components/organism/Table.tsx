import { Table as AntTable } from "antd";
import type { ColumnsType, TablePaginationConfig } from "antd/es/table";

interface TableProps<T> {
  columns: ColumnsType<T>;
  data: T[];
  loading?: boolean;
  rowKey?: string;
  pagination?: TablePaginationConfig | false;
}

const Table = <T extends object>({
  columns,
  data,
  loading = false,
  rowKey = "id",
  pagination,
}: TableProps<T>) => {
  const defaultPagination: TablePaginationConfig | false = pagination === undefined
    ? { pageSize: 10, showSizeChanger: true, showTotal: (total, range) => `${range[0]}-${range[1]} of ${total}`, size: "small" }
    : pagination;

  return (
    <AntTable<T>
      columns={columns}
      dataSource={data}
      loading={loading}
      rowKey={rowKey}
      pagination={defaultPagination}
      size="middle"
      className="[&_.ant-table]:!rounded-2xl"
    />
  );
};

export default Table;
