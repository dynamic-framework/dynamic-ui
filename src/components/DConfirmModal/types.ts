/**
 * Configuration options for useConfirmModal hook
 */
export interface CriticalConfirmConfig {
  code: string;
  codeLabel?: string;
  inputPlaceholder?: string;
}

export type ConfirmModalColor = 'primary' | 'danger' | 'warning';

export interface UseConfirmModalConfig {
  title?: string;
  message?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  confirmColor?: ConfirmModalColor;
  onConfirm: () => void | Promise<void>;
  onClose?: () => void;
  critical?: CriticalConfirmConfig;
  staticBackdrop?: boolean;
}

/**
 * Entry in the confirm modal store
 */
export type ConfirmModalEntry = UseConfirmModalConfig & {
  id: string;
  onConfirmAction: () => Promise<void>;
  onCloseAction: () => void;
  onDismissAction?: () => void;
  /**
   * Which opening of this modal the entry belongs to. The id stays the same
   * across openings, so without this a modal reopened before its exit animation
   * ended would reuse the mounted dialog, and with it anything typed into the
   * critical confirmation code.
   */
  sequence?: number;
};

/**
 * Listener function for store subscription
 */
export type Listener = (entries: ConfirmModalEntry[]) => void;

/**
 * Confirm modal store interface
 */
export type ConfirmModalStore = {
  subscribe(listener: Listener): () => void;
  push(entry: ConfirmModalEntry): void;
  remove(id: string): void;
};

/**
 * Return type of useConfirmModal hook
 */
export interface UseConfirmModalReturn {
  open: () => void;
}
