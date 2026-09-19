import React, { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, ArrowUpDown, ArrowUp, ArrowDown } from "lucide-react";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Column<T> = { key: string; title?: string; dataIndex?: string; sortable?: boolean; render?: (value: any, record: T, index: number) => React.ReactNode };

interface PaginationProps {
  current?: number;
  pageSize?: number;
  total?: number;
  showSizeChanger?: boolean;
  pageSizeOptions?: string[];
  showTotal?: (total: number) => string;
  onChange?: (page: number, pageSize: number) => void;
}

interface TableProps<T> {
  columns: Column<T>[];
  data: T[];
  loading?: boolean;
  rowKey?: string;
  pageSize?: number;
  pagination?: PaginationProps | false;
}

const Table = <T extends object>({
  columns,
  data,
  loading = false,
  rowKey = "id",
  pageSize: defaultPageSize = 10,
  pagination,
}: TableProps<T>) => {
  const [internalPage, setInternalPage] = useState(1);
  const [internalPageSize, setInternalPageSize] = useState(defaultPageSize);
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");

  const isControlled = pagination && typeof pagination === "object" && ("current" in pagination || "pageSize" in pagination);
  const currentPage = isControlled ? (pagination as PaginationProps).current ?? internalPage : internalPage;
  const currentPageSize = isControlled ? (pagination as PaginationProps).pageSize ?? internalPageSize : internalPageSize;
  const paginationTotal = isControlled ? (pagination as PaginationProps).total : undefined;
  const showSizeChanger = isControlled ? (pagination as PaginationProps).showSizeChanger : false;
  const pageSizeOptions = isControlled ? (pagination as PaginationProps).pageSizeOptions ?? ["10", "20", "50", "100"] : ["10", "20", "50", "100"];
  const paginationOnChange = isControlled ? (pagination as PaginationProps).onChange : undefined;
  const showTotal = isControlled ? (pagination as PaginationProps).showTotal : undefined;

  const hidePagination = pagination === false;

  const handlePageChange = (p: number) => {
    if (isControlled && paginationOnChange) paginationOnChange(p, currentPageSize);
    else setInternalPage(p);
  };
  const handlePageSizeChange = (ps: number) => {
    if (isControlled && paginationOnChange) paginationOnChange(1, ps);
    else {
      setInternalPageSize(ps);
      setInternalPage(1);
    }
  };

  const sortedData = useMemo(() => {
    if (!sortKey) return data;
    return [...data].sort((a, b) => {
      const aVal = (a as Record<string, unknown>)[sortKey];
      const bVal = (b as Record<string, unknown>)[sortKey];
      if (aVal == null) return 1;
      if (bVal == null) return -1;
      if (typeof aVal === "string" && typeof bVal === "string") {
        return sortDir === "asc" ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
      }
      return sortDir === "asc" ? Number(aVal) - Number(bVal) : Number(bVal) - Number(aVal);
    });
  }, [data, sortKey, sortDir]);

  const effectiveTotal = paginationTotal ?? sortedData.length;
  const totalPages = Math.max(1, Math.ceil(effectiveTotal / currentPageSize));
  const paginatedData = useMemo(() => {
    if (isControlled && paginationTotal !== undefined) return sortedData; // server paginated, data already sliced
    return sortedData.slice((currentPage - 1) * currentPageSize, currentPage * currentPageSize);
  }, [sortedData, currentPage, currentPageSize, isControlled, paginationTotal]);

  useEffect(() => {
    if (!isControlled) setInternalPage(1);
  }, [data.length, isControlled]);

  const toggleSort = (key: string) => {
    if (sortKey === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
  };

  if (loading) {
    return (
      <div className="overflow-hidden rounded-xl border border-border-main bg-surface">
        <div className="p-8 text-center text-sm text-text-muted">Loading...</div>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-border-main bg-surface">
      <div className="max-w-full overflow-x-auto">
        <table className="min-w-full">
          <thead>
            <tr className="border-b border-border-main">
              {columns.map((col) => {
                const isSorted = sortKey === col.key;
                const SortIcon = isSorted ? (sortDir === "asc" ? ArrowUp : ArrowDown) : ArrowUpDown;
                return (
                  <th
                    key={col.key}
                    className={`px-5 py-3 text-start text-xs font-medium text-text-muted uppercase tracking-wider ${col.sortable ? "cursor-pointer select-none hover:text-text-main transition-colors" : ""}`}
                    onClick={() => col.sortable && toggleSort(col.key)}
                  >
                    <span className="inline-flex items-center gap-1.5">
                      {col.title}
                      {col.sortable && <SortIcon size={12} className={isSorted ? "text-indigo-500" : "text-text-muted"} />}
                    </span>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {paginatedData.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-5 py-12 text-center text-sm text-text-muted">
                  No data
                </td>
              </tr>
            ) : (
              paginatedData.map((record, rowIndex) => {
                const recordAny = record as Record<string, unknown>;
                const key = (recordAny[rowKey] as string) ?? rowIndex;
                return (
                  <tr key={key} className="hover:bg-bg-app transition-colors">
                    {columns.map((col) => {
                      const value = col.dataIndex ? recordAny[col.dataIndex] : undefined;
                      return (
                        <td key={col.key} className="px-5 py-4 text-sm text-text-muted">
                          {col.render ? col.render(value, record, rowIndex) : (value as React.ReactNode) ?? "-"}
                        </td>
                      );
                    })}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
      {!hidePagination && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-5 py-3 border-t border-border-main">
          <span className="text-xs text-text-muted">
            {showTotal ? showTotal(effectiveTotal) : `Page ${currentPage} of ${totalPages} • Total ${effectiveTotal}`}
          </span>
          <div className="flex items-center gap-2 ml-auto">
            {showSizeChanger && (
              <select
                value={currentPageSize}
                onChange={(e) => handlePageSizeChange(Number(e.target.value))}
                className="px-2 py-1.5 rounded-lg border border-border-main text-xs font-medium text-text-muted bg-surface hover:border-border-main focus:outline-none focus:border-indigo-400"
              >
                {pageSizeOptions.map((opt) => (
                  <option key={opt} value={Number(opt)}>
                    {opt} / page
                  </option>
                ))}
              </select>
            )}
            <div className="flex items-center gap-1">
              <button
                onClick={() => handlePageChange(Math.max(1, currentPage - 1))}
                disabled={currentPage <= 1}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-text-muted hover:bg-bg-app hover:text-text-main disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft size={14} />
                Previous
              </button>
              {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                let p: number;
                if (totalPages <= 5) p = i + 1;
                else if (currentPage <= 3) p = i + 1;
                else if (currentPage >= totalPages - 2) p = totalPages - 4 + i;
                else p = currentPage - 2 + i;
                return (
                  <button
                    key={p}
                    onClick={() => handlePageChange(p)}
                    className={`w-7 h-7 rounded-lg text-xs font-medium transition-colors ${
                      p === currentPage ? "bg-brand-primary/15 text-brand-primary" : "text-text-muted hover:bg-bg-app hover:text-text-main"
                    }`}
                  >
                    {p}
                  </button>
                );
              })}
              <button
                onClick={() => handlePageChange(Math.min(totalPages, currentPage + 1))}
                disabled={currentPage >= totalPages}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-text-muted hover:bg-bg-app hover:text-text-main disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
              >
                Next
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Table;
