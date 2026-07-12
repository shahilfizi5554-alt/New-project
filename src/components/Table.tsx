import type { ReactNode } from 'react';

export type TableColumn<T extends object> = {
  key: keyof T | string;
  header: string;
  render?: (row: T) => ReactNode;
  className?: string;
};

type TableProps<T extends object> = {
  columns: TableColumn<T>[];
  rows: T[];
  getRowKey?: (row: T, index: number) => string;
  isStickyHeader?: boolean;
  emptyMessage?: string;
};

export default function Table<T extends object>({
  columns,
  rows,
  getRowKey,
  isStickyHeader = true,
  emptyMessage = 'No records found.',
}: TableProps<T>) {
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full text-left text-sm">
        <thead
          className={`bg-zinc-50 text-xs uppercase tracking-wide text-zinc-500 ${
            isStickyHeader ? 'sticky top-0 z-10' : ''
          }`}
        >
          <tr>
            {columns.map((column) => (
              <th key={String(column.key)} className={`px-5 py-3 font-semibold ${column.className ?? ''}`}>
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {rows.length > 0 ? (
            rows.map((row, rowIndex) => (
              <tr key={getRowKey ? getRowKey(row, rowIndex) : String(rowIndex)}>
                {columns.map((column) => (
                  <td key={String(column.key)} className={`px-5 py-4 ${column.className ?? ''}`}>
                    {column.render
                      ? column.render(row)
                      : String((row as Record<string, unknown>)[String(column.key)] ?? '')}
                  </td>
                ))}
              </tr>
            ))
          ) : (
            <tr>
              <td className="px-5 py-6 text-center text-sm text-zinc-500" colSpan={columns.length}>
                {emptyMessage}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
