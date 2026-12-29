import {
  type PropsWithChildren,
  useContext,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import classNames from 'classnames';
import DIcon from '../../DIcon';

import type { BaseProps, FamilyIconProps } from '../../interface';
import { useDContext } from '../../../contexts';
import hasLabelContent from '../../../utils/hasLabelContent';
import DOffcanvasLabelContext from './DOffcanvasLabelContext';

type Props =
& BaseProps
& FamilyIconProps
& PropsWithChildren<{
  showCloseButton?: boolean;
  icon?: string;
  iconMaterialStyle?: boolean;
  /**
   * @deprecated Use `iconMaterialStyle` instead. It will be removed in a future major version.
   */
  materialStyle?: boolean;
  onClose?: () => void;
}>;

export default function DOffcanvasHeader(
  {
    showCloseButton,
    onClose,
    children,
    className,
    style,
    iconFamilyClass,
    iconFamilyPrefix,
    icon: iconProp,
    iconMaterialStyle,
    materialStyle: materialStyleProp,
  }: Props,
) {
  const {
    icon: {
      familyClass,
      familyPrefix,
      materialStyle,
    },
    iconMap: {
      xLg,
    },
  } = useDContext();
  const icon = useMemo(() => iconProp || xLg, [iconProp, xLg]);

  // Un header sin título —el que solo trae el botón de cerrar— no se adjudica
  // el id: dejaría un contenedor vacío con el id del título, y el diálogo
  // acabaría apuntando su `aria-labelledby` a algo que no nombra nada.
  const labelId = useContext(DOffcanvasLabelContext);
  const hasTitle = hasLabelContent(children);

  // El contenedor de children toma el id del título salvo que el consumidor ya
  // lo haya puesto en un descendiente; así no hay ids duplicados. Lo toma ya en
  // el render, y no al montarse, para que DOffcanvas encuentre el título en el
  // DOM en el mismo commit; el efecto solo se lo quita si el id estaba abajo.
  // El observer cubre los títulos que añaden o quitan ese id por su cuenta.
  const titleRef = useRef<HTMLDivElement>(null);
  const [labelOnWrapper, setLabelOnWrapper] = useState(hasTitle);
  useLayoutEffect(() => {
    const title = titleRef.current;
    if (!labelId || !hasTitle || !title) {
      setLabelOnWrapper(false);
      return undefined;
    }
    const update = () => {
      const descendants = Array.from(title.querySelectorAll('[id]'));
      setLabelOnWrapper(!descendants.some((element) => element.id === labelId));
    };
    update();
    const observer = new MutationObserver(update);
    observer.observe(title, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ['id'],
    });
    return () => observer.disconnect();
  }, [labelId, hasTitle]);

  return (
    <>
      <div
        className={classNames('offcanvas-header', className)}
        style={style}
      >
        <div
          ref={titleRef}
          id={labelOnWrapper ? labelId : undefined}
        >
          {children}
        </div>
        {showCloseButton && (
          <button
            type="button"
            className="d-close"
            aria-label="Close"
            onClick={onClose}
          >
            <DIcon
              icon={icon}
              familyClass={iconFamilyClass ?? familyClass}
              familyPrefix={iconFamilyPrefix ?? familyPrefix}
              materialStyle={iconMaterialStyle ?? materialStyleProp ?? materialStyle}
            />
          </button>
        )}
      </div>
      <div className="d-offcanvas-separator" />
    </>
  );
}
