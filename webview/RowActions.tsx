// The dashboard's action controls (git-operations design D-6, explorer-open-in-git-graph design D-8): the toolbar batch
// buttons, the hover buttons of a row, its more-actions menu (also on a right-click, add-row-context-menu design D-2)
// and the action a click on the Sync cell runs.

import { Fragment } from 'preact';
import { useEffect, useLayoutEffect, useRef } from 'preact/hooks';
import { toolbarLabel } from '../src/shared/batch';
import { syncCell } from '../src/shared/format';
import { graphLabel, type GraphVariant } from '../src/shared/graph';
import type { BatchAction, RowAction, RowData } from '../src/shared/model';
import { rowMenu, type MenuItem } from '../src/shared/rowMenu';

/** Whether Push publishes the branch: HEAD on a branch without upstream. */
export function publishes(row: RowData): boolean {
  return row.head.kind === 'branch' && !row.head.upstream && !row.operation;
}

/** The action of a click on the Sync cell, by what it reads: `↓n`, `↑n`, `⇡ publish` or `↑a ↓b`. */
export function syncClickAction(row: RowData): RowAction | undefined {
  const text = syncCell(row).text;
  if (text === '⇡ publish') return 'push';
  const ahead = text.includes('↑');
  const behind = text.includes('↓');
  if (ahead && behind) return 'sync';
  if (behind) return 'pull';
  if (ahead) return 'push';
  return undefined;
}

const TOOLBAR_BATCHES: readonly BatchAction[] = ['fetch', 'pullFf', 'switch', 'createBranch', 'createMr'];

/**
 * Fetch all, Pull all (ff), ⎇ Switch…, ＋ Branch… and ⤴ Create MRs, with the number of selected rows they act on;
 * ⤴ Create MRs needs a selection.
 */
export function BatchButtons({ selected, onRun }: { selected: number; onRun(action: BatchAction): void }) {
  return (
    <div class="batch-buttons">
      {TOOLBAR_BATCHES.map((action) => {
        const disabled = action === 'createMr' && selected === 0;
        return (
          <button
            type="button"
            key={action}
            class="batch"
            data-batch={action}
            disabled={disabled}
            title={disabled ? 'Select the repositories first' : undefined}
            onClick={() => onRun(action)}
          >
            {toolbarLabel(action, selected)}
          </button>
        );
      })}
    </div>
  );
}

interface HoverProps {
  row: RowData;
  graph: GraphVariant;
  onAction(action: RowAction): void;
  onMenu(): void;
}

/** The buttons at the right edge of a hovered or focused row; out of the tab order, since keys cover them. */
export function HoverActions({ row, graph, onAction, onMenu }: HoverProps) {
  const push = publishes(row) ? 'Publish' : 'Push';
  const graphName = graphLabel(graph);
  const buttons: [string, string, () => void][] = [
    ['⟳', 'Fetch', () => onAction('fetch')],
    ['⇣', 'Pull', () => onAction('pull')],
    ['⇡', push, () => onAction('push')],
    ['⎇', 'Switch Branch…', () => onAction('switchBranch')],
    // mr-creation: Create entry points (the hover button)
    ...(row.provider === 'gitlab' || row.provider === 'github' ? [['⤴', 'Create MR', () => onAction('createMr')] as [string, string, () => void]] : []),
    ...(graphName ? [['◈', graphName, () => onAction('graph')] as [string, string, () => void]] : []),
    ['▤', 'Reveal in Explorer', () => onAction('revealInExplorer')],
    ['⋯', 'More Actions…', onMenu],
  ];
  return (
    <span class="row-actions">
      {buttons.map(([symbol, name, run]) => (
        <button
          type="button"
          key={name}
          class="row-action"
          tabIndex={-1}
          aria-label={name}
          title={name}
          onClick={(e) => {
            e.stopPropagation();
            run();
          }}
        >
          {symbol}
        </button>
      ))}
    </span>
  );
}

/** A point in viewport coordinates, as `clientX` / `clientY` give it. */
export interface MenuPoint {
  x: number;
  y: number;
}

interface MenuProps {
  row: RowData;
  platform: string;
  graph: GraphVariant;
  /** The pointer of the right-click that opened the menu; without it the menu hangs under the row's right edge */
  at?: MenuPoint;
  onChoose(action: RowAction): void;
  onClose(): void;
}

/** The more-actions menu of a row, operable with ↑, ↓, Enter and Esc. */
export function RowMenu({ row, platform, graph, at, onChoose, onClose }: MenuProps) {
  const ref = useRef<HTMLDivElement>(null);
  const groups = rowMenu(row, platform, graph);

  // At the pointer, moved left and up by what would overflow the dashboard, before it is painted (design D-3).
  useLayoutEffect(() => {
    const menu = ref.current;
    if (!at || !menu) return;
    const { width, height } = menu.getBoundingClientRect();
    // Unlike innerWidth and innerHeight, without the scrollbars, which would cover the menu.
    const { clientWidth, clientHeight } = document.documentElement;
    menu.style.left = `${Math.max(0, Math.min(at.x, clientWidth - width))}px`;
    menu.style.top = `${Math.max(0, Math.min(at.y, clientHeight - height))}px`;
  }, [at?.x, at?.y]);

  useEffect(() => {
    ref.current?.querySelector<HTMLElement>('[role="menuitem"]:not([aria-disabled="true"])')?.focus({ preventScroll: true });
    const onPointer = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) onClose();
    };
    document.addEventListener('mousedown', onPointer);
    // A menu fixed at the pointer would drift from its row, so it closes when anything scrolls or the view resizes.
    const onMove = () => onClose();
    if (at) {
      document.addEventListener('scroll', onMove, true);
      window.addEventListener('resize', onMove);
    }
    return () => {
      document.removeEventListener('mousedown', onPointer);
      document.removeEventListener('scroll', onMove, true);
      window.removeEventListener('resize', onMove);
    };
  }, [at?.x, at?.y]);

  const onKey = (e: KeyboardEvent) => {
    const items = [...(ref.current?.querySelectorAll<HTMLElement>('[role="menuitem"]:not([aria-disabled="true"])') ?? [])];
    const index = items.indexOf(document.activeElement as HTMLElement);
    e.stopPropagation();
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        items[(index + 1) % items.length]?.focus();
        return;
      case 'ArrowUp':
        e.preventDefault();
        items[(index - 1 + items.length) % items.length]?.focus();
        return;
      case 'Escape':
        e.preventDefault();
        onClose();
        return;
      case 'Tab':
        e.preventDefault();
        return;
    }
  };

  const item = (entry: MenuItem) => (
    <div
      key={entry.action}
      role="menuitem"
      class="menu-item"
      tabIndex={-1}
      data-action={entry.action}
      aria-disabled={!entry.enabled}
      aria-keyshortcuts={entry.key}
      title={entry.enabled ? undefined : entry.reason}
      onClick={() => entry.enabled && onChoose(entry.action)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          e.stopPropagation();
          if (entry.enabled) onChoose(entry.action);
        }
      }}
    >
      <span>{entry.label}</span>
      {entry.key && <kbd>{entry.key}</kbd>}
    </div>
  );

  return (
    <div
      ref={ref}
      class={at ? 'row-menu at-pointer' : 'row-menu'}
      style={at ? { left: `${at.x}px`, top: `${at.y}px` } : undefined}
      role="menu"
      aria-label={`Actions for ${row.name}`}
      onKeyDown={onKey}
      // A click in the menu is not a click on the cell under it.
      onClick={(e) => e.stopPropagation()}
      // A right-click in the menu neither shows Cut / Copy / Paste nor reopens the menu (design D-4).
      onContextMenu={(e) => {
        e.preventDefault();
        e.stopPropagation();
      }}
    >
      {groups.map((group, i) => (
        <Fragment key={i}>
          {i > 0 && <div role="separator" class="menu-separator" />}
          {group.map(item)}
        </Fragment>
      ))}
    </div>
  );
}
