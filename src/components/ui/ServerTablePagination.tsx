import { TablePagination } from '@mui/material';

interface ServerTablePaginationProps {
  /** Total record count reported by the server (`data.count`). */
  count: number;
  /** Current 1-based page number sent to the server. */
  page: number;
  /** Current `page_size` sent to the server. */
  pageSize: number;
  onPageChange: (nextPage: number) => void;
  onPageSizeChange: (nextPageSize: number) => void;
  rowsPerPageOptions?: number[];
}

export default function ServerTablePagination({
  count,
  page,
  pageSize,
  onPageChange,
  onPageSizeChange,
  rowsPerPageOptions = [10, 20, 50, 100],
}: ServerTablePaginationProps) {
  // MUI TablePagination uses 0-based page index; backend DRF uses 1-based page index.
  const zeroBasedPage = Math.max(0, page - 1);

  return (
    <TablePagination
      component="div"
      count={count}
      page={count === 0 ? 0 : Math.min(zeroBasedPage, Math.max(0, Math.ceil(count / pageSize) - 1))}
      rowsPerPage={pageSize}
      rowsPerPageOptions={rowsPerPageOptions}
      onPageChange={(_event, nextZeroBasedPage) => onPageChange(nextZeroBasedPage + 1)}
      onRowsPerPageChange={(event) => {
        const nextSize = Number(event.target.value) || 10;
        onPageSizeChange(nextSize);
      }}
      labelRowsPerPage="Baris per halaman:"
      labelDisplayedRows={({ from, to, count: total }) =>
        total === -1 ? `${from}–${to}` : `${from}–${to} dari ${total}`
      }
      sx={{ borderTop: '1px solid', borderColor: 'divider' }}
    />
  );
}
