import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * TableContainer Component
 * 
 * Outer card wrapper ensuring responsive horizontal scrollbars,
 * rounded corners, subtle border, and theme-aware surface styling.
 */
export const TableContainer = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, children, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "w-full overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-800/80 bg-white dark:bg-zinc-900/40 shadow-xs transition-colors",
      className,
    )}
    {...props}
  >
    <div className="relative w-full overflow-x-auto no-scrollbar">{children}</div>
  </div>
));
TableContainer.displayName = "TableContainer";

/**
 * Table Component
 * 
 * Standard HTML table element with full width and base typography.
 */
export const Table = React.forwardRef<
  HTMLTableElement,
  React.TableHTMLAttributes<HTMLTableElement>
>(({ className, ...props }, ref) => (
  <table
    ref={ref}
    className={cn("w-full caption-bottom text-sm text-left", className)}
    {...props}
  />
));
Table.displayName = "Table";

/**
 * TableHeader Component
 * 
 * Sticky/top table header with subtle uppercase monospace styling.
 */
export const TableHeader = React.forwardRef<
  HTMLTableSectionElement,
  React.HTMLAttributes<HTMLTableSectionElement>
>(({ className, ...props }, ref) => (
  <thead
    ref={ref}
    className={cn(
      "bg-zinc-50/80 dark:bg-zinc-900/80 text-xs font-mono uppercase tracking-wider text-zinc-500 dark:text-zinc-400 border-b border-zinc-200 dark:border-zinc-800/80",
      className,
    )}
    {...props}
  />
));
TableHeader.displayName = "TableHeader";

/**
 * TableBody Component
 * 
 * Table content body with row separation dividers.
 */
export const TableBody = React.forwardRef<
  HTMLTableSectionElement,
  React.HTMLAttributes<HTMLTableSectionElement>
>(({ className, ...props }, ref) => (
  <tbody
    ref={ref}
    className={cn(
      "divide-y divide-zinc-100 dark:divide-zinc-800/60 font-sans",
      className,
    )}
    {...props}
  />
));
TableBody.displayName = "TableBody";

/**
 * TableFooter Component
 */
export const TableFooter = React.forwardRef<
  HTMLTableSectionElement,
  React.HTMLAttributes<HTMLTableSectionElement>
>(({ className, ...props }, ref) => (
  <tfoot
    ref={ref}
    className={cn(
      "border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/50 font-medium",
      className,
    )}
    {...props}
  />
));
TableFooter.displayName = "TableFooter";

/**
 * TableRow Component
 * 
 * Interactive table row with subtle hover state and selection styles.
 */
export const TableRow = React.forwardRef<
  HTMLTableRowElement,
  React.HTMLAttributes<HTMLTableRowElement>
>(({ className, ...props }, ref) => (
  <tr
    ref={ref}
    className={cn(
      "border-b border-zinc-100 dark:border-zinc-800/60 transition-colors hover:bg-zinc-50/70 dark:hover:bg-zinc-800/40 data-[state=selected]:bg-zinc-100 dark:data-[state=selected]:bg-zinc-800",
      className,
    )}
    {...props}
  />
));
TableRow.displayName = "TableRow";

/**
 * TableHead Component
 * 
 * Column header cell with vertical alignment and padding.
 */
export const TableHead = React.forwardRef<
  HTMLTableCellElement,
  React.ThHTMLAttributes<HTMLTableCellElement>
>(({ className, ...props }, ref) => (
  <th
    ref={ref}
    className={cn(
      "py-3.5 px-4 font-semibold text-zinc-600 dark:text-zinc-400 align-middle [&:has([role=checkbox])]:pr-0",
      className,
    )}
    {...props}
  />
));
TableHead.displayName = "TableHead";

/**
 * TableCell Component
 * 
 * Standard data cell with responsive padding and text contrast.
 */
export const TableCell = React.forwardRef<
  HTMLTableCellElement,
  React.TdHTMLAttributes<HTMLTableCellElement>
>(({ className, ...props }, ref) => (
  <td
    ref={ref}
    className={cn(
      "py-3.5 px-4 align-middle text-zinc-700 dark:text-zinc-300 [&:has([role=checkbox])]:pr-0",
      className,
    )}
    {...props}
  />
));
TableCell.displayName = "TableCell";

/**
 * TableCaption Component
 */
export const TableCaption = React.forwardRef<
  HTMLTableCaptionElement,
  React.HTMLAttributes<HTMLTableCaptionElement>
>(({ className, ...props }, ref) => (
  <caption
    ref={ref}
    className={cn("mt-4 text-xs text-zinc-500 dark:text-zinc-400", className)}
    {...props}
  />
));
TableCaption.displayName = "TableCaption";

/**
 * TableEmpty Component
 * 
 * Standardized empty state row when query returns zero records.
 */
export interface TableEmptyProps {
  colSpan: number;
  title?: string;
  description?: string;
  icon?: React.ComponentType<{ className?: string }>;
  action?: React.ReactNode;
}

export function TableEmpty({
  colSpan,
  title = "No records found",
  description,
  icon: Icon,
  action,
}: TableEmptyProps) {
  return (
    <tr>
      <td colSpan={colSpan} className="py-12 px-4 text-center">
        <div className="flex flex-col items-center justify-center gap-2 max-w-sm mx-auto">
          {Icon && (
            <div className="h-10 w-10 rounded-xl bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700/80 flex items-center justify-center text-zinc-400 mb-1">
              <Icon className="h-5 w-5" />
            </div>
          )}
          <span className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">
            {title}
          </span>
          {description && (
            <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
              {description}
            </p>
          )}
          {action && <div className="mt-2">{action}</div>}
        </div>
      </td>
    </tr>
  );
}

/**
 * TableSkeleton Component
 * 
 * Animated skeleton placeholder rows during server queries.
 */
export interface TableSkeletonProps {
  columns: number;
  rows?: number;
}

export function TableSkeleton({ columns, rows = 5 }: TableSkeletonProps) {
  return (
    <>
      {[...Array(rows)].map((_, rowIndex) => (
        <tr key={rowIndex} className="animate-pulse">
          {[...Array(columns)].map((_, colIndex) => (
            <td key={colIndex} className="py-4 px-4">
              <div
                className={cn(
                  "h-4 rounded bg-zinc-200/80 dark:bg-zinc-800/80",
                  colIndex === 0
                    ? "w-36"
                    : colIndex === columns - 1
                      ? "w-20 ml-auto"
                      : "w-24",
                )}
              />
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}

/**
 * Universal High-Level Declarative Column Definition
 */
export interface ColumnDef<T> {
  header: React.ReactNode;
  cell: (item: T) => React.ReactNode;
  headerClassName?: string;
  className?: string;
}

export interface DataTableProps<T> {
  columns: ColumnDef<T>[];
  data: T[];
  keyExtractor: (item: T) => string;
  isLoading?: boolean;
  loadingRowsCount?: number;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyIcon?: React.ComponentType<{ className?: string }>;
  emptyAction?: React.ReactNode;
  pagination?: React.ReactNode;
  className?: string;
}

/**
 * DataTable Component
 * 
 * Reusable, high-level declarative table component.
 * Automatically handles loading skeletons, empty states, and responsive horizontal scrolling.
 */
export function DataTable<T>({
  columns,
  data,
  keyExtractor,
  isLoading,
  loadingRowsCount = 5,
  emptyTitle,
  emptyDescription,
  emptyIcon,
  emptyAction,
  pagination,
  className,
}: DataTableProps<T>) {
  return (
    <TableContainer className={className}>
      <Table>
        <TableHeader>
          <TableRow>
            {columns.map((col, index) => (
              <TableHead key={index} className={col.headerClassName}>
                {col.header}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {isLoading ? (
            <TableSkeleton columns={columns.length} rows={loadingRowsCount} />
          ) : data.length === 0 ? (
            <TableEmpty
              colSpan={columns.length}
              title={emptyTitle}
              description={emptyDescription}
              icon={emptyIcon}
              action={emptyAction}
            />
          ) : (
            data.map((item) => (
              <TableRow key={keyExtractor(item)}>
                {columns.map((col, colIdx) => (
                  <TableCell key={colIdx} className={col.className}>
                    {col.cell(item)}
                  </TableCell>
                ))}
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
      {pagination && (
        <div className="border-t border-zinc-200 dark:border-zinc-800 p-4">
          {pagination}
        </div>
      )}
    </TableContainer>
  );
}
