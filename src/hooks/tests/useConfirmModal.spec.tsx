import {
  act,
  fireEvent,
  renderHook,
  screen,
  waitFor,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { PropsWithChildren } from 'react';
import { DContextProvider } from '../../contexts';
import DConfirmModalContainer from '../../components/DConfirmModal/DConfirmModalContainer';
import useConfirmModal from '../useConfirmModal';

function Wrapper({ children }: PropsWithChildren) {
  return (
    <DContextProvider>
      {children}
      <DConfirmModalContainer nodeId="d-portal" />
    </DContextProvider>
  );
}

/** The same wrapper with the dismissal by clicking outside turned on. */
function DismissableWrapper({ children }: PropsWithChildren) {
  return (
    <DContextProvider>
      {children}
      <DConfirmModalContainer nodeId="d-portal" staticBackdrop={false} />
    </DContextProvider>
  );
}

const backdrop = () => {
  const element = document.querySelector('.backdrop');
  if (!element) throw new Error('The confirm modal has no backdrop');
  return element as HTMLElement;
};

describe('useConfirmModal', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  it('should open modal with default title and message', () => {
    const onConfirm = jest.fn();
    const { result } = renderHook(() => useConfirmModal({ onConfirm }), {
      wrapper: Wrapper,
    });

    act(() => {
      result.current.open();
    });

    expect(screen.getByText('Are you sure you want to proceed?')).toBeInTheDocument();
    expect(screen.getByText('Please confirm if you want to continue with this action.')).toBeInTheDocument();
  });

  it('should render custom labels, title and message', () => {
    const onConfirm = jest.fn();
    const { result } = renderHook(() => useConfirmModal({
      title: 'Delete Contact',
      message: 'Are you sure you want to delete John Doe from your contact list?',
      confirmLabel: 'Delete',
      cancelLabel: 'Keep',
      onConfirm,
    }), { wrapper: Wrapper });

    act(() => {
      result.current.open();
    });

    expect(screen.getByText('Delete Contact')).toBeInTheDocument();
    expect(screen.getByText('Are you sure you want to delete John Doe from your contact list?')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Delete' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Keep' })).toBeInTheDocument();
  });

  it('should call onClose when cancel button is clicked', async () => {
    const user = userEvent.setup();
    const onClose = jest.fn();
    const { result } = renderHook(() => useConfirmModal({
      title: 'Archive',
      message: 'Archive message',
      onConfirm: jest.fn(),
      onClose,
    }), { wrapper: Wrapper });

    act(() => {
      result.current.open();
    });

    await user.click(screen.getByRole('button', { name: 'Cancel' }));

    await waitFor(() => {
      expect(onClose).toHaveBeenCalledTimes(1);
    });
  });

  // The entry leaves the store before the exit animation ends, so the dialog
  // is still on screen, and still clickable, for a moment after closing.
  it('should ignore confirm once the modal has been closed', async () => {
    const user = userEvent.setup();
    const onConfirm = jest.fn();
    const onClose = jest.fn();
    const { result } = renderHook(() => useConfirmModal({
      title: 'Archive',
      message: 'Archive message',
      onConfirm,
      onClose,
    }), { wrapper: Wrapper });

    act(() => {
      result.current.open();
    });

    await user.click(screen.getByRole('button', { name: 'Cancel' }));

    // `fireEvent` and not `userEvent`: the exiting dialog is already behind
    // `pointer-events: none`, and what is checked here is the guard that also
    // covers Enter on the button that still holds the focus.
    fireEvent.click(screen.getByRole('button', { name: 'Confirm' }));

    expect(onConfirm).not.toHaveBeenCalled();
  });

  it('should close once however many times the close button is pressed', async () => {
    const user = userEvent.setup();
    const onClose = jest.fn();
    const { result } = renderHook(() => useConfirmModal({
      title: 'Archive',
      message: 'Archive message',
      onConfirm: jest.fn(),
      onClose,
    }), { wrapper: Wrapper });

    act(() => {
      result.current.open();
    });

    const cancel = screen.getByRole('button', { name: 'Cancel' });
    await user.click(cancel);
    // The second one goes through `fireEvent`: by now the dialog is on its way
    // out behind `pointer-events: none`, so whether `userEvent` would even
    // deliver the click depends on how far the exit got. What is checked here
    // is the guard, which is also what Enter on the focused button hits.
    fireEvent.click(cancel);

    // `close()` emits `onClose` from a microtask, so both calls have to be let
    // through before counting: a `waitFor` would settle on its first try, with
    // the second one still queued, and pass either way.
    await act(async () => {});
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('should require matching critical code before enabling confirm', async () => {
    const user = userEvent.setup();
    const { result } = renderHook(() => useConfirmModal({
      title: 'Delete Account',
      message: 'Critical action',
      onConfirm: jest.fn(),
      critical: {
        code: 'DELETE ACCOUNT',
        codeLabel: 'Type confirmation code',
      },
    }), { wrapper: Wrapper });

    act(() => {
      result.current.open();
    });

    const confirmButton = screen.getByRole('button', { name: 'Confirm' });
    const input = screen.getByLabelText('Type confirmation code');

    expect(confirmButton).toBeDisabled();

    await user.type(input, 'DELETE');
    expect(confirmButton).toBeDisabled();

    await user.clear(input);
    await user.type(input, 'DELETE ACCOUNT');
    expect(confirmButton).toBeEnabled();
  });

  // The dialog outlives the entry by the length of its exit animation, and the
  // id does not change between openings.
  it('should come back blank when reopened before the exit finishes', async () => {
    const user = userEvent.setup();
    const { result } = renderHook(() => useConfirmModal({
      title: 'Delete account',
      message: 'This cannot be undone.',
      critical: { code: 'DELETE', codeLabel: 'Confirmation code' },
      onConfirm: jest.fn(),
    }), { wrapper: Wrapper });

    act(() => {
      result.current.open();
    });
    await user.type(screen.getByLabelText('Confirmation code'), 'DELETE');
    expect(screen.getByRole('button', { name: 'Confirm' })).toBeEnabled();

    // Cancel and reopen right away, well inside the exit animation.
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    act(() => {
      result.current.open();
    });

    expect(screen.getByLabelText('Confirmation code')).toHaveValue('');
    expect(screen.getByRole('button', { name: 'Confirm' })).toBeDisabled();
  });

  it('should keep a confirmation in flight as it is when open() is called again', async () => {
    const user = userEvent.setup();
    let settle = () => {};
    const onConfirm = jest.fn(() => new Promise<void>((resolve) => {
      settle = resolve;
    }));
    const { result } = renderHook(() => useConfirmModal({
      title: 'Archive',
      message: 'Archive message',
      onConfirm,
    }), { wrapper: Wrapper });

    act(() => {
      result.current.open();
    });
    await user.click(screen.getByRole('button', { name: 'Confirm' }));
    expect(onConfirm).toHaveBeenCalledTimes(1);

    // Reopening mid flight must not hand back a dialog that forgot it was
    // already working, with its action free to run a second time.
    act(() => {
      result.current.open();
    });

    expect(screen.getByRole('button', { name: 'Confirm' })).toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: 'Confirm' }));
    expect(onConfirm).toHaveBeenCalledTimes(1);

    await act(async () => {
      settle();
      await Promise.resolve();
    });
  });

  it('should deduplicate if open() is called multiple times before modal closes', () => {
    const onConfirm = jest.fn();
    const { result } = renderHook(() => useConfirmModal({
      title: 'Delete Item',
      message: 'Are you sure?',
      onConfirm,
    }), { wrapper: Wrapper });

    act(() => {
      result.current.open();
    });

    // Simulate double-click: call open() again before modal closes
    act(() => {
      result.current.open();
    });

    // Should only have one modal visible, not two
    const modals = screen.getAllByText('Delete Item');
    expect(modals).toHaveLength(1);
  });
  describe('dismissal by clicking outside', () => {
    it('should close once and emit onClose a single time', async () => {
      const user = userEvent.setup();
      const onConfirm = jest.fn();
      const onClose = jest.fn();
      const { result } = renderHook(() => useConfirmModal({
        title: 'Archive',
        onConfirm,
        onClose,
      }), { wrapper: DismissableWrapper });

      act(() => {
        result.current.open();
      });

      await user.click(backdrop());

      await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1));

      // The dialog is on its way out and the wrapper is already
      // `pointer-events: none`, which `fireEvent` ignores: what keeps the
      // second click from closing again is the guard in `close`, not the CSS.
      fireEvent.click(backdrop());
      await act(async () => {});

      expect(onClose).toHaveBeenCalledTimes(1);
      expect(onConfirm).not.toHaveBeenCalled();
    });

    it('should leave the dialog alone while onConfirm is in flight', async () => {
      const user = userEvent.setup();
      let settle = () => {};
      const onConfirm = jest.fn(() => new Promise<void>((resolve) => {
        settle = resolve;
      }));
      const onClose = jest.fn();
      const { result } = renderHook(() => useConfirmModal({
        title: 'Archive',
        onConfirm,
        onClose,
      }), { wrapper: DismissableWrapper });

      act(() => {
        result.current.open();
      });
      await user.click(screen.getByRole('button', { name: 'Confirm' }));
      expect(onConfirm).toHaveBeenCalledTimes(1);

      // A stray click cannot tear down a confirmation that is already running.
      await user.click(backdrop());

      expect(onClose).not.toHaveBeenCalled();
      expect(screen.getByRole('dialog')).toBeInTheDocument();

      await act(async () => {
        settle();
        await Promise.resolve();
      });
    });

    it('should keep the dialog open on a click outside without the prop', async () => {
      const user = userEvent.setup();
      const onConfirm = jest.fn();
      const onClose = jest.fn();
      const { result } = renderHook(() => useConfirmModal({
        title: 'Archive',
        onConfirm,
        onClose,
      }), { wrapper: Wrapper });

      act(() => {
        result.current.open();
      });

      await user.click(backdrop());

      expect(onClose).not.toHaveBeenCalled();
      expect(screen.getByRole('dialog')).toBeInTheDocument();
    });

    it('should let the configuration of the hook win over the container', async () => {
      const user = userEvent.setup();
      const onConfirm = jest.fn();
      const onClose = jest.fn();
      const { result } = renderHook(() => useConfirmModal({
        title: 'Archive',
        staticBackdrop: false,
        onConfirm,
        onClose,
      }), { wrapper: Wrapper });

      act(() => {
        result.current.open();
      });

      await user.click(backdrop());

      await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1));
    });
  });
});
