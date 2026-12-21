import { PropsWithChildren } from 'react';
import classNames from 'classnames';

import type { BaseProps } from '../../interface';

type Props = BaseProps & PropsWithChildren;

export default function DOffcanvasFooter(
  {
    children,
    className,
    style,
  }: Props,
) {
  return (
    <>
      <div className="d-offcanvas-separator" />
      <div
        className={classNames('d-offcanvas-footer', className)}
        style={style}
      >
        {children}
      </div>
    </>
  );
}
