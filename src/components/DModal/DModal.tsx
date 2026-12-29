import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import classNames from 'classnames';
import { motion, type Transition } from 'framer-motion';

import type { KeyboardEvent, PropsWithChildren } from 'react';

import { PREFIX_BS } from '../config';
import DPortalStack from '../../contexts/portal/DPortalStack';
import { registerPortalStack } from '../../contexts/portal/portalStackRegistry';
import getKeyboardFocusableElements from '../../utils/getKeyboardFocusableElements';
import warnUnnamedDialog from '../../utils/warnUnnamedDialog';
import DModalHeader from './components/DModalHeader';
import DModalLabelContext from './components/DModalLabelContext';
import DModalBody from './components/DModalBody';
import DModalFooter from './components/DModalFooter';

import type { BaseProps, ModalFullScreenFrom, ModalSize } from '../interface';

type Props = BaseProps & PropsWithChildren<{
  name:string;
  staticBackdrop?: boolean;
  scrollable?: boolean;
  centered?: boolean;
  fullScreen?: boolean;
  fullScreenFrom?: ModalFullScreenFrom;
  size?: ModalSize;
  transition?: Transition;
  /**
   * Accessible name for the dialog when it has no visible title. When set,
   * the dialog uses `aria-label` instead of `aria-labelledby`.
   */
  ariaLabel?: string;
  /**
   * Id of the element that names the dialog, for a title that does not live
   * inside `DModal.Header` — hidden in the body, for instance. Without it the
   * dialog looks for `${name}Label` in the header, which only works for a
   * title rendered there. `ariaLabel` takes precedence over this.
   */
  ariaLabelledby?: string;
}>;

const defaultTransition: Transition = {
  ease: 'easeInOut',
  duration: 0.3,
};

// Los portales que se renderizan con DContextProvider solo animan su salida
// cuando este módulo forma parte del bundle.
registerPortalStack(DPortalStack);

function DModal(
  {
    name,
    className,
    style,
    staticBackdrop,
    scrollable,
    centered,
    fullScreen,
    fullScreenFrom,
    size,
    transition,
    children,
    dataAttributes,
    ariaLabel,
    ariaLabelledby,
  }: Props,
) {
  const labelId = `${name}Label`;
  // Con el nombre ya declarado, el header no debe adjudicarse `${name}Label`:
  // si el título vive fuera y usa ese mismo id, habría dos elementos con él y
  // el navegador resolvería con el del header, que puede estar vacío.
  const headerOwnsLabel = !ariaLabel && !ariaLabelledby;

  // El título puede venir de dos sitios, y el diálogo solo declara
  // `aria-labelledby` si alguno lo da: un atributo colgado —sin header— o
  // apuntando a un contenedor vacío —un header que solo cierra— no nombra
  // nada, y se anuncia igual que no declarar nada.
  //
  // El header lo dice por contexto, de forma síncrona. Un título puesto fuera
  // de él, con ese mismo id —el cuerpo de un diálogo sin header—, se busca en
  // el DOM: tiene que existir y tener texto. El observer cubre los que llegan
  // o se van después.
  const [headerTitled, setHeaderTitled] = useState(false);
  const [domTitled, setDomTitled] = useState(false);
  const hasTitle = headerTitled || domTitled;
  const hasTitleRef = useRef(false);
  hasTitleRef.current = hasTitle;
  const setLabelled = useCallback((labelled: boolean) => {
    setHeaderTitled(labelled);
  }, []);
  const labelContext = useMemo(() => ({
    labelId: headerOwnsLabel ? labelId : undefined,
    setLabelled,
  }), [headerOwnsLabel, labelId, setLabelled]);

  // Foco inicial: el contenedor recibe el foco al montar, salvo que ya esté
  // dentro (un hijo con autoFocus).
  const dialogRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.contains(document.activeElement)) {
      dialog.focus();
    }
  }, []);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!headerOwnsLabel || !dialog) {
      setDomTitled(false);
      return undefined;
    }
    const update = () => {
      const title = Array.from(dialog.querySelectorAll('[id]'))
        .find((element) => element.id === labelId);
      setDomTitled(!!title?.textContent?.trim());
    };
    update();
    const observer = new MutationObserver(update);
    observer.observe(dialog, {
      subtree: true,
      childList: true,
      characterData: true,
      attributes: true,
      attributeFilter: ['id'],
    });
    return () => observer.disconnect();
  }, [headerOwnsLabel, labelId]);

  // Un `aria-labelledby` colgado —sin header, o con un header que solo trae el
  // botón de cerrar— no nombra nada: el lector anuncia «diálogo» a secas, igual
  // que sin el atributo, y encima nada lo delata. Mejor no declararlo y avisar.
  const labelledBy = ariaLabel
    ? undefined
    : (ariaLabelledby || (hasTitle ? labelId : undefined));

  useEffect(() => {
    if (process.env.NODE_ENV === 'production' || ariaLabel || ariaLabelledby) {
      return undefined;
    }
    // Un microtask más tarde, no aquí mismo: React vacía los efectos pasivos
    // antes del re-render que provoca el header al avisar de su título, así
    // que comprobar ahora delataría diálogos que sí tienen nombre.
    let cancelled = false;
    queueMicrotask(() => {
      if (!cancelled && !hasTitleRef.current) {
        warnUnnamedDialog('DModal', name);
      }
    });
    return () => { cancelled = true; };
    // Solo al montar: un título que llegue después no cambia que el diálogo
    // abrió sin nombre.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Con el foco en el contenedor, Shift+Tab iría a lo que hay antes del
  // diálogo: el bucle de Tab de DPortalContext solo actúa desde el primer y el
  // último enfocable. Tab desde el contenedor ya va al primero. Sin
  // enfocables, ninguna de las dos teclas saca el foco del contenedor.
  const handleKeyDown = useCallback((event: KeyboardEvent<HTMLDivElement>) => {
    const dialog = dialogRef.current;
    if (event.key !== 'Tab' || !dialog || document.activeElement !== dialog) {
      return;
    }
    const focusableElements = getKeyboardFocusableElements(dialog);
    if (focusableElements.length === 0) {
      event.preventDefault();
      return;
    }
    if (event.shiftKey) {
      event.preventDefault();
      focusableElements[focusableElements.length - 1].focus();
    }
  }, []);

  const fullScreenClass = useMemo(() => {
    if (fullScreen) {
      if (fullScreenFrom) {
        return `modal-fullscreen-${fullScreenFrom}-down`;
      }
      return 'modal-fullscreen';
    }
    return '';
  }, [fullScreenFrom, fullScreen]);

  const generateModalDialogClasses = useMemo(() => ({
    'modal-dialog': true,
    'modal-dialog-centered': !!centered,
    'modal-dialog-scrollable': !!scrollable,
    [fullScreenClass]: !!fullScreen,
    ...size && { [`modal-${size}`]: true },
  }), [fullScreenClass, centered, fullScreen, scrollable, size]);

  return (
    <motion.div
      ref={dialogRef}
      className={classNames('modal portal show', className)}
      id={name}
      tabIndex={-1}
      onKeyDown={handleKeyDown}
      role="dialog"
      aria-modal="true"
      aria-label={ariaLabel}
      aria-labelledby={labelledBy}
      aria-hidden="false"
      style={style}
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{
        ...(transition ?? defaultTransition),
        // El retardo deja salir primero a lo que haya encima, pero un
        // consumidor que pida el suyo manda: con `prefers-reduced-motion` la
        // salida tiene que ser inmediata.
        delay: transition?.delay ?? 0.15,
      }}
      {...staticBackdrop && ({
        [`data-${PREFIX_BS}backdrop`]: 'static',
        [`data-${PREFIX_BS}keyboard`]: 'false',
      })}
      {...dataAttributes}
    >
      <div className={classNames(generateModalDialogClasses)}>
        <div className="modal-content">
          <DModalLabelContext.Provider value={labelContext}>
            {children}
          </DModalLabelContext.Provider>
        </div>
      </div>
    </motion.div>
  );
}

export default Object.assign(DModal, {
  Header: DModalHeader,
  Body: DModalBody,
  Footer: DModalFooter,
});
