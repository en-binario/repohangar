// The column widths of the grid (dashboard: Column widths follow the content, Resize columns; design D-1). Shared by the
// extension host and the webview; no vscode import, no DOM access.

import { branchCell, changesCell, fetchedCell, repositoryCell, syncCell } from './format';
import type { RowData } from './model';
import { rowReviewCell } from './review';
import { headerText, SORT_COLUMNS, type SortColumn } from './sort';

/** The widths the user set, in whole pixels; a column without one shares the grid by content. */
export type ColumnWidths = Partial<Record<SortColumn, number>>;

export const MIN_WIDTH = 48;
export const MAX_WIDTH = 1200;
/** What `Shift+←` and `Shift+→` add or take */
export const WIDTH_STEP = 16;
/** A press that moves less than this is not a drag, in pixels */
export const DRAG_THRESHOLD = 3;
/** Longer texts count as this many characters, so one name does not push the other columns to their minimum */
export const MAX_CONTENT_LENGTH = 60;

const CHECK_TRACK = '28px';
const ACTIONS_WIDTH = '184px';

/** The minimum width of a column without a set width. */
const MIN_TRACK: Record<SortColumn, string> = {
  repository: '160px',
  branch: '160px',
  sync: '90px',
  changes: '120px',
  fetched: '90px',
  review: '22ch',
};

/** What a cell reads. Sync is the sync state, not the job text that replaces it while a job runs (as in `sortKey`). */
function cellText(row: RowData, column: SortColumn, now: number, staleFetchHours: number): string {
  switch (column) {
    case 'repository':
      return repositoryCell(row).text;
    case 'branch': {
      const { text, badge } = branchCell(row);
      return badge ? `${text} ${badge.text}` : text;
    }
    case 'sync':
      return syncCell(row).text;
    case 'changes':
      return changesCell(row).text;
    case 'fetched':
      return fetchedCell(row.lastFetch, now, staleFetchHours).text;
    case 'review':
      return rowReviewCell(row, now).text;
  }
}

/** The characters of the longest text of each column, its header with a sort arrow included (design D-3). */
export function contentLengths(rows: readonly RowData[], now: number, staleFetchHours: number): Record<SortColumn, number> {
  const lengths = {} as Record<SortColumn, number>;
  for (const column of SORT_COLUMNS) {
    let longest = [...headerText(column, { column, direction: 'asc' })].length;
    for (const row of rows) longest = Math.max(longest, [...cellText(row, column, now, staleFetchHours)].length);
    lengths[column] = Math.min(longest, MAX_CONTENT_LENGTH);
  }
  return lengths;
}

export interface Measured {
  lengths: Record<SortColumn, number>;
  /** The repositories the lengths were computed from */
  ids: ReadonlySet<string>;
  /** Of them, those whose MR / PR cell has read something other than `…` */
  answered: ReadonlySet<string>;
}

/**
 * The content lengths, computed again only when a repository was added or removed or its MR / PR state arrived for the
 * first time, so the columns stay still while the user works; otherwise `previous` itself (design D-4).
 */
export function measureColumns(previous: Measured | null, rows: readonly RowData[], now: number, staleFetchHours: number): Measured {
  const answered = rows.filter((r) => previous?.answered.has(r.id) || rowReviewCell(r, now).kind !== 'loading').map((r) => r.id);
  const same =
    previous !== null &&
    previous.ids.size === rows.length &&
    rows.every((r) => previous.ids.has(r.id)) &&
    answered.every((id) => previous.answered.has(id));
  if (same) return previous;
  return { lengths: contentLengths(rows, now, staleFetchHours), ids: new Set(rows.map((r) => r.id)), answered: new Set(answered) };
}

/** The `grid-template-columns` of the header and repository rows (design D-2). */
export function gridTemplate(lengths: Record<SortColumn, number>, widths: ColumnWidths): string {
  const tracks = SORT_COLUMNS.map((column) => {
    const width = widths[column];
    return width === undefined ? `minmax(${MIN_TRACK[column]}, ${lengths[column]}fr)` : `${width}px`;
  });
  // With every width set, the column of the hover buttons takes what is left, so the grid still fills the panel.
  const allSet = SORT_COLUMNS.every((column) => widths[column] !== undefined);
  return [CHECK_TRACK, ...tracks, allSet ? `minmax(${ACTIONS_WIDTH}, 1fr)` : ACTIONS_WIDTH].join(' ');
}

function limited(width: number): number {
  return Math.min(MAX_WIDTH, Math.max(MIN_WIDTH, Math.round(width)));
}

/**
 * Sets the width of a column. The columns before it get the width they are rendered with, so they stay where they are and
 * the edge follows the pointer (design D-5).
 */
export function resizeColumn(widths: ColumnWidths, rendered: Record<SortColumn, number>, column: SortColumn, width: number): ColumnWidths {
  const next: ColumnWidths = { ...widths, [column]: limited(width) };
  for (const before of SORT_COLUMNS.slice(0, SORT_COLUMNS.indexOf(column))) next[before] ??= limited(rendered[before]);
  return next;
}

/** Gives a column its content-based width back; `widths` itself when it has no set width. */
export function resetColumn(widths: ColumnWidths, column: SortColumn): ColumnWidths {
  if (widths[column] === undefined) return widths;
  const next = { ...widths };
  delete next[column];
  return next;
}

function isWidth(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= MIN_WIDTH && value <= MAX_WIDTH;
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** The widths in a remembered value, without what is not a known column with a width within the limits. */
export function readColumnWidths(value: unknown): ColumnWidths {
  if (!isObject(value)) return {};
  return Object.fromEntries(SORT_COLUMNS.filter((column) => isWidth(value[column])).map((column) => [column, value[column]]));
}

/** Whether a message from the webview holds nothing but known columns with widths within the limits. */
export function isColumnWidths(value: unknown): value is ColumnWidths {
  return isObject(value) && Object.entries(value).every(([key, width]) => (SORT_COLUMNS as readonly string[]).includes(key) && isWidth(width));
}
