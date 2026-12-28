import { describe, expect, it } from 'vitest';
import {
  contentLengths,
  DRAG_THRESHOLD,
  gridTemplate,
  measureColumns,
  readColumnWidths,
  resetColumn,
  resizeColumn,
  type ColumnWidths,
} from '../../src/shared/columns';
import type { RowData } from '../../src/shared/model';
import { SORT_COLUMNS, type SortColumn } from '../../src/shared/sort';
import { counts, gitlabReview, loaded, row } from './rows';

const NOW = Date.UTC(2026, 11, 27, 12, 0, 0);
const HOUR = 3_600_000;

const branch = (name: string, upstream: string | null = `origin/${name}`, ahead = 0): RowData['head'] =>
  ({ kind: 'branch', name, ...(upstream ? { upstream, ahead, behind: 0 } : {}) }) as RowData['head'];

const id = (name: string) => `file:///home/dev/code/acme/backend/${name}`;

/** The widths of the eight tracks of a template in a grid of `grid` px, by the CSS rules for flexible tracks (22 ch = 154 px). */
function trackWidths(template: string, grid: number): number[] {
  const px = (size: string) => (size.endsWith('ch') ? parseFloat(size) * 7 : parseFloat(size));
  const tracks = [...template.matchAll(/minmax\((\S+), (\d+)fr\)|(\d+)px/g)].map((m) =>
    m[3] ? { base: Number(m[3]), flex: 0 } : { base: px(m[1] as string), flex: Number(m[2]) },
  );
  const flexible = new Set(tracks.filter((t) => t.flex > 0));
  for (;;) {
    const taken = tracks.filter((t) => !flexible.has(t)).reduce((sum, t) => sum + t.base, 0);
    const factors = [...flexible].reduce((sum, t) => sum + t.flex, 0);
    const fr = factors > 0 ? Math.max(0, grid - taken) / factors : 0;
    const tooNarrow = [...flexible].filter((t) => t.flex * fr < t.base);
    if (tooNarrow.length === 0) return tracks.map((t) => (flexible.has(t) ? t.flex * fr : t.base));
    for (const t of tooNarrow) flexible.delete(t);
  }
}

const byColumn = (values: readonly number[]) => Object.fromEntries(SORT_COLUMNS.map((c, i) => [c, values[i]])) as Record<SortColumn, number>;

function rendered(lengths: readonly number[], widths: ColumnWidths, grid: number) {
  const tracks = trackWidths(gridTemplate(byColumn(lengths), widths), grid);
  return {
    exact: byColumn(tracks.slice(1, 7)),
    check: tracks[0],
    columns: tracks.slice(1, 7).map(Math.round),
    actions: Math.round(tracks[7] as number),
    scrollbar: tracks.reduce((a, b) => a + b, 0) > grid + 0.5,
  };
}

// dashboard :: Content length matrix
describe('contentLengths', () => {
  const ledger = row({ name: 'ledger' });
  const onNotes = row({ name: 'web-shop', group: 'frontend', head: branch('feature/ABC-12-notes') });
  it.each<[string, SortColumn, RowData[], number]>([
    ['the longest repository name with its badge', 'repository', [row({ name: 'notifications' }), ledger], 16],
    ['the Repository header when every name is shorter', 'repository', [ledger], 12],
    ['a branch with the no upstream badge', 'branch', [ledger, row({ head: branch('fix/login-timeout', null) })], 29],
    ['the branch of a row the filter hides', 'branch', [ledger, onNotes], 20],
    ['the branch of a row in a collapsed group', 'branch', [onNotes, ledger], 20],
    ['a branch name of 75 characters as 60', 'branch', [row({ head: branch('x'.repeat(75)) })], 60],
    ['an unpublished branch', 'sync', [row({ head: branch('main', null) })], 9],
    ['the sync state while a job runs', 'sync', [row({ head: branch('main', 'origin/main', 2), job: { state: 'running', action: 'fetch' } })], 6],
    ['every change segment', 'changes', [row({ counts: counts(2, 1, 1, 2), stashes: 1 })], 21],
    ['the Fetched header over an old fetch', 'fetched', [row({ lastFetch: NOW - 2 * HOUR })], 9],
    ['a review with its pipeline', 'review', [row({ review: loaded(gitlabReview({ draft: true, pipeline: 'RUNNING' })) })], 22],
    ['the MR / PR header while every review loads', 'review', [row({ review: { kind: 'loading' } })], 9],
  ])('counts %s', (_name, column, rows, expected) => {
    expect(contentLengths(rows, NOW, 1)[column]).toBe(expected);
  });
});

// dashboard :: Content-based width matrix
describe('gridTemplate without set widths', () => {
  it.each<[string, number, number[], number[], boolean]>([
    ['shares a wide grid by content', 1432, [16, 48, 6, 9, 9, 28], [160, 480, 90, 120, 90, 280], false],
    ['gives every column more than its minimum when the texts are short', 1432, [16, 8, 6, 9, 9, 9], [342, 171, 128, 193, 193, 193], false],
    ['keeps the minimums in a narrow grid', 900, [16, 48, 6, 9, 9, 28], [160, 160, 90, 120, 90, 154], true],
  ])('%s', (_name, grid, lengths, columns, scrollbar) => {
    expect(rendered(lengths, {}, grid)).toMatchObject({ check: 28, columns, actions: 184, scrollbar });
  });
});

// dashboard :: Column resize matrix
describe('resizeColumn', () => {
  const lengths = [16, 48, 6, 9, 9, 28];
  const drag = (before: ColumnWidths, column: SortColumn, distance: number): ColumnWidths => {
    if (Math.abs(distance) < DRAG_THRESHOLD) return before;
    const { exact } = rendered(lengths, before, 1432);
    return resizeColumn(before, exact, column, exact[column] + distance);
  };
  it.each<[string, ColumnWidths, SortColumn, number, ColumnWidths, number[], number, boolean]>([
    ['ignores a press that moves 2 px', {}, 'branch', 2, {}, [160, 480, 90, 120, 90, 280], 184, false],
    ['widens a column', {}, 'branch', 110, { repository: 160, branch: 590 }, [160, 590, 90, 120, 90, 170], 184, false],
    ['narrows a column', {}, 'branch', -74, { repository: 160, branch: 406 }, [160, 406, 90, 120, 108, 336], 184, false],
    ['makes the grid wider than the panel', {}, 'branch', 600, { repository: 160, branch: 1080 }, [160, 1080, 90, 120, 90, 154], 184, true],
    ['stops at 48 px', {}, 'branch', -500, { repository: 160, branch: 48 }, [160, 48, 117, 175, 175, 545], 184, false],
    ['stops at 1200 px', {}, 'branch', 800, { repository: 160, branch: 1200 }, [160, 1200, 90, 120, 90, 154], 184, true],
    ['keeps every column left of the handle', {}, 'sync', 30, { repository: 160, branch: 480, sync: 120 }, [160, 480, 120, 120, 90, 250], 184, false],
    [
      'gives what the last column loses to the hover buttons',
      {},
      'review',
      -60,
      { repository: 160, branch: 480, sync: 90, changes: 120, fetched: 90, review: 220 },
      [160, 480, 90, 120, 90, 220],
      244,
      false,
    ],
    ['keeps a set width right of the handle', { changes: 200 }, 'repository', 72, { repository: 232, changes: 200 }, [232, 384, 90, 200, 90, 224], 184, false],
  ])('%s', (_name, before, column, distance, widths, columns, actions, scrollbar) => {
    const after = drag(before, column, distance);
    expect(after).toEqual(widths);
    expect(rendered(lengths, after, 1432)).toMatchObject({ check: 28, columns, actions, scrollbar });
  });

  it('gives a reset column its content-based width back', () => {
    const after = resetColumn({ repository: 160, branch: 590 }, 'branch');
    expect(after).toEqual({ repository: 160 });
    expect(rendered(lengths, after, 1432).columns).toEqual([160, 480, 90, 120, 90, 280]);
    expect(resetColumn(after, 'branch')).toBe(after);
  });
});

// dashboard :: Content measuring matrix R1–R4 and R6–R8 (R5: test/unit/webview/columnWidths.test.tsx)
describe('measureColumns', () => {
  const running = loaded(gitlabReview({ draft: true, pipeline: 'RUNNING' }));
  const billing = row({ id: id('billing-api'), name: 'billing-api', review: { kind: 'loading' } });
  const billingRunning = { ...billing, review: running };
  const ledger = row({ id: id('ledger'), name: 'ledger', review: loaded(null) });
  const added = row({ id: id('credit-note-service'), name: 'credit-note-service', review: loaded(null) });
  it.each<[string, RowData[] | null, RowData[], boolean]>([
    ['measures the first rows', null, [billing, ledger], true],
    ['measures again when a repository is added', [billing, ledger], [billing, ledger, added], true],
    ['measures again when a repository is removed', [billing, ledger], [billing], true],
    ['measures again when the first review state arrives', [billing, ledger], [billingRunning, ledger], true],
    [
      'keeps the lengths when a pipeline finishes',
      [billingRunning, ledger],
      [{ ...billing, review: loaded(gitlabReview({ draft: true, pipeline: 'SUCCESS', approvalsRequired: 2, approvalsLeft: 1 })) }, ledger],
      false,
    ],
    ['keeps the lengths when a branch is switched', [billing, ledger], [billing, { ...ledger, head: branch('feature/ABC-31-refunds-by-invoice') }], false],
    ['keeps the lengths when only the view changes', [billing, ledger], [ledger, billing], false],
    ['keeps the lengths when an answered review loads again', [billingRunning, ledger], [billing, ledger], false],
  ])('%s', (_name, before, after, again) => {
    const previous = before && measureColumns(null, before, NOW, 1);
    const next = measureColumns(previous, after, NOW, 1);
    if (again) expect(next.lengths).toEqual(contentLengths(after, NOW, 1));
    expect(next === previous).toBe(!again);
  });

  it('does not count an answer twice after the review loaded again', () => {
    const first = measureColumns(null, [billingRunning], NOW, 1);
    const reloading = measureColumns(first, [billing], NOW, 1);
    expect(measureColumns(reloading, [billingRunning], NOW, 1)).toBe(first);
  });
});

// dashboard :: Remembered width matrix
describe('readColumnWidths', () => {
  it.each<[string, unknown, ColumnWidths]>([
    ['no remembered value', undefined, {}],
    ['one width', { branch: 420 }, { branch: 420 }],
    ['a width under the minimum', { branch: 420, sync: 20 }, { branch: 420 }],
    ['a width over the maximum', { branch: 1201, sync: 120 }, { sync: 120 }],
    ['a fraction and a string', { branch: 420.5, sync: '120' }, {}],
    ['an unknown column', { branch: 420, stashes: 100 }, { branch: 420 }],
    ['a value that is not an object', '420', {}],
  ])('reads %s', (_name, value, widths) => {
    expect(readColumnWidths(value)).toEqual(widths);
  });
});
