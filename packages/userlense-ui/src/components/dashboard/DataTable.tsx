import type { ReactNode } from "react";
import { Icon } from "../../icons";

/** Column definition for DataTable */
export interface TableColumn {
  /** Property key to read from each row object */
  key: string;
  /** Header label */
  header: string;
  /** Optional custom cell renderer. Receives the cell value and the full row. */
  render?: (value: unknown, row: Record<string, unknown>) => ReactNode;
}

export interface DataTableProps {
  /** Column definitions (order determines display order) */
  columns: TableColumn[];
  /** Row data — each row is a plain object keyed by column keys */
  rows: Record<string, unknown>[];
  /** Extract a stable React key from a row. Defaults to row index. */
  keyExtractor?: (row: Record<string, unknown>, index: number) => string;
  /** Card title. Default: "Data" */
  title?: string;
  /** Card subtitle */
  subtitle?: string;
  /** Called when the "View all" button is clicked */
  onViewAll?: () => void;
  /** Label for the view-all button. Default: "View all" */
  viewAllLabel?: string;
}

export function DataTable({
  columns,
  rows,
  keyExtractor,
  title = "Data",
  subtitle,
  onViewAll,
  viewAllLabel = "View all",
}: DataTableProps) {
  return (
    <div className="card">
      <div className="card-header">
        <div>
          <div className="card-title">{title}</div>
          {subtitle !== undefined && (
            <div className="card-subtitle">{subtitle}</div>
          )}
        </div>
        {onViewAll !== undefined && (
          <button className="btn btn-ghost btn-sm" onClick={onViewAll}>
            {viewAllLabel} <Icon.ChevronRight />
          </button>
        )}
      </div>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              {columns.map((col) => (
                <th key={col.key}>{col.header}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => {
              const key =
                keyExtractor !== undefined ? keyExtractor(row, i) : String(i);
              return (
                <tr key={key}>
                  {columns.map((col) => (
                    <td key={col.key}>
                      {col.render !== undefined
                        ? col.render(row[col.key], row)
                        : String(row[col.key] ?? "")}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
