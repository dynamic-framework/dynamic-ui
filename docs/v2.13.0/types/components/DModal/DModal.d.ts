import { type Transition } from 'framer-motion';
import type { PropsWithChildren } from 'react';
import DModalHeader from './components/DModalHeader';
import DModalBody from './components/DModalBody';
import DModalFooter from './components/DModalFooter';
import type { BaseProps, ModalFullScreenFrom, ModalSize } from '../interface';
type Props = BaseProps & PropsWithChildren<{
    name: string;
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
declare function DModal({ name, className, style, staticBackdrop, scrollable, centered, fullScreen, fullScreenFrom, size, transition, children, dataAttributes, ariaLabel, ariaLabelledby, }: Props): import("react").JSX.Element;
declare const _default: typeof DModal & {
    Header: typeof DModalHeader;
    Body: typeof DModalBody;
    Footer: typeof DModalFooter;
};
export default _default;
