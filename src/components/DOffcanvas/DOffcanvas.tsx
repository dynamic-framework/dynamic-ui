import classNames from 'classnames';
import { motion, type Transition, type Variants } from 'framer-motion';

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type PropsWithChildren,
} from 'react';

import { PREFIX_BS } from '../config';
import DPortalStack from '../../contexts/portal/DPortalStack';
import { registerPortalStack } from '../../contexts/portal/portalStackRegistry';
import getKeyboardFocusableElements from '../../utils/getKeyboardFocusableElements';
import givesAccessibleName from '../../utils/givesAccessibleName';
import warnUnnamedDialog from '../../utils/warnUnnamedDialog';

import { useResponsiveProp, ResponsiveProp } from '../../hooks/useResponsiveProp';

import DOffcanvasHeader from './components/DOffcanvasHeader';
import DOffcanvasLabelContext from './components/DOffcanvasLabelContext';
import DOffcanvasBody from './components/DOffcanvasBody';
import DOffcanvasFooter from './components/DOffcanvasFooter';

import type { BaseProps, OffcanvasPositionToggleFrom } from '../interface';

type OffcanvasResponsivePlacement = Partial<Record<'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'xxl', OffcanvasPositionToggleFrom>>;

type Props = BaseProps & PropsWithChildren<{
  name: string;
  staticBackdrop?: boolean;
  scrollable?: boolean;
  openFrom?: OffcanvasPositionToggleFrom | OffcanvasResponsivePlacement;
  /**
   * Overrides the offcanvas size on the `start`/`end` placements (defaults to `400px`).
   * Accepts any CSS length (e.g. `'320px'`, `'50vw'`, `'100%'`) or a `ResponsiveProp` object.
   */
  width?: string | ResponsiveProp;
  /**
   * Overrides the offcanvas size on the `top`/`bottom` placements (defaults to `100%`).
   * Accepts any CSS length (e.g. `'50vh'`, `'320px'`) or a `ResponsiveProp` object.
   */
  height?: string | ResponsiveProp;
  transition?: Transition;
  /**
   * Accessible name for the dialog when it has no title at all. When set,
   * the dialog uses `aria-label` instead of `aria-labelledby`.
   */
  ariaLabel?: string;
  /**
   * Id of the element that names the dialog, for a title that does not live
   * inside `DOffcanvas.Header` — hidden in the body, for instance. Without it
   * the dialog looks for `${name}Label` in the header, which only works for a
   * title rendered there. `ariaLabel` takes precedence over this.
   */
  ariaLabelledby?: string;
}>;

const variants: Variants = {
  hidden: (openFrom: OffcanvasPositionToggleFrom) => {
    const properties: {
      x?: string;
      y?: string;
    } = {};
    if (openFrom === 'start') {
      properties.x = '-100%';
    }
    if (openFrom === 'end') {
      properties.x = '100%';
    }
    if (openFrom === 'top') {
      properties.y = '-100%';
    }
    if (openFrom === 'bottom') {
      properties.y = '100%';
    }
    return properties;
  },
  visible: {
    x: 0,
    y: 0,
  },
};

const defaultTransition: Transition = {
  ease: 'easeInOut',
  duration: 0.3,
};

// Los portales que se renderizan con DContextProvider solo animan su salida
// cuando este módulo forma parte del bundle.
registerPortalStack(DPortalStack);

function DOffcanvas(
  {
    name,
    className,
    style,
    staticBackdrop,
    scrollable,
    openFrom = 'end',
    width,
    height,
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

  // El diálogo solo declara `aria-labelledby` si hay de verdad un título con
  // ese id: un atributo colgado —sin header— o apuntando a un contenedor vacío
  // —un header que solo cierra— no nombra nada, y se anuncia igual que no
  // declarar nada.
  //
  // Se mira el DOM y no los hijos, porque el título puede estar en el header,
  // que se adjudica el id solo, o donde el consumidor lo ponga con ese id —el
  // cuerpo de un diálogo sin header—; y porque unos hijos que renderizan nada
  // dejarían un contenedor vacío que desde fuera parece un título.
  const [hasTitle, setHasTitle] = useState(false);
  const hasTitleRef = useRef(false);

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
      hasTitleRef.current = false;
      setHasTitle(false);
      return undefined;
    }
    const update = () => {
      const title = Array.from(dialog.querySelectorAll('[id]'))
        .find((element) => element.id === labelId);
      const titled = givesAccessibleName(title);
      hasTitleRef.current = titled;
      setHasTitle(titled);
    };
    update();
    const observer = new MutationObserver(update);
    observer.observe(dialog, {
      subtree: true,
      childList: true,
      characterData: true,
      attributes: true,
      // Nombrar no es solo poner texto: el título puede cambiar su propio
      // `aria-label`, o el `alt` de la imagen que lo compone.
      attributeFilter: ['id', 'aria-label', 'aria-labelledby', 'alt'],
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
    // El efecto de capa de arriba ya buscó el título, en este mismo commit,
    // así que la ref tiene la respuesta.
    if (!hasTitleRef.current) {
      warnUnnamedDialog('DOffcanvas', name);
    }
    return undefined;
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

  // Solo se suscribe a los cambios de breakpoint cuando llega un objeto
  // responsive, para no crear suscripciones de matchMedia innecesarias en el
  // caso habitual de valores string.
  const hasResponsiveProp = typeof openFrom === 'object'
    || typeof width === 'object'
    || typeof height === 'object';
  const { responsivePropValue } = useResponsiveProp(hasResponsiveProp);
  const resolvedOpenFrom = useMemo((): OffcanvasPositionToggleFrom => {
    if (typeof openFrom === 'string') return openFrom;
    return (responsivePropValue(openFrom) as OffcanvasPositionToggleFrom | undefined) ?? 'end';
  }, [responsivePropValue, openFrom]);
  const resolvedWidth = useMemo(() => {
    if (!width) return undefined;
    if (typeof width === 'string') return width;
    return responsivePropValue(width);
  }, [responsivePropValue, width]);
  const resolvedHeight = useMemo(() => {
    if (!height) return undefined;
    if (typeof height === 'string') return height;
    return responsivePropValue(height);
  }, [responsivePropValue, height]);

  return (
    <motion.div
      ref={dialogRef}
      className={classNames(
        'offcanvas portal show',
        {
          [`offcanvas-${resolvedOpenFrom}`]: resolvedOpenFrom,
        },
        className,
      )}
      style={{
        ...style,
        transition: 'none',
        ...(resolvedWidth && { [`--${PREFIX_BS}offcanvas-width`]: resolvedWidth }),
        ...(resolvedHeight && { [`--${PREFIX_BS}offcanvas-height`]: resolvedHeight }),
      }}
      id={name}
      tabIndex={-1}
      onKeyDown={handleKeyDown}
      role="dialog"
      aria-modal="true"
      aria-label={ariaLabel}
      aria-labelledby={labelledBy}
      aria-hidden="false"
      custom={resolvedOpenFrom}
      variants={variants}
      initial="hidden"
      animate="visible"
      exit="hidden"
      transition={{
        ...(transition ?? defaultTransition),
        delay: 0.15,
      }}
      {...staticBackdrop && ({
        [`data-${PREFIX_BS}backdrop`]: 'static',
        [`data-${PREFIX_BS}keyboard`]: 'false',
      })}
      {...scrollable && ({
        [`data-${PREFIX_BS}scroll`]: 'true',
        [`data-${PREFIX_BS}keyboard`]: 'false',
      })}
      {...dataAttributes}
    >
      <DOffcanvasLabelContext.Provider value={headerOwnsLabel ? labelId : undefined}>
        {children}
      </DOffcanvasLabelContext.Provider>
    </motion.div>
  );
}

export default Object.assign(DOffcanvas, {
  Header: DOffcanvasHeader,
  Body: DOffcanvasBody,
  Footer: DOffcanvasFooter,
});
