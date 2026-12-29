import { renderHook } from '@testing-library/react';
import usePortal from '../usePortal';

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
