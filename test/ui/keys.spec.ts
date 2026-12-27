// dashboard :: Grid key matrix, one test per row, in row order R1–R14, R16–R24 (R15 was removed: 5 and 6 now toggle
// the Has MR and Pipeline ✗ chips, R23 and R24). git-operations :: Push key with rows selected, Switch key with no row
// selected; batch-operations :: n with no row selected and the footer hint `n branch`. The tests that change the
// fixture run last.

import { join } from 'node:path';
import { expect, test, type FrameLocator, type Page } from '@playwright/test';
import { createMainFixture, git, type Fixture } from '../integration/fixtures/repos';
import { columnWidth, dragColumn, focusedKey, focusRow, launch, openDashboard, resetColumns, row, type VsCode } from './vscode';

let vscode: VsCode;
let page: Page;
let frame: FrameLocator;
let fixture: Fixture;

const ctrlA = process.platform === 'darwin' ? 'Meta+A' : 'Control+A';

async function keyOf(repo: string): Promise<string> {
  return (await row(frame, repo).getAttribute('data-key')) as string;
}

async function chipPressed(id: string): Promise<string | null> {
  return frame.locator(`[data-chip="${id}"]`).getAttribute('aria-pressed');
}

/** Restores the default sort, then clears filter, chips, selection and details, then focuses a row. */
async function reset(focus = 'billing-api'): Promise<void> {
  for (let i = 0; i < 3 && (await frame.locator('[data-sort="repository"]').textContent()) !== 'Repository ▲'; i++) {
    await frame.locator('.row.header [aria-sort] button').click();
  }
  await frame.locator('input.filter').fill('');
  await frame.locator('[data-chip="all"]').click();
  await focusRow(frame, focus);
  for (let i = 0; i < 2; i++) await page.keyboard.press('Escape');
  for (const open of await frame.locator('[data-details]').all()) {
    const name = (await open.getAttribute('data-details')) as string;
    await focusRow(frame, name);
    await page.keyboard.press('Enter');
  }
  await focusRow(frame, focus);
}

test.beforeAll(async () => {
  fixture = createMainFixture();
  // web-shop pushes to its local remote instead of GitHub.
  git(fixture.repo('frontend/web-shop'), 'remote', 'set-url', '--push', 'origin', join(fixture.remotes, 'web-shop.git'));
  vscode = await launch(fixture);
  page = vscode.page;
  frame = await openDashboard(page);
});

test.afterAll(async () => {
  await vscode?.close();
});

test.beforeEach(async () => {
  await reset();
});

test('moves down with ArrowDown and j', async () => {
  await page.keyboard.press('ArrowDown');
  expect(await focusedKey(frame)).toBe(await keyOf('ledger'));
  await page.keyboard.press('j');
  expect(await focusedKey(frame)).toBe(await keyOf('notifications'));
});

test('keeps focus on the last shown row', async () => {
  await focusRow(frame, 'shared-proto');
  await page.keyboard.press('ArrowDown');
  expect(await focusedKey(frame)).toBe(await keyOf('shared-proto'));
});

test('moves up with ArrowUp and k', async () => {
  await focusRow(frame, 'ledger');
  await page.keyboard.press('ArrowUp');
  expect(await focusedKey(frame)).toBe(await keyOf('billing-api'));
  await page.keyboard.press('k');
  expect(await focusedKey(frame)).toBe(await keyOf('auth-service'));
});

test('keeps focus on the first shown header', async () => {
  await focusRow(frame, 'auth-service');
  await page.keyboard.press('ArrowUp');
  expect(await focusedKey(frame)).toBe('group:backend');
  await page.keyboard.press('ArrowUp');
  expect(await focusedKey(frame)).toBe('group:backend');
});

test('selects the focused row with Space', async () => {
  await page.keyboard.press('Space');
  await expect(row(frame, 'billing-api')).toHaveAttribute('aria-selected', 'true');
  await expect(row(frame, 'billing-api').locator('input[type="checkbox"]')).toBeChecked();
  await expect(frame.locator('.selected-count')).toHaveText('1 selected');
});

test('clears the selection of the focused row with Space', async () => {
  await page.keyboard.press('Space');
  await page.keyboard.press('Space');
  await expect(row(frame, 'billing-api')).toHaveAttribute('aria-selected', 'false');
  await expect(frame.locator('.selected-count')).toHaveCount(0);
});

test('selects every shown row with Ctrl+A', async () => {
  await frame.locator('input.filter').fill('stash');
  await focusRow(frame, 'stashed');
  await page.keyboard.press(ctrlA);
  await expect(frame.locator('.selected-count')).toHaveText('2 selected');
  await expect(row(frame, 'stashed-hotfix')).toHaveAttribute('aria-selected', 'true');
});

test('moves focus to the filter box with /', async () => {
  await page.keyboard.press('/');
  await expect(frame.locator('input.filter')).toBeFocused();
  await expect(frame.locator('input.filter')).toHaveValue('');
});

test('opens row details with Enter', async () => {
  await page.keyboard.press('Enter');
  await expect(frame.locator('[data-details="billing-api"]')).toContainText('Last commit');
  await expect(frame.locator('[data-details="billing-api"]')).toContainText('Upstream  origin/feature/ABC-12-notes');
});

test('closes row details with Enter', async () => {
  await page.keyboard.press('Enter');
  await expect(frame.locator('[data-details="billing-api"]')).toBeVisible();
  await page.keyboard.press('Enter');
  await expect(frame.locator('[data-details="billing-api"]')).toHaveCount(0);
});

test('collapses a group with Enter on its header', async () => {
  await focusRow(frame, 'auth-service');
  await page.keyboard.press('ArrowUp');
  await page.keyboard.press('Enter');
  await expect(frame.locator('.row.group', { hasText: 'backend' })).toHaveText('▸ backend (6)');
  await page.keyboard.press('Enter');
  await expect(frame.locator('.row.group', { hasText: 'backend' })).toHaveText('▾ backend (6)');
});

test('activates the Dirty chip with 2', async () => {
  await page.keyboard.press('2');
  expect(await chipPressed('dirty')).toBe('true');
  expect(await chipPressed('all')).toBe('false');
});

test('returns to All when 2 turns off the only chip', async () => {
  await page.keyboard.press('2');
  await page.keyboard.press('2');
  expect(await chipPressed('dirty')).toBe('false');
  expect(await chipPressed('all')).toBe('true');
});

test('clears every chip with 1', async () => {
  await page.keyboard.press('2');
  await page.keyboard.press('4');
  expect(await chipPressed('ahead')).toBe('true');
  await page.keyboard.press('1');
  expect(await chipPressed('all')).toBe('true');
  expect(await chipPressed('dirty')).toBe('false');
  expect(await chipPressed('ahead')).toBe('false');
});

test('turns the Has MR chip on with 5', async () => {
  await page.keyboard.press('5');
  expect(await chipPressed('hasReview')).toBe('true');
  expect(await chipPressed('all')).toBe('false');
});

test('turns the Pipeline failed chip on with 6', async () => {
  await page.keyboard.press('6');
  expect(await chipPressed('pipelineFailed')).toBe('true');
  expect(await chipPressed('all')).toBe('false');
});

test('clears the filter and chips with Esc and keeps the selection', async () => {
  await page.keyboard.press('Space');
  await focusRow(frame, 'ledger');
  await page.keyboard.press('Space');
  await frame.locator('input.filter').fill('bill');
  await focusRow(frame, 'billing-api');
  await page.keyboard.press('3');
  await page.keyboard.press('Escape');
  await expect(frame.locator('input.filter')).toHaveValue('');
  expect(await chipPressed('all')).toBe('true');
  await expect(frame.locator('.selected-count')).toHaveText('2 selected');
});

test('clears the selection with Esc when there is no filter', async () => {
  for (const repo of ['billing-api', 'ledger', 'notifications']) {
    await focusRow(frame, repo);
    await page.keyboard.press('Space');
  }
  await expect(frame.locator('.selected-count')).toHaveText('3 selected');
  await page.keyboard.press('Escape');
  await expect(frame.locator('.selected-count')).toHaveCount(0);
});

test('shows the key help overlay with ?', async () => {
  await page.keyboard.press('?');
  const help = frame.getByRole('dialog', { name: 'Keyboard shortcuts' });
  await expect(help).toBeVisible();
  for (const k of ['↑ ↓ / j k', 'Space', 'Ctrl+A', '/', 'Enter', '1', '2', '3', '4', '7', 'Esc', '?']) {
    await expect(help.locator('kbd', { hasText: k }).first()).toBeVisible();
  }
  // The action keys of git-operations and batch-operations.
  const keys = await help.locator('kbd').allTextContents();
  for (const k of ['f', 'F', 'p', 'P', 'b', 'n', 't', '.']) expect(keys).toContain(k);
  await expect(help.locator('tr').filter({ has: frame.locator('kbd', { hasText: /^b$/ }) })).toContainText('or in the selected rows');
  await expect(help.locator('tr').filter({ has: frame.locator('kbd', { hasText: /^n$/ }) })).toContainText('Create a branch in the focused row');
  // The graph, Explorer and Source Control keys.
  for (const k of ['g', 'e', 's']) expect(keys).toContain(k);
  await expect(help.locator('tr').filter({ has: frame.locator('kbd', { hasText: /^g$/ }) })).toContainText('Open the focused row in the graph');
  await expect(help.locator('tr').filter({ has: frame.locator('kbd', { hasText: /^e$/ }) })).toContainText('Reveal the focused row in the Explorer');
  await expect(help.locator('tr').filter({ has: frame.locator('kbd', { hasText: /^s$/ }) })).toContainText('Show the focused row in Source Control');
  await page.keyboard.press('Escape');
});

test('closes the overlay with Esc and returns focus to the row', async () => {
  await page.keyboard.press('?');
  await expect(frame.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(frame.getByRole('dialog')).toHaveCount(0);
  expect(await focusedKey(frame)).toBe(await keyOf('billing-api'));
});

test('clears the filter box with Esc and focuses the first shown row', async () => {
  await frame.locator('input.filter').fill('bill');
  await frame.locator('input.filter').focus();
  await page.keyboard.press('Escape');
  await expect(frame.locator('input.filter')).toHaveValue('');
  expect(await focusedKey(frame)).toBe(await keyOf('auth-service'));
});

test('moves from the filter box to the first shown row with ArrowDown', async () => {
  await frame.locator('input.filter').focus();
  await page.keyboard.press('ArrowDown');
  expect(await focusedKey(frame)).toBe(await keyOf('auth-service'));
});

test('shows the action keys, then g graph, e explorer, s source control, n branch, m MR, M MR… and o open MR, before the navigation hints in the footer', async () => {
  await page.keyboard.press('Space');
  await expect(frame.locator('.footer')).toHaveText(
    '1 selected' +
      'f fetch · p pull · P push · b switch · t terminal · . more · g graph · e explorer · s source control · n branch · m MR · M MR… · o open MR · ↑↓ move · Space select · / filter · ⏎ details · ? keys',
  );
  await expect(frame.locator('.selected-count')).toHaveText('1 selected');
});

// mr-creation :: Footer with merge request keys
test('shows m MR and M MR… before o open MR in the footer while no row is selected', async () => {
  await expect(frame.locator('.selected-count')).toHaveCount(0);
  await expect(frame.locator('.footer .hints')).toContainText('s source control · n branch · m MR · M MR… · o open MR · ↑↓ move');
});

test('types j into the filter box', async () => {
  await frame.locator('input.filter').fill('bil');
  await frame.locator('input.filter').focus();
  await page.keyboard.press('j');
  await expect(frame.locator('input.filter')).toHaveValue('bilj');
  await expect(frame.locator('input.filter')).toBeFocused();
});

// dashboard :: Header key matrix R1–R11 and Sort cycle matrix R12. The fixture's rows stand in for the spec's names.

const header = (column: string) => frame.locator(`.row.header [data-sort="${column}"]`);

async function focusedSortHeader(): Promise<string | null> {
  return frame.locator('body').evaluate(() => (document.activeElement as HTMLElement | null)?.dataset.sort ?? null);
}

test('moves focus to the Repository header with S under the default sort', async () => {
  await focusRow(frame, 'ledger');
  await page.keyboard.press('Shift+S');
  expect(await focusedSortHeader()).toBe('repository');
  await expect(header('repository')).toHaveText('Repository ▲');
});

test('moves focus to the sorted column header with S', async () => {
  await header('changes').click();
  await expect(header('changes')).toHaveText('Changes ▼');
  await focusRow(frame, 'ledger');
  await page.keyboard.press('Shift+S');
  expect(await focusedSortHeader()).toBe('changes');
});

test('moves between column headers with the arrow keys and stops at both ends', async () => {
  await page.keyboard.press('Shift+S');
  await page.keyboard.press('ArrowRight');
  expect(await focusedSortHeader()).toBe('branch');
  await header('review').focus();
  await page.keyboard.press('ArrowRight');
  expect(await focusedSortHeader()).toBe('review');
  await header('repository').focus();
  await page.keyboard.press('ArrowLeft');
  expect(await focusedSortHeader()).toBe('repository');
});

test('sorts by the focused header with Enter and Space', async () => {
  await page.keyboard.press('Shift+S');
  await header('sync').focus();
  await page.keyboard.press('Enter');
  await expect(header('sync')).toHaveText('Sync ▼');
  expect(await focusedSortHeader()).toBe('sync');
  await page.keyboard.press('Space');
  await expect(header('sync')).toHaveText('Sync ▲');
  expect(await focusedSortHeader()).toBe('sync');
  await expect(frame.locator('.selected-count')).toHaveCount(0);
});

test('returns to the row it came from with ArrowDown', async () => {
  await focusRow(frame, 'ledger');
  await page.keyboard.press('Shift+S');
  await page.keyboard.press('ArrowDown');
  expect(await focusedKey(frame)).toBe(await keyOf('ledger'));
});

test('returns to the row with Esc and keeps the filter and the selection', async () => {
  await page.keyboard.press('Space');
  await focusRow(frame, 'ledger');
  await page.keyboard.press('Space');
  await frame.locator('input.filter').fill('l');
  await focusRow(frame, 'ledger');
  await page.keyboard.press('Shift+S');
  await page.keyboard.press('Escape');
  expect(await focusedKey(frame)).toBe(await keyOf('ledger'));
  await expect(frame.locator('input.filter')).toHaveValue('l');
  await expect(frame.locator('.selected-count')).toHaveText('2 selected');
});

test('types S into the filter box', async () => {
  await frame.locator('input.filter').fill('bil');
  await frame.locator('input.filter').focus();
  await page.keyboard.press('Shift+S');
  await expect(frame.locator('input.filter')).toHaveValue('bilS');
  await expect(frame.locator('input.filter')).toBeFocused();
});

test('moves to the first shown item when the row it came from is no longer shown', async () => {
  await focusRow(frame, 'detached');
  await page.keyboard.press('Shift+S');
  const infra = frame.locator('.row.group', { hasText: 'infra' });
  await infra.locator('.group-name').click();
  await expect(infra).toHaveText('▸ infra (3)');
  await header('repository').focus();
  await page.keyboard.press('ArrowDown');
  expect(await focusedKey(frame)).toBe('group:backend');
  await infra.locator('.group-name').click();
  await expect(infra).toHaveText('▾ infra (3)');
});

test('keeps the sort on a click on the selection column header', async () => {
  await header('sync').click();
  await expect(header('sync')).toHaveText('Sync ▼');
  await frame.locator('.row.header .cell.check').click({ position: { x: 2, y: 2 } });
  await expect(header('sync')).toHaveText('Sync ▼');
  await expect(frame.locator('.selected-count')).toHaveCount(0);
});

test('lists S in the key help overlay', async () => {
  await page.keyboard.press('?');
  const help = frame.getByRole('dialog', { name: 'Keyboard shortcuts' });
  await expect(help.locator('tr').filter({ has: frame.locator('kbd', { hasText: /^S$/ }) })).toContainText('Sort by a column (then ← → and Enter)');
  await expect(help.locator('tr').filter({ has: frame.locator('kbd', { hasText: /^Space$/ }) })).toContainText(
    'Select or clear the focused row, or every row of the focused group',
  );
  await page.keyboard.press('Escape');
});

// dashboard :: Column width key matrix R1–R8 and Resize keys in the key help.

const isSet = async (column: number) =>
  /^\d+px$/.test(
    ((await frame.locator('.grid').evaluate((grid) => (grid as HTMLElement).style.getPropertyValue('--rh-columns'))).match(/minmax\([^)]*\)|\d+px/g) ?? [])[column] ?? '',
  );
const REPOSITORY = 1;
const BRANCH = 2;

async function expectBranchWidth(width: number): Promise<void> {
  await expect.poll(async () => Math.abs((await columnWidth(frame, 'branch')) - width)).toBeLessThanOrEqual(1);
}

for (const [name, key, step] of [
  ['widens the column of the focused header with Shift+ArrowRight', 'Shift+ArrowRight', 16],
  ['narrows the column of the focused header with Shift+ArrowLeft', 'Shift+ArrowLeft', -16],
] as const) {
  test(name, async () => {
    // A column that is wider than its minimum, so that a narrower one is visible.
    await dragColumn(page, frame, 'branch', 100);
    await frame.locator('[data-resize="repository"]').dblclick();
    const before = await columnWidth(frame, 'branch');
    await header('branch').focus();
    await page.keyboard.press(key);
    await expectBranchWidth(before + step);
    expect(await isSet(BRANCH)).toBe(true);
    expect(await isSet(REPOSITORY)).toBe(true);
    expect(await focusedSortHeader()).toBe('branch');
    await expect(header('repository')).toHaveText('Repository ▲');
    await resetColumns(frame);
  });
}

test('stops at 48 px and at 1200 px', async () => {
  await dragColumn(page, frame, 'branch', 56 - Math.round(await columnWidth(frame, 'branch')));
  await expectBranchWidth(56);
  await header('branch').focus();
  for (let i = 0; i < 2; i++) {
    await page.keyboard.press('Shift+ArrowLeft');
    await expectBranchWidth(48);
  }
  expect(await focusedSortHeader()).toBe('branch');
  // Several drags: the test's pointer sends nothing from outside the window.
  for (let i = 0; i < 5; i++) {
    await frame.locator('[data-resize="branch"]').evaluate((e) => e.scrollIntoView({ inline: 'center', block: 'nearest' }));
    await dragColumn(page, frame, 'branch', 250);
  }
  await expectBranchWidth(1200);
  await header('branch').focus();
  await page.keyboard.press('Shift+ArrowRight');
  await expectBranchWidth(1200);
  expect(await focusedSortHeader()).toBe('branch');
  await resetColumns(frame);
});

test('resets the column of the focused header with Backspace', async () => {
  const before = await columnWidth(frame, 'branch');
  await header('branch').focus();
  await page.keyboard.press('Backspace');
  expect(await isSet(BRANCH)).toBe(false);
  await expectBranchWidth(before);
  await dragColumn(page, frame, 'branch', 100);
  expect(await isSet(BRANCH)).toBe(true);
  await header('branch').focus();
  await page.keyboard.press('Backspace');
  await expectBranchWidth(before);
  expect(await isSet(BRANCH)).toBe(false);
  expect(await focusedSortHeader()).toBe('branch');
  await resetColumns(frame);
});

test('changes no width with an arrow without Shift, or on a row', async () => {
  const before = await columnWidth(frame, 'branch');
  await header('branch').focus();
  await page.keyboard.press('ArrowRight');
  expect(await focusedSortHeader()).toBe('sync');
  await focusRow(frame, 'ledger');
  await page.keyboard.press('Shift+ArrowRight');
  expect(await focusedKey(frame)).toBe(await keyOf('ledger'));
  await expectBranchWidth(before);
  expect(await isSet(BRANCH)).toBe(false);
});

test('lists the resize keys in the key help overlay', async () => {
  await page.keyboard.press('?');
  const help = frame.getByRole('dialog', { name: 'Keyboard shortcuts' });
  await expect(help.locator('tr').filter({ has: frame.locator('kbd', { hasText: /^Shift\+← →$/ }) })).toContainText(
    'Make the column of the focused header narrower or wider (Backspace resets it)',
  );
  await page.keyboard.press('Escape');
});

// git-operations :: Switch key with no row selected
test("opens VS Code's branch picker for the focused row with b and no row selected", async () => {
  await focusRow(frame, 'ledger');
  await page.keyboard.press('b');
  const picker = page.locator('.quick-input-widget');
  await expect(picker).toBeVisible();
  await expect(picker.locator('.quick-input-list .monaco-list-row', { hasText: 'main' }).first()).toBeVisible();
  // Not RepoHangar's quick pick for a selection.
  await expect(picker).not.toContainText('Switch branch in');
  await page.keyboard.press('Escape');
  await expect(picker).toBeHidden();
});

// git-operations :: Push key with rows selected
test('pushes only the focused row with P while rows are selected', async () => {
  await focusRow(frame, 'billing-api');
  await page.keyboard.press('Space');
  await focusRow(frame, 'ledger');
  await page.keyboard.press('Space');
  await expect(frame.locator('.selected-count')).toHaveText('2 selected');
  await expect(row(frame, 'web-shop').locator('[data-col="sync"]')).toHaveText('↑1');
  await focusRow(frame, 'web-shop');
  await page.keyboard.press('Shift+P');
  await expect(row(frame, 'web-shop').locator('[data-col="sync"]')).toHaveText('—', { timeout: 30_000 });
  await expect(row(frame, 'billing-api').locator('[data-col="sync"]')).toHaveText('↑2');
  await expect(row(frame, 'ledger').locator('[data-col="sync"]')).toHaveText('↓2');
});

// batch-operations :: n with no row selected
test('creates the branch in the focused row only with n and no row selected', async () => {
  await focusRow(frame, 'ledger');
  await page.keyboard.press('n');
  const box = page.locator('.quick-input-widget');
  await expect(box).toBeVisible();
  await expect(box).toContainText('Create branch in 1 repository');
  const input = box.locator('input');
  await expect(input).toBeVisible();
  await input.fill('feature/ABC-31-refunds');
  await expect(input).toHaveValue('feature/ABC-31-refunds');
  await input.press('Enter');
  await expect(row(frame, 'ledger').locator('[data-col="branch"]')).toHaveText('feature/ABC-31-refunds no upstream', { timeout: 30_000 });
  expect(git(fixture.repo('backend/ledger'), 'branch', '--show-current').trim()).toBe('feature/ABC-31-refunds');
  for (const other of ['backend/billing-api', 'backend/notifications', 'frontend/web-shop']) {
    expect(git(fixture.repo(other), 'branch', '--list', 'feature/ABC-31-refunds')).toBe('');
  }
});
