## Why

The dashboard's column widths are fixed ratios that ignore what the cells hold. A workspace whose branches read
`feature/ABC-12-credit-note-links` cuts the Branch cell with `…` while Changes and MR / PR show blank space next to it,
and the Branch cell has no tooltip, so the full name can only be read by opening the row details. The user has no way
to change that: no column can be made wider or narrower.

Roadmap phase: a follow-up to **1. Dashboard MVP** (PROPOSAL.md §13) on the grid of W2 (§8.3), whose wireframe draws
the column borders this change makes draggable. It is a lighter step toward the phase 4 "column chooser", which stays
out of scope. It keeps the keyboard-first rule of §10 and the accessibility and CSP notes of §8.12.

## What Changes

- **Default widths follow the content.** Once the repositories are loaded, the panel's width is shared among the six data
  columns in proportion to the longest text of each column, instead of the fixed ratios of today. The current minimum
  widths stay, so a narrow panel scrolls sideways at the same width as before. The widths are computed again only when a
  repository is added or removed, or when the MR / PR state of a repository first arrives, so columns do not move while
  the user works.
- **Drag a column border.** Every data column header (**Repository**, **Branch**, **Sync**, **Changes**, **Fetched**,
  **MR / PR**) gets a resize handle at its right edge. Dragging it changes that column's width while the pointer moves.
  The columns left of it stay where they are, and the columns right of it that the user has not resized share what is
  left, by content. A grid that gets wider than the panel scrolls sideways.
- **Double-click a column border** to give the column its content-based width back, as VS Code's own tables do.
- **Resize from the keyboard.** With the focus on a column header (`S`), `Shift+←` and `Shift+→` change the width by
  16 px and `Backspace` restores the content-based width. The key help lists them.
- **Widths remembered per workspace**, like the sort: kept across window reloads and dashboard reopenings, with no
  setting written.
- **Rows as wide as their columns.** When the grid is wider than the panel, the row background and border cover every
  column. Today they stop at the panel's width, which resizing would make common.
- No change to the columns shown, their order, the sort, the selection or what the cells read. No setting, command or
  default keybinding is added.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `dashboard`: adds **Column widths follow the content**, **Resize columns**, **Reset a column width**, **Resize columns
  from the keyboard** and **Column widths remembered per workspace**. No current requirement states a column width, so
  every delta is ADDED. The Purpose non-goal "Choosing columns: no capability does yet" stays true.

## Impact

- **Shared logic**: a new pure module `src/shared/columns.ts` (content lengths, width limits, the resize rule, the grid
  template), with no `vscode` import.
- **Webview**: `webview/App.tsx` (handles in the column headers, the drag, the header keys, the key help entry, the grid
  template) and `webview/styles.css` (the fixed `grid-template-columns` of `.row` moves to the shared module; handle
  styles; row width).
- **Extension host and protocol**: `src/ui/viewState.ts` remembers the widths in workspace state
  (`repohangar.view.columnWidths`); `src/shared/protocol.ts` adds a validated `setColumnWidths` message and a
  `columnWidths` field in the snapshot; `src/ui/dashboard.ts` handles them.
- **Tests**: Vitest table tests in `test/unit`; Playwright tests in `test/ui/grid.spec.ts`, `test/ui/keys.spec.ts` and
  `test/ui/restore.spec.ts`.
- **Docs**: README and the dashboard guide of the site in English and Spanish; an `Added` and a `Changed` entry under
  `## Unreleased` in `CHANGELOG.md` (docs/versioning.md).
- **Dependencies**: none, and no unarchived change is involved (`add-auto-merge` does not touch `dashboard`).
