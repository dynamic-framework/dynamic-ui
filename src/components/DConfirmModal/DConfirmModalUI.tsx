import {
  useState,
  useCallback,
  useEffect,
  useRef,
} from 'react';
import { useReducedMotion } from 'framer-motion';

import DModal from '../DModal';
import DButton from '../DButton';
import DInput from '../DInput';
import type { ConfirmModalEntry } from './confirmModalStore';

type Props = {
  entry: ConfirmModalEntry;
  staticBackdrop?: boolean;
};

export default function DConfirmModalUI({ entry, staticBackdrop = true }: Props) {
  const {
    title = 'Are you sure you want to proceed?',
    message = 'Please confirm if you want to continue with this action.',
    confirmLabel = 'Confirm',
    cancelLabel = 'Cancel',
    confirmColor = 'primary',
    critical,
    onConfirmAction,
    onCloseAction,
  } = entry;

  const shouldReduceMotion = useReducedMotion();
  const [confirmationCode, setConfirmationCode] = useState('');
  const [internalLoading, setInternalLoading] = useState(false);
  const isMountedRef = useRef(true);

  useEffect(
    () => {
      const cleanup = () => {
        isMountedRef.current = false;
      };
      return cleanup;
    },
    [],
  );

  const handleClose = useCallback(() => {
    onCloseAction();
  }, [onCloseAction]);

  const isConfirmDisabled = Boolean(
    internalLoading
    || (critical && confirmationCode !== critical.code),
  );

  const handleConfirmClick = useCallback(() => {
    setInternalLoading(true);
    onConfirmAction()
      .catch(() => undefined)
      .finally(() => {
        // Only update state if the component is still mounted.
        // onConfirmAction() removes the entry on success, which unmounts this component.
        if (isMountedRef.current) {
          setInternalLoading(false);
        }
      });
  }, [onConfirmAction]);

  return (
    <DModal
      name={entry.id}
      size="lg"
      className={`confirm-modal ${critical ? 'critical-modal' : ''}`}
      staticBackdrop={staticBackdrop}
      transition={shouldReduceMotion ? { duration: 0, delay: 0 } : undefined}
    >
      <DModal.Header onClose={handleClose} showCloseButton>
        <h5 className="fw-bold">{title}</h5>
      </DModal.Header>

      <DModal.Body className="d-confirm-modal-body">
        <p className="d-confirm-modal-message">{message}</p>

        {critical && (
          <DInput
            type="text"
            label={critical.codeLabel || 'Confirmation code'}
            placeholder={critical.inputPlaceholder}
            value={confirmationCode}
            onChange={(value) => setConfirmationCode(value)}
            className="d-confirm-modal-field"
            autoFocus
          />
        )}
      </DModal.Body>

      <DModal.Footer>
        <DButton
          text={cancelLabel}
          variant="outline"
          color="secondary"
          onClick={handleClose}
          disabled={internalLoading}
        />
        <DButton
          text={confirmLabel}
          color={confirmColor}
          onClick={handleConfirmClick}
          disabled={isConfirmDisabled}
          loading={internalLoading}
        />
      </DModal.Footer>
    </DModal>
  );
}
