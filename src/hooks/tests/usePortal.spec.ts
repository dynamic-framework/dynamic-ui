import * as react from 'react';
import { renderHook } from '@testing-library/react';
import usePortal from '../usePortal';

/**
 * A copy of the hook with its own module instance, standing for the copy of
 * the library another micro frontend bundles.
 *
 * It is given the React of the renderer: an isolated registry would hand it a
 * fresh React too, and hooks from a React the renderer is not driving have no
 * dispatcher and throw.
 */
async function loadSeparateCopy() {
  let copy: typeof usePortal | undefined;

  await jest.isolateModulesAsync(async () => {
    jest.doMock('react', () => react);
    copy = (await import('../usePortal')).default;
  });
  jest.dontMock('react');

  return copy as typeof usePortal;
}

describe('usePortal', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  it('should create a portal element with the given name', () => {
    const { result } = renderHook(() => usePortal('my-portal'));
    const portal = document.getElementById('my-portal');

    expect(portal).not.toBeNull();
    expect(portal?.className).toBe('d-portal');
    expect(result.current.created).toBe(true);
  });

  it('should reuse the node of another user of the same name, with its content', () => {
    renderHook(() => usePortal('shared-portal'));
    const first = document.getElementById('shared-portal');
    const panel = document.createElement('div');
    panel.className = 'portal';
    first?.appendChild(panel);

    renderHook(() => usePortal('shared-portal'));

    expect(document.getElementById('shared-portal')).toBe(first);
    expect(document.querySelectorAll('#shared-portal')).toHaveLength(1);
    expect(panel.isConnected).toBe(true);
  });

  it('should keep the node while another user has it and remove it with the last one', () => {
    const first = renderHook(() => usePortal('shared-portal'));
    const second = renderHook(() => usePortal('shared-portal'));

    first.unmount();
    expect(document.getElementById('shared-portal')).not.toBeNull();

    second.unmount();
    expect(document.getElementById('shared-portal')).toBeNull();
  });

  it('should update portal when portalName changes', () => {
    const { rerender } = renderHook(({ name }) => usePortal(name), { initialProps: { name: 'first-portal' } });
    expect(document.getElementById('first-portal')).not.toBeNull();

    rerender({ name: 'second-portal' });
    expect(document.getElementById('second-portal')).not.toBeNull();
    // The name it had is released like any other: nothing renders into it.
    expect(document.getElementById('first-portal')).toBeNull();
  });

  // Each micro frontend can bundle its own copy of the library, and a module
  // registry would give every copy its own count: the copy that created the
  // node would take it away while another one is still rendering panels into
  // it. Two isolated module instances stand for those two copies.
  it('should keep the node when the copy that created it leaves and another still uses it', async () => {
    const creator = await loadSeparateCopy();
    const other = await loadSeparateCopy();
    expect(creator).not.toBe(other);

    const first = renderHook(() => creator('shared-portal'));
    const second = renderHook(() => other('shared-portal'));
    expect(document.querySelectorAll('#shared-portal')).toHaveLength(1);

    first.unmount();
    expect(document.getElementById('shared-portal')).not.toBeNull();

    second.unmount();
    expect(document.getElementById('shared-portal')).toBeNull();
  });

  it('should take a node that was already on the page and leave it there', () => {
    const existing = document.createElement('div');
    existing.id = 'page-portal';
    document.body.appendChild(existing);

    const { unmount } = renderHook(() => usePortal('page-portal'));
    expect(document.getElementById('page-portal')).toBe(existing);
    expect(existing.className).toBe('d-portal');

    unmount();
    expect(document.getElementById('page-portal')).toBe(existing);
  });
});
