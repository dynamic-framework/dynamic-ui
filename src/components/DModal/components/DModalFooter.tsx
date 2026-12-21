import { PropsWithChildren } from 'react';
import classNames from 'classnames';

import type { BaseProps } from '../../interface';

type Props = BaseProps & PropsWithChildren;

export default function DModalFooter(
  {
    className,
    style,
    children,
  }: Props,
) {
  return (
    <>
      <div className="d-modal-separator" />
      <div
        className={classNames('modal-footer', className)}
        style={style}
      >
        {children}
      </div>
    </>
  );
}
