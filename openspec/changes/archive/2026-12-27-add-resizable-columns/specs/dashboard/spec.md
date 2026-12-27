## ADDED Requirements

### Requirement: Column widths follow the content
The system SHALL share the width of the grid among the columns **Repository**, **Branch**, **Sync**, **Changes**,
**Fetched** and **MR / PR** that have no set width (**Resize columns**), in proportion to their content lengths and with
no column narrower than its minimum. When the minimums and the set widths together are wider than the panel, the panel
SHALL show a horizontal scrollbar. The content length of a column is the number of characters of the longest text among
its header label with a sort arrow and its cells in every listed repository, the rows that the filter, the chips or a
collapsed group hide included. The Sync column counts the sync state of a row, not the job text that replaces it.

The system SHALL compute the content lengths before the first frame with rows, and again when a repository is added to
or removed from the list and when the MR / PR cell of a repository first reads something other than `…`. A change of any
other cell, of the filter, the chips, the sort, the selection or the groups MUST NOT change a column width. While the
user drags a resize handle, new content lengths SHALL apply only after the release.

**Constraints:**
- Minimum widths: **Repository** and **Branch** 160 px, **Sync** and **Fetched** 90 px, **Changes** 120 px,
  **MR / PR** 22 ch
- A content length above 60 characters counts as 60
- The selection column is always 28 px wide; the column of the hover buttons is 184 px wide while at least one data
  column has no set width

#### Scenario: Content length matrix

The longest cell text is taken over every listed repository.

| # | Column | Longest cell text | That row is shown | Content length |
| :--- | :--- | :--- | :--- | :--- |
| R1 | Repository | `notifications GL` | Yes | **16** |
| R2 | Repository | `ledger GL` | Yes | **12, from the header `Repository ▲`** |
| R3 | Branch | `fix/login-timeout` with the badge `no upstream` | Yes | **29** |
| R4 | Branch | `feature/ABC-12-notes`, every shown row on `main` | No, hidden by the filter | **20** |
| R5 | Branch | `feature/ABC-12-notes`, every shown row on `main` | No, its group is collapsed | **20** |
| R6 | Branch | A branch name of 75 characters | Yes | **60** |
| R7 | Sync | `⇡ publish` | Yes | **9** |
| R8 | Sync | `⟳ fetching`, on a row whose sync state is `↑2` | Yes | **6, from the header `Sync ▼`** |
| R9 | Changes | `⚠ 2 confl ●1 +1 ?2 ≡1` | Yes | **21** |
| R10 | Fetched | `2 h ⚠` | Yes | **9, from the header `Fetched ▼`** |
| R11 | MR / PR | `!142  Draft  ⟳ running` | Yes | **22** |
| R12 | MR / PR | `…` in every row | Yes | **9, from the header `MR / PR ▼`** |

#### Scenario: Content-based width matrix

No column has a set width, and 22 ch is 154 px. Widths are rounded to the nearest pixel.

| # | Grid width | Content lengths: Repository, Branch, Sync, Changes, Fetched, MR / PR | Repository | Branch | Sync | Changes | Fetched | MR / PR | Horizontal scrollbar |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| R1 | 1432 px | 16, 48, 6, 9, 9, 28 | **160 px** | **480 px** | **90 px** | **120 px** | **90 px** | **280 px** | **None** |
| R2 | 1432 px | 16, 8, 6, 9, 9, 9 | **342 px** | **171 px** | **128 px** | **193 px** | **193 px** | **193 px** | **None** |
| R3 | 900 px | 16, 48, 6, 9, 9, 28 | **160 px** | **160 px** | **90 px** | **120 px** | **90 px** | **154 px** | **Shown** |

#### Scenario: Content measuring matrix

| # | Event | Resize handle being dragged | Content lengths computed again | Widths of the columns with no set width |
| :--- | :--- | :--- | :--- | :--- |
| R1 | The dashboard opens and receives its rows | *N/A* | **Yes, before the first frame with rows** | **From the content of every received row** |
| R2 | The row of a repository not listed before arrives | No | **Yes** | **From the new content lengths** |
| R3 | A repository is removed from the list | No | **Yes** | **From the new content lengths** |
| R4 | The MR / PR cell of `billing-api` changes from `…` to `!142  Draft  ⟳ running` for the first time | No | **Yes** | **From the new content lengths** |
| R5 | R2, R3 or R4 | Yes | **Yes, after the release** | **Unchanged until the release** |
| R6 | The MR / PR cell of `billing-api` changes from `!142  Draft  ⟳ running` to `!142  Draft  ✓ passed  1/2` | *Any* | **No** | **Unchanged** |
| R7 | `ledger` switches from `main` to `feature/ABC-31-refunds-by-invoice` | *Any* | **No** | **Unchanged** |
| R8 | The filter text, a chip, the sort, the selection, the grouping mode or a collapsed group changes | *Any* | **No** | **Unchanged** |

### Requirement: Resize columns
The system SHALL show a resize handle at the right edge of the header of each of the columns **Repository**, **Branch**,
**Sync**, **Changes**, **Fetched** and **MR / PR**, with the pointer `col-resize`, and none on the selection column.
While the user drags a handle, the column's width in the header and in every row SHALL be its width before the drag plus
the horizontal distance of the pointer, within the limits below, and the column SHALL keep it as its **set width** after
the release. Every column left of the handle SHALL keep the width it has when the drag starts, and has it as its set
width from then on. The columns right of the handle SHALL keep their set width, or share the remaining width of the grid
by content when they have none (**Column widths follow the content**). When every data column has a set width, the
column of the hover buttons SHALL take the width that is left over.

A set width MUST NOT change when the panel's width or the content changes. Every row's background and bottom border SHALL
be as wide as its columns, also when the grid is wider than the panel. A press, a drag or a double-click on a handle
MUST NOT change the sort, the selection, the filter, the chips, the collapsed groups or the keyboard focus.

**Constraints:**
- A set width is a whole number of pixels from 48 to 1200
- A press whose pointer moves less than 3 px changes no width

#### Scenario: Column resize matrix

The grid is 1432 px wide with the content lengths 16, 48, 6, 9, 9 and 28, so without set widths the columns are
Repository 160 px, Branch 480 px, Sync 90 px, Changes 120 px, Fetched 90 px and MR / PR 280 px; 22 ch is 154 px. Widths are
rounded to the nearest pixel.

| # | Set widths before | Handle dragged | Pointer moves | Width of that column | Columns to its left | Columns to its right | Horizontal scrollbar |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| R1 | None | Branch | 2 px right | **480 px, not set** | **Repository 160 px, not set** | **Unchanged** | **None** |
| R2 | None | Branch | 110 px right | **590 px** | **Repository 160 px** | **Sync 90, Changes 120, Fetched 90, MR / PR 170 px** | **None** |
| R3 | None | Branch | 74 px left | **406 px** | **Repository 160 px** | **Sync 90, Changes 120, Fetched 108, MR / PR 336 px** | **None** |
| R4 | None | Branch | 600 px right | **1080 px** | **Repository 160 px** | **Sync 90, Changes 120, Fetched 90, MR / PR 154 px** | **Shown** |
| R5 | None | Branch | 500 px left | **48 px** | **Repository 160 px** | **Sync 117, Changes 175, Fetched 175, MR / PR 545 px** | **None** |
| R6 | None | Branch | 800 px right | **1200 px** | **Repository 160 px** | **Sync 90, Changes 120, Fetched 90, MR / PR 154 px** | **Shown** |
| R7 | None | Sync | 30 px right | **120 px** | **Repository 160, Branch 480 px** | **Changes 120, Fetched 90, MR / PR 250 px** | **None** |
| R8 | None | MR / PR | 60 px left | **220 px** | **Repository 160, Branch 480, Sync 90, Changes 120, Fetched 90 px** | **None; the column of the hover buttons is 244 px wide** | **None** |
| R9 | Changes 200 px | Repository | 72 px right | **232 px** | **The selection column, 28 px** | **Branch 384, Sync 90, Changes 200, Fetched 90, MR / PR 224 px** | **None** |

#### Scenario: Resizing leaves the rest of the view alone
- **GIVEN** the sort is **Sync** descending, the filter text is `a`, `billing-api` and `ledger` are selected, and the
  focus is on the row `ledger`
- **WHEN** the user drags the handle of the Sync header 40 px to the right and releases it over the header label of
  **Changes**
- **THEN** the header still reads `Sync ▼`, the filter box still reads `a` and the footer still reads `2 selected`
- **AND** the focus is still on the row `ledger`

#### Scenario: Set widths stay when the panel changes size
- **GIVEN** the grid of **Column resize matrix** after its row R2: Repository 160 px and Branch 590 px are set
- **WHEN** the panel gets 184 px wider
- **THEN** Repository is still 160 px and Branch still 590 px wide
- **AND** Sync is 90 px, Changes 120 px, Fetched 108 px and MR / PR 336 px wide

#### Scenario: Rows as wide as a grid wider than the panel
- **GIVEN** the grid of **Column resize matrix** after its row R4, so that the panel shows a horizontal scrollbar
- **WHEN** the user selects `billing-api` and scrolls the panel to its right end
- **THEN** the right edge of the row `billing-api` is at the right edge of its last cell, so its selection background
  covers every column
- **AND** the header row and the group header rows have the same width

### Requirement: Reset a column width
The system SHALL remove the set width of a column when the user double-clicks its resize handle, so that the column
shares the width of the grid by content again (**Column widths follow the content**), and SHALL keep the set widths of
the other columns.

#### Scenario: Double-click on a resize handle
- **GIVEN** the grid of **Column resize matrix** after its row R2: Repository 160 px and Branch 590 px are set
- **WHEN** the user double-clicks the handle of the Branch header
- **THEN** Branch is 480 px and MR / PR 280 px wide
- **AND** Repository is still 160 px wide

#### Scenario: Double-click on a column without a set width
- **GIVEN** no column has a set width
- **WHEN** the user double-clicks the handle of the Branch header
- **THEN** every column keeps its width and no column has a set width

### Requirement: Resize columns from the keyboard
While a column header has focus (**Sort from the keyboard**), `Shift+→` and `Shift+←` SHALL make its column 16 px wider
or narrower with the rules and limits of a drag of its handle (**Resize columns**), and `Backspace` SHALL act as a
double-click on its handle (**Reset a column width**). The focus SHALL stay on the header and the sort SHALL stay as it
is. The key help overlay SHALL list `Shift+← →` with the text
`Make the column of the focused header narrower or wider (Backspace resets it)`.

#### Scenario: Column width key matrix

The grid is the one of **Column resize matrix**: without set widths, Repository is 160 px and Branch 480 px wide.

| # | Key | Focus | Branch before | Branch after | Focus after |
| :--- | :--- | :--- | :--- | :--- | :--- |
| R1 | `Shift+→` | Branch header | 480 px, not set | **496 px, set; Repository 160 px, set** | **Branch header** |
| R2 | `Shift+←` | Branch header | 480 px, not set | **464 px, set; Repository 160 px, set** | **Branch header** |
| R3 | `Shift+←` | Branch header | 56 px, set | **48 px** | **Branch header** |
| R4 | `Shift+→` | Branch header | 1200 px, set | **1200 px** | **Branch header** |
| R5 | `Backspace` | Branch header | 590 px, set | **480 px, not set** | **Branch header** |
| R6 | `Backspace` | Branch header | 480 px, not set | **480 px, not set** | **Branch header** |
| R7 | `→` | Branch header | 480 px, not set | **480 px, not set** | **Sync header** |
| R8 | `Shift+→` | The row `ledger` | 480 px, not set | **480 px, not set** | **The row `ledger`** |

#### Scenario: Resize keys in the key help
- **GIVEN** the focus is in the grid
- **WHEN** the user presses `?`
- **THEN** the key help overlay lists `Shift+← →` with the text
  `Make the column of the focused header narrower or wider (Backspace resets it)`

### Requirement: Column widths remembered per workspace
The system SHALL remember the set widths of the columns for the workspace in the workspace state entry
`repohangar.view.columnWidths`, restore them when the dashboard opens and after a window reload, and keep them when the
sort, the filter or the grouping mode changes. It SHALL ignore a remembered width that is outside the limits of **Resize
columns** or that belongs to a column the grid does not have. Resizing a column MUST NOT write any setting.

#### Scenario: Widths kept across a reload and a reopen
- **GIVEN** the user dragged the handle of the Branch header until the column was 420 px wide
- **WHEN** the user reloads the window
- **THEN** Branch is 420 px wide
- **AND WHEN** the user closes the dashboard and runs `repohangar.open`
- **THEN** Branch is still 420 px wide
- **AND** the user settings and the workspace settings are unchanged

#### Scenario: Remembered width matrix

| # | `repohangar.view.columnWidths` | Set width of Branch | Other set widths |
| :--- | :--- | :--- | :--- |
| R1 | Absent | **None** | **None** |
| R2 | `{ "branch": 420 }` | **420 px** | **None** |
| R3 | `{ "branch": 420, "sync": 20 }` | **420 px** | **None** |
| R4 | `{ "branch": 1201, "sync": 120 }` | **None** | **Sync 120 px** |
| R5 | `{ "branch": 420.5, "sync": "120" }` | **None** | **None** |
| R6 | `{ "branch": 420, "stashes": 100 }` | **420 px** | **None** |
| R7 | `"420"` | **None** | **None** |
