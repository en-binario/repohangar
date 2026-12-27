// @vitest-environment jsdom
// dashboard :: Content measuring matrix R5: new content lengths wait for the release of a resize handle.
import { render } from 'preact';
import { act } from 'preact/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { HostMessage, ViewMessage } from '../../../src/shared/protocol';
import { App, type VsCodeApi } from '../../../webview/App';
import { row } from '../rows';

const ledger = row({ id: 'file:///code/ledger', name: 'ledger' });
const longBranch = row({
  id: 'file:///code/web-shop',
  name: 'web-shop',
  head: { kind: 'branch', name: 'feature/ABC-12-credit-note-links', upstream: 'origin/x', ahead: 0, behind: 0 },
});

const send = (data: HostMessage) => act(() => void window.dispatchEvent(new MessageEvent('message', { data })));

async function open() {
  const posted: ViewMessage[] = [];
  const api: VsCodeApi = { postMessage: (m) => posted.push(m), getState: () => undefined, setState: () => undefined };
  const container = document.createElement('div');
  document.body.appendChild(container);
  await act(() => render(<App api={api} />, container));
  await send({
    type: 'snapshot',
    state: { kind: 'grid' },
    rows: [ledger],
    grouping: 'none',
    collapsed: [],
    sort: { column: 'repository', direction: 'asc' },
    columnWidths: {},
    staleFetchHours: 1,
    platform: 'win32',
    graph: 'gitGraph',
    nameClick: 'explorer',
    firstRun: null,
    firstRunPending: false,
  });
  const template = () => (container.querySelector('.grid') as HTMLElement).style.getPropertyValue('--rh-columns');
  const pointer = (type: string, pageX: number) =>
    act(() => {
      const event = new MouseEvent(type, { bubbles: true, button: 0 });
      Object.defineProperties(event, { pageX: { value: pageX }, pointerId: { value: 1 } });
      container.querySelector('[data-resize="repository"]')?.dispatchEvent(event);
    });
  return { template, pointer, posted };
}

describe('column widths while a resize handle is dragged', () => {
  beforeEach(() => {
    HTMLElement.prototype.setPointerCapture = () => undefined;
    // Preact listens for `pointerdown` only when the element has `onpointerdown`, which jsdom lacks.
    for (const type of ['down', 'move', 'up', 'cancel']) Object.defineProperty(HTMLElement.prototype, `onpointer${type}`, { configurable: true, value: null });
    vi.stubGlobal('requestAnimationFrame', (run: () => void) => (run(), 1));
    vi.stubGlobal('cancelAnimationFrame', () => undefined);
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({ width: 200 } as DOMRect);
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    document.body.replaceChildren();
  });

  it('applies the content of an added repository after the release', async () => {
    const { template, pointer, posted } = await open();
    expect(template()).toContain('minmax(160px, 8fr)');
    await pointer('pointerdown', 500);
    await pointer('pointermove', 540);
    const dragged = template();
    expect(dragged).toMatch(/^28px 240px minmax\(160px, 8fr\)/);

    await send({ type: 'patch', upserts: [longBranch], removals: [] });
    expect(template()).toBe(dragged);

    await pointer('pointerup', 540);
    expect(template()).toMatch(/^28px 240px minmax\(160px, 32fr\)/);
    expect(posted.filter((m) => m.type === 'setColumnWidths')).toEqual([{ type: 'setColumnWidths', widths: { repository: 240 } }]);
  });

  it('applies it after a press that did not move, and sets no width', async () => {
    const { template, pointer, posted } = await open();
    await pointer('pointerdown', 500);
    await send({ type: 'patch', upserts: [longBranch], removals: [] });
    expect(template()).toContain('minmax(160px, 8fr)');
    await pointer('pointerup', 502);
    expect(template()).toMatch(/^28px minmax\(160px, 12fr\) minmax\(160px, 32fr\)/);
    expect(posted.some((m) => m.type === 'setColumnWidths')).toBe(false);
  });

  it('restores the widths when the drag is cancelled', async () => {
    const { template, pointer, posted } = await open();
    const before = template();
    await pointer('pointerdown', 500);
    await pointer('pointermove', 600);
    expect(template()).not.toBe(before);
    await pointer('pointercancel', 600);
    expect(template()).toBe(before);
    expect(posted.some((m) => m.type === 'setColumnWidths')).toBe(false);
  });
});
