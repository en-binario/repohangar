## Context

What exists today (see proposal.md for the problems):

- Every grid row is its own CSS grid. `.row` in `webview/styles.css` fixes the tracks for the header and repository rows:
  `28px minmax(160px, 1.4fr) minmax(160px, 1.6fr) 90px minmax(120px, 1fr) 90px minmax(22ch, 1.2fr) 184px`. Group and
  detail rows override it. The last track holds the hover buttons and has no column header.
- Because each row is a separate grid, content-sized tracks (`auto`, `max-content`) would give every row different
  columns. The rows line up only because no track depends on the content.
- `.cell` clips with `overflow: hidden` and `text-overflow: ellipsis`. When the minimum tracks are wider than the panel,
  the cells overflow the row box, which stays as wide as the panel, so backgrounds and borders stop there.
- The six data columns already have ids and an order: `SORT_COLUMNS` in `src/shared/sort.ts`. Their headers are
  `role="columnheader"` cells that hold a `button.sort`; `onHeaderKey` in `webview/App.tsx` handles the keys while one has
  focus and does not look at `shiftKey`.
- The text of every cell comes from pure functions in `src/shared/format.ts` and `src/shared/review.ts`.
- `ViewState` (`src/ui/viewState.ts`) keeps the grouping, the collapsed groups and the sort in workspace state. The
  snapshot carries them, and webview messages are checked against the shape table in `src/shared/protocol.ts`.
- The webview's CSP has no `unsafe-inline` for styles: `<style>` elements and `style="…"` markup are blocked, but writes
  through the CSSOM (`element.style.setProperty`), which is how Preact applies a `style` object, are allowed.
  `RowMenu` already relies on it.
- The panel does not keep its webview while hidden (`retainContextWhenHidden: false`), so the webview starts from a new
  snapshot each time the tab is shown.

## Goals / Non-Goals

**Goals:**
- One pure module owns the widths, so the spec's tables map onto Vitest `it.each` and the CSS holds no second copy.
- The edge under the pointer follows the pointer exactly.
- A drag stays smooth with 100 rows.

**Non-Goals:**
- Choosing, hiding or reordering columns (the phase 4 column chooser).
- Fitting a column to its longest text on double-click. Content-based widths already give the wide columns the space,
  and VS Code's own tables reset on double-click (D-6).
- A command or menu item that resets every column. Six double-clicks do it; a command would add to the public surface.
- Making the selection column or the hover buttons' column resizable, and resizing in the profile editor.
- A tooltip on a truncated Branch cell. It is useful on its own, but it is a change of the **Branch cell** requirement.

## Decisions

### D-1. `src/shared/columns.ts` owns the widths

The module has no `vscode` import and no DOM access:

- `type ColumnWidths = Partial<Record<SortColumn, number>>`: the set widths, in pixels. It reuses `SortColumn` and
  `SORT_COLUMNS`, so there is one list of columns.
- `MIN_WIDTH = 48`, `MAX_WIDTH = 1200`, `WIDTH_STEP = 16`, `DRAG_THRESHOLD = 3`, `MAX_CONTENT_LENGTH = 60`, and
  `MIN_TRACK`: `160px`, `160px`, `90px`, `120px`, `90px`, `22ch`.
- `contentLengths(rows, now, staleFetchHours): Record<SortColumn, number>` (D-3).
- `gridTemplate(lengths, widths): string` (D-2).
- `resizeColumn(widths, rendered, column, width): ColumnWidths`: rounds and limits `width`, sets it, and sets every column
  before it in `SORT_COLUMNS` that has none to its rendered width (D-5).
- `resetColumn(widths, column)`.
- `readColumnWidths(value: unknown): ColumnWidths`, which drops what is not a known column with a whole number within
  the limits, for the value read from workspace state.

### D-2. The module builds `grid-template-columns`, applied through a custom property

`gridTemplate` returns `28px`, one track per data column, and the hover buttons' track:

- a column with a set width: `<n>px`;
- a column without one: `minmax(<MIN_TRACK>, <content length>fr)`;
- the hover buttons: `184px`, or `minmax(184px, 1fr)` when every data column has a set width, so the grid still fills the
  panel.

`App` sets it as `--rh-columns` on the `.grid` element with a Preact `style` object, and `.row` reads
`grid-template-columns: var(--rh-columns)`. Group and detail rows keep their own templates. The browser's flexible
track algorithm then does the sharing: it raises the columns whose share is below their minimum to that minimum and
shares the rest again. The numbers in the spec's tables come from that algorithm (CSS Grid §12.7.1).

*Alternatives considered:* making `.grid` one CSS grid with `subgrid` rows, so tracks can be `max-content`. Rejected:
the widths would follow every patch, collapse and filter, which the spec rules out, and expanded details would take
part in the sizing. Setting `grid-template-columns` on every row: rejected, a drag would write one style per row.

### D-3. Content length is a number of characters, from the cell functions

`contentLengths` takes, per column, the longest of `headerText` with an arrow and the texts of `repositoryCell`,
`branchCell` (with its badge), `syncCell`, `changesCell`, `fetchedCell` and `rowReviewCell` over all rows, counted in code
points and limited to 60. The lengths are used only as weights, so the difference between characters and pixels in a
proportional font changes the shares by a few percent and never the alignment.

`syncCell` is used instead of `shownSyncCell`, for the reason `sortKey` does it: a running batch does not count.

*Alternatives considered:* measuring the rendered cells (`Range.getBoundingClientRect`). Rejected: rows hidden by the
filter or in a collapsed group are not in the DOM, it forces a layout before the first paint (**First paint**: 300 ms
with 50 repositories), and jsdom cannot test it. `CanvasRenderingContext2D.measureText`: exact, but it needs the resolved
font and brings nothing to a weight. The average or a percentile instead of the longest text: rejected, the longest
branch is the one the user cannot read; the limit of 60 keeps one extreme name from pushing every other column to its
minimum.

### D-4. The lengths are kept until the set of rows or of answered reviews changes

`App` keeps the lengths in state together with the ids they were computed from and the ids whose MR / PR cell has already
shown something other than `…`. After each `snapshot` or `patch` it computes them again only when an id appeared or
disappeared, or when a repository enters the second set. Ids never leave the second set while the repository is listed,
so a branch switch that shows `…` again does not count. This is a small pure function next to `contentLengths`, so
the `Content measuring matrix` is a unit test. The first snapshot goes through the same path before the first render of
the grid, so there is no frame with other widths.

There is no "all repositories loaded" message: the dashboard usually opens with every row in the snapshot, and rows that
arrive later come as patches of at most one per 100 ms, each of which triggers the rule.

*Alternative considered:* computing on every patch. Rejected: a commit, a fetch or a finished pipeline would move the
columns under the user's pointer.

### D-5. A drag fixes the columns to its left

If only the dragged column got a width, the columns left of it would still share the remaining space and would shrink
as it grows: the dragged edge would move away from the pointer. `resizeColumn` therefore also sets the columns to the
left at the width they have when the drag starts. The columns to the right stay flexible and take up the difference, so
the grid keeps filling the panel until they reach their minimums.

*Alternatives considered:* trading width with the right neighbour, as VS Code's split views do. Rejected: the neighbour
of Branch is Sync, which has almost no width to give. Fixing every column at the start of a drag, as spreadsheets do.
Rejected: one drag would end the content-based widths and the adaptation to the panel for the whole grid, also when
the Create MR drawer opens and takes 460 px.

### D-6. The handle and the drag

Each data column header gets a `<span class="resize-handle" data-resize={column} aria-hidden="true">` after the sort
button: 8 px wide at the right edge, `position: absolute` in a `position: relative` header cell (the cell clips its
overflow, so the handle stays inside), with a 1 px line in `--rh-border` and `--vscode-sash-hoverBorder` on hover and
during a drag, `cursor: col-resize` and `touch-action: none`. It is `aria-hidden` because the header itself is the
keyboard control (D-8).

- `mousedown` calls `preventDefault()`, which keeps the keyboard focus where it is and starts no text selection.
- `pointerdown` (primary button) captures the pointer and records `pageX`, the set widths and the rendered widths of the
  headers. `pageX` includes the horizontal scroll. Because the pointer is captured, the `click` after the release goes to
  the handle and not to the sort button under the pointer.
- `pointermove` starts the drag once the distance reaches 3 px, computes `resizeColumn` and writes `--rh-columns` straight
  to the grid element, at most once per animation frame. No component renders during a drag, so the cost is one style
  and layout pass, whatever the number of rows. A render caused by a patch in the meantime leaves the property alone,
  because Preact writes a style value only when it differs from the previous render. New content lengths (D-4) would make
  it differ, so while a drag runs they wait in a ref and go into state with the release.
- `pointerup` puts the widths in state and posts them to the host. `pointercancel` writes the template of the state back.
- `dblclick` runs `resetColumn`. The 3 px threshold keeps the two presses of a shaky double-click from fixing the
  columns to the left.

Resetting on double-click is what VS Code's table widget does (`onDidSashReset` in
`src/vs/base/browser/ui/table/tableWidget.ts`, used by the Keyboard Shortcuts editor).

### D-7. The webview owns the widths; the host stores them

`ViewState` gets `columnWidths`, read through `readColumnWidths`, and `chooseColumnWidths(widths)` over
`repohangar.view.columnWidths`. The snapshot carries `columnWidths`. The webview posts
`{ type: 'setColumnWidths', widths }` after a release, a reset or a key; the protocol gets a `columnWidths` field kind that
accepts only an object whose keys are known columns and whose values are whole numbers within the limits.

Unlike `setSort`, the host does not answer with a snapshot, and the webview takes `columnWidths` only from the first
snapshot after it loads. Nothing else changes the widths while the webview lives, and with a held `Shift+→` an answer to
an earlier press would set the column back by a few steps.

*Alternative considered:* the webview state (`PersistedView`). Rejected for the reason in the design of the sort: it is
lost when the dashboard closes.

### D-8. Keys on the column headers

`onHeaderKey` checks `Shift+←`, `Shift+→` and `Backspace` before the plain arrows and stops their propagation. The new width
is the rendered width of the header, rounded, plus or minus 16, through the same `resizeColumn`. `KEY_HELP` gets the
entry after `S`. The sort button gets `aria-keyshortcuts="Shift+ArrowLeft Shift+ArrowRight Backspace"`, so a screen
reader can announce the keys.

*Alternatives considered:* focusable `role="separator"` handles. Rejected: six more focus stops, against the one
focusable cell of **Accessible grid**. `Delete` for the reset: not on every Mac keyboard.

### D-9. Rows as wide as the columns

`.grid` gets `min-width: min-content`. Under that constraint a flexible track counts with its minimum, so the grid is as
wide as the widest row's minimum tracks and set widths, and every row fills it. The flexible tracks of group and
detail rows change from `1fr` to `minmax(0, 1fr)`, so a long path in the details does not widen the grid.

## Risks / Trade-offs

- [Columns move once or twice after opening, when the first MR / PR states arrive] → One batched request per host
  answers for up to 50 repositories, states from the review cache show at once and cause no second pass, and columns
  with a set width never move.
- [A branch switched to a longer name stays cut until the dashboard is shown again] → Accepted for stable columns; the
  webview starts again each time its tab is shown, and the user can widen the column.
- [Dragging one column also fixes the ones to its left, which the user did not ask for] → A double-click on their handle
  gives them their content-based width back; the alternative is an edge that leaves the pointer (D-5).
- [At 48 px a header shows neither its label nor the sort arrow] → `aria-sort` stays, and the user chose the width.
- [A saved set of wide columns on a small screen or beside the Create MR drawer scrolls sideways] → The columns
  without a set width shrink first; widths are per workspace.
- [The browser's column widths differ from the unit-tested template] → Playwright checks the rendered widths for rows of
  the resize and content tables, relative to the measured grid width.

## Migration Plan

No migration. Without `repohangar.view.columnWidths` every column is content-based. Rolling back leaves an unused
workspace state entry.
