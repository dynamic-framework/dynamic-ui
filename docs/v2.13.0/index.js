'use strict';

var jsxRuntime = require('react/jsx-runtime');
var classNames = require('classnames');
var React = require('react');
var tslib = require('tslib');
var LucideIcons = require('lucide-react');
var reactIs = require('react-is');
var reactDom = require('react-dom');
var fileSelector = require('file-selector');
var reactSplide = require('@splidejs/react-splide');
var framerMotion = require('framer-motion');
var currency = require('currency.js');
var DatePicker = require('react-datepicker');
var dateFns = require('date-fns');
var Select = require('react-select');
var reactErrorBoundary = require('react-error-boundary');
var mask = require('@react-input/mask');
var reactInternationalPhone = require('react-international-phone');
var googleLibphonenumber = require('google-libphonenumber');
var ResponsivePagination = require('react-responsive-pagination');
var react = require('@floating-ui/react');
var reactHotToast = require('react-hot-toast');
var html2canvas = require('html2canvas');
var i18n = require('i18next');
var reactI18next = require('react-i18next');

function _interopNamespaceDefault(e) {
    var n = Object.create(null);
    if (e) {
        Object.keys(e).forEach(function (k) {
            if (k !== 'default') {
                var d = Object.getOwnPropertyDescriptor(e, k);
                Object.defineProperty(n, k, d.get ? d : {
                    enumerable: true,
                    get: function () { return e[k]; }
                });
            }
        });
    }
    n.default = e;
    return Object.freeze(n);
}

var LucideIcons__namespace = /*#__PURE__*/_interopNamespaceDefault(LucideIcons);

const PREFIX_BS = 'bs-';
/**
 * Default icon-font family configured by `DContextProvider`.
 *
 * `DIconBase` compares the family it receives against these values to tell an
 * unconfigured consumer apart from one that deliberately opted into an icon
 * font (Material Symbols, Bootstrap Icons). Only the former gets the
 * development warning for an unresolved icon name.
 */
const DEFAULT_ICON_FAMILY_CLASS = 'bi';
const DEFAULT_ICON_FAMILY_PREFIX = 'bi-';

/* eslint-disable no-lonely-if */
function useDisableBodyScrollEffect(disable) {
    React.useEffect(() => {
        let observer;
        let timer;
        const lock = () => {
            const { clientWidth } = document.documentElement;
            const { innerWidth } = window;
            const scrollbarWidth = clientWidth ? innerWidth - clientWidth : 0;
            document.body.style.overflow = 'hidden';
            document.body.style.paddingRight = `${Math.max(0, scrollbarWidth)}px`;
        };
        const unlock = () => {
            document.body.style.overflow = 'unset';
            document.body.style.paddingRight = '0px';
        };
        if (disable) {
            lock();
        }
        else {
            // Wait until all portal elements are removed (exit animations done)
            if (document.querySelector('.portal')) {
                observer = new MutationObserver(() => {
                    if (!document.querySelector('.portal')) {
                        unlock();
                        observer === null || observer === void 0 ? void 0 : observer.disconnect();
                    }
                });
                observer.observe(document.body, { childList: true, subtree: true });
                // Fallback in case observer misses changes
                timer = window.setTimeout(() => {
                    unlock();
                    observer === null || observer === void 0 ? void 0 : observer.disconnect();
                }, 300);
            }
            else {
                unlock();
            }
        }
        return () => {
            if (observer)
                observer.disconnect();
            if (timer)
                window.clearTimeout(timer);
        };
    }, [disable]);
}

/**
 * @internal
 * Creates a DOM `<div>` portal mount point and appends it to `document.body`.
 * This hook is used exclusively by `DPortalContextProvider` and is **not** part
 * of the public API. Use `useDPortalContext` instead.
 */
function usePortal(portalName) {
    const [hasPortal, setHasPortal] = React.useState(false);
    React.useEffect(() => {
        const previousPortal = document.querySelector(`#${portalName}`);
        if (previousPortal) {
            previousPortal.remove();
        }
        const portal = document.createElement('div');
        portal.id = portalName;
        portal.className = 'd-portal';
        document.body.appendChild(portal);
        setHasPortal(true);
    }, [portalName]);
    return { created: hasPortal };
}

/**
 * useStackState inspired from rooks
 * @see https://github.com/imbhargav5/rooks/blob/main/packages/rooks/src/hooks/useStackState.ts
 * @description Manages a stack with react hooks.
 * @param initialList Initial value of the list
 * @returns The list and controls to modify the stack
 * @see https://react-hooks.org/docs/useStackState
 */
function useStackState(initialList = []) {
    const [list, setList] = React.useState(initialList);
    const push = React.useCallback((item) => (setList((prevList) => [
        ...prevList,
        item,
    ])), []);
    const pop = React.useCallback(() => (setList((prevList) => (prevList.slice(0, prevList.length - 1)))), []);
    const peek = React.useCallback(() => list.at(-1), [list]);
    const clear = React.useCallback(() => setList([]), []);
    const isEmpty = React.useCallback(() => list.length === 0, [list.length]);
    const controls = React.useMemo(() => ({
        clear,
        isEmpty,
        length: list.length,
        peek,
        pop,
        push,
    }), [
        clear,
        isEmpty,
        list.length,
        peek,
        pop,
        push,
    ]);
    return [list, controls];
}

const CANDIDATES = 'a, button, input, textarea, select, details, [tabindex]';
/**
 * Indica si un elemento entra en la secuencia de Tab. Solo usa atributos y
 * getComputedStyle: jsdom no tiene layout, así que getClientRects u
 * offsetParent descartarían todo en los tests.
 */
function isKeyboardFocusable(element, container) {
    if (element.hasAttribute('disabled')
        || element.getAttribute('tabindex') === '-1'
        || (element instanceof HTMLInputElement && element.type === 'hidden')
        || element.closest('[hidden], [inert]')) {
        return false;
    }
    // visibility se hereda, así que basta el valor computado del propio
    // elemento; display: none no, y hay que recorrer los ancestros.
    if (getComputedStyle(element).visibility === 'hidden') {
        return false;
    }
    let node = element;
    while (node && node !== container) {
        if (getComputedStyle(node).display === 'none') {
            return false;
        }
        node = node.parentElement;
    }
    return true;
}
function getKeyboardFocusableElements(container) {
    if (!container) {
        return [];
    }
    return [...container.querySelectorAll(CANDIDATES)]
        .filter((element) => isKeyboardFocusable(element, container));
}

/**
 * Portal stack without animations. Default renderer until an overlay component
 * registers the animated `DPortalStack`.
 */
function DPortalStackStatic({ stack }) {
    return (jsxRuntime.jsx(jsxRuntime.Fragment, { children: stack.flatMap(({ Component, name, payload, }) => [
            jsxRuntime.jsx("div", { className: "backdrop show" }, `${name}-backdrop`),
            jsxRuntime.jsx(Component, { name: name, payload: payload }, name),
        ]) }));
}

/**
 * Renderer used by `DPortalContextProvider` to paint the portal stack.
 *
 * Starts as `DPortalStackStatic` (no `framer-motion`). `DModal` and `DOffcanvas`
 * register the animated `DPortalStack` when their module is evaluated, so
 * `framer-motion` only ends up in a bundle that imports one of them (the
 * confirm modal does, through `DModal`).
 */
let renderer = DPortalStackStatic;
const listeners = new Set();
function registerPortalStack(next) {
    if (renderer === next)
        return;
    renderer = next;
    listeners.forEach((listener) => listener());
}
function subscribePortalStack(listener) {
    listeners.add(listener);
    return () => {
        listeners.delete(listener);
    };
}
function getPortalStack() {
    return renderer;
}

const DPortalContext = React.createContext(undefined);
function DPortalContextProvider({ portalName, children, availablePortals, }) {
    const { created } = usePortal(portalName);
    const [stack, { push, pop }] = useStackState([]);
    /**
     * Who had the focus when each portal was opened, one entry per stack level.
     *
     * It is a ref and not state because nothing renders from it: it only has to
     * survive between opening and closing. Stacked portals each restore their
     * own trigger, so closing them in order walks the focus back out the same
     * way it came in.
     */
    const triggers = React.useRef([]);
    useDisableBodyScrollEffect(Boolean(stack.length));
    // The animated stack (framer-motion) is registered by the overlay components
    // when they are imported; until then the static renderer is used.
    const PortalStack = React.useSyncExternalStore(subscribePortalStack, getPortalStack, getPortalStack);
    // Open portals keep rendering even if `availablePortals` is emptied meanwhile:
    // otherwise the entry stays in the stack, invisible, with the body scroll
    // locked and no backdrop or Escape to close it.
    const hasPortals = Object.keys(availablePortals !== null && availablePortals !== void 0 ? availablePortals : {}).length > 0 || stack.length > 0;
    const openPortal = React.useCallback(
    // eslint-disable-next-line prefer-arrow-callback
    function openPortalImpl(name, payload) {
        var _a;
        if (!availablePortals) {
            throw new Error('openPortal was called but DContextProvider has no availablePortals configured. '
                + 'Pass an availablePortals map to DContextProvider.');
        }
        const Component = availablePortals[name];
        if (!Component) {
            throw new Error(`No component registered for portal "${String(name)}". `
                + `Ensure "${String(name)}" has an entry in the availablePortals map on DContextProvider.`);
        }
        // The element that opened the portal, kept so that closing can give the
        // focus back to it. Without this the blur below left the focus on
        // `<body>`, and whoever was navigating with a keyboard or a screen
        // reader came back to the top of the page.
        triggers.current.push(document.activeElement);
        // K is a specific member of keyof T & string so the object satisfies
        // InternalStackItem<T>, but TS can't verify generic-over-union assignability.
        push({ name, Component, payload });
        (_a = document.activeElement) === null || _a === void 0 ? void 0 : _a.blur();
    }, [availablePortals, push]);
    const closePortal = React.useCallback(() => {
        // pop() is safe on empty stacks, so close remains idempotent. The
        // trigger stack is popped alongside it and stays in step: both are empty
        // at the same time, so an extra close is a no-op here too.
        const trigger = triggers.current.pop();
        pop();
        // Only if it is still in the document: the portal may have been opened
        // from something that is no longer there, and focusing a detached
        // element silently moves the focus to `<body>`.
        if (trigger === null || trigger === void 0 ? void 0 : trigger.isConnected) {
            trigger.focus();
        }
    }, [pop]);
    const publicStack = React.useMemo(() => stack.map(({ name, payload }) => ({ name, payload })), [stack]);
    const value = React.useMemo(() => ({
        stack: publicStack,
        openPortal,
        closePortal,
    }), [publicStack, openPortal, closePortal]);
    const handleClose = React.useCallback((target) => {
        if (!(target instanceof HTMLDivElement)) {
            return;
        }
        if (target.classList.contains('portal') && !('bsBackdrop' in target.dataset)) {
            closePortal();
            return;
        }
        if (target.classList.contains('backdrop')) {
            const lastPortal = target.nextElementSibling;
            if (lastPortal && lastPortal.classList.contains('portal') && !('bsBackdrop' in lastPortal.dataset)) {
                closePortal();
            }
        }
    }, [closePortal]);
    React.useEffect(() => {
        const keyEvent = (event) => {
            const lastPortal = document.querySelector(`#${portalName} > div > div:last-child`);
            if (event.key === 'Escape') {
                if (lastPortal) {
                    handleClose(lastPortal);
                    return;
                }
            }
            if (event.key === 'Tab') {
                const focusableElements = getKeyboardFocusableElements(lastPortal);
                if (focusableElements.length === 0)
                    return;
                const firstElement = focusableElements[0];
                const lastElement = focusableElements[focusableElements.length - 1];
                if (event.shiftKey && document.activeElement === firstElement) {
                    event.preventDefault();
                    lastElement.focus();
                }
                else if (!event.shiftKey && document.activeElement === lastElement) {
                    event.preventDefault();
                    firstElement.focus();
                }
            }
        };
        if (stack.length !== 0) {
            window.addEventListener('keydown', keyEvent);
        }
        return () => {
            window.removeEventListener('keydown', keyEvent);
        };
    }, [handleClose, portalName, stack.length]);
    return (jsxRuntime.jsxs(DPortalContext.Provider, { value: value, children: [children, created && hasPortals && reactDom.createPortal(
            // eslint-disable-next-line max-len
            // eslint-disable-next-line jsx-a11y/no-static-element-interactions
            jsxRuntime.jsx("div", { onClick: ({ target }) => handleClose(target), onKeyDown: () => { }, children: jsxRuntime.jsx(PortalStack, { stack: stack }) }), document.getElementById(portalName))] }));
}
/**
 * Hook to open/close registered portals (modals, offcanvas, etc.).
 *
 * **Prerequisite**: must be called inside a `DContextProvider` configured with
 * `portalName` and `availablePortals`. `DContextProvider` mounts
 * `DPortalContextProvider` internally — consumers never use
 * `DPortalContextProvider` directly.
 *
 * @template T - Map of portal name → payload shape (e.g. `ModalPayloads`).
 *   Typing this generic gives you autocomplete on `openPortal` arguments.
 * @returns `{ openPortal, closePortal, stack }` from the nearest portal context.
 * @throws If called outside of `DContextProvider` / `DPortalContextProvider`.
 *
 * @requires DContextProvider
 *
 * @example
 * ```tsx
 * const { openPortal, closePortal } = useDPortalContext<ModalPayloads>();
 * openPortal('confirm', { message: 'Are you sure?' });
 * ```
 */
function useDPortalContext() {
    const context = React.useContext(DPortalContext);
    if (context === undefined) {
        throw new Error('useDPortalContext was used outside of DPortalContextProvider');
    }
    return context;
}

function createConfirmModalStore() {
    const listeners = new Set();
    let entries = [];
    function notify() {
        listeners.forEach((listener) => listener([...entries]));
    }
    const store = {
        subscribe(listener) {
            listeners.add(listener);
            listener([...entries]);
            return () => {
                listeners.delete(listener);
            };
        },
        push(entry) {
            entries = [...entries, entry];
            notify();
        },
        remove(id) {
            entries = entries.filter((e) => e.id !== id);
            notify();
        },
    };
    return store;
}
const ConfirmModalStoreContext = React.createContext(null);
function useConfirmModalStore() {
    const store = React.useContext(ConfirmModalStoreContext);
    if (!store) {
        throw new Error('useConfirmModal must be used within a <DContextProvider>.');
    }
    return store;
}

function getCssVariable(variable) {
    const computedStyle = getComputedStyle(document.documentElement);
    return computedStyle.getPropertyValue(variable).trim();
}

const DEFAULT_STATE = {
    language: 'en',
    currency: {
        symbol: '$',
        precision: 2,
        separator: ',',
        decimal: '.',
    },
    icon: {
        familyClass: DEFAULT_ICON_FAMILY_CLASS,
        familyPrefix: DEFAULT_ICON_FAMILY_PREFIX,
        materialStyle: false,
    },
    iconRegistry: undefined,
    iconMap: {
        x: 'X',
        xLg: 'X',
        chevronUp: 'ChevronUp',
        chevronDown: 'ChevronDown',
        chevronLeft: 'ChevronLeft',
        chevronRight: 'ChevronRight',
        upload: 'Upload',
        calendar: 'Calendar',
        check: 'Check',
        alert: {
            warning: 'AlertCircle',
            danger: 'AlertTriangle',
            success: 'CheckCircle',
            info: 'Info',
        },
        input: {
            search: 'Search',
            show: 'Eye',
            hide: 'EyeOff',
            increase: 'Plus',
            decrease: 'Minus',
        },
    },
    breakpoints: {
        xs: '',
        sm: '',
        md: '',
        lg: '',
        xl: '',
        xxl: '',
    },
    setContext: () => { },
};
const DContext = React.createContext(DEFAULT_STATE);
/**
 * Root context provider for Dynamic UI. Wrap your application with this
 * component to configure icons, currency, language, and portal settings
 * for all descendant Dynamic UI components.
 *
 * To enable confirmation modals you must also mount `DConfirmModalContainer`
 * somewhere inside this provider (typically right before the closing tag of
 * your root layout), similar to how `DToastContainer` works:
 *
 * ```tsx
 * // Default: portalName="d-portal"
 * <DContextProvider>
 *   <App />
 *   <DConfirmModalContainer nodeId="d-portal" />
 * </DContextProvider>
 * ```
 *
 * If you customize `portalName`, match it in `DConfirmModalContainer.nodeId`:
 *
 * ```tsx
 * // Custom portalName
 * <DContextProvider portalName="my-custom-portal">
 *   <App />
 *   <DConfirmModalContainer nodeId="my-custom-portal" />
 * </DContextProvider>
 * ```
 *
 * @template T - Map of portal name → payload shape (e.g. `{ modal: { title: string } }`).
 *   Pass it once at the top level: `<DContextProvider<MyPortals> ...>`.
 */
function DContextProvider({ language = DEFAULT_STATE.language, currency = DEFAULT_STATE.currency, icon = DEFAULT_STATE.icon, iconRegistry = DEFAULT_STATE.iconRegistry, iconMap = DEFAULT_STATE.iconMap, portalName = 'd-portal', availablePortals, children, }) {
    const [internalContext, setInternalContext,] = React.useState({
        language,
        currency,
        icon,
        iconRegistry,
        iconMap,
        breakpoints: DEFAULT_STATE.breakpoints,
    });
    const setContext = React.useCallback((newValue) => (setInternalContext((prevInternalContext) => (Object.assign(Object.assign({}, prevInternalContext), newValue)))), []);
    React.useLayoutEffect(() => {
        setContext({
            breakpoints: {
                xs: getCssVariable(`--${PREFIX_BS}breakpoint-xs`),
                sm: getCssVariable(`--${PREFIX_BS}breakpoint-sm`),
                md: getCssVariable(`--${PREFIX_BS}breakpoint-md`),
                lg: getCssVariable(`--${PREFIX_BS}breakpoint-lg`),
                xl: getCssVariable(`--${PREFIX_BS}breakpoint-xl`),
                xxl: getCssVariable(`--${PREFIX_BS}breakpoint-xxl`),
            },
        });
    }, [setContext]);
    const value = React.useMemo(() => (Object.assign(Object.assign({}, internalContext), { setContext })), [internalContext, setContext]);
    const confirmStore = React.useMemo(() => createConfirmModalStore(), []);
    return (jsxRuntime.jsx(ConfirmModalStoreContext.Provider, { value: confirmStore, children: jsxRuntime.jsx(DContext.Provider, { value: value, children: jsxRuntime.jsx(DPortalContextProvider, { portalName: portalName, availablePortals: availablePortals, children: children }) }) }));
}
/**
 * Returns the Dynamic UI context value set by `DContextProvider`.
 * Falls back to the library's built-in defaults when no `DContextProvider`
 * is present in the tree — wrap your application with `DContextProvider`
 * to customise icons, currency, language, and portal settings.
 */
function useDContext() {
    return React.useContext(DContext);
}

/**
 * Resolves a string icon name against the registry supplied through
 * `DContextProvider`'s `iconRegistry` prop.
 *
 * This is the single implementation shared by `DIcon` and `DIconBase`, so both
 * public entry points — and every Dynamic UI component that renders an icon
 * through them — resolve names identically.
 *
 * A non-string `icon` is returned untouched: a component passed directly needs
 * no lookup. A name missing from the registry is also returned untouched, so
 * the caller can fall through to lucide-react and then to the icon-font family.
 */
function resolveIconFromRegistry(icon, iconRegistry) {
    if (typeof icon !== 'string')
        return icon;
    return (iconRegistry === null || iconRegistry === void 0 ? void 0 : iconRegistry[icon]) || icon;
}

/**
 * Names already reported, so a name repeated across renders or across many
 * instances only warns once per page load.
 */
const warnedIconNames = new Set();
/**
 * True when the icon-font family is the one `DContextProvider` defaults to.
 *
 * The warning is limited to that case so a consumer who configured a different
 * font — Material Symbols, for instance — is not told about names that font
 * resolves perfectly well.
 *
 * It cannot tell "never configured a font" apart from "configured exactly the
 * defaults", and those defaults are also the standard Bootstrap Icons setup, so
 * a consumer who deliberately uses Bootstrap Icons is warned too. The message
 * says so; silencing that case would need a new context flag, which is beyond
 * what this helper should decide.
 */
function isDefaultIconFamily(familyClass, familyPrefix) {
    return familyClass === DEFAULT_ICON_FAMILY_CLASS
        && familyPrefix === DEFAULT_ICON_FAMILY_PREFIX;
}
/**
 * Warns, once per name and only outside production builds, that an icon name
 * resolved to neither the registry nor lucide-react and is falling back to the
 * default icon font, which this package no longer ships.
 *
 * Whether that fallback renders depends on the host app: if it loads the font
 * itself the `<i>` shows the glyph, and if it does not, nothing appears. The
 * message states both possibilities instead of assuming the second.
 *
 * The `process.env.NODE_ENV` guard is what bundlers constant-fold, so the whole
 * call — and this module — drops out of a consumer's production bundle.
 */
function warnUnknownIcon(name, familyClass, familyPrefix) {
    if (!isDefaultIconFamily(familyClass, familyPrefix))
        return;
    if (warnedIconNames.has(name))
        return;
    warnedIconNames.add(name);
    const fallbackClass = `${DEFAULT_ICON_FAMILY_CLASS} ${DEFAULT_ICON_FAMILY_PREFIX}${name}`;
    // eslint-disable-next-line no-console
    console.warn(`[Dynamic UI] Icon "${name}" is not in the icon registry and is not a `
        + 'lucide-react export, so it falls back to the default icon font: '
        + `<i class="${fallbackClass}">. That renders only if your app loads that `
        + 'font, which this package stopped shipping in v2.0.0. '
        + 'If the icon is missing, pass a PascalCase lucide-react name such as '
        + '"Home", or register the component with '
        + '<DContextProvider iconRegistry={{ MyIcon }}>. '
        + `If you use the "${DEFAULT_ICON_FAMILY_CLASS}" font on purpose, this is a `
        + 'false positive: the warning fires whenever the configured family equals '
        + 'the package default, which is also the standard Bootstrap Icons setup. '
        + 'It never appears in production builds.');
}

function subscribeToMediaQuery(query, callback) {
    const mediaQueryList = window.matchMedia(query);
    mediaQueryList.addEventListener('change', callback);
    return () => {
        mediaQueryList.removeEventListener('change', callback);
    };
}
function checkMediaQuery(query) {
    return window.matchMedia(query).matches;
}

function useMediaQuery(mediaQuery, useListener = false) {
    /* eslint-disable-next-line @typescript-eslint/no-unused-vars */
    const noop = (_) => () => { };
    return React.useSyncExternalStore(useListener ? (cb) => subscribeToMediaQuery(mediaQuery, cb) : noop, () => (mediaQuery ? checkMediaQuery(mediaQuery) : true), () => false);
}

const BREAKPOINTS = ['xs', 'sm', 'md', 'lg', 'xl', 'xxl'];
// Breakpoints read from the CSS on first use and shared by every component
// that resolves responsive props: one computed-style read for the page,
// instead of one per breakpoint per render. `dynamic-ui.css` has to be loaded
// before rendering; if it isn't, the empty result is kept too, so a
// misconfigured tree doesn't pay the read on every render (responsive props
// then keep their default value and useResponsiveProp warns in development).
let cssBreakpoints = null;
function readCssBreakpoint(breakpoint) {
    if (cssBreakpoints)
        return cssBreakpoints[breakpoint];
    if (typeof document === 'undefined')
        return '';
    const style = getComputedStyle(document.documentElement);
    const read = Object.fromEntries(BREAKPOINTS.map((name) => [
        name,
        style.getPropertyValue(`--${PREFIX_BS}breakpoint-${name}`).trim(),
    ]));
    cssBreakpoints = read;
    return read[breakpoint];
}
/**
 * Pixel value of a breakpoint. `DContextProvider` reads them from the CSS and
 * shares them through the context; outside of it (a tree without the
 * provider, or its first render) they are read from the same CSS variables
 * here, so responsive props resolve either way.
 */
function useBreakpointValue(breakpoint) {
    const { breakpoints } = useDContext();
    const fromContext = breakpoints[breakpoint];
    return React.useMemo(() => fromContext || readCssBreakpoint(breakpoint), [fromContext, breakpoint]);
}
function useMediaBreakpointUp(breakpoint, useListener = false) {
    const value = useBreakpointValue(breakpoint);
    // Without a breakpoint the query can't match; `not all` keeps it false
    // instead of an invalid `(min-width: )`.
    const mediaQuery = value ? `(min-width: ${value})` : 'not all';
    return useMediaQuery(mediaQuery, useListener);
}
function useMediaBreakpointUpXs(useListener = false) {
    return useMediaBreakpointUp('xs', useListener);
}
function useMediaBreakpointUpSm(useListener = false) {
    return useMediaBreakpointUp('sm', useListener);
}
function useMediaBreakpointUpMd(useListener = false) {
    return useMediaBreakpointUp('md', useListener);
}
function useMediaBreakpointUpLg(useListener = false) {
    return useMediaBreakpointUp('lg', useListener);
}
function useMediaBreakpointUpXl(useListener = false) {
    return useMediaBreakpointUp('xl', useListener);
}
function useMediaBreakpointUpXxl(useListener = false) {
    return useMediaBreakpointUp('xxl', useListener);
}

let warnedMissingBreakpoints = false;
/**
 * React hook to resolve a responsive property value based on the current viewport breakpoint.
 *
 * Given a `ResponsiveProp` object, this hook returns the value for the highest matching breakpoint.
 * If multiple breakpoints match, the value for the largest (highest) breakpoint is used.
 * If no breakpoints match, `undefined` is returned.
 *
 * @param useListener - Whether to listen for breakpoint changes (default: false).
 * @returns An object with a `responsivePropValue` function that takes a
 * `ResponsiveProp` and returns the resolved value.
 *
 * Usage example:
 * ```ts
 * const { responsivePropValue } = useResponsiveProp();
 * const value = responsivePropValue({ xs: "A", md: "B", xl: "C" });
 * // value will be "C" if xl breakpoint is active, "B" if md is active, etc.
 * ```
 */
function useResponsiveProp(useListener = false) {
    const bpXsUp = useMediaBreakpointUpXs(useListener);
    const bpSmUp = useMediaBreakpointUpSm(useListener);
    const bpMdUp = useMediaBreakpointUpMd(useListener);
    const bpLgUp = useMediaBreakpointUpLg(useListener);
    const bpXlUp = useMediaBreakpointUpXl(useListener);
    const bpXxlUp = useMediaBreakpointUpXxl(useListener);
    // `xs` is `0` and can't tell a missing variable apart, so `sm` is checked.
    const hasBreakpoints = !!useBreakpointValue('sm');
    const responsivePropValue = React.useCallback((prop) => {
        if (process.env.NODE_ENV !== 'production' && !hasBreakpoints && !warnedMissingBreakpoints) {
            warnedMissingBreakpoints = true;
            // eslint-disable-next-line no-console
            console.warn(`[Dynamic UI] The --${PREFIX_BS}breakpoint-* CSS variables are not available, so a `
                + 'responsive prop (an object by breakpoint) falls back to its default value. Load '
                + 'dynamic-ui.css before rendering. It never appears in production builds.');
        }
        // Pick the highest matched breakpoint value that is defined in prop
        if (prop.xxl !== undefined && bpXxlUp)
            return prop.xxl;
        if (prop.xl !== undefined && bpXlUp)
            return prop.xl;
        if (prop.lg !== undefined && bpLgUp)
            return prop.lg;
        if (prop.md !== undefined && bpMdUp)
            return prop.md;
        if (prop.sm !== undefined && bpSmUp)
            return prop.sm;
        if (prop.xs !== undefined && bpXsUp)
            return prop.xs;
        // Fallback: return undefined if no breakpoint matches
        return undefined;
    }, [bpSmUp, bpMdUp, bpLgUp, bpXlUp, bpXxlUp, bpXsUp, hasBreakpoints]);
    return { responsivePropValue };
}

function isIconComponent(value) {
    return typeof value !== 'string' && reactIs.isValidElementType(value);
}
/**
 * Renders an icon, resolving the `icon` prop in this order:
 *
 * 1. **Icon registry** — a string name found in `DContextProvider`'s
 *    `iconRegistry` renders the component registered under it. A component
 *    passed directly skips this step and renders as-is.
 * 2. **lucide-react** — a PascalCase name exported by lucide-react renders that
 *    icon. When `materialStyle` is on, this step is skipped and the name is
 *    emitted as the text content of the icon-font element instead.
 * 3. **Icon-font family** — anything left over renders as
 *    `<i class="{familyClass} {familyPrefix}{name}">`, the legacy path for
 *    Material Symbols and Bootstrap Icons. Outside production builds, a name
 *    that reaches this step while the family is still the package default logs
 *    a one-time warning.
 *
 * A name that resolves nowhere and has no family configured renders `?`.
 *
 * Every path is hidden from the accessibility tree by default (`aria-hidden`),
 * since icons are overwhelmingly decorative. See `ariaHidden` / `ariaLabel` to
 * override that for an icon that carries meaning on its own.
 */
function DIconBase({ icon: iconProp, color, style, className, size, useListenerSize = false, hasCircle = false, materialStyle = false, familyClass, familyPrefix, strokeWidth = 2, ariaHidden, ariaLabel, dataAttributes, }) {
    const { iconRegistry } = useDContext();
    // The registry wins over every other source, including Material icons.
    const icon = resolveIconFromRegistry(iconProp, iconRegistry);
    // If materialStyle is true, use Material Design icons (legacy)
    const isStringIcon = typeof icon === 'string';
    const useMaterialIcons = materialStyle && isStringIcon;
    // Get Lucide icon component
    const LucideIcon = React.useMemo(() => {
        if (!isStringIcon || useMaterialIcons)
            return null;
        // Try to find the icon in Lucide (expects PascalCase)
        const icons = LucideIcons__namespace;
        return icons[icon] || null;
    }, [icon, isStringIcon, useMaterialIcons]);
    const { responsivePropValue } = useResponsiveProp(useListenerSize);
    const resolvedSize = React.useMemo(() => {
        if (!size)
            return undefined;
        if (typeof size === 'string')
            return size;
        return responsivePropValue(size);
    }, [responsivePropValue, size]);
    const generateStyleVariables = React.useMemo(() => (Object.assign(Object.assign(Object.assign({}, resolvedSize && { [`--${PREFIX_BS}icon-component-size`]: resolvedSize }), hasCircle && { [`--${PREFIX_BS}icon-component-padding`]: `calc(var(--${PREFIX_BS}icon-component-size, 24px) * 0.4)` }), style)), [resolvedSize, hasCircle, style]);
    const generateClasses = React.useMemo(() => (Object.assign(Object.assign(Object.assign({ 'd-icon': true }, className && { [className]: true }), { 'd-icon-has-circle': hasCircle }), color && { [`d-icon-color-${color}`]: true })), [className, hasCircle, color]);
    /**
     * Decorative by default. `ariaHidden` and `ariaLabel` are not symmetric:
     * hiding is absolute, so `ariaHidden` wins over a name, but `ariaHidden={false}`
     * and `ariaLabel` agree — both expose the icon — and the name is honoured.
     */
    const accessibilityProps = React.useMemo(() => {
        // Hiding is absolute: it wins over a name.
        if (ariaHidden === true)
            return { 'aria-hidden': true };
        // A name exposes the icon, which is also what `ariaHidden={false}` asks for.
        if (ariaLabel)
            return { role: 'img', 'aria-label': ariaLabel };
        // Exposed with no name: an explicit opt-out of the default, warned about below.
        if (ariaHidden === false)
            return {};
        return { 'aria-hidden': true };
    }, [ariaHidden, ariaLabel]);
    /**
     * `dataAttributes` is typed to `data-*`, but casting through it was the only
     * way to reach the DOM before `ariaHidden` existed, so it still wins over the
     * computed values — and therefore decides the effective state below.
     */
    const domAttributes = React.useMemo(() => (Object.assign(Object.assign({}, accessibilityProps), dataAttributes)), [accessibilityProps, dataAttributes]);
    /**
     * lucide-react hides its own `<svg>` unless it receives an a11y prop, and a
     * registry component may do the same, which would keep the graphic out of the
     * tree even when this wrapper is not hidden. Only matters when the icon is
     * exposed without a name: under `role="img"` the wrapper is a leaf, so a
     * hidden child changes nothing.
     *
     * A registry component that hardcodes `aria-hidden` on its own `<svg>` instead
     * of spreading props still wins — nothing here can reach inside it.
     */
    const isExposedWithoutName = React.useMemo(() => {
        const attributes = domAttributes;
        const hidden = attributes['aria-hidden'];
        return hidden !== true && hidden !== 'true' && !attributes.role;
    }, [domAttributes]);
    /**
     * Diagnostics read the effective state, so a `dataAttributes` override that
     * hides the icon after all is not reported as exposing it. Memoised like the
     * values above, so re-rendering with the same props does not repeat them.
     */
    React.useMemo(() => {
        if (process.env.NODE_ENV === 'production')
            return;
        if (ariaHidden === true && ariaLabel) {
            // eslint-disable-next-line no-console
            console.warn(`DIcon: ariaLabel "${ariaLabel}" is ignored because ariaHidden is true. Drop ariaHidden to expose the name.`);
        }
        if (ariaHidden === false && isExposedWithoutName) {
            // eslint-disable-next-line no-console
            console.warn('DIcon: ariaHidden={false} without an ariaLabel exposes an unnamed graphic to assistive technology. Pass ariaLabel to name it.');
        }
    }, [ariaHidden, ariaLabel, isExposedWithoutName]);
    const iconSize = React.useMemo(() => {
        if (resolvedSize) {
            const numSize = parseInt(resolvedSize, 10);
            return !Number.isNaN(numSize) ? numSize : resolvedSize;
        }
        return undefined;
    }, [resolvedSize]);
    // Render Material Design icon (legacy support)
    if (useMaterialIcons) {
        return (jsxRuntime.jsx("i", Object.assign({ className: classNames(generateClasses, familyClass), style: generateStyleVariables }, domAttributes, { children: isStringIcon ? icon : null })));
    }
    if (isIconComponent(icon)) {
        return (jsxRuntime.jsx("span", Object.assign({ className: classNames(generateClasses), style: generateStyleVariables }, domAttributes, { children: React.createElement(icon, Object.assign({ width: resolvedSize || 24, height: resolvedSize || 24, strokeWidth }, isExposedWithoutName && { 'aria-hidden': false })) })));
    }
    // Render Lucide icon
    if (!LucideIcon) {
        if (typeof icon === 'string' && familyClass && familyPrefix) {
            if (process.env.NODE_ENV !== 'production') {
                warnUnknownIcon(icon, familyClass, familyPrefix);
            }
            return (jsxRuntime.jsx("i", Object.assign({ className: classNames(generateClasses, familyClass, `${familyPrefix}${icon}`), style: generateStyleVariables }, domAttributes)));
        }
        // eslint-disable-next-line no-console
        console.warn(`Icon "${String(icon)}" not found in Lucide. Make sure to use PascalCase names (e.g., "Home", "User", "Settings")`);
        return (jsxRuntime.jsx("span", Object.assign({ className: classNames(generateClasses), style: generateStyleVariables }, domAttributes, { children: "?" })));
    }
    return (jsxRuntime.jsx("span", Object.assign({ className: classNames(generateClasses), style: generateStyleVariables }, domAttributes, { children: jsxRuntime.jsx(LucideIcon, Object.assign({ size: iconSize || 24, strokeWidth: strokeWidth }, isExposedWithoutName && { 'aria-hidden': false })) })));
}

/**
 * Thin wrapper over `DIconBase` that fills the icon-font configuration
 * (`familyClass`, `familyPrefix`, `materialStyle`) from `DContextProvider`
 * whenever the caller does not pass it explicitly.
 *
 * Name resolution itself — registry, then lucide-react, then the icon-font
 * family — lives in `DIconBase`, so both components behave identically.
 */
function DIcon(_a) {
    var { icon, familyClass: propFamilyClass, familyPrefix: propFamilyPrefix, materialStyle: propMaterialStyle } = _a, props = tslib.__rest(_a, ["icon", "familyClass", "familyPrefix", "materialStyle"]);
    const { icon: { familyClass, familyPrefix, materialStyle, }, } = useDContext();
    return (jsxRuntime.jsx(DIconBase, Object.assign({ icon: icon, familyClass: propFamilyClass !== null && propFamilyClass !== void 0 ? propFamilyClass : familyClass, familyPrefix: propFamilyPrefix !== null && propFamilyPrefix !== void 0 ? propFamilyPrefix : familyPrefix, materialStyle: propMaterialStyle !== null && propMaterialStyle !== void 0 ? propMaterialStyle : materialStyle }, props)));
}

function DAlert({ color = 'success', role = 'alert', icon: iconProp, showIcon = true, iconFamilyClass, iconFamilyPrefix, iconMaterialStyle, iconClose: iconCloseProp, iconCloseFamilyClass, iconCloseFamilyPrefix, iconCloseMaterialStyle, showClose, closeAriaLabel = 'Close', onClose, children, id, className, style, dataAttributes, }) {
    const { icon: { materialStyle, familyClass, familyPrefix, }, iconMap: { alert, xLg, }, } = useDContext();
    const icon = React.useMemo(() => iconProp || alert[color], [alert, iconProp, color]);
    const iconClose = React.useMemo(() => (iconCloseProp || xLg), [iconCloseProp, xLg]);
    const generateClasses = React.useMemo(() => (Object.assign({ alert: true, [`alert-${color}`]: true, 'fade show': !!showClose }, className && { [className]: true })), [color, showClose, className]);
    return (jsxRuntime.jsxs("div", Object.assign({ className: classNames(generateClasses), style: style }, role !== 'none' && { role }, { id: id }, dataAttributes, { children: [showIcon && icon && (jsxRuntime.jsx(DIcon, { className: "alert-icon", icon: icon, familyClass: iconFamilyClass !== null && iconFamilyClass !== void 0 ? iconFamilyClass : familyClass, familyPrefix: iconFamilyPrefix !== null && iconFamilyPrefix !== void 0 ? iconFamilyPrefix : familyPrefix, materialStyle: iconMaterialStyle !== null && iconMaterialStyle !== void 0 ? iconMaterialStyle : materialStyle })), jsxRuntime.jsx("div", { className: "alert-text", children: children }), showClose && (jsxRuntime.jsx("button", { type: "button", className: "d-close", "aria-label": closeAriaLabel, onClick: onClose, children: jsxRuntime.jsx(DIcon, { icon: iconClose, familyClass: iconCloseFamilyClass !== null && iconCloseFamilyClass !== void 0 ? iconCloseFamilyClass : familyClass, familyPrefix: iconCloseFamilyPrefix !== null && iconCloseFamilyPrefix !== void 0 ? iconCloseFamilyPrefix : familyPrefix, materialStyle: iconCloseMaterialStyle !== null && iconCloseMaterialStyle !== void 0 ? iconCloseMaterialStyle : materialStyle }) }))] })));
}

function DAvatar({ id, size, image, name: nameProp, useNameAsInitials = false, className, style, dataAttributes, }) {
    const generateClasses = React.useMemo(() => ({
        'd-avatar': true,
        [`d-avatar-${size}`]: !!size,
    }), [size]);
    const name = React.useMemo(() => {
        if (!nameProp) {
            return undefined;
        }
        if (useNameAsInitials) {
            return nameProp;
        }
        return nameProp.split(/\s+/).map((word) => word.charAt(0)).join('').toUpperCase();
    }, [nameProp, useNameAsInitials]);
    return (jsxRuntime.jsxs("div", Object.assign({ className: classNames(generateClasses, className), style: style, id: id }, dataAttributes, { children: [image && jsxRuntime.jsx("img", { src: image, alt: nameProp, className: "d-avatar-img" }), (name && !image) && jsxRuntime.jsx("span", { className: "d-avatar-name", children: name })] })));
}

function DBadge(props) {
    const { text, soft = false, color = 'primary', id, rounded, className, size, style, iconStart, iconEnd, iconMaterialStyle, iconFamilyClass, iconFamilyPrefix, dataAttributes, } = props;
    const { icon: { familyClass, familyPrefix, materialStyle, }, } = useDContext();
    // Responsive size resolution using useResponsiveProp
    const { responsivePropValue } = useResponsiveProp(true);
    const resolvedSize = React.useMemo(() => {
        if (!size)
            return undefined;
        if (typeof size === 'string')
            return size;
        return responsivePropValue(size);
    }, [responsivePropValue, size]);
    const generateClasses = React.useMemo(() => ({
        badge: true,
        [`badge-${color}`]: !!color && !soft,
        [`badge-soft-${color}`]: !!color && soft,
        'rounded-pill': !!rounded,
        [`badge-${resolvedSize}`]: !!resolvedSize,
    }), [rounded, soft, color, resolvedSize]);
    return (jsxRuntime.jsxs("span", Object.assign({ className: classNames(generateClasses, className), style: style }, id && { id }, dataAttributes, { children: [iconStart && (jsxRuntime.jsx(DIcon, { icon: iconStart, familyClass: iconFamilyClass !== null && iconFamilyClass !== void 0 ? iconFamilyClass : familyClass, familyPrefix: iconFamilyPrefix !== null && iconFamilyPrefix !== void 0 ? iconFamilyPrefix : familyPrefix, materialStyle: iconMaterialStyle !== null && iconMaterialStyle !== void 0 ? iconMaterialStyle : materialStyle })), jsxRuntime.jsx("span", { children: text }), iconEnd && (jsxRuntime.jsx(DIcon, { icon: iconEnd, familyClass: iconFamilyClass !== null && iconFamilyClass !== void 0 ? iconFamilyClass : familyClass, familyPrefix: iconFamilyPrefix !== null && iconFamilyPrefix !== void 0 ? iconFamilyPrefix : familyPrefix, materialStyle: iconMaterialStyle !== null && iconMaterialStyle !== void 0 ? iconMaterialStyle : materialStyle }))] })));
}

function DBox({ className, style, children, dataAttributes, }) {
    return (jsxRuntime.jsx("div", Object.assign({ style: style, className: classNames('d-box', className) }, dataAttributes, { children: children })));
}

/* eslint-disable */
/**
 * This file is originally from `@primer/react`
 * The original source for this lived in the URL below.
 *
 * @see https://github.com/primer/react/blob/216d2a9f57b8acb0701ab4e04a23e057fc325c90/src/hooks/useProvidedRefOrCreate.ts
 */
/**
 * There are some situations where we only want to create a new ref if one is not provided to a component
 * or hook as a prop. However, due to the `rules-of-hooks`, we cannot conditionally make a call to `React.useRef`
 * only in the situations where the ref is not provided as a prop.
 * This hook aims to encapsulate that logic, so the consumer doesn't need to be concerned with violating `rules-of-hooks`.
 * @param providedRef The ref to use - if undefined, will use the ref from a call to React.useRef
 * @type TRef The type of the RefObject which should be created.
 */
function useProvidedRefOrCreate(providedRef) {
    const createdRef = React.useRef(null);
    return providedRef !== null && providedRef !== void 0 ? providedRef : createdRef;
}

/**
 * Descendants the browser already exempts from a label's click forwarding.
 *
 * Per the HTML spec a label does nothing for events targeted at its interactive
 * content descendants, so these need — and must get — no help from us: calling
 * `preventDefault` on a click targeting a link, or on an image map area, would
 * cancel the navigation it was meant to perform.
 *
 * The list mirrors the spec's interactive content, image maps included, since
 * one of those carrying a `tabindex` would otherwise fall through to the
 * pseudo-interactive branch below and be suppressed by mistake.
 */
const NATIVE_INTERACTIVE = 'a[href], area[href], button, input, select, textarea, details, summary, img[usemap], object[usemap], audio[controls], video[controls], embed, iframe';
/**
 * Descendants that act like controls without being interactive content.
 *
 * A tooltip or modal trigger built from a `span` with a role and a tabindex is
 * the common case. Browsers do not exempt these, so a click on one activates
 * the labelled control as well.
 */
const PSEUDO_INTERACTIVE = '[role="button"], [role="link"], [role="checkbox"], [role="switch"], [role="menuitem"], [tabindex]';
/**
 * Stops a click on a non-native trigger inside a `<label>` from also activating
 * the labelled control.
 *
 * Verified against Chromium, which forwards the click for every one of the
 * `PSEUDO_INTERACTIVE` selectors above while exempting the native ones. Note
 * that jsdom does not reproduce this: its `isInteractiveContent` counts any
 * element carrying a `tabindex` as interactive content, so a jsdom test passes
 * whether or not this guard exists. That is why the guard is unit-tested
 * directly rather than through a rendered component.
 *
 * Native interactive content returns early rather than falling through, since
 * `preventDefault` on those clicks would cancel the link navigation or the
 * image map the label is meant to let through.
 *
 * `DFormLabel` wires this in the capture phase so a trigger that stops
 * propagation cannot skip it.
 */
function labelClickGuard(event) {
    const label = event.currentTarget;
    const target = event.target;
    if (!(target === null || target === void 0 ? void 0 : target.closest))
        return;
    /**
     * `closest` walks the whole ancestor chain, so a match may sit above the
     * label — a card with a `role` or a `tabindex` wrapping the control and its
     * label, say. Acting on one of those would suppress the plain label text's
     * own click and leave the control unresponsive, so only matches inside the
     * label count.
     */
    const inside = (match) => (!!match && match !== label && label.contains(match));
    if (inside(target.closest(NATIVE_INTERACTIVE)))
        return;
    if (inside(target.closest(PSEUDO_INTERACTIVE))) {
        event.preventDefault();
    }
}

/**
 * The `<label>` every form control renders, with the click guard already wired.
 *
 * Internal: it exists so the guard — and the lint exception it needs — lives in
 * one place instead of being repeated across every input component.
 *
 * The guard runs in the capture phase, not on bubble: a tooltip or modal
 * trigger that calls `stopPropagation()` in its own handler — a common pattern —
 * would otherwise keep the guard from ever running, and the browser would go on
 * to activate the labelled control. Confirmed in Chromium, where the same
 * trigger toggles the control with a bubble-phase guard and does not with this
 * one. Capturing changes nothing else: `preventDefault` applies to the default
 * action, which is evaluated after propagation either way.
 *
 * The `jsx-a11y` rules below assume a click handler is being used to make a
 * non-interactive element interactive, which then owes the keyboard an
 * equivalent. This handler does the opposite: it suppresses a pointer-only
 * behaviour, the click a label forwards to its control, and adds no way to
 * activate anything. Keyboard support for a nested trigger is the consumer's:
 * `<a href>` carries its own, while a `span` with a role and a tabindex is
 * focusable but inert until they handle Enter and Space themselves.
 */
function DFormLabel({ htmlFor, className, children }) {
    /**
     * React 19 renders a bigint child; React 18 throws on one, and this package
     * supports both (`react: >=18 <20`). The label helpers count bigint as text
     * because that is what it draws as, so it is turned into its string form here
     * — the one place every control's label passes through — rather than pushing
     * a version check onto consumers.
     *
     * Only a bigint at the top level: one buried inside an array or a fragment is
     * the consumer's own React child, and normalising it would mean walking and
     * rebuilding the whole subtree.
     */
    const content = typeof children === 'bigint' ? String(children) : children;
    return (
    /* eslint-disable-next-line jsx-a11y/click-events-have-key-events,
       jsx-a11y/no-noninteractive-element-interactions */
    jsxRuntime.jsx("label", { htmlFor: htmlFor, className: className, onClickCapture: labelClickGuard, children: content }));
}

/**
 * Whether a `label` node has something to render.
 *
 * The render paths cannot test `label` for truthiness: since the prop widened
 * to `ReactNode` it also accepts `0`, which React renders as the text "0" and
 * which `isTextLabel` counts as a text label, yet which a truthiness check
 * would drop — leaving the control visibly unlabelled.
 *
 * Absent (`undefined`, `null`), empty (`''`) and boolean labels render nothing,
 * so they are the ones that stand for "no label". The empty string matters
 * because it is the default several components fall back to.
 *
 * Arrays are inspected rather than taken at face value: `label={items.map(...)}`
 * over an empty list yields `[]`, while a list of skipped entries yields
 * `[false, null]`. Both render nothing, so treating them as content would leave
 * an empty `<label>` on the page — and make the naming warning fire over a
 * label that was never there.
 *
 * Only arrays, though, even though `ReactNode` admits any iterable. Reading a
 * one-shot iterator — a generator — would exhaust it here, and the component
 * goes on to render the same value, so the label would vanish precisely because
 * we checked for it. An array can be walked as often as needed; anything else
 * is taken on faith.
 *
 * Anything else — an element, a portal, a generator — counts as content: what
 * it renders is only knowable by rendering it, and an element that draws
 * nothing visible is the consumer's decision rather than an absent label.
 */
function hasLabelContent(label) {
    if (label === undefined || label === null || typeof label === 'boolean') {
        return false;
    }
    if (typeof label === 'string') {
        return label !== '';
    }
    if (React.isValidElement(label)) {
        return true;
    }
    if (Array.isArray(label)) {
        return label.some(hasLabelContent);
    }
    return true;
}

/**
 * Narrows a `label` node to the plain-text case.
 *
 * `label` accepts any `ReactNode` so patterns like a terms-and-conditions link
 * or an info trigger can live next to the field name. Anything that is not text
 * cannot be forwarded to a string-only attribute (`aria-label`, `placeholder`)
 * nor laid out by Bootstrap's `form-floating`, so those paths check this first.
 *
 * Numbers and bigints count as text: React renders them as their string form
 * and so does `String()`, which is what the string-only attributes end up
 * receiving. `bigint` is part of `ReactNode` under these React types, so
 * leaving it out made a label React draws as text get treated as a rich node.
 * React 18 cannot render one, which `DFormLabel` handles by rendering its
 * string form — the classification stays true for every supported React.
 */
function isTextLabel(label) {
    return typeof label === 'string'
        || typeof label === 'number'
        || typeof label === 'bigint';
}

/**
 * Components already reported, keyed by component and reason, so the same
 * mistake only warns once per page load however often it re-renders or however
 * many instances exist.
 */
const warnedLabels = new Set();
function warnOnce(key, message) {
    if (warnedLabels.has(key))
        return;
    warnedLabels.add(key);
    // eslint-disable-next-line no-console
    console.warn(`[Dynamic UI] ${message} It never appears in production builds.`);
}
/**
 * Warns, only outside production builds, about the two ways a non-text `label`
 * goes wrong.
 *
 * A text label doubles as the control's accessible name. A `ReactNode` one does
 * not: the name becomes whatever the subtree happens to compute to, which for a
 * label carrying a link or an icon trigger reads as the wrong thing or as
 * nothing at all — so an explicit name is needed. Which prop carries it differs
 * per component, hence `accessibleNameProp`: naming the wrong one would send
 * the developer to a prop their component rejects.
 *
 * `form-floating` is the second case: it animates a single line of text between
 * the placeholder and the label position, so a node with its own height or its
 * own interactive children breaks the layout rather than the semantics.
 *
 * Labels the render paths drop are skipped through the same `hasLabelContent`
 * they use, so `label={condition && <span />}` with a false condition warns
 * about nothing: there is no label on the page to name.
 *
 * The `process.env.NODE_ENV` guard belongs at the call site — that is what
 * bundlers constant-fold, dropping this module from a consumer's production
 * bundle.
 */
function warnLabelUsage({ component, label, hasAccessibleName, accessibleNameProp, floatingLabel = false, }) {
    if (!hasLabelContent(label) || isTextLabel(label))
        return;
    if (!hasAccessibleName) {
        warnOnce(`${component}:name`, `${component}: a non-text "label" does not give the control a reliable accessible name. `
            + `Pass ${accessibleNameProp} with the plain-text name of the field, since the label `
            + 'subtree may include links, icons or markup that read as the wrong name or as none at all.');
    }
    if (floatingLabel) {
        warnOnce(`${component}:floating`, `${component}: "floatingLabel" expects a text "label". `
            + 'The floating layout animates a single line of text, so a node with its own height '
            + 'or its own interactive children overflows the control. '
            + 'Use the default label layout for rich labels.');
    }
}

function DInput(_a, ref) {
    var { id: idProp, style, className, label = '', disabled = false, loading = false, iconFamilyClass, iconFamilyPrefix, iconMaterialStyle, iconStart, iconStartDisabled, iconStartFamilyClass, iconStartFamilyPrefix, iconStartAriaLabel, iconStartTabIndex, iconStartMaterialStyle, iconEnd, iconEndDisabled, iconEndFamilyClass, iconEndFamilyPrefix, iconEndAriaLabel, iconEndTabIndex, iconEndMaterialStyle, hint, size, invalid = false, valid = false, floatingLabel = false, inputStart, inputEnd, value, placeholder = '', dataAttributes, readonly, onChange, onIconStartClick, onIconEndClick } = _a, inputProps = tslib.__rest(_a, ["id", "style", "className", "label", "disabled", "loading", "iconFamilyClass", "iconFamilyPrefix", "iconMaterialStyle", "iconStart", "iconStartDisabled", "iconStartFamilyClass", "iconStartFamilyPrefix", "iconStartAriaLabel", "iconStartTabIndex", "iconStartMaterialStyle", "iconEnd", "iconEndDisabled", "iconEndFamilyClass", "iconEndFamilyPrefix", "iconEndAriaLabel", "iconEndTabIndex", "iconEndMaterialStyle", "hint", "size", "invalid", "valid", "floatingLabel", "inputStart", "inputEnd", "value", "placeholder", "dataAttributes", "readonly", "onChange", "onIconStartClick", "onIconEndClick"]);
    const inputRef = useProvidedRefOrCreate(ref);
    const innerId = React.useId();
    const id = React.useMemo(() => idProp || innerId, [idProp, innerId]);
    const { icon: { familyClass, familyPrefix, materialStyle, }, } = useDContext();
    const handleOnChange = React.useCallback((event) => {
        onChange === null || onChange === void 0 ? void 0 : onChange(event.currentTarget.value);
    }, [onChange]);
    const handleOnIconStartClick = React.useCallback(() => {
        onIconStartClick === null || onIconStartClick === void 0 ? void 0 : onIconStartClick(value);
    }, [onIconStartClick, value]);
    const handleOnIconEndClick = React.useCallback(() => {
        onIconEndClick === null || onIconEndClick === void 0 ? void 0 : onIconEndClick(value);
    }, [onIconEndClick, value]);
    const ariaDescribedby = React.useMemo(() => ([
        !!inputStart && `${id}InputStart`,
        !!iconStart && `${id}Start`,
        (invalid || valid) && !iconEnd && !loading && `${id}State`,
        (iconEnd && !loading) && `${id}End`,
        loading && `${id}Loading`,
        !!inputEnd && `${id}InputEnd`,
        !!hint && `${id}Hint`,
    ]
        .filter(Boolean)
        .join(' ')), [
        id,
        inputStart,
        iconStart,
        invalid,
        valid,
        iconEnd,
        loading,
        inputEnd,
        hint,
    ]);
    const inputComponent = React.useMemo(() => (jsxRuntime.jsx("input", Object.assign({ ref: inputRef, id: id, className: classNames('form-control', {
            'is-invalid': invalid,
            'is-valid': valid,
        }), disabled: disabled, readOnly: readonly, value: value, onChange: handleOnChange }, (floatingLabel || placeholder) && { placeholder: floatingLabel ? '' : placeholder }, ariaDescribedby && { 'aria-describedby': ariaDescribedby }, invalid && { 'aria-invalid': true }, loading && { 'aria-busy': true }, inputProps))), [
        ariaDescribedby,
        disabled,
        handleOnChange,
        id,
        inputProps,
        inputRef,
        invalid,
        loading,
        placeholder,
        floatingLabel,
        valid,
        value,
        readonly,
    ]);
    const labelComponent = React.useMemo(() => (jsxRuntime.jsx(DFormLabel, { htmlFor: id, children: label })), [
        id,
        label,
    ]);
    const dynamicComponent = React.useMemo(() => {
        if (floatingLabel) {
            return (jsxRuntime.jsxs("div", { className: "form-floating", children: [inputComponent, labelComponent] }));
        }
        return inputComponent;
    }, [floatingLabel, inputComponent, labelComponent]);
    if (process.env.NODE_ENV !== 'production') {
        warnLabelUsage({
            component: 'DInput',
            label,
            hasAccessibleName: !!inputProps['aria-label'] || !!inputProps['aria-labelledby'],
            accessibleNameProp: 'aria-label',
            floatingLabel,
        });
    }
    return (jsxRuntime.jsxs("div", Object.assign({ className: className, style: style }, dataAttributes, { children: [hasLabelContent(label) && !floatingLabel && labelComponent, jsxRuntime.jsxs("div", { className: classNames({
                    [`input-group-${size}`]: !!size,
                    'input-group': true,
                    'has-validation': invalid || valid,
                }), children: [!!inputStart && (jsxRuntime.jsx("div", { className: "input-group-text", id: `${id}InputStart`, children: inputStart })), iconStart && (onIconStartClick ? (jsxRuntime.jsx("button", { type: "button", className: "input-group-text", id: `${id}Start`, onClick: handleOnIconStartClick, disabled: disabled || loading || iconStartDisabled, "aria-label": iconStartAriaLabel || (typeof iconStart === 'string' ? iconStart : 'start icon'), tabIndex: iconStartTabIndex, children: jsxRuntime.jsx(DIcon, { icon: iconStart, familyClass: iconStartFamilyClass !== null && iconStartFamilyClass !== void 0 ? iconStartFamilyClass : familyClass, familyPrefix: iconStartFamilyPrefix !== null && iconStartFamilyPrefix !== void 0 ? iconStartFamilyPrefix : familyPrefix, materialStyle: iconStartMaterialStyle !== null && iconStartMaterialStyle !== void 0 ? iconStartMaterialStyle : materialStyle }) })) : (jsxRuntime.jsx("div", { className: "input-group-text", id: `${id}Start`, tabIndex: -1, children: jsxRuntime.jsx(DIcon, { icon: iconStart, familyClass: iconStartFamilyClass !== null && iconStartFamilyClass !== void 0 ? iconStartFamilyClass : familyClass, familyPrefix: iconStartFamilyPrefix !== null && iconStartFamilyPrefix !== void 0 ? iconStartFamilyPrefix : familyPrefix, materialStyle: iconStartMaterialStyle !== null && iconStartMaterialStyle !== void 0 ? iconStartMaterialStyle : materialStyle }) }))), dynamicComponent, (iconEnd && !loading) && (onIconEndClick ? (jsxRuntime.jsx("button", { type: "button", className: "input-group-text", id: `${id}End`, onClick: handleOnIconEndClick, disabled: disabled || loading || iconEndDisabled, "aria-label": iconEndAriaLabel || (typeof iconEnd === 'string' ? iconEnd : 'end icon'), tabIndex: iconEndTabIndex, children: jsxRuntime.jsx(DIcon, { icon: iconEnd, familyClass: iconEndFamilyClass !== null && iconEndFamilyClass !== void 0 ? iconEndFamilyClass : familyClass, familyPrefix: iconEndFamilyPrefix !== null && iconEndFamilyPrefix !== void 0 ? iconEndFamilyPrefix : familyPrefix, materialStyle: iconEndMaterialStyle !== null && iconEndMaterialStyle !== void 0 ? iconEndMaterialStyle : materialStyle }) })) : (jsxRuntime.jsx("div", { className: "input-group-text", id: `${id}End`, tabIndex: -1, children: jsxRuntime.jsx(DIcon, { icon: iconEnd, familyClass: iconEndFamilyClass !== null && iconEndFamilyClass !== void 0 ? iconEndFamilyClass : familyClass, familyPrefix: iconEndFamilyPrefix !== null && iconEndFamilyPrefix !== void 0 ? iconEndFamilyPrefix : familyPrefix, materialStyle: iconEndMaterialStyle !== null && iconEndMaterialStyle !== void 0 ? iconEndMaterialStyle : materialStyle }) }))), loading && (jsxRuntime.jsx("div", { className: "input-group-text", id: `${id}Loading`, children: jsxRuntime.jsx("span", { className: "spinner-border spinner-border-sm", role: "status", "aria-hidden": "true", "data-testid": "loading-spinner", children: jsxRuntime.jsx("span", { className: "visually-hidden", children: "Loading..." }) }) })), !!inputEnd && (jsxRuntime.jsx("div", { className: "input-group-text", id: `${id}InputEnd`, children: inputEnd }))] }), hint && (jsxRuntime.jsx("div", { className: "form-text", id: `${id}Hint`, children: hint }))] })));
}
const ForwardedDInput = React.forwardRef(DInput);
ForwardedDInput.displayName = 'DInput';

/**
 * Check if the provided file type should be accepted by the input with accept attribute.
 * https://developer.mozilla.org/en-US/docs/Web/HTML/Element/Input#attr-accept
 *
 * Inspired by https://github.com/enyo/dropzone
 *
 * @param file {File} https://developer.mozilla.org/en-US/docs/Web/API/File
 * @param acceptedFiles {string|string[]}
 * @returns {boolean}
 */
function attrAccept(file, acceptedFiles) {
    if (file && acceptedFiles) {
        const acceptedFilesArray = Array.isArray(acceptedFiles)
            ? acceptedFiles
            : acceptedFiles.split(',');
        if (acceptedFilesArray.length === 0) {
            return true;
        }
        const fileName = file.name || '';
        const mimeType = (file.type || '').toLowerCase();
        const baseMimeType = mimeType.replace(/\/.*$/, '');
        return acceptedFilesArray.some((type) => {
            const validType = type.trim().toLowerCase();
            if (validType.charAt(0) === '.') {
                return fileName.toLowerCase().endsWith(validType);
            }
            if (validType.endsWith('/*')) {
                // This is something like a image/* mime type
                return baseMimeType === validType.replace(/\/.*$/, '');
            }
            return mimeType === validType;
        });
    }
    return true;
}

const isIeOrEdge = (userAgent = window.navigator.userAgent) => ((userAgent.indexOf('MSIE') !== -1 || userAgent.indexOf('Trident/') !== -1)
    || userAgent.indexOf('Edge/') !== -1);
const ErrorCodes = {
    FileInvalidType: 'file-invalid-type',
    FileTooLarge: 'file-too-large',
    FileTooSmall: 'file-too-small',
    TooManyFiles: 'too-many-files',
    FailedFetch: 'failed-fetch-file',
};
// Check if v is a MIME type string.
function isMIMEType(v) {
    return (v === 'audio/*'
        || v === 'video/*'
        || v === 'image/*'
        || v === 'text/*'
        || v === 'application/*'
        || /\w+\/[-+.\w]+/g.test(v));
}
// Check if v is a file extension.
function isExt(v) {
    return /^.*\.[\w]+$/.test(v);
}
function isDefined(value) {
    return value !== undefined && value !== null;
}
// Convert the `{accept}` dropzone prop to an array of MIME types/extensions.
function acceptPropAsAcceptAttr(accept) {
    return (Object.entries(accept)
        .reduce((a, [mimeType, ext]) => [...a, mimeType, ...ext], [])
        .filter((v) => isMIMEType(v) || isExt(v))
        .join(','));
}
function fileAccepted(file, accept) {
    const isAcceptable = file.type === 'application/x-moz-file' || attrAccept(file, accept);
    if (!isAcceptable) {
        return [
            false,
            {
                code: ErrorCodes.FileInvalidType,
                message: 'File has an unsupported file type',
            },
        ];
    }
    return [true, null];
}
function fileMatchSize(file, minSize, maxSize) {
    if (isDefined(file.size)) {
        if (isDefined(minSize) && file.size < minSize) {
            return [
                false,
                {
                    code: ErrorCodes.FileTooSmall,
                    message: `File "${file.name}" is too small. Minimum size is ${minSize} bytes.`,
                },
            ];
        }
        if (isDefined(maxSize) && file.size > maxSize) {
            return [
                false, {
                    code: ErrorCodes.FileTooLarge,
                    message: `File "${file.name}" is too large. Maximum size is ${maxSize} bytes.`,
                },
            ];
        }
    }
    return [true, null];
}
async function urlToFile(url) {
    var _a;
    try {
        const res = await fetch(url);
        if (!res.ok) {
            return [
                null,
                {
                    code: ErrorCodes.FailedFetch,
                    message: `Failed to fetch file from ${url} (HTTP ${res.status})`,
                },
            ];
        }
        const blob = await res.blob();
        const filename = ((_a = url.split('/').pop()) === null || _a === void 0 ? void 0 : _a.split('?')[0]) || 'file';
        const file = new File([blob], filename, { type: blob.type });
        return [file, null];
    }
    catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        const isCorsError = errorMessage.includes('CORS') || errorMessage.includes('Failed to fetch');
        return [
            null,
            {
                code: ErrorCodes.FailedFetch,
                message: `Failed to fetch file from ${url}${isCorsError ? ' (CORS error - file may not be accessible from this domain)' : ` (${errorMessage})`}`,
            },
        ];
    }
}
async function urlsToFiles(urls) {
    const results = await Promise.all(urls.map(urlToFile));
    let acceptedFiles = [];
    let errors = [];
    results.forEach(([file, error]) => {
        if (file) {
            acceptedFiles = [...acceptedFiles, file];
        }
        if (error) {
            errors = [...errors, error];
        }
    });
    return [acceptedFiles, errors];
}
const DEFAULT_PROPS = {
    disabled: false,
    maxSize: Infinity,
    minSize: 0,
    multiple: false,
    maxFiles: Infinity,
    noClick: false,
    noKeyboard: false,
    noDrag: false,
    autoFocus: false,
};

/* eslint-disable no-param-reassign */
function useDBoxFile(props) {
    const { accept, autoFocus, disabled, maxSize, minSize, multiple, maxFiles, value: preloadUrls, onDragEnter, onDragLeave, onDrop, onError, onLoad, noClick, noKeyboard, noDrag, } = Object.assign(Object.assign({}, DEFAULT_PROPS), props);
    const inputRef = React.useRef(null);
    const rootRef = React.useRef(null);
    const dragTargetsRef = React.useRef([]);
    const acceptAttr = React.useMemo(() => acceptPropAsAcceptAttr(accept), [accept]);
    const [files, setFiles] = React.useState([]);
    const [isDragValid, setIsDragValid] = React.useState(false);
    const [isDragInvalid, setIsDragInvalid] = React.useState(false);
    const preventDropOnDocument = React.useCallback((event) => {
        if (rootRef.current && rootRef.current.contains(event.target)) {
            // If we intercepted an event for our instance
            // let it propagate down to the instance's onDrop handler
            return;
        }
        event.preventDefault();
        dragTargetsRef.current = [];
    }, []);
    React.useEffect(() => {
        // Prevent drop over anywhere in the document
        document.addEventListener('dragover', preventDropOnDocument, false);
        document.addEventListener('drop', preventDropOnDocument, false);
        return () => {
            document.removeEventListener('dragover', preventDropOnDocument);
            document.removeEventListener('drop', preventDropOnDocument);
        };
    }, [preventDropOnDocument]);
    // Auto focus the root when autoFocus is true
    React.useEffect(() => {
        if (!disabled && autoFocus && rootRef.current) {
            rootRef.current.focus();
        }
    }, [rootRef, autoFocus, disabled]);
    React.useEffect(() => {
        if (!preloadUrls || !preloadUrls.length)
            return;
        // eslint-disable-next-line no-void
        void (async () => {
            const [accepted, errors] = await urlsToFiles(preloadUrls);
            if (accepted.length) {
                setFiles(accepted);
                onLoad === null || onLoad === void 0 ? void 0 : onLoad(accepted);
            }
            if (errors.length) {
                onError === null || onError === void 0 ? void 0 : onError(new Error(errors.map((e) => e.message).join(', ')));
            }
        })();
    }, [
        preloadUrls,
        onError,
        onLoad,
    ]);
    const processFiles = React.useCallback((inputFiles, event) => {
        let acceptedFiles = [];
        let rejectedFiles = [];
        // Handle size and type validation
        inputFiles.forEach((file) => {
            const [isTypeValid, acceptError] = fileAccepted(file, acceptAttr);
            const [isSizeValid, sizeError] = fileMatchSize(file, minSize, maxSize);
            const errors = [acceptError, sizeError].filter((e) => Boolean(e));
            if (isTypeValid && isSizeValid) {
                acceptedFiles = [...acceptedFiles, file];
            }
            else {
                rejectedFiles = [...rejectedFiles, { file, errors }];
            }
        });
        // Handle maxFiles overflow by trimming
        const total = files.length + acceptedFiles.length;
        if (total > maxFiles) {
            const allowed = Math.max(0, maxFiles - files.length);
            const accepted = acceptedFiles.slice(0, allowed);
            const rejected = acceptedFiles.slice(allowed).map((file) => ({
                file,
                errors: [
                    {
                        code: ErrorCodes.TooManyFiles,
                        message: `Exceeds maximum number of files (${maxFiles})`,
                    },
                ],
            }));
            acceptedFiles = [...accepted];
            rejectedFiles = [...rejectedFiles, ...rejected];
        }
        if (multiple) {
            setFiles((prev) => [...prev, ...acceptedFiles]);
        }
        else {
            setFiles(acceptedFiles.slice(0, 1));
        }
        if (onDrop) {
            onDrop(acceptedFiles, rejectedFiles, event);
        }
    }, [
        acceptAttr,
        files,
        maxFiles,
        maxSize,
        minSize,
        multiple,
        onDrop,
    ]);
    const handleDragEnter = React.useCallback((event) => {
        event.preventDefault();
        event.stopPropagation();
        if (disabled || noDrag)
            return;
        if (event.target instanceof HTMLElement) {
            dragTargetsRef.current = [...dragTargetsRef.current, event.target];
        }
        fileSelector.fromEvent(event).then((eventFiles) => {
            const fileCount = eventFiles.length;
            if (fileCount === 0) {
                setIsDragValid(false);
                setIsDragInvalid(true);
                return;
            }
            const isDragAccepted = eventFiles.every((file) => {
                const [typeValid] = fileAccepted(file, acceptAttr);
                const [sizeValid] = fileMatchSize(file, minSize, maxSize);
                return typeValid && sizeValid;
            });
            setIsDragValid(isDragAccepted);
            setIsDragInvalid(!isDragAccepted);
            onDragEnter === null || onDragEnter === void 0 ? void 0 : onDragEnter(event);
        }).catch((error) => {
            onError === null || onError === void 0 ? void 0 : onError(error);
        });
    }, [
        acceptAttr,
        disabled,
        maxSize,
        minSize,
        noDrag,
        onDragEnter,
        onError,
    ]);
    const handleDrop = React.useCallback((event) => {
        event.preventDefault();
        event.persist();
        event.stopPropagation();
        dragTargetsRef.current = [];
        setIsDragValid(false);
        setIsDragInvalid(false);
        if (disabled || noDrag)
            return;
        const droppedArray = Array.from(event.dataTransfer.files);
        processFiles(droppedArray, event.nativeEvent);
    }, [
        disabled,
        noDrag,
        processFiles,
    ]);
    const handleDragLeave = React.useCallback((event) => {
        event.preventDefault();
        event.stopPropagation();
        if (disabled || noDrag)
            return;
        // Only deactivate once the dropzone and all children have been left
        const targets = dragTargetsRef.current.filter((target) => rootRef.current && rootRef.current.contains(target));
        // Make sure to remove a target present multiple times only once
        // (Firefox may fire dragenter/dragleave multiple times on the same element)
        if (event.target instanceof HTMLElement) {
            const targetIdx = targets.indexOf(event.target);
            if (targetIdx !== -1) {
                targets.splice(targetIdx, 1);
            }
            dragTargetsRef.current = targets;
        }
        if (targets.length === 0) {
            setIsDragValid(false);
            setIsDragInvalid(false);
            onDragLeave === null || onDragLeave === void 0 ? void 0 : onDragLeave(event);
        }
    }, [disabled, noDrag, onDragLeave]);
    const handleFileSelect = React.useCallback((event) => {
        const targetFiles = event.target.files;
        if (!targetFiles)
            return;
        const selectedFiles = Array.from(targetFiles);
        processFiles(selectedFiles, event.nativeEvent);
        event.target.value = '';
    }, [processFiles]);
    const handleRemoveFile = React.useCallback((index) => {
        setFiles((prevFiles) => prevFiles.filter((_, i) => i !== index));
        // Done twice to avoid mismatch between files and setFiles value
        onLoad === null || onLoad === void 0 ? void 0 : onLoad(files.filter((_, i) => i !== index));
    }, [files, onLoad]);
    const openFileDialog = React.useCallback(() => {
        var _a;
        if (disabled)
            return;
        (_a = inputRef.current) === null || _a === void 0 ? void 0 : _a.click();
    }, [disabled]);
    const handleClick = React.useCallback(() => {
        if (noClick) {
            return;
        }
        if (isIeOrEdge()) {
            setTimeout(openFileDialog, 0);
        }
        else {
            openFileDialog();
        }
    }, [noClick, openFileDialog]);
    const handleKeyDown = React.useCallback((event) => {
        if (!noKeyboard && (event.key === ' ' || event.key === 'Enter')) {
            event.preventDefault();
            openFileDialog();
        }
    }, [noKeyboard, openFileDialog]);
    return {
        inputRef,
        rootRef,
        files,
        isDragValid,
        isDragInvalid,
        acceptAttr,
        openFileDialog,
        handleFileSelect,
        handleDrop,
        handleDragEnter,
        handleDragLeave,
        handleRemoveFile,
        handleClick,
        handleKeyDown,
    };
}

function DBoxFile(_a) {
    var { icon: iconProp, iconFamilyClass, iconFamilyPrefix, iconMaterialStyle, children, className, style, dataAttributes } = _a, props = tslib.__rest(_a, ["icon", "iconFamilyClass", "iconFamilyPrefix", "iconMaterialStyle", "children", "className", "style", "dataAttributes"]);
    const { icon: { familyClass, familyPrefix, materialStyle, }, iconMap: { upload }, } = useDContext();
    const icon = React.useMemo(() => iconProp || upload, [iconProp, upload]);
    const { inputRef, rootRef, isDragValid, isDragInvalid, acceptAttr, files, handleFileSelect, handleDrop, handleDragEnter, handleDragLeave, handleClick, handleKeyDown, handleRemoveFile, openFileDialog, } = useDBoxFile(props);
    return (jsxRuntime.jsxs(jsxRuntime.Fragment, { children: [jsxRuntime.jsx("section", Object.assign({ className: classNames('d-box-file', {
                    'd-box-file-selected': files.length > 0,
                    'd-box-file-disabled': props.disabled,
                    'd-box-file-valid': isDragValid,
                    'd-box-file-invalid': isDragInvalid,
                }, className), style: style }, dataAttributes, { children: jsxRuntime.jsxs("div", Object.assign({ className: "d-box-file-dropzone", ref: rootRef, onDragEnter: handleDragEnter, onDragOver: (e) => e.preventDefault(), onDragLeave: handleDragLeave, onDrop: handleDrop, onClick: handleClick, onKeyDown: handleKeyDown }, (!props.disabled && !props.noKeyboard ? { tabIndex: 0 } : {}), { role: "presentation", children: [jsxRuntime.jsx("input", { type: "file", multiple: props.multiple, style: { display: 'none' }, ref: inputRef, disabled: props.disabled, onChange: handleFileSelect, onClick: (e) => e.stopPropagation(), tabIndex: -1, accept: acceptAttr }), icon && iconProp !== false && (jsxRuntime.jsx(DIcon, { icon: icon, familyClass: iconFamilyClass !== null && iconFamilyClass !== void 0 ? iconFamilyClass : familyClass, familyPrefix: iconFamilyPrefix !== null && iconFamilyPrefix !== void 0 ? iconFamilyPrefix : familyPrefix, materialStyle: iconMaterialStyle !== null && iconMaterialStyle !== void 0 ? iconMaterialStyle : materialStyle })), jsxRuntime.jsx("div", { className: "d-box-content", children: typeof children === 'function'
                                ? children(openFileDialog)
                                : children || (jsxRuntime.jsx("p", { className: "d-box-file-empty-text", children: "Drag and drop some files here, or click to select files" })) })] })) })), !!files.length && (jsxRuntime.jsx("ul", { className: "d-box-files", children: files.map((file, index) => (jsxRuntime.jsx(ForwardedDInput, { value: file.name, iconStart: "Paperclip", iconEnd: "Trash", readOnly: true, onIconEndClick: () => handleRemoveFile(index) }, `${file.name} ${index}`))) }))] }));
}

const DButton = React.forwardRef((props, ref) => {
    const { color = 'primary', size, variant = 'solid', text, children, iconStart, iconStartFamilyClass, iconStartFamilyPrefix, iconStartMaterialStyle, iconEnd, iconEndFamilyClass, iconEndFamilyPrefix, iconEndMaterialStyle, loading = false, loadingText, loadingAriaLabel, disabled = false, className, style, dataAttributes, onClick, type = 'button', target, rel, href, 'aria-label': ariaLabelProp } = props, rest = tslib.__rest(props, ["color", "size", "variant", "text", "children", "iconStart", "iconStartFamilyClass", "iconStartFamilyPrefix", "iconStartMaterialStyle", "iconEnd", "iconEndFamilyClass", "iconEndFamilyPrefix", "iconEndMaterialStyle", "loading", "loadingText", "loadingAriaLabel", "disabled", "className", "style", "dataAttributes", "onClick", "type", "target", "rel", "href", 'aria-label']);
    const { icon: { familyClass, familyPrefix, materialStyle, }, } = useDContext();
    // Responsive size resolution using useResponsiveProp
    const { responsivePropValue } = useResponsiveProp(true);
    const resolvedSize = React.useMemo(() => {
        if (!size)
            return undefined;
        if (typeof size === 'string')
            return size;
        return responsivePropValue(size);
    }, [responsivePropValue, size]);
    const [buttonWidth, setButtonWidth] = React.useState();
    const buttonRef = React.useRef(null);
    const isDisabled = React.useMemo(() => disabled || loading, [disabled, loading]);
    const content = React.useMemo(() => children || text, [children, text]);
    const classes = React.useMemo(() => {
        const variantClass = variant === 'solid'
            ? `btn-${color}`
            : `btn-${variant}-${color}`;
        return {
            btn: true,
            [variantClass]: true,
            [`btn-${resolvedSize}`]: !!resolvedSize,
            loading,
        };
    }, [variant, color, loading, resolvedSize]);
    const ariaLabel = React.useMemo(() => (loading
        ? loadingAriaLabel || ariaLabelProp || text
        : ariaLabelProp || text), [loading, loadingAriaLabel, text, ariaLabelProp]);
    const handleClick = React.useCallback((event) => {
        if (disabled || loading) {
            event.preventDefault();
            return;
        }
        onClick === null || onClick === void 0 ? void 0 : onClick(event);
    }, [disabled, loading, onClick]);
    React.useEffect(() => {
        if (!loading && buttonRef.current) {
            const width = buttonRef.current.offsetWidth;
            if (width > 0)
                setButtonWidth(width);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [content, iconEnd, iconStart]);
    if (href) {
        return (jsxRuntime.jsxs("a", Object.assign({ href: href, target: target, rel: rel, ref: (node) => {
                buttonRef.current = node;
                if (typeof ref === 'function')
                    ref(node);
                // eslint-disable-next-line max-len
                // eslint-disable-next-line no-param-reassign, @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-member-access
                else if (ref)
                    ref.current = node;
            }, className: classNames(classes, className), style: Object.assign(Object.assign({}, style), (loading && buttonWidth
                ? { minWidth: `${buttonWidth}px` }
                : undefined)), "aria-label": ariaLabel, "aria-busy": loading, "aria-disabled": isDisabled, onClick: handleClick }, dataAttributes, { children: [loading && (jsxRuntime.jsxs("span", { className: "btn-loading", children: [jsxRuntime.jsx("span", { className: "spinner-border spinner-border-sm", "aria-hidden": "true" }), loadingText && jsxRuntime.jsx("span", { role: "status", children: loadingText })] })), !loading && (jsxRuntime.jsxs(jsxRuntime.Fragment, { children: [iconStart && (jsxRuntime.jsx(DIcon, { icon: iconStart, familyClass: iconStartFamilyClass !== null && iconStartFamilyClass !== void 0 ? iconStartFamilyClass : familyClass, familyPrefix: iconStartFamilyPrefix !== null && iconStartFamilyPrefix !== void 0 ? iconStartFamilyPrefix : familyPrefix, materialStyle: iconStartMaterialStyle !== null && iconStartMaterialStyle !== void 0 ? iconStartMaterialStyle : materialStyle })), content, iconEnd && (jsxRuntime.jsx(DIcon, { icon: iconEnd, familyClass: iconEndFamilyClass !== null && iconEndFamilyClass !== void 0 ? iconEndFamilyClass : familyClass, familyPrefix: iconEndFamilyPrefix !== null && iconEndFamilyPrefix !== void 0 ? iconEndFamilyPrefix : familyPrefix, materialStyle: iconEndMaterialStyle !== null && iconEndMaterialStyle !== void 0 ? iconEndMaterialStyle : materialStyle }))] }))] })));
    }
    return (jsxRuntime.jsxs("button", Object.assign({ ref: (node) => {
            buttonRef.current = node;
            if (typeof ref === 'function')
                ref(node);
            // eslint-disable-next-line max-len
            // eslint-disable-next-line no-param-reassign, @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-member-access
            else if (ref)
                ref.current = node;
        }, 
        // eslint-disable-next-line react/button-has-type
        type: type, className: classNames(classes, className), style: Object.assign(Object.assign({}, style), (loading && buttonWidth
            ? { minWidth: `${buttonWidth}px` }
            : undefined)), disabled: isDisabled, "aria-label": ariaLabel, "aria-busy": loading, "aria-disabled": isDisabled, onClick: handleClick }, dataAttributes, rest, { children: [loading && (jsxRuntime.jsxs("span", { className: "btn-loading", children: [jsxRuntime.jsx("span", { className: "spinner-border spinner-border-sm", "aria-hidden": "true" }), loadingText && jsxRuntime.jsx("span", { role: "status", children: loadingText })] })), !loading && (jsxRuntime.jsxs(jsxRuntime.Fragment, { children: [iconStart && (jsxRuntime.jsx(DIcon, { icon: iconStart, familyClass: iconStartFamilyClass !== null && iconStartFamilyClass !== void 0 ? iconStartFamilyClass : familyClass, familyPrefix: iconStartFamilyPrefix !== null && iconStartFamilyPrefix !== void 0 ? iconStartFamilyPrefix : familyPrefix, materialStyle: iconStartMaterialStyle !== null && iconStartMaterialStyle !== void 0 ? iconStartMaterialStyle : materialStyle })), content, iconEnd && (jsxRuntime.jsx(DIcon, { icon: iconEnd, familyClass: iconEndFamilyClass !== null && iconEndFamilyClass !== void 0 ? iconEndFamilyClass : familyClass, familyPrefix: iconEndFamilyPrefix !== null && iconEndFamilyPrefix !== void 0 ? iconEndFamilyPrefix : familyPrefix, materialStyle: iconEndMaterialStyle !== null && iconEndMaterialStyle !== void 0 ? iconEndMaterialStyle : materialStyle }))] }))] })));
});
DButton.displayName = 'DButton';

/**
 * Controls already reported, keyed by kind and icon, so the same unlabelled one
 * only warns once per page load however often it re-renders or however many
 * instances exist.
 */
const warnedControls = new Set();
/**
 * Warns, once per icon and only outside production builds, that an icon-only
 * button has no accessible name.
 *
 * The control has no text to fall back on and its icon is hidden from the
 * accessibility tree, so the name has to be given explicitly. `aria-label` is
 * the direct way; on a button `aria-labelledby` and `title` count too, since
 * `rest` reaches the DOM there, while an anchor drops them — hence `kind`, so
 * the advice matches what the element can actually receive.
 *
 * A legacy icon-font icon used to leak its ligature as the name by accident —
 * never a good one, being unlocalised and often meaningless ("more_vert") — and
 * no longer does, so the omission is now visible instead of silent.
 *
 * The `process.env.NODE_ENV` guard is what bundlers constant-fold, so the whole
 * call — and this module — drops out of a consumer's production bundle.
 */
function warnMissingAccessibleName(icon, kind) {
    const key = `${kind}:${icon}`;
    if (warnedControls.has(key))
        return;
    warnedControls.add(key);
    const alternatives = kind === 'button'
        ? 'On a button, aria-labelledby or title work too. '
        : 'A link renders from the href branch, which does not forward aria-labelledby or title, so aria-label is the only option. ';
    // eslint-disable-next-line no-console
    console.warn(`[Dynamic UI] DButtonIcon: the "${icon}" ${kind} has no accessible name. `
        + 'Pass aria-label, since an icon-only control has no text to fall back on '
        + `and its icon is hidden from the accessibility tree. ${alternatives}`
        + 'It never appears in production builds.');
}

function DButtonIcon(_a) {
    var { id, icon, size, iconSize, className, variant, state, loadingAriaLabel, iconMaterialStyle, disabled = false, color = 'primary', loading = false, href, target, rel, stopPropagationEnabled = true, style, iconFamilyClass, iconFamilyPrefix, dataAttributes, onClick, 'aria-label': ariaLabelProp } = _a, rest = tslib.__rest(_a, ["id", "icon", "size", "iconSize", "className", "variant", "state", "loadingAriaLabel", "iconMaterialStyle", "disabled", "color", "loading", "href", "target", "rel", "stopPropagationEnabled", "style", "iconFamilyClass", "iconFamilyPrefix", "dataAttributes", "onClick", 'aria-label']);
    const { icon: { familyClass, familyPrefix, materialStyle, }, } = useDContext();
    const generateClasses = React.useMemo(() => {
        const variantClass = !variant || variant === 'solid'
            ? `btn-${color}`
            : `btn-${variant}-${color}`;
        return Object.assign(Object.assign(Object.assign({ 'btn d-button-icon': true, [variantClass]: true }, size && { [`btn-${size}`]: true }), (state && state !== 'disabled') && { [state]: true }), { loading });
    }, [variant, color, size, state, loading]);
    // A responsive iconSize has to follow viewport changes, so DIcon only
    // listens to breakpoints when it gets an object; a plain string needs none.
    const useIconSizeListener = typeof iconSize === 'object';
    const isDisabled = React.useMemo(() => (state === 'disabled' || loading || disabled), [state, loading, disabled]);
    const clickHandler = React.useCallback((event) => {
        if (stopPropagationEnabled) {
            event.stopPropagation();
        }
        if (isDisabled) {
            event.preventDefault();
            return;
        }
        onClick === null || onClick === void 0 ? void 0 : onClick(event);
    }, [stopPropagationEnabled, onClick, isDisabled]);
    const ariaLabel = React.useMemo(() => (loading
        ? loadingAriaLabel || ariaLabelProp
        : ariaLabelProp), [loading, loadingAriaLabel, ariaLabelProp]);
    /**
     * `aria-labelledby` and `title` also name a control, but they travel in `rest`,
     * which only the button branch spreads — an anchor drops them, so there the
     * button really is unnamed and the warning still applies.
     */
    const hasAccessibleName = React.useMemo(() => !!ariaLabel || (!href && (!!rest['aria-labelledby'] || !!rest.title)), [ariaLabel, href, rest]);
    if (process.env.NODE_ENV !== 'production' && !hasAccessibleName) {
        warnMissingAccessibleName(icon, href ? 'link' : 'button');
    }
    if (href) {
        return (jsxRuntime.jsx("a", Object.assign({ id: id, href: href, target: target, rel: rel, className: classNames(generateClasses, className), style: style, onClick: clickHandler, "aria-label": ariaLabel, "aria-disabled": isDisabled }, dataAttributes, { children: loading
                ? (jsxRuntime.jsx("span", { className: "spinner-border spinner-border-sm", role: "status", "aria-hidden": "true", children: jsxRuntime.jsx("span", { className: "visually-hidden", children: "Loading..." }) }))
                : (jsxRuntime.jsx(DIcon, { icon: icon, size: iconSize, useListenerSize: useIconSizeListener, familyClass: iconFamilyClass !== null && iconFamilyClass !== void 0 ? iconFamilyClass : familyClass, familyPrefix: iconFamilyPrefix !== null && iconFamilyPrefix !== void 0 ? iconFamilyPrefix : familyPrefix, materialStyle: iconMaterialStyle !== null && iconMaterialStyle !== void 0 ? iconMaterialStyle : materialStyle })) })));
    }
    return (jsxRuntime.jsx("button", Object.assign({ className: classNames(generateClasses, className), style: style, disabled: state === 'disabled' || loading, onClick: clickHandler, "aria-label": ariaLabel }, dataAttributes, rest, { children: loading
            ? (jsxRuntime.jsx("span", { className: "spinner-border spinner-border-sm", role: "status", "aria-hidden": "true", children: jsxRuntime.jsx("span", { className: "visually-hidden", children: "Loading..." }) }))
            : (jsxRuntime.jsx(DIcon, { icon: icon, size: iconSize, useListenerSize: useIconSizeListener, familyClass: iconFamilyClass !== null && iconFamilyClass !== void 0 ? iconFamilyClass : familyClass, familyPrefix: iconFamilyPrefix !== null && iconFamilyPrefix !== void 0 ? iconFamilyPrefix : familyPrefix, materialStyle: iconMaterialStyle !== null && iconMaterialStyle !== void 0 ? iconMaterialStyle : materialStyle })) })));
}

function DCardHeader({ className, style, children, }) {
    return (jsxRuntime.jsx("div", { className: classNames('card-header', className), style: style, children: children }));
}

function DCardBody({ className, style, children, }) {
    return (jsxRuntime.jsx("div", { className: classNames('card-body', className), style: style, children: children }));
}

function DCardFooter({ className, style, children, }) {
    return (jsxRuntime.jsx("div", { className: classNames('card-footer', className), style: style, children: children }));
}

function DCard$1({ className, style, children, dataAttributes, }) {
    return (jsxRuntime.jsx("div", Object.assign({ style: style, className: classNames('card', className) }, dataAttributes, { children: children })));
}
var DCard = Object.assign(DCard$1, {
    Header: DCardHeader,
    Body: DCardBody,
    Footer: DCardFooter,
});

function DCarouselSlide(_a) {
    var { className } = _a, props = tslib.__rest(_a, ["className"]);
    return (jsxRuntime.jsx(reactSplide.SplideSlide, Object.assign({ className: classNames('d-carousel-slide', className) }, props)));
}

const DEFAULT_ARROW_PATH = 'm15.5 0.932-4.3 4.38 14.5 14.6-14.5 14.5 4.3 4.4 14.6-14.6 4.4-4.3-4.4-4.4-14.6-14.6z';
function DefaultArrowIcon() {
    return (jsxRuntime.jsx("svg", { xmlns: "http://www.w3.org/2000/svg", viewBox: "0 0 40 40", width: 40, height: 40, focusable: "false", "aria-hidden": "true", children: jsxRuntime.jsx("path", { d: DEFAULT_ARROW_PATH }) }));
}
function DCarousel$1(_a, ref) {
    var { children, className, style, options, dataAttributes, iconArrowLeft, iconArrowRight, hasTrack: propsHasTrack } = _a, props = tslib.__rest(_a, ["children", "className", "style", "options", "dataAttributes", "iconArrowLeft", "iconArrowRight", "hasTrack"]);
    // Explicit `options.arrows === false` always wins, even when icon props are set.
    const hasCustomArrows = Boolean((iconArrowLeft || iconArrowRight) && (options === null || options === void 0 ? void 0 : options.arrows) !== false);
    return (jsxRuntime.jsx(reactSplide.Splide, Object.assign({ className: classNames('d-carousel', className), style: style, ref: ref, options: Object.assign(Object.assign({}, options), { classes: {
                // Arrows
                arrows: 'splide__arrows d-carousel-arrows',
                arrow: 'splide__arrow d-carousel-arrow',
                prev: 'splide__arrow--prev d-carousel-arrow-prev',
                next: 'splide__arrow--next d-carousel-arrow-next',
                // Paginator
                pagination: 'splide__pagination d-carousel-pagination',
                page: 'splide__pagination__page d-carousel-pagination-page',
            } }) }, dataAttributes, props, { 
        // Rendering our own arrows requires taking over the track wrapper, so this
        // must be applied after `...props` to prevent a consumer-provided `hasTrack`
        // from re-enabling Splide's automatic track when custom arrows are active.
        hasTrack: hasCustomArrows ? false : propsHasTrack, children: hasCustomArrows ? (jsxRuntime.jsxs(jsxRuntime.Fragment, { children: [jsxRuntime.jsx(reactSplide.SplideTrack, { children: children }), jsxRuntime.jsxs("div", { className: "splide__arrows d-carousel-arrows", children: [jsxRuntime.jsx("button", { type: "button", className: "splide__arrow splide__arrow--prev d-carousel-arrow d-carousel-arrow-prev", children: iconArrowLeft ? jsxRuntime.jsx(DIcon, Object.assign({}, iconArrowLeft)) : jsxRuntime.jsx(DefaultArrowIcon, {}) }), jsxRuntime.jsx("button", { type: "button", className: "splide__arrow splide__arrow--next d-carousel-arrow d-carousel-arrow-next", children: iconArrowRight ? jsxRuntime.jsx(DIcon, Object.assign({}, iconArrowRight)) : jsxRuntime.jsx(DefaultArrowIcon, {}) })] })] })) : children })));
}
const ForwardedDCarousel = React.forwardRef(DCarousel$1);
ForwardedDCarousel.displayName = 'DCarousel';
var DCarousel = Object.assign(ForwardedDCarousel, {
    Slide: DCarouselSlide,
});

function DChip({ color = 'primary', text, icon, iconFamilyClass, iconFamilyPrefix, iconMaterialStyle, iconClose: iconCloseProp, iconCloseFamilyClass, iconCloseFamilyPrefix, iconCloseMaterialStyle, showClose = false, closeAriaLabel = 'close', className, style, dataAttributes, onClose, }) {
    const generateClasses = React.useMemo(() => ({
        'd-chip': true,
        [`d-chip-${color}`]: !!color,
    }), [color]);
    const { icon: { familyClass, familyPrefix, materialStyle, }, iconMap: { xLg, }, } = useDContext();
    const iconClose = React.useMemo(() => iconCloseProp || xLg, [iconCloseProp, xLg]);
    return (jsxRuntime.jsxs("span", Object.assign({ className: classNames(generateClasses, className), style: style }, dataAttributes, { children: [icon && (jsxRuntime.jsx("div", { className: "d-chip-icon-container", children: jsxRuntime.jsx(DIcon, { icon: icon, familyClass: iconFamilyClass !== null && iconFamilyClass !== void 0 ? iconFamilyClass : familyClass, familyPrefix: iconFamilyPrefix !== null && iconFamilyPrefix !== void 0 ? iconFamilyPrefix : familyPrefix, materialStyle: iconMaterialStyle !== null && iconMaterialStyle !== void 0 ? iconMaterialStyle : materialStyle }) })), jsxRuntime.jsx("span", { children: text }), showClose && (jsxRuntime.jsx("button", { type: "button", className: "d-chip-icon-container", onClick: onClose, "aria-label": closeAriaLabel, children: jsxRuntime.jsx(DIcon, { icon: iconClose, familyClass: iconCloseFamilyClass !== null && iconCloseFamilyClass !== void 0 ? iconCloseFamilyClass : familyClass, familyPrefix: iconCloseFamilyPrefix !== null && iconCloseFamilyPrefix !== void 0 ? iconCloseFamilyPrefix : familyPrefix, materialStyle: iconCloseMaterialStyle !== null && iconCloseMaterialStyle !== void 0 ? iconCloseMaterialStyle : materialStyle }) }))] })));
}

function DCollapse({ id, className, style, Component, defaultCollapsed = true, onChange, children, iconOpen: iconOpenProp, iconClose: iconCloseProp, iconFamilyClass, iconFamilyPrefix, iconMaterialStyle, dataAttributes, }) {
    const [collapsed, setCollapsed] = React.useState(defaultCollapsed);
    const generatedId = React.useId();
    const bodyId = `${id || generatedId}-body`;
    const onChangeCollapse = () => {
        setCollapsed((prev) => {
            const next = !prev;
            if (onChange) {
                onChange(next);
            }
            return next;
        });
    };
    React.useEffect(() => {
        setCollapsed(defaultCollapsed);
    }, [defaultCollapsed]);
    const { icon: { familyClass, familyPrefix, materialStyle, }, iconMap: { chevronDown, chevronUp, }, } = useDContext();
    const iconOpen = React.useMemo(() => iconOpenProp || chevronDown, [chevronDown, iconOpenProp]);
    const iconClose = React.useMemo(() => iconCloseProp || chevronUp, [chevronUp, iconCloseProp]);
    return (jsxRuntime.jsxs("div", Object.assign({ id: id, className: classNames('collapse-container', className), style: style }, dataAttributes, { children: [jsxRuntime.jsxs("button", { className: "collapse-button", type: "button", onClick: onChangeCollapse, "aria-expanded": !collapsed, "aria-controls": bodyId, children: [jsxRuntime.jsx("div", { className: "flex-grow-1", children: Component }), jsxRuntime.jsx(DIcon, { className: "collapse-icon", size: "1.25rem", icon: collapsed ? iconOpen : iconClose, familyClass: iconFamilyClass !== null && iconFamilyClass !== void 0 ? iconFamilyClass : familyClass, familyPrefix: iconFamilyPrefix !== null && iconFamilyPrefix !== void 0 ? iconFamilyPrefix : familyPrefix, materialStyle: iconMaterialStyle !== null && iconMaterialStyle !== void 0 ? iconMaterialStyle : materialStyle })] }), jsxRuntime.jsx("div", { id: bodyId, className: classNames('collapse-body-wrapper', {
                    show: !collapsed,
                }), children: jsxRuntime.jsx("div", { className: "collapse-body", children: children }) })] })));
}

function formatCurrency(amount, options) {
    return currency(amount, options).format();
}

function useFormatCurrency(...args) {
    const { currency } = useDContext();
    const format = React.useCallback((value, currencyOptions) => formatCurrency(value, currencyOptions || currency), [currency]);
    const values = (args || []).map((value) => (formatCurrency(value !== null && value !== void 0 ? value : 0, currency)));
    return {
        format,
        values,
    };
}

function DCurrencyText({ value, className, style, dataAttributes, }) {
    const { values: [valueFormatted] } = useFormatCurrency(value);
    return (jsxRuntime.jsx("span", Object.assign({ className: className, style: style }, dataAttributes, { children: valueFormatted })));
}

function DDatePickerTime(_a) {
    var rest = tslib.__rest(_a, []);
    return (jsxRuntime.jsx(ForwardedDInput, Object.assign({ className: "d-datepicker-time", type: "time" }, rest)));
}

function DDatePickerInput(_a, ref) {
    var { value, onClick, id, iconEnd, className, style, inputLabel, readOnly: ignored } = _a, props = tslib.__rest(_a, ["value", "onClick", "id", "iconEnd", "className", "style", "inputLabel", "readOnly"]);
    const { iconMap: { calendar } } = useDContext();
    return (jsxRuntime.jsx(ForwardedDInput, Object.assign({ ref: ref, onClick: onClick, readOnly: true, type: "text", id: id, value: value, onIconEndClick: onClick, iconEnd: iconEnd || calendar, className: className, style: style, label: inputLabel }, props)));
}
const ForwardedDDatePickerInput = React.forwardRef(DDatePickerInput);
ForwardedDDatePickerInput.displayName = 'DDatePickerInput';

function DSelectOptionCheck(_a) {
    var { children, isSelected } = _a, props = tslib.__rest(_a, ["children", "isSelected"]);
    return (jsxRuntime.jsxs(Select.components.Option, Object.assign({}, props, { isSelected: isSelected, className: classNames('d-select__option'), children: [jsxRuntime.jsx("span", { className: classNames('d-select__check', {
                    'd-select__check--selected': isSelected,
                }), "aria-hidden": "true" }), jsxRuntime.jsx("span", { className: "d-select__label", children: children })] })));
}

function DSelectOptionIcon(_a) {
    var { children, data } = _a, props = tslib.__rest(_a, ["children", "data"]);
    return (jsxRuntime.jsxs(Select.components.Option, Object.assign({ className: classNames({
            'd-select__option--has-icon': true,
        }), data: data }, props, { children: [jsxRuntime.jsx(DIcon, { icon: data.icon }), children] })));
}

function DSelectSingleValueIconText(_a) {
    var { children, getValue } = _a, props = tslib.__rest(_a, ["children", "getValue"]);
    const [value] = getValue();
    return (jsxRuntime.jsxs(Select.components.SingleValue, Object.assign({ className: classNames({
            'd-select__control--has-icon': true,
        }), getValue: getValue }, props, { children: [jsxRuntime.jsx(DIcon, { icon: value.icon }), children] })));
}

function DSelectDropdownIndicator(props) {
    const { iconMap: { chevronDown, }, } = useDContext();
    return (jsxRuntime.jsx(Select.components.DropdownIndicator, Object.assign({}, props, { children: jsxRuntime.jsx(DIcon, { icon: chevronDown }) })));
}

function DSelectClearIndicator(props) {
    const { iconMap: { x, }, } = useDContext();
    return (jsxRuntime.jsx(Select.components.ClearIndicator, Object.assign({}, props, { children: jsxRuntime.jsx(DIcon, { icon: x }) })));
}

function DSelectMultiValueRemove(props) {
    const { iconMap: { x, }, } = useDContext();
    return (jsxRuntime.jsx(Select.components.MultiValueRemove, Object.assign({}, props, { children: jsxRuntime.jsx(DIcon, { icon: x }) })));
}

function DSelectLoadingIndicator({ innerProps, }) {
    return (jsxRuntime.jsx("div", Object.assign({ className: classNames({
            'd-select__indicator': true,
            'd-select__loading-indicator': true,
        }) }, innerProps, { children: jsxRuntime.jsx("span", { className: "spinner-border spinner-border-sm", role: "status", "aria-hidden": "true", children: jsxRuntime.jsx("span", { className: "visually-hidden", children: "Loading..." }) }) })));
}

function DSelectOptionEmoji(_a) {
    var { children, data } = _a, props = tslib.__rest(_a, ["children", "data"]);
    return (jsxRuntime.jsxs(Select.components.Option, Object.assign({ className: classNames({
            'd-select__option--has-icon': true,
        }), data: data }, props, { children: [jsxRuntime.jsx("span", { children: data.emoji }), jsxRuntime.jsx("span", { children: children })] })));
}

function DSelectSingleValueEmoji(_a) {
    var { children, getValue } = _a, props = tslib.__rest(_a, ["children", "getValue"]);
    const [value] = getValue();
    return (jsxRuntime.jsx(Select.components.SingleValue, Object.assign({ className: classNames({
            'd-select__control--has-icon': true,
        }), getValue: getValue }, props, { children: value.emoji })));
}

function DSelectSingleValueEmojiText(_a) {
    var { children, getValue } = _a, props = tslib.__rest(_a, ["children", "getValue"]);
    const [value] = getValue();
    return (jsxRuntime.jsxs(Select.components.SingleValue, Object.assign({ className: classNames({
            'd-select__control--has-icon': true,
        }), getValue: getValue }, props, { children: [jsxRuntime.jsx("span", { children: value.emoji }), jsxRuntime.jsx("span", { children: children })] })));
}

function DSelectPlaceholder(_a) {
    var { selectProps, innerProps: innerPropsProp, children } = _a, props = tslib.__rest(_a, ["selectProps", "innerProps", "children"]);
    const id = React.useMemo(() => `${selectProps.inputId}Placeholder`, [selectProps.inputId]);
    const innerProps = React.useMemo(() => (Object.assign(Object.assign({}, innerPropsProp), { id })), [innerPropsProp, id]);
    return (jsxRuntime.jsx(Select.components.Placeholder, Object.assign({ innerProps: innerProps, selectProps: selectProps }, props, { children: children })));
}

/**
 * Name of the elements an `aria-labelledby` points at, joined as the accessible
 * name computation does. Read when the message is built rather than when the
 * select renders, since the referenced elements may render after it.
 *
 * Each element contributes its own `aria-label` when it has one, and its text
 * otherwise. That covers the targets a select is labelled by in practice — a
 * heading, a span, a labelled region — without shipping the full accessible
 * name algorithm; names derived from descendants' `aria-label`, `alt` or
 * hidden content are not resolved, so pass `ariaLiveMessages` for those.
 */
function resolveLabelledBy(labelledBy) {
    if (typeof document === 'undefined')
        return '';
    return labelledBy
        .split(/\s+/)
        .map((ref) => {
        var _a, _b;
        const element = document.getElementById(ref);
        return ((_a = element === null || element === void 0 ? void 0 : element.getAttribute('aria-label')) === null || _a === void 0 ? void 0 : _a.trim()) || ((_b = element === null || element === void 0 ? void 0 : element.textContent) === null || _b === void 0 ? void 0 : _b.trim());
    })
        .filter(Boolean)
        .join(' ');
}
/**
 * Builds react-select's `guidance` live message around the control's name.
 *
 * react-select announces "<aria-label> is focused" on the first focus of the
 * input, falling back to "Select" when there is no `aria-label`. Neither a text
 * `label` nor `aria-labelledby` reaches that message, so the announcement would
 * disagree with the name assistive technology exposes.
 *
 * The name follows the accessible name precedence: `aria-labelledby`, then
 * `aria-label`, then the `<label>`. react-select does not export its default
 * messages, so this mirrors them for every context and only swaps the name.
 */
function createAriaGuidance({ labelledBy, label }) {
    return ({ 'aria-label': ariaLabel, context, isSearchable, isMulti, tabSelectsValue, isInitialFocus, }) => {
        switch (context) {
            case 'menu':
                return `Use Up and Down to choose options, press Enter to select the currently focused option, press Escape to exit the menu${tabSelectsValue ? ', press Tab to select the option and exit the menu' : ''}.`;
            case 'input': {
                if (!isInitialFocus)
                    return '';
                const name = (labelledBy && resolveLabelledBy(labelledBy)) || ariaLabel || label || 'Select';
                return `${name} is focused ${isSearchable ? ',type to refine list' : ''}, press Down to open the menu, ${isMulti ? ' press left to focus selected values' : ''}`;
            }
            case 'value':
                return 'Use left and right to toggle between focused values, press Backspace to remove the currently focused value';
            default:
                return '';
        }
    };
}

function DSelect$1(_a) {
    var { id: idProp, inputId: inputIdProp, className, style, label, hint, iconFamilyClass, iconFamilyPrefix, iconStart, iconStartFamilyClass, iconStartFamilyPrefix, iconStartAriaLabel, iconStartTabIndex, iconEnd, iconEndFamilyClass, iconEndFamilyPrefix, iconEndAriaLabel, iconEndTabIndex, invalid, valid, menuWithMaxContent = false, disabled, clearable, loading, floatingLabel = false, rtl, searchable, multi, components, defaultValue, placeholder, onIconStartClick, onIconEndClick, dataAttributes, ariaLabel, ariaLiveMessages } = _a, props = tslib.__rest(_a, ["id", "inputId", "className", "style", "label", "hint", "iconFamilyClass", "iconFamilyPrefix", "iconStart", "iconStartFamilyClass", "iconStartFamilyPrefix", "iconStartAriaLabel", "iconStartTabIndex", "iconEnd", "iconEndFamilyClass", "iconEndFamilyPrefix", "iconEndAriaLabel", "iconEndTabIndex", "invalid", "valid", "menuWithMaxContent", "disabled", "clearable", "loading", "floatingLabel", "rtl", "searchable", "multi", "components", "defaultValue", "placeholder", "onIconStartClick", "onIconEndClick", "dataAttributes", "ariaLabel", "ariaLiveMessages"]);
    const innerId = React.useId();
    const id = React.useMemo(() => idProp || innerId, [idProp, innerId]);
    // The `<label>` must point at the element react-select renders the input
    // with, so an explicit `inputId` wins over `id` for both.
    const inputId = inputIdProp || id;
    // A text label or `aria-labelledby` names the control without going through
    // `aria-label`, which is all react-select's focus announcement reads, so it
    // is handed those names explicitly. Messages passed by the consumer still
    // take precedence.
    const textLabel = hasLabelContent(label) && isTextLabel(label) ? String(label) : undefined;
    const labelledBy = props['aria-labelledby'];
    const liveMessages = React.useMemo(() => (textLabel || labelledBy
        ? Object.assign({ guidance: createAriaGuidance({ labelledBy, label: textLabel }) }, ariaLiveMessages) : ariaLiveMessages), [textLabel, labelledBy, ariaLiveMessages]);
    const handleOnIconStartClick = React.useCallback(() => {
        onIconStartClick === null || onIconStartClick === void 0 ? void 0 : onIconStartClick(defaultValue);
    }, [onIconStartClick, defaultValue]);
    const handleOnIconEndClick = React.useCallback(() => {
        onIconEndClick === null || onIconEndClick === void 0 ? void 0 : onIconEndClick(defaultValue);
    }, [onIconEndClick, defaultValue]);
    if (process.env.NODE_ENV !== 'production') {
        warnLabelUsage({
            component: 'DSelect',
            label,
            // `{...props}` is spread after `ariaLabel`, so a native `aria-label` in it
            // is the one that reaches the input, even when it is `undefined`.
            hasAccessibleName: !!('aria-label' in props ? props['aria-label'] : ariaLabel)
                || !!labelledBy,
            accessibleNameProp: 'ariaLabel',
            floatingLabel,
        });
    }
    return (jsxRuntime.jsxs("div", Object.assign({ className: classNames('d-select', className, {
            'd-select-floating': floatingLabel,
            disabled,
        }), style: style }, loading && { 'aria-busy': true }, dataAttributes, { children: [hasLabelContent(label) && (jsxRuntime.jsx(DFormLabel, { htmlFor: inputId, children: label })), jsxRuntime.jsxs("div", { className: classNames({
                    'input-group': true,
                    'has-validation': invalid,
                    disabled,
                }), children: [iconStart && (jsxRuntime.jsx("button", { type: "button", className: "input-group-text", id: `${id}Start`, onClick: handleOnIconStartClick, disabled: disabled || loading, "aria-label": iconStartAriaLabel, tabIndex: iconStartTabIndex, children: jsxRuntime.jsx(DIcon, { icon: iconStart, familyClass: iconStartFamilyClass, familyPrefix: iconStartFamilyPrefix }) })), jsxRuntime.jsx(Select, Object.assign({ id: `${id}Container`, inputId: inputId, "aria-label": ariaLabel !== null && ariaLabel !== void 0 ? ariaLabel : (hasLabelContent(label) || props['aria-labelledby'] ? undefined : 'Search for an option'), ariaLiveMessages: liveMessages, styles: {
                            control: (base) => (Object.assign(Object.assign({}, base), { minHeight: 'unset' })),
                            container: (base) => (Object.assign(Object.assign({}, base), { flex: 1 })),
                            menu: (base) => (Object.assign(Object.assign({}, base), { width: menuWithMaxContent ? 'max-context' : '100%', zIndex: 1000 })),
                        }, className: classNames('d-select-component', {
                            'is-invalid': invalid,
                            'is-valid': valid,
                        }), classNamePrefix: "d-select", isDisabled: disabled, isClearable: clearable, isLoading: loading, isRtl: rtl, isSearchable: searchable, isMulti: multi, defaultValue: defaultValue, placeholder: floatingLabel ? '' : placeholder, unstyled: true, components: Object.assign({ Placeholder: DSelectPlaceholder, DropdownIndicator: DSelectDropdownIndicator, ClearIndicator: DSelectClearIndicator, MultiValueRemove: DSelectMultiValueRemove, LoadingIndicator: DSelectLoadingIndicator }, components) }, props)), (iconEnd && !loading) && (jsxRuntime.jsx("button", { type: "button", className: "input-group-text", id: `${id}End`, onClick: handleOnIconEndClick, disabled: disabled || loading, "aria-label": iconEndAriaLabel, tabIndex: iconEndTabIndex, children: iconEnd && (jsxRuntime.jsx(DIcon, { icon: iconEnd, familyClass: iconEndFamilyClass, familyPrefix: iconEndFamilyPrefix })) }))] }), hint && (jsxRuntime.jsx("div", { className: "form-text", id: `${id}Hint`, children: hint }))] })));
}
var DSelect = Object.assign(DSelect$1, {
    OptionCheck: DSelectOptionCheck,
    OptionIcon: DSelectOptionIcon,
    SingleValueIconText: DSelectSingleValueIconText,
    DropdownIndicator: DSelectDropdownIndicator,
    ClearIndicator: DSelectClearIndicator,
    MultiValueRemove: DSelectMultiValueRemove,
    LoadingIndicator: DSelectLoadingIndicator,
    OptionEmoji: DSelectOptionEmoji,
    SingleValueEmoji: DSelectSingleValueEmoji,
    SingleValueEmojiText: DSelectSingleValueEmojiText,
    Placeholder: DSelectPlaceholder,
});

var PickerType;
(function (PickerType) {
    PickerType["Default"] = "default";
    PickerType["Quarter"] = "quarter";
    PickerType["Month"] = "month";
    PickerType["Year"] = "year";
})(PickerType || (PickerType = {}));
function DDatePickerHeaderSelector({ date, changeYear, changeMonth, decreaseMonth, increaseMonth, decreaseYear, increaseYear, monthDate, formatHeaderDate = 'EE, LLLL d', pickerType, prevMonthButtonDisabled, nextMonthButtonDisabled, monthsShown = 1, iconPrev, iconNext, prevYearButtonDisabled, nextYearButtonDisabled, prevMonthAriaLabel = 'decrease month', nextMonthAriaLabel = 'increase month', prevYearAriaLabel = 'decrease year', nextYearAriaLabel = 'increase year', iconSize, style, className, minYearSelect = 1900, maxYearSelect = 2100, showHeaderSelectors = false, customHeaderCount, locale, }) {
    const { iconMap: { chevronLeft, chevronRight, }, } = useDContext();
    const arrayYears = React.useMemo(() => Array.from({ length: maxYearSelect - minYearSelect + 1 }, (_, index) => minYearSelect + index), [maxYearSelect, minYearSelect]);
    const years = React.useMemo(() => arrayYears.map((year) => ({
        label: year.toString(),
        value: year,
    })), [arrayYears]);
    const defaultYear = React.useMemo(() => years.find((year) => year.value === dateFns.getYear(monthDate)), [monthDate, years]);
    const arrayMonths = React.useMemo(() => Array.from({ length: 12 }, (_, i) => dateFns.format(new Date(2000, i), 'LLLL', { locale })), [locale]);
    const months = React.useMemo(() => arrayMonths.map((month, i) => ({
        label: month,
        value: i,
    })), [arrayMonths]);
    const defaultMonth = React.useMemo(() => ({
        label: arrayMonths[dateFns.getMonth(monthDate)],
        value: dateFns.getMonth(monthDate),
    }), [arrayMonths, monthDate]);
    const getYearRange = React.useCallback(() => {
        const blockIndex = Math.floor((date.getFullYear() - 1) / 12);
        const startYear = blockIndex * 12 + 1;
        const endYear = startYear + 11;
        return [startYear, endYear];
    }, [date]);
    const [startYear, endYear] = getYearRange();
    if (pickerType === PickerType.Year) {
        return (jsxRuntime.jsxs("div", { className: classNames('react-datepicker__header-selector react-datepicker__header-year-selector', className), style: style, children: [jsxRuntime.jsx(DButtonIcon, { icon: iconPrev || chevronLeft, size: iconSize, variant: "link", onClick: decreaseYear, disabled: prevYearButtonDisabled, "aria-label": prevYearAriaLabel, className: "header-button" }), jsxRuntime.jsx("p", { children: `${startYear} - ${endYear}` }), jsxRuntime.jsx(DButtonIcon, { icon: iconNext || chevronRight, size: iconSize, variant: "link", onClick: increaseYear, disabled: nextYearButtonDisabled, "aria-label": nextYearAriaLabel, className: "header-button" })] }));
    }
    if (pickerType === PickerType.Quarter || pickerType === PickerType.Month) {
        return (jsxRuntime.jsxs("div", { className: classNames(`react-datepicker__header-selector react-datepicker__header-${pickerType}-selector`, className), style: style, children: [jsxRuntime.jsx(DButtonIcon, { icon: iconPrev || chevronLeft, size: iconSize, variant: "link", onClick: decreaseYear, disabled: prevMonthButtonDisabled, "aria-label": prevMonthAriaLabel, className: "header-button", style: { visibility: customHeaderCount === 0 ? 'visible' : 'hidden' } }), jsxRuntime.jsx("div", { className: "react-datepicker__header-year-selector", children: showHeaderSelectors ? (jsxRuntime.jsx(DSelect, { options: years, value: defaultYear, defaultValue: defaultYear, onChange: (year) => changeYear(Number(year === null || year === void 0 ? void 0 : year.value)), searchable: false })) : (jsxRuntime.jsx("p", { children: defaultYear === null || defaultYear === void 0 ? void 0 : defaultYear.label })) }), jsxRuntime.jsx(DButtonIcon, { icon: iconNext || chevronRight, size: iconSize, variant: "link", onClick: increaseYear, disabled: nextMonthButtonDisabled, "aria-label": nextMonthAriaLabel, className: "header-button", style: { visibility: customHeaderCount === monthsShown - 1 ? 'visible' : 'hidden' } })] }));
    }
    return (jsxRuntime.jsxs(jsxRuntime.Fragment, { children: [jsxRuntime.jsxs("div", { className: "datepicker-top-header", children: [showHeaderSelectors && (jsxRuntime.jsx(DSelect, { options: years, value: defaultYear, defaultValue: defaultYear, onChange: (year) => changeYear(Number(year === null || year === void 0 ? void 0 : year.value)), searchable: false, className: "custom-year-selector" })), jsxRuntime.jsx("h4", { className: "datepicker-top-header-title", children: dateFns.format(monthDate, formatHeaderDate, { locale }) })] }), jsxRuntime.jsxs("div", { className: classNames('react-datepicker__header-selector react-datepicker__header-day-selector', className), style: style, children: [jsxRuntime.jsx(DButtonIcon, { icon: iconPrev || chevronLeft, size: iconSize, variant: "link", onClick: decreaseMonth, disabled: prevMonthButtonDisabled, "aria-label": prevMonthAriaLabel, className: "header-button", style: { visibility: customHeaderCount === 0 ? 'visible' : 'hidden' } }), showHeaderSelectors ? (jsxRuntime.jsx(DSelect, { options: months, value: defaultMonth, defaultValue: defaultMonth, onChange: (month) => changeMonth((month === null || month === void 0 ? void 0 : month.value) || 0), searchable: false, className: "custom-month-selector" })) : (jsxRuntime.jsx("p", { children: `${defaultMonth.label} ${defaultYear === null || defaultYear === void 0 ? void 0 : defaultYear.label}` })), jsxRuntime.jsx(DButtonIcon, { icon: iconNext || chevronRight, size: iconSize, variant: "link", onClick: increaseMonth, disabled: nextMonthButtonDisabled, "aria-label": nextMonthAriaLabel, className: "header-button", style: { visibility: customHeaderCount === monthsShown - 1 ? 'visible' : 'hidden' } })] })] }));
}

function DDatePicker(_a) {
    var { inputLabel, inputHint, inputAriaLabel, ariaLabelInputTime, inputActionAriaLabel = 'open calendar', inputId = 'input-calendar', timeId = 'input-time', timeInputLabel, minYearSelect, maxYearSelect, iconHeaderSize, iconMaterialStyle, iconInput, headerPrevMonthAriaLabel, headerNextMonthAriaLabel, invalid = false, valid = false, renderCustomHeader: renderCustomHeaderProp, className, dateFormatCalendar: dateFormatCalendarProp, style, dataAttributes, placeholder, showHeaderSelectors, formatHeaderDate } = _a, props = tslib.__rest(_a, ["inputLabel", "inputHint", "inputAriaLabel", "ariaLabelInputTime", "inputActionAriaLabel", "inputId", "timeId", "timeInputLabel", "minYearSelect", "maxYearSelect", "iconHeaderSize", "iconMaterialStyle", "iconInput", "headerPrevMonthAriaLabel", "headerNextMonthAriaLabel", "invalid", "valid", "renderCustomHeader", "className", "dateFormatCalendar", "style", "dataAttributes", "placeholder", "showHeaderSelectors", "formatHeaderDate"]);
    // Some test runtimes can resolve react-datepicker as a module object.
    // Normalize to a renderable component for both function and { default } shapes.
    const SafeDatePicker = React.useMemo(() => {
        const interopDefault = DatePicker.default;
        if (interopDefault !== undefined) {
            return interopDefault;
        }
        if (typeof DatePicker === 'function') {
            return DatePicker;
        }
        return DatePicker;
    }, []);
    const pickerType = React.useMemo(() => {
        if (props.showQuarterYearPicker)
            return PickerType.Quarter;
        if (props.showMonthYearPicker)
            return PickerType.Month;
        if (props.showYearPicker)
            return PickerType.Year;
        return PickerType.Default;
    }, [
        props.showQuarterYearPicker,
        props.showMonthYearPicker,
        props.showYearPicker,
    ]);
    const DatePickerHeader = React.useCallback((headerProps) => (jsxRuntime.jsx(DDatePickerHeaderSelector, Object.assign({}, headerProps, { monthsShown: props.monthsShown, prevMonthAriaLabel: headerPrevMonthAriaLabel, nextMonthAriaLabel: headerNextMonthAriaLabel, iconSize: iconHeaderSize, minYearSelect: minYearSelect, maxYearSelect: maxYearSelect, pickerType: pickerType, showHeaderSelectors: showHeaderSelectors, formatHeaderDate: formatHeaderDate, locale: props.locale }))), [
        headerPrevMonthAriaLabel,
        headerNextMonthAriaLabel,
        iconHeaderSize,
        minYearSelect,
        maxYearSelect,
        pickerType,
        showHeaderSelectors,
        formatHeaderDate,
        props.monthsShown,
        props.locale,
    ]);
    const defaultRenderCustomHeader = React.useCallback((headerProps) => (jsxRuntime.jsx(DatePickerHeader, Object.assign({}, headerProps))), [DatePickerHeader]);
    const renderCustomHeader = React.useMemo(() => (renderCustomHeaderProp || defaultRenderCustomHeader), [defaultRenderCustomHeader, renderCustomHeaderProp]);
    return (jsxRuntime.jsx(SafeDatePicker, Object.assign({}, dataAttributes, props, { calendarClassName: "d-date-picker", renderCustomHeader: renderCustomHeader, placeholderText: placeholder, customInput: (jsxRuntime.jsx(ForwardedDDatePickerInput, { id: inputId, "aria-label": inputAriaLabel, iconEndAriaLabel: inputActionAriaLabel, iconMaterialStyle: iconMaterialStyle, iconEnd: iconInput, inputLabel: inputLabel, className: className, style: style, invalid: invalid, valid: valid, hint: inputHint })), customTimeInput: (jsxRuntime.jsx(DDatePickerTime, { id: timeId, "aria-label": ariaLabelInputTime })) })));
}

function DLayoutPane({ className, style, children, cols, colsXs, colsSm, colsMd, colsLg, colsXl, colsXxl, dataAttributes, }) {
    const colsClass = cols ? `g-col-${cols}` : undefined;
    const colsXsClass = colsXs ? `g-col-${colsXs}` : undefined;
    const colsSmClass = colsSm ? `g-col-sm-${colsSm}` : undefined;
    const colsMdClass = colsMd ? `g-col-md-${colsMd}` : undefined;
    const colsLgClass = colsLg ? `g-col-lg-${colsLg}` : undefined;
    const colsXlClass = colsXl ? `g-col-xl-${colsXl}` : undefined;
    const colsXxlClass = colsXxl ? `g-col-xxl-${colsXxl}` : undefined;
    return (jsxRuntime.jsx("div", Object.assign({ className: classNames(colsClass, colsXsClass, colsSmClass, colsMdClass, colsLgClass, colsXlClass, colsXxlClass, className), style: style }, dataAttributes, { children: children })));
}

function DLayout$1({ className, style, children, gap, columns, gapSm, gapMd, gapLg, gapXl, gapXxl, dataAttributes, }) {
    const gapClasses = classNames({
        [`gap-${gap}`]: gap !== undefined,
        [`gap-sm-${gapSm}`]: gapSm !== undefined,
        [`gap-md-${gapMd}`]: gapMd !== undefined,
        [`gap-lg-${gapLg}`]: gapLg !== undefined,
        [`gap-xl-${gapXl}`]: gapXl !== undefined,
        [`gap-xxl-${gapXxl}`]: gapXxl !== undefined,
    });
    const styleWithColumns = Object.assign(Object.assign({}, style), { '--bs-columns': columns });
    return (jsxRuntime.jsx("div", Object.assign({ style: styleWithColumns, className: classNames('grid', gapClasses, className) }, dataAttributes, { children: children })));
}
var DLayout = Object.assign(DLayout$1, {
    Pane: DLayoutPane,
});

function normalizeValue(value) {
    return value !== null && value !== void 0 ? value : '';
}
function DInputSearch(_a, ref) {
    var { debounceMs = 300, onChange, onImmediateChange, value, defaultValue, placeholder = 'Search...' } = _a, props = tslib.__rest(_a, ["debounceMs", "onChange", "onImmediateChange", "value", "defaultValue", "placeholder"]);
    const inputRef = useProvidedRefOrCreate(ref);
    const isControlled = value !== undefined;
    const onChangeRef = React.useRef(onChange);
    onChangeRef.current = onChange;
    const [internalValue, setInternalValue] = React.useState(normalizeValue(isControlled ? value : defaultValue));
    // null = no keystroke has occurred yet (skip debounce on mount)
    const [pendingValue, setPendingValue] = React.useState(null);
    React.useEffect(() => {
        if (!isControlled)
            return;
        setInternalValue(normalizeValue(value));
    }, [isControlled, value]);
    const handleChange = React.useCallback((nextValue) => {
        if (!isControlled) {
            setInternalValue(nextValue);
        }
        setPendingValue(nextValue);
        onImmediateChange === null || onImmediateChange === void 0 ? void 0 : onImmediateChange(nextValue);
    }, [isControlled, onImmediateChange]);
    React.useEffect(() => {
        var _a;
        let timeoutId;
        if (pendingValue !== null) {
            if (debounceMs <= 0) {
                (_a = onChangeRef.current) === null || _a === void 0 ? void 0 : _a.call(onChangeRef, pendingValue);
                setPendingValue(null);
            }
            else {
                timeoutId = window.setTimeout(() => {
                    var _a;
                    (_a = onChangeRef.current) === null || _a === void 0 ? void 0 : _a.call(onChangeRef, pendingValue);
                    setPendingValue(null);
                }, debounceMs);
            }
        }
        return () => {
            window.clearTimeout(timeoutId);
        };
    }, [debounceMs, pendingValue]);
    return (jsxRuntime.jsx(ForwardedDInput, Object.assign({ ref: inputRef }, props, { type: "search", value: internalValue, onChange: handleChange, placeholder: placeholder })));
}
const ForwardedDInputSearch = React.forwardRef(DInputSearch);
ForwardedDInputSearch.displayName = 'DInputSearch';

function DInputMask(props, ref) {
    return (jsxRuntime.jsx(mask.InputMask, Object.assign({ ref: ref, component: ForwardedDInput }, props)));
}
const ForwardedDInputMask = React.forwardRef(DInputMask);
ForwardedDInputMask.displayName = 'DInputMask';

function formatValue(value, currencyOptions) {
    if (value === undefined) {
        return '';
    }
    return currency(value, Object.assign(Object.assign({}, currencyOptions), { symbol: '' })).format();
}
/**
 * State and handlers for a currency input: a formatted string while the field
 * is idle and the raw number while it is being edited.
 *
 * `minValue`/`maxValue` bound the value. With `clamp` (default `true`) an
 * out-of-range value is brought into range whenever it is not being typed:
 * on mount, when `value` or the bounds change, and on blur. Every time the
 * clamp changes the value, `onChange` receives the clamped number, so the
 * input and the consumer's state never disagree. While the field is focused
 * the typed number is reported as is, so a partial entry is not rewritten.
 *
 * With `clamp: false` the value is never changed: the bounds only feed
 * `isOverMax` / `isUnderMin`, so the consumer can show its own message (e.g.
 * "You exceeded the limit") and keep the entered amount.
 *
 * Controlled usage follows the same contract as a native controlled input:
 * reflect `onChange` into `value` in the same event (`setState` in the
 * handler). The hook keeps showing `value` whenever it isn't being edited, so
 * a consumer can reject a change by keeping `value` as it was. Deferring the
 * update (a timer, awaiting a request) makes the hook see a stale `value` in
 * between: the field can flash the previous amount and a clamp can be
 * reported again when the deferred value arrives.
 */
function useInputCurrency(currencyOptions, value, onFocus, onChange, onBlur, ref, minValue, maxValue, clamp = true) {
    const inputRef = useProvidedRefOrCreate(ref);
    const onChangeRef = React.useRef(onChange);
    onChangeRef.current = onChange;
    // Last clamp reported through `onChange`, as the value it came from and the
    // value it produced. StrictMode replays effects, and a consumer may reflect
    // `onChange` asynchronously, both before `value` catches up: the same clamp
    // must not be reported twice.
    const lastReportedClampRef = React.useRef(null);
    const clampValue = React.useCallback((newValue) => {
        if (newValue === undefined || !clamp) {
            return newValue;
        }
        let clampedValue = newValue;
        if (minValue !== undefined) {
            clampedValue = Math.max(clampedValue, minValue);
        }
        if (maxValue !== undefined) {
            clampedValue = Math.min(clampedValue, maxValue);
        }
        return clampedValue;
    }, [minValue, maxValue, clamp]);
    const [innerType, setInnerType] = React.useState('text');
    const [innerNumber, setInnerNumber] = React.useState(() => clampValue(value));
    const handleOnFocus = React.useCallback((event) => {
        event.stopPropagation();
        setInnerType('number');
        onFocus === null || onFocus === void 0 ? void 0 : onFocus(event);
    }, [onFocus]);
    const handleOnBlur = React.useCallback((event) => {
        event.stopPropagation();
        setInnerType('text');
        const clampedNumber = clampValue(innerNumber);
        if (clampedNumber !== innerNumber) {
            setInnerNumber(clampedNumber);
            // Recorded before notifying, so the sync effect that runs when editing
            // ends doesn't report the same clamp again while `value` still holds the
            // typed number.
            lastReportedClampRef.current = { from: value, to: clampedNumber };
            onChange === null || onChange === void 0 ? void 0 : onChange(clampedNumber);
        }
        onBlur === null || onBlur === void 0 ? void 0 : onBlur(event);
    }, [onBlur, innerNumber, clampValue, onChange, value]);
    const handleOnChange = React.useCallback((newValue) => {
        const newNumber = (newValue === undefined || newValue === '') ? undefined : Number(newValue);
        if (newNumber !== innerNumber) {
            setInnerNumber(newNumber);
            onChange === null || onChange === void 0 ? void 0 : onChange(newNumber);
        }
    }, [onChange, innerNumber]);
    const isEditing = innerType === 'number';
    // Keep the inner value in sync with `value` and the bounds. While the user
    // is typing, the consumer echoes the typed number back through `value`, so
    // it is taken as is; otherwise it is clamped, and a clamp that changes it is
    // reported through `onChange`.
    React.useEffect(() => {
        var _a;
        const nextNumber = isEditing ? value : clampValue(value);
        if (nextNumber !== innerNumber) {
            setInnerNumber(nextNumber);
        }
        if (nextNumber !== value) {
            const last = lastReportedClampRef.current;
            if (!last || last.from !== value || last.to !== nextNumber) {
                lastReportedClampRef.current = { from: value, to: nextNumber };
                (_a = onChangeRef.current) === null || _a === void 0 ? void 0 : _a.call(onChangeRef, nextNumber);
            }
        }
        else {
            lastReportedClampRef.current = null;
        }
        // `innerNumber` is read, not tracked: the effect reacts to the consumer's
        // value and to the bounds, not to its own updates.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [value, clampValue, isEditing]);
    // Derived, not stored: the formatted text always matches the current number
    // and options, even when both change in the same render. It depends on the
    // options object itself, so a new custom `format` function is honored too;
    // formatting is cheap and doesn't feed the synchronization effect.
    const innerString = React.useMemo(() => formatValue(innerNumber, currencyOptions), [innerNumber, currencyOptions]);
    const innerValue = React.useMemo(() => { var _a; return (innerType === 'number' ? (_a = innerNumber === null || innerNumber === void 0 ? void 0 : innerNumber.toString()) !== null && _a !== void 0 ? _a : '' : innerString); }, [innerType, innerNumber, innerString]);
    const isOverMax = maxValue !== undefined && innerNumber !== undefined && innerNumber > maxValue;
    const isUnderMin = minValue !== undefined && innerNumber !== undefined && innerNumber < minValue;
    return {
        inputRef,
        innerValue,
        innerType,
        isOverMax,
        isUnderMin,
        handleOnFocus,
        handleOnChange,
        handleOnBlur,
    };
}

function useDisableInputWheel(ref) {
    const inputRef = useProvidedRefOrCreate(ref);
    const handleOnWheel = React.useCallback((event) => {
        var _a;
        event.stopPropagation();
        (_a = inputRef.current) === null || _a === void 0 ? void 0 : _a.blur();
    }, [inputRef]);
    return {
        handleOnWheel,
    };
}

function useItemSelection({ getItemIdentifier: getItemIdentifierProp, previousSelected = [], } = {}) {
    const getItemIdentifier = React.useCallback((item) => (String(getItemIdentifierProp ? getItemIdentifierProp(item) : item.id)), [getItemIdentifierProp]);
    const [selectionMap, setSelectionMap] = React.useState(() => new Map(previousSelected.map((item) => [getItemIdentifier(item), item])));
    const selectedItems = React.useMemo(() => Array.from(selectionMap.values()), [selectionMap]);
    const setSelectedItems = React.useCallback((items) => {
        setSelectionMap(new Map(items.map((item) => [getItemIdentifier(item), item])));
    }, [getItemIdentifier]);
    const isSelectedItem = React.useCallback((item) => selectionMap.has(getItemIdentifier(item)), [getItemIdentifier, selectionMap]);
    const toggleSelectedItem = React.useCallback((item) => {
        const identifier = getItemIdentifier(item);
        setSelectionMap((prev) => {
            const newMap = new Map(prev);
            if (newMap.has(identifier)) {
                newMap.delete(identifier);
            }
            else {
                newMap.set(identifier, item);
            }
            return newMap;
        });
    }, [getItemIdentifier]);
    const resetSelectedItems = React.useCallback(() => setSelectionMap(new Map()), []);
    return {
        selectedItems,
        isSelectedItem,
        toggleSelectedItem,
        resetSelectedItems,
        setSelectedItems,
    };
}

/**
 * Hook to display a confirmation modal.
 *
 * Renders into the portal node specified by `DConfirmModalContainer` (typically `#d-portal`).
 * The confirm modal floats above the portal stack and handles its own Escape key,
 * preventing interference with underlying modals.
 *
 * Requires both `DContextProvider` wrapping your application AND an explicit
 * `<DConfirmModalContainer nodeId="d-portal" />` mounted in your app.
 *
 * @example
 * function App() {
 *   return (
 *     <DContextProvider>
 *       <YourContent />
 *       <DConfirmModalContainer nodeId="d-portal" />
 *     </DContextProvider>
 *   );
 * }
 *
 * function MyComponent() {
 *   const confirm = useConfirmModal({
 *     title: 'Delete Account',
 *     message: 'This action cannot be undone.',
 *     critical: { code: 'DELETE ACCOUNT' },
 *     onConfirm: async () => { await deleteAccount(); },
 *   });
 *
 *   return <DButton onClick={confirm.open} text="Delete" color="danger" />;
 * }
 */
function useConfirmModal(config) {
    const store = useConfirmModalStore();
    const idRef = React.useRef(`confirm-modal-${Math.random().toString(36).slice(2)}`);
    const close = React.useCallback(() => {
        store.remove(idRef.current);
        queueMicrotask(() => {
            var _a;
            (_a = config.onClose) === null || _a === void 0 ? void 0 : _a.call(config);
        });
    }, [store, config]);
    const open = React.useCallback(() => {
        const handleConfirmAction = async () => {
            try {
                await config.onConfirm();
                store.remove(idRef.current);
            }
            catch (_a) {
                // Keep modal open on error
            }
        };
        // Remove any existing entry with this id to prevent duplicates on re-entrancy
        store.remove(idRef.current);
        store.push(Object.assign(Object.assign({}, config), { id: idRef.current, onConfirmAction: handleConfirmAction, onCloseAction: close }));
    }, [store, config, close]);
    return { open };
}

/**
 * Generic seconds-based countdown hook.
 *
 * Starts counting down from `seconds` to `0` and exposes `restartCountdown`
 * to reset and restart the timer (e.g. for "resend code in Xs" patterns,
 * session-expiry banners, or any other cooldown/throttle UI).
 *
 * @example
 * const { secondsLeft, restartCountdown } = useCountdown(30);
 */
function useCountdown(seconds) {
    const [secondsLeft, setSecondsLeft] = React.useState(seconds);
    const [isActive, setIsActive] = React.useState(true);
    const resetCountdown = React.useCallback((newSeconds = seconds) => {
        setIsActive(false);
        setSecondsLeft(newSeconds);
    }, [seconds]);
    const restartCountdown = React.useCallback(() => {
        resetCountdown(seconds);
        setIsActive(true);
    }, [resetCountdown, seconds]);
    React.useEffect(() => {
        if (!isActive) {
            return () => { };
        }
        const interval = setInterval(() => {
            setSecondsLeft((prevSeconds) => {
                const newSeconds = prevSeconds - 1;
                if (newSeconds <= 0) {
                    clearInterval(interval);
                    setIsActive(false);
                    return 0;
                }
                return newSeconds;
            });
        }, 1000);
        return () => clearInterval(interval);
    }, [isActive]);
    return { secondsLeft, restartCountdown };
}

/**
 * Headless hook exposing the same OTP logic used internally by `DOtp`
 * (code state, length + correctness validation, submit action and resend
 * countdown), without any bundled markup/styles.
 *
 * Use this when the default `DOtp` component doesn't match your design and
 * you need to build a fully custom UI while reusing the same behavior.
 *
 * Internally composes `useCountdown` for the resend timer and re-exposes
 * `secondsLeft`/`restartCountdown`, so there is no need to call
 * `useCountdown` separately.
 *
 * `invalid` becomes `true` both when the OTP is shorter than `otpSize` and
 * when `action` throws/rejects (e.g. the backend rejected the entered code
 * as incorrect). In the latter case, the thrown value is exposed as `error`
 * so custom UIs can render an appropriate message (e.g. "Invalid code" vs.
 * "Enter all digits"). `invalid`/`error` are cleared automatically as soon
 * as the user edits the code via `setOtp`.
 *
 * @example
 * function CustomOtp() {
 *   const {
 *     otp,
 *     setOtp,
 *     invalid,
 *     error,
 *     submit,
 *     isLoading,
 *     secondsLeft,
 *     restartCountdown,
 *   } = useOtp({ action: async () => verifyOtp(otp), otpSize: 6, seconds: 15 });
 *
 *   return (
 *     <>
 *       <MyCustomPinInput value={otp} onChange={setOtp} invalid={invalid} />
 *       {invalid && <span>{error ? 'Invalid code' : 'Enter all digits'}</span>}
 *       <button disabled={isLoading} onClick={() => { submit().catch(() => {}); }}>
 *         {isLoading ? 'Submitting...' : 'Submit'}
 *       </button>
 *       <button disabled={secondsLeft > 0} onClick={restartCountdown}>
 *         Resend {secondsLeft > 0 ? `(${secondsLeft}s)` : ''}
 *       </button>
 *     </>
 *   );
 * }
 */
function useOtp({ action, otpSize = 6, seconds = 15, }) {
    const [otp, setOtpValue] = React.useState('');
    const [invalid, setInvalid] = React.useState(false);
    const [error, setError] = React.useState(null);
    const [isLoading, setIsLoading] = React.useState(false);
    const { secondsLeft, restartCountdown } = useCountdown(seconds);
    const setOtp = React.useCallback((value) => {
        setOtpValue((prevOtp) => {
            // Guard against no-op calls (e.g. DInputPin re-notifying the same
            // value when its onChange reference changes) so we don't wipe out
            // an `invalid`/`error` state that was just set by submit().
            if (prevOtp === value) {
                return prevOtp;
            }
            setInvalid(false);
            setError(null);
            return value;
        });
    }, []);
    const submit = React.useCallback(async () => {
        if (otp.length < otpSize) {
            setInvalid(true);
            setError(null);
            return;
        }
        setIsLoading(true);
        try {
            await action();
            setInvalid(false);
            setError(null);
        }
        catch (err) {
            setInvalid(true);
            setError(err);
            throw err;
        }
        finally {
            setIsLoading(false);
        }
    }, [
        otp.length,
        action,
        otpSize,
    ]);
    return {
        otp,
        setOtp,
        invalid,
        error,
        submit,
        isLoading,
        secondsLeft,
        restartCountdown,
    };
}

/**
 * Backs a value that the consumer may or may not drive, so a control works in
 * both modes without a copy of the state drifting away from the props.
 *
 * A control counts as controlled only when the consumer passes the value *and*
 * an `onChange` to push it back. The value on its own has always meant "start
 * here" in this library — `<DInputCheck type="radio" checked />` inside a radio
 * group, for one — so treating it as controlled would silently freeze those
 * controls, and React emits no warning to say why: the components always attach
 * their own `onChange` handler.
 *
 * @param value the value coming from props, or `undefined` when not passed.
 * @param isControlled whether the consumer can drive the value back.
 * @param initialValue what to start from when no value is passed.
 * @returns the value to render, and a setter to call on every user change.
 */
function useControlledState(value, isControlled, initialValue) {
    const [internalValue, setInternalValue] = React.useState(value === undefined ? initialValue : value);
    // The internal copy follows `value` in both modes.
    //
    // Uncontrolled, `value` without an `onChange` still means "start here", and a
    // later flip of it from outside must still land — but between flips the
    // control has to keep moving on its own, which is why this depends on `value`
    // alone and not on `internalValue`.
    //
    // Controlled, the copy is not what gets rendered, but it is what the control
    // falls back to if the consumer later stops passing a value — `value={locked
    // ? undefined : x}`, say. Keeping it current means that hand-off carries on
    // from where the control is instead of snapping back to the mount-time seed.
    React.useEffect(() => {
        if (value === undefined) {
            return;
        }
        setInternalValue(value);
    }, [value]);
    const setValue = React.useCallback((next) => {
        if (isControlled) {
            return;
        }
        setInternalValue(next);
    }, [isControlled]);
    return [
        isControlled && value !== undefined ? value : internalValue,
        setValue,
    ];
}

function DInputCounter(_a, ref) {
    var { minValue, maxValue, value, defaultValue, invalid, iconStart: iconStartProp, iconEnd: iconEndProp, iconStartAriaLabel = 'decrease action', iconEndAriaLabel = 'increase action', style, onChange } = _a, props = tslib.__rest(_a, ["minValue", "maxValue", "value", "defaultValue", "invalid", "iconStart", "iconEnd", "iconStartAriaLabel", "iconEndAriaLabel", "style", "onChange"]);
    const { handleOnWheel, } = useDisableInputWheel(ref);
    const inputRef = useProvidedRefOrCreate(ref);
    // See `useControlledState` for why `onChange` takes part in this decision.
    const isControlled = value !== undefined && onChange !== undefined;
    const [currentValue, setCurrentValue] = useControlledState(value, isControlled, defaultValue !== null && defaultValue !== void 0 ? defaultValue : minValue);
    // The step handlers move *from* the current value rather than replacing it,
    // so they need the latest one even when several clicks land in the same React
    // batch and no render has happened in between — the functional update this
    // replaced handled that on its own. Written on every render so it follows the
    // props, and by `commitValue` so a second step in the same batch starts from
    // where the first left off instead of collapsing into it.
    const currentValueRef = React.useRef(currentValue);
    currentValueRef.current = currentValue;
    // `onChange` used to be called from an effect watching the internal value,
    // which made controlling the counter impossible: a controlled counter never
    // moves that value, so the effect never fired. Reporting from the handlers
    // instead works in both modes.
    const commitValue = React.useCallback((newValue) => {
        // Clicking at a bound, or typing the value that is already there, is not a
        // change. The effect this replaced watched the value itself and so stayed
        // quiet too; without this a batch of clicks against `minValue` would report
        // the same number once per click.
        if (newValue === currentValueRef.current) {
            return;
        }
        // Only the uncontrolled path moves the ref ahead of a render. There the
        // component owns the value, so a second step in the same batch has to build
        // on the first. Controlled, the prop is the truth and every step proposes
        // from it: a parent that rejects without re-rendering — `onChange={() => {}}`,
        // or a setter returning the previous state — never re-runs the assignment
        // above, so a speculative ref would climb away from the value on screen and
        // each further click would report a number further from it.
        if (!isControlled) {
            currentValueRef.current = newValue;
        }
        setCurrentValue(newValue);
        onChange === null || onChange === void 0 ? void 0 : onChange(newValue);
    }, [isControlled, setCurrentValue, onChange]);
    // Consumers have always been handed the starting value through `onChange` on
    // mount, and some seed their state with it, so that one call stays. The ref
    // keeps it to the first run: the old effect also re-fired on every render
    // that passed a fresh inline `onChange`. Nothing is marked as reported until
    // there is a handler to report to, so a counter mounted without `onChange`
    // still hands over its starting value once one is attached.
    const hasReportedInitialValue = React.useRef(false);
    React.useEffect(() => {
        if (hasReportedInitialValue.current || !onChange) {
            return;
        }
        hasReportedInitialValue.current = true;
        onChange(currentValue);
    }, [onChange, currentValue]);
    // `value` used to default to `minValue`, so a counter left to its own devices
    // re-seeded — and reported — whenever `minValue` moved. Consumers use it as a
    // live bound, so that stays; an explicit `value` or `defaultValue` opts out,
    // exactly as passing `value` did before. The ref keeps this to real changes,
    // so mounting still reports once and a click is never undone.
    const hasExplicitStartingValue = value !== undefined || defaultValue !== undefined;
    const previousMinValue = React.useRef(minValue);
    React.useEffect(() => {
        if (previousMinValue.current === minValue) {
            return;
        }
        previousMinValue.current = minValue;
        if (hasExplicitStartingValue) {
            return;
        }
        commitValue(minValue);
    }, [hasExplicitStartingValue, minValue, commitValue]);
    const handleOnChange = React.useCallback((newValue) => {
        commitValue(Number(newValue || '0'));
    }, [commitValue]);
    const handleOnIconStartClick = React.useCallback(() => {
        commitValue(Math.max(currentValueRef.current - 1, minValue));
    }, [commitValue, minValue]);
    const handleOnIconEndClick = React.useCallback(() => {
        commitValue(Math.min(currentValueRef.current + 1, maxValue));
    }, [commitValue, maxValue]);
    const generateStyleVariables = React.useMemo(() => (Object.assign(Object.assign({}, style), { [`--${PREFIX_BS}form-control-component-text-align`]: 'center' })), [style]);
    const valueString = React.useMemo(() => (currentValue.toString()), [currentValue]);
    const internalIsInvalid = React.useMemo(() => (!(currentValue >= minValue && currentValue <= maxValue)), [currentValue, minValue, maxValue]);
    const { iconMap: { input } } = useDContext();
    const iconEnd = React.useMemo(() => iconEndProp || input.increase, [iconEndProp, input.increase]);
    const iconStart = React.useMemo(() => iconStartProp || input.decrease, [iconStartProp, input.decrease]);
    return (jsxRuntime.jsx(ForwardedDInput, Object.assign({ ref: inputRef, value: valueString, style: generateStyleVariables, iconStart: iconStart, iconEnd: iconEnd, invalid: internalIsInvalid || invalid, type: "number", onChange: handleOnChange, onWheel: handleOnWheel, onIconStartClick: handleOnIconStartClick, onIconEndClick: handleOnIconEndClick, iconStartAriaLabel: iconStartAriaLabel, iconEndAriaLabel: iconEndAriaLabel }, currentValue === minValue && {
        iconStartDisabled: true,
    }, currentValue === maxValue && {
        iconEndDisabled: true,
    }, props)));
}
const ForwardedDInputCounter = React.forwardRef(DInputCounter);
ForwardedDInputCounter.displayName = 'DInputCounter';

function DInputCurrency(_a, ref) {
    var { value, minValue, maxValue, clamp = true, currencyCode, onFocus, onBlur, onChange, invalid: invalidProp, valid: validProp } = _a, props = tslib.__rest(_a, ["value", "minValue", "maxValue", "clamp", "currencyCode", "onFocus", "onBlur", "onChange", "invalid", "valid"]);
    const { currency: currencyOptions } = useDContext();
    const { handleOnWheel, } = useDisableInputWheel(ref);
    const { inputRef, innerValue, innerType, isOverMax, isUnderMin, handleOnFocus, handleOnChange, handleOnBlur, } = useInputCurrency(currencyOptions, value, onFocus, onChange, onBlur, ref, minValue, maxValue, clamp);
    const outOfRange = !clamp && (isOverMax || isUnderMin);
    // One validation state: an explicit `invalid` wins; otherwise an
    // out-of-range value is invalid and can't also be shown as valid.
    const invalid = invalidProp !== null && invalidProp !== void 0 ? invalidProp : outOfRange;
    const valid = invalid ? false : validProp;
    return (jsxRuntime.jsx(ForwardedDInput, Object.assign({ ref: inputRef, value: innerValue, onChange: handleOnChange, inputMode: "decimal", type: innerType, onFocus: handleOnFocus, onBlur: handleOnBlur, onWheel: handleOnWheel, invalid: invalid, valid: valid, inputStart: (jsxRuntime.jsx("span", { slot: "input-start", className: "d-input-currency-symbol", children: currencyCode || currencyOptions.symbol })) }, props)));
}
const ForwardedDInputCurrency = React.forwardRef(DInputCurrency);
ForwardedDInputCurrency.displayName = 'DInputCurrency';

function DInputPassword(_a, ref) {
    var { onIconEndClick, iconEndAriaLabel = 'show/hide password' } = _a, props = tslib.__rest(_a, ["onIconEndClick", "iconEndAriaLabel"]);
    const inputRef = useProvidedRefOrCreate(ref);
    const [visible, setVisible] = React.useState(false);
    const handleOnIconEndClick = React.useCallback(() => {
        setVisible((prevVisible) => !prevVisible);
        onIconEndClick === null || onIconEndClick === void 0 ? void 0 : onIconEndClick();
    }, [onIconEndClick]);
    const { iconMap: { input } } = useDContext();
    const iconEnd = React.useMemo(() => (!visible ? input.hide : input.show), [input.hide, input.show, visible]);
    return (jsxRuntime.jsx(ForwardedDInput, Object.assign({ ref: inputRef, iconEnd: iconEnd, type: !visible ? 'password' : 'text', onIconEndClick: handleOnIconEndClick, iconEndAriaLabel: iconEndAriaLabel }, props)));
}
const ForwardedDInputPassword = React.forwardRef(DInputPassword);
ForwardedDInputPassword.displayName = 'DInputPassword';

function PasswordCheckItem({ password, regex, text, }) {
    const isValid = regex.test(password);
    return (jsxRuntime.jsxs("li", { className: `d-password-check-item${isValid ? ' is-valid' : ''}`, children: [jsxRuntime.jsx(DIcon, { className: "d-password-check-item-icon", icon: isValid ? 'CircleCheck' : 'Circle', size: "16px" }), jsxRuntime.jsx("span", { children: text })] }));
}

const getStrengthModifier = (strength, total) => {
    const percentage = total > 0 ? strength / total : 0;
    if (percentage === 0)
        return 'is-empty';
    if (percentage <= 0.25)
        return 'is-weak';
    if (percentage <= 0.5)
        return 'is-fair';
    if (percentage <= 0.75)
        return 'is-good';
    return 'is-strong';
};
function PasswordStrengthBar({ strength, total }) {
    const percentage = total > 0 ? (strength / total) * 100 : 0;
    return (jsxRuntime.jsx("div", { className: "d-password-strength-bar", children: jsxRuntime.jsx("div", { className: `d-password-strength-bar-fill ${getStrengthModifier(strength, total)}`, style: {
                width: `${percentage}%`,
            } }) }));
}

const CHECK_REGEX = {
    uppercase: /[A-Z]/,
    lowercase: /[a-z]/,
    number: /\d/,
    specialChar: /[~!@#$^*\-_=[\]{}|;,.?]/,
};
function PasswordChecksList({ password, validationMessages, enabledChecks, }) {
    const allChecks = [
        {
            key: 'uppercase',
            regex: CHECK_REGEX.uppercase,
            text: validationMessages.uppercaseLetter,
        },
        {
            key: 'lowercase',
            regex: CHECK_REGEX.lowercase,
            text: validationMessages.lowercaseLetter,
        },
        {
            key: 'number',
            regex: CHECK_REGEX.number,
            text: validationMessages.number,
        },
        {
            key: 'specialChar',
            regex: CHECK_REGEX.specialChar,
            text: validationMessages.especialChar,
        },
    ];
    const passwordChecks = allChecks.filter((check) => enabledChecks.includes(check.key));
    const passed = passwordChecks.filter((r) => r.regex.test(password)).length;
    const total = passwordChecks.length;
    return (jsxRuntime.jsxs("div", { className: "d-password-strength-meter", children: [jsxRuntime.jsx(PasswordStrengthBar, { strength: passed, total: total }), jsxRuntime.jsx("ul", { className: "d-password-check-list", children: passwordChecks.map(({ key, regex, text }) => (jsxRuntime.jsx(PasswordCheckItem, { password: password, regex: regex, text: text }, key))) })] }));
}

const DEFAULT_VALIDATION_MESSAGES = {
    number: 'At least one number',
    lowercaseLetter: 'At least one lowercase letter',
    uppercaseLetter: 'At least one uppercase letter',
    especialChar: 'At least one of these special characters: ~!@#$^*-_=[]{}|;,.?',
    notMatch: 'The password confirmation and the new password do not match.',
};
const DEFAULT_ENABLED_CHECKS = ['uppercase', 'lowercase', 'number', 'specialChar'];
function DPasswordStrengthMeter({ id, label = 'Password', 'aria-label': ariaLabel, placeholder, value = '', name, disabled = false, invalid = false, validationMessages = DEFAULT_VALIDATION_MESSAGES, enabledChecks = DEFAULT_ENABLED_CHECKS, className, style, dataAttributes, onChange, readonly = false, }) {
    const [password, setPassword] = React.useState(value);
    React.useEffect(() => {
        setPassword(value);
    }, [value]);
    const handleChange = (newValue) => {
        setPassword(newValue);
        onChange === null || onChange === void 0 ? void 0 : onChange(newValue);
    };
    return (jsxRuntime.jsxs("div", Object.assign({ className: className, style: style }, dataAttributes, { children: [jsxRuntime.jsx(ForwardedDInputPassword, { id: id, label: label, "aria-label": ariaLabel, placeholder: placeholder, value: password, name: name, disabled: disabled, invalid: invalid, onChange: handleChange, readonly: readonly }), jsxRuntime.jsx(PasswordChecksList, { password: password, validationMessages: validationMessages, enabledChecks: enabledChecks })] })));
}

function DInputCheck(_a) {
    var { id: idProp, type, name, label, ariaLabel, checked, defaultChecked, disabled = false, invalid = false, valid = false, indeterminate, inputClassName, value, hint, onChange, className, style, dataAttributes } = _a, props = tslib.__rest(_a, ["id", "type", "name", "label", "ariaLabel", "checked", "defaultChecked", "disabled", "invalid", "valid", "indeterminate", "inputClassName", "value", "hint", "onChange", "className", "style", "dataAttributes"]);
    const innerRef = React.useRef(null);
    // See `useControlledState` for why `onChange` takes part in this decision.
    const isControlled = checked !== undefined && onChange !== undefined;
    const innerId = React.useId();
    const id = React.useMemo(() => idProp || innerId, [idProp, innerId]);
    const handleChange = React.useCallback((event) => {
        onChange === null || onChange === void 0 ? void 0 : onChange(event);
        // Controlled only. Activating a checkbox clears the DOM `indeterminate`
        // flag, and it has no HTML attribute for React to restore the way it
        // restores `checked` when the parent rejects the change, so the mixed state
        // would be gone after the first click — the effect below only re-runs when
        // the prop moves. Uncontrolled keeps the browser's behaviour, where the
        // click owns the state and `indeterminate` was only the starting look.
        // Reapplied after `onChange` so a handler reading
        // `event.target.indeterminate` still sees what the browser left, and a
        // parent that does move the prop wins through that effect.
        if (isControlled && innerRef.current) {
            innerRef.current.indeterminate = type === 'checkbox' && Boolean(indeterminate);
        }
    }, [onChange, isControlled, indeterminate, type]);
    const ariaDescribedby = React.useMemo(() => ([
        !!hint && `${id}Hint`,
    ]
        .filter(Boolean)
        .join(' ')), [
        id,
        hint,
    ]);
    React.useEffect(() => {
        if (innerRef.current) {
            innerRef.current.indeterminate = type === 'checkbox' && Boolean(indeterminate);
        }
    }, [indeterminate, type]);
    // Legacy path only: a `checked` with no `onChange` behind it still lands on
    // the element, but through the DOM, so the input stays uncontrolled and both
    // clicking it and the native radio-group behaviour keep working.
    React.useEffect(() => {
        if (isControlled || checked === undefined || !innerRef.current) {
            return;
        }
        innerRef.current.checked = checked;
    }, [isControlled, checked]);
    const inputComponent = React.useMemo(() => (jsxRuntime.jsx("input", Object.assign({ ref: innerRef }, isControlled
        ? { checked }
        : defaultChecked !== undefined && { defaultChecked }, { onChange: handleChange, className: classNames('form-check-input', {
            'is-invalid': invalid,
            'is-valid': valid,
        }, inputClassName), style: style, id: id, disabled: disabled, type: type, name: name, value: value, "aria-label": ariaLabel }, ariaDescribedby && { 'aria-describedby': ariaDescribedby }, props))), [
        isControlled,
        checked,
        defaultChecked,
        handleChange,
        invalid,
        valid,
        inputClassName,
        style,
        id,
        disabled,
        type,
        name,
        value,
        ariaLabel,
        ariaDescribedby,
        props,
    ]);
    if (process.env.NODE_ENV !== 'production') {
        warnLabelUsage({
            component: 'DInputCheck',
            label,
            // `{...props}` is spread after `aria-label={ariaLabel}`, so a native
            // `aria-label` wins — including when it is explicitly undefined.
            hasAccessibleName: !!('aria-label' in props ? props['aria-label'] : ariaLabel)
                || !!props['aria-labelledby'],
            accessibleNameProp: 'ariaLabel',
        });
    }
    if (!hasLabelContent(label)) {
        return inputComponent;
    }
    return (jsxRuntime.jsxs("div", Object.assign({ className: classNames('form-check', className) }, dataAttributes, { children: [inputComponent, jsxRuntime.jsx(DFormLabel, { className: "form-check-label", htmlFor: id, children: label }), hint && (jsxRuntime.jsx("div", { className: "form-text", id: `${id}Hint`, children: hint }))] })));
}

function DInputPin({ id: idProp, label = '', placeholder, type = 'text', disabled = false, loading = false, secret = false, characters = 4, innerInputMode = 'text', hint, invalid = false, valid = false, className, style, dataAttributes, onChange, 'aria-label': ariaLabel = 'Pin character number', }) {
    const innerId = React.useId();
    const id = React.useMemo(() => idProp || innerId, [idProp, innerId]);
    const [pattern, setPattern] = React.useState('');
    const [activeInput, setActiveInput] = React.useState(Array.from({ length: characters }).fill(''));
    const isInputNum = React.useMemo(() => type === 'number' || type === 'tel', [type]);
    React.useEffect(() => {
        setPattern(type === 'number' ? '[0-9]+' : '^[a-zA-Z0-9]+$');
    }, [type]);
    const handleOTPChange = React.useCallback((otp) => {
        const otpValue = otp.join('');
        onChange === null || onChange === void 0 ? void 0 : onChange(otpValue);
    }, [onChange]);
    React.useEffect(() => {
        handleOTPChange(activeInput);
    }, [activeInput, handleOTPChange]);
    const handlePaste = React.useCallback((event) => {
        event.preventDefault();
        const pastedData = event.clipboardData.getData('text/plain');
        const cleanData = isInputNum ? pastedData.replace(/[^0-9]/gmi, '') : pastedData;
        const newInput = Array.from({ length: characters }).map((_, index) => cleanData[index] || '');
        setActiveInput(newInput);
        event.currentTarget.blur();
    }, [characters, isInputNum]);
    const nextInput = React.useCallback((event, index) => {
        var _a;
        const regex = new RegExp(pattern);
        const input = event.currentTarget;
        if (!regex.test(input.value)) {
            input.value = '';
        }
        if (input.value !== '') {
            setActiveInput((prev) => {
                const newValue = [...prev];
                newValue[index] = input.value;
                return newValue;
            });
            if (input.nextSibling) {
                (_a = input.nextSibling) === null || _a === void 0 ? void 0 : _a.focus();
            }
            else {
                input.blur();
            }
        }
    }, [pattern]);
    const prevInput = React.useCallback(({ key, currentTarget }, index) => {
        var _a;
        if (key === 'Backspace') {
            const { value } = currentTarget;
            setActiveInput((prev) => {
                const newVal = [...prev];
                newVal[index] = '';
                return newVal;
            });
            if (currentTarget.previousSibling && value === '') {
                (_a = currentTarget.previousSibling) === null || _a === void 0 ? void 0 : _a.focus();
            }
            else {
                currentTarget.blur();
                currentTarget.focus();
            }
        }
    }, []);
    const focusInput = React.useCallback((index) => {
        setActiveInput((prev) => {
            const newVal = [...prev];
            newVal[index] = '';
            return newVal;
        });
    }, []);
    const wheelInput = React.useCallback((event) => {
        event.currentTarget.blur();
    }, []);
    return (jsxRuntime.jsxs("div", Object.assign({ className: classNames('d-input-pin', className), style: style }, dataAttributes, { children: [hasLabelContent(label) && (jsxRuntime.jsx(DFormLabel, { htmlFor: "pinIndex0", children: label })), jsxRuntime.jsxs("div", Object.assign({ className: "d-input-pin-group", id: id }, loading && { 'aria-busy': true }, { children: [Array.from({ length: characters }).map((_, index) => (jsxRuntime.jsx("input", Object.assign({ className: classNames({
                            'form-control': true,
                            'is-invalid': invalid,
                            'is-valid': valid,
                        }), value: activeInput[index], type: secret ? 'password' : type, "aria-label": `${ariaLabel} ${index + 1} of ${characters}`, inputMode: innerInputMode, id: `pinIndex${index}`, name: `pin-${index}`, maxLength: 1, onInput: (event) => nextInput(event, index), onKeyDown: (event) => prevInput(event, index), onFocus: () => focusInput(index), onWheel: wheelInput, onClick: (event) => event.preventDefault(), onPaste: (event) => handlePaste(event), autoComplete: "off", placeholder: placeholder, disabled: disabled, required: true }, type === 'number' && ({ min: 0, max: 9 })), index))), loading && (jsxRuntime.jsx("div", { className: "input-group-text", children: jsxRuntime.jsx("span", { className: "spinner-border spinner-border-sm", role: "status", "aria-hidden": "true", children: jsxRuntime.jsx("span", { className: "visually-hidden", children: "Loading..." }) }) }))] })), hint && (jsxRuntime.jsx("div", { className: "form-text", id: `${id}Hint`, children: hint }))] })));
}

function DInputSelect({ id: idProp, name, label = '', ariaLabel, className, style, options = [], disabled = false, loading = false, iconStart, iconStartFamilyClass, iconStartFamilyPrefix, iconStartAriaLabel, iconEnd, iconEndFamilyClass, iconEndFamilyPrefix, iconEndAriaLabel, hint, value, size, floatingLabel = false, invalid = false, valid = false, dataAttributes, valueExtractor, labelExtractor, onChange, onBlur, onIconStartClick, onIconEndClick, }) {
    const innerId = React.useId();
    const id = React.useMemo(() => idProp || innerId, [idProp, innerId]);
    const internalValueExtractor = React.useCallback((option) => {
        if (valueExtractor) {
            return valueExtractor(option);
        }
        if ('value' in option) {
            return option === null || option === void 0 ? void 0 : option.value;
        }
        throw new Error('Must provide a valueExtractor for custom object forms');
    }, [valueExtractor]);
    const internalLabelExtractor = React.useCallback((option) => {
        if (labelExtractor) {
            return labelExtractor(option);
        }
        if ('label' in option) {
            return option === null || option === void 0 ? void 0 : option.label;
        }
        throw new Error('Must provide a labelExtractor for custom object forms');
    }, [labelExtractor]);
    const changeHandler = React.useCallback((event) => {
        const selected = options
            .find((option) => internalValueExtractor(option).toString() === event.currentTarget.value);
        if (selected) {
            onChange === null || onChange === void 0 ? void 0 : onChange(selected);
        }
    }, [onChange, options, internalValueExtractor]);
    const blurHandler = React.useCallback((event) => {
        onBlur === null || onBlur === void 0 ? void 0 : onBlur(event);
    }, [onBlur]);
    const iconStartClickHandler = React.useCallback((event) => {
        onIconStartClick === null || onIconStartClick === void 0 ? void 0 : onIconStartClick(event);
    }, [onIconStartClick]);
    const iconEndClickHandler = React.useCallback((event) => {
        onIconEndClick === null || onIconEndClick === void 0 ? void 0 : onIconEndClick(event);
    }, [onIconEndClick]);
    const ariaDescribedby = React.useMemo(() => ([
        iconStart && `${id}Start`,
        hint && `${id}Hint`,
        iconEnd && `${id}End`,
    ]
        .filter(Boolean)
        .join(' ')), [id, iconStart, iconEnd, hint]);
    const selectComponent = React.useMemo(() => (jsxRuntime.jsx("select", Object.assign({ id: id, name: name, className: classNames({
            'form-select': true,
            [`form-select-${size}`]: !!size,
            'floating-label': floatingLabel,
            'is-invalid': invalid,
            'is-valid': valid,
        }), "aria-label": ariaLabel !== null && ariaLabel !== void 0 ? ariaLabel : (isTextLabel(label) ? String(label) : undefined), disabled: disabled, onChange: changeHandler, onBlur: blurHandler }, ariaDescribedby && { 'aria-describedby': ariaDescribedby }, loading && { 'aria-busy': true }, value && { value }, { children: options.map((option) => (jsxRuntime.jsx("option", { value: internalValueExtractor(option), children: internalLabelExtractor(option) }, internalValueExtractor(option)))) }))), [
        ariaDescribedby,
        ariaLabel,
        blurHandler,
        changeHandler,
        disabled,
        id,
        internalLabelExtractor,
        internalValueExtractor,
        label,
        loading,
        name,
        options,
        value,
        floatingLabel,
        invalid,
        valid,
        size,
    ]);
    const labelComponent = React.useMemo(() => (jsxRuntime.jsx(DFormLabel, { htmlFor: id, children: label })), [
        id,
        label,
    ]);
    const dynamicComponent = React.useMemo(() => {
        if (floatingLabel) {
            return (jsxRuntime.jsxs("div", { className: "form-floating", children: [selectComponent, labelComponent] }));
        }
        return selectComponent;
    }, [floatingLabel, labelComponent, selectComponent]);
    if (process.env.NODE_ENV !== 'production') {
        warnLabelUsage({
            component: 'DInputSelect',
            label,
            hasAccessibleName: !!ariaLabel,
            accessibleNameProp: 'ariaLabel',
            floatingLabel,
        });
    }
    return (jsxRuntime.jsxs("div", Object.assign({ className: className, style: style }, dataAttributes, { children: [hasLabelContent(label) && !floatingLabel && (labelComponent), jsxRuntime.jsxs("div", { className: classNames({
                    'input-group': true,
                }), children: [iconStart && (jsxRuntime.jsx("button", { type: "button", className: "input-group-text", id: `${id}Start`, onClick: iconStartClickHandler, disabled: disabled || loading, "aria-label": iconStartAriaLabel, children: iconStart && (jsxRuntime.jsx(DIcon, { icon: iconStart, familyClass: iconStartFamilyClass, familyPrefix: iconStartFamilyPrefix })) })), dynamicComponent, iconEnd && !loading && (jsxRuntime.jsx("button", { type: "button", className: "input-group-text", id: `${id}End`, onClick: iconEndClickHandler, disabled: disabled || loading, "aria-label": iconEndAriaLabel, children: iconEnd && (jsxRuntime.jsx(DIcon, { icon: iconEnd, familyClass: iconEndFamilyClass, familyPrefix: iconEndFamilyPrefix })) })), loading && (jsxRuntime.jsx("div", { className: "input-group-text form-control-icon loading", children: jsxRuntime.jsx("span", { className: "spinner-border spinner-border-sm", role: "status", "aria-hidden": "true", children: jsxRuntime.jsx("span", { className: "visually-hidden", children: "Loading..." }) }) }))] }), hint && (jsxRuntime.jsx("div", { className: "form-text", id: `${id}Hint`, children: hint }))] })));
}

function DInputSwitch({ id: idProp, label, ariaLabel, name, checked, defaultChecked = false, disabled, invalid = false, valid = false, hint, readonly, className, style, dataAttributes, inputClassName, onChange, }) {
    const innerId = React.useId();
    const id = React.useMemo(() => idProp || innerId, [idProp, innerId]);
    // See `useControlledState` for why `onChange` takes part in this decision.
    const isControlled = checked !== undefined && onChange !== undefined;
    const [isChecked, setIsChecked] = useControlledState(checked, isControlled, defaultChecked);
    const ariaDescribedby = React.useMemo(() => ([
        !!hint && `${id}Hint`,
    ]
        .filter(Boolean)
        .join(' ')), [
        id,
        hint,
    ]);
    const changeHandler = React.useCallback((event) => {
        const value = event.currentTarget.checked;
        setIsChecked(value);
        onChange === null || onChange === void 0 ? void 0 : onChange(value);
    }, [setIsChecked, onChange]);
    if (process.env.NODE_ENV !== 'production') {
        warnLabelUsage({
            component: 'DInputSwitch',
            label,
            hasAccessibleName: !!ariaLabel,
            accessibleNameProp: 'ariaLabel',
        });
    }
    return (jsxRuntime.jsxs("div", Object.assign({ className: classNames('form-check form-switch', className) }, dataAttributes, { children: [jsxRuntime.jsx("input", Object.assign({ id: id, name: name, onChange: readonly ? () => false : changeHandler, className: classNames('form-check-input', {
                    'is-invalid': invalid,
                    'is-valid': valid,
                }, inputClassName), style: style, type: "checkbox", role: "switch", checked: isChecked, disabled: disabled, "aria-label": ariaLabel }, ariaDescribedby && { 'aria-describedby': ariaDescribedby })), hasLabelContent(label) && (jsxRuntime.jsx(DFormLabel, { className: "form-check-label", htmlFor: id, children: label })), hint && (jsxRuntime.jsx("div", { className: "form-text", id: `${id}Hint`, children: hint }))] })));
}

function DInputRange(_a, ref) {
    var { id: idProp, label, ariaLabel, className, style, value = '0', min = '0', max = '100', filledValue = true, onChange } = _a, props = tslib.__rest(_a, ["id", "label", "ariaLabel", "className", "style", "value", "min", "max", "filledValue", "onChange"]);
    const innerRef = useProvidedRefOrCreate(ref);
    const innerId = React.useId();
    const id = React.useMemo(() => idProp || innerId, [idProp, innerId]);
    const generateClasses = React.useMemo(() => ({
        'form-range': true,
        'form-range-value-indicator': filledValue,
    }), [filledValue]);
    const generateStyleVariables = React.useMemo(() => {
        const minNumber = parseFloat(min.toString());
        const maxNumber = parseFloat(max.toString());
        const valueNumber = parseFloat(value.toString());
        const percentage = ((valueNumber - minNumber) / (maxNumber - minNumber)) * 100;
        return Object.assign(Object.assign({}, style), { [`--${PREFIX_BS}form-range-component-value`]: `${percentage}%` });
    }, [min, max, value, style]);
    const inputComponent = React.useMemo(() => (jsxRuntime.jsx("input", Object.assign({ id: id, ref: innerRef, className: classNames(generateClasses, className), "aria-label": ariaLabel, type: "range", value: value, min: min, max: max, style: generateStyleVariables, onChange: onChange }, props))), [
        ariaLabel,
        className,
        generateClasses,
        generateStyleVariables,
        id,
        innerRef,
        max,
        min,
        onChange,
        props,
        value,
    ]);
    if (process.env.NODE_ENV !== 'production') {
        warnLabelUsage({
            component: 'DInputRange',
            label,
            // `{...props}` is spread after `aria-label={ariaLabel}`, so a native
            // `aria-label` wins — including when it is explicitly undefined.
            hasAccessibleName: !!('aria-label' in props ? props['aria-label'] : ariaLabel)
                || !!props['aria-labelledby'],
            accessibleNameProp: 'ariaLabel',
        });
    }
    if (!hasLabelContent(label)) {
        return inputComponent;
    }
    return (jsxRuntime.jsxs(jsxRuntime.Fragment, { children: [jsxRuntime.jsx(DFormLabel, { className: "form-label", htmlFor: id, children: label }), inputComponent] }));
}
const ForwardedDInputRange = React.forwardRef(DInputRange);
ForwardedDInputRange.displayName = 'DInputRange';

/**
 * Element the enclosing `DListGroup` renders, so each `DListGroupItem` can
 * check that its own element is valid content for it. `undefined` outside a
 * `DListGroup`.
 */
const ListGroupContext = React.createContext(undefined);

/**
 * Combinations already reported, keyed by container and item element, so the
 * same mismatch only warns once per page load however many items share it.
 */
const warnedCombinations = new Set();
/**
 * Warns, once per combination and only outside production builds, that a
 * `DListGroupItem` renders an element its `DListGroup` container can't hold.
 *
 * Links and buttons inside a <ul>/<ol> are wrapped in an <li>, so the only
 * invalid pair left is a plain item (an <li>) inside `as="div"`: an <li>
 * outside of any list. It doesn't fail visibly, which is why it's reported.
 *
 * The `process.env.NODE_ENV` guard at the call site is what bundlers
 * constant-fold, so the whole call — and this module — drops out of a
 * consumer's production bundle.
 */
function warnInvalidListMarkup(container, item) {
    const key = `${container}>${item}`;
    if (warnedCombinations.has(key))
        return;
    warnedCombinations.add(key);
    // eslint-disable-next-line no-console
    console.warn(`[Dynamic UI] DListGroupItem: a <${item}> inside a <${container}> is invalid markup. `
        + 'Keep the container as a list (the default `as="ul"`, or `numbered`), or render the item '
        + 'as a link or button. It never appears in production builds.');
}

function DListGroupItem({ as = 'li', action: actionProp, active, ariaCurrent = 'true', disabled, href, onClick, color, iconStart, iconStartFamilyClass, iconStartFamilyPrefix, iconStartMaterialStyle, iconEnd, iconEndFamilyClass, iconEndFamilyPrefix, iconEndMaterialStyle, children, className, style, dataAttributes, }) {
    const { icon: { familyClass, familyPrefix, materialStyle, }, } = useDContext();
    const Tag = React.useMemo(() => {
        if (href) {
            return 'a';
        }
        if (actionProp) {
            return 'button';
        }
        return as;
    }, [href, as, actionProp]);
    const container = React.useContext(ListGroupContext);
    const isInteractive = Tag === 'a' || Tag === 'button';
    // Inside a <ul>/<ol>, a link or button is wrapped in the <li> that carries
    // the item styles, so the group keeps list semantics (`list > listitem >
    // link|button`) without breaking Bootstrap's sibling selectors.
    const isWrapped = isInteractive && (container === 'ul' || container === 'ol');
    if (process.env.NODE_ENV !== 'production' && container === 'div' && Tag === 'li') {
        warnInvalidListMarkup(container, Tag);
    }
    const generateClasses = React.useMemo(() => ({
        'list-group-item': true,
        'list-group-item-action': isInteractive || actionProp,
        'd-list-group-item-interactive': isWrapped,
        [`list-group-item-${color}`]: !!color,
        active,
        disabled,
    }), [isInteractive, actionProp, isWrapped, active, disabled, color]);
    // A disabled link leaves the tab order and can't be activated: without
    // `href` and `onClick`, Enter does nothing. Dropping `href` also drops the
    // implicit link role, so it is set back explicitly. A button uses
    // `disabled`.
    const interactiveProps = React.useMemo(() => {
        if (Tag === 'button') {
            return Object.assign(Object.assign(Object.assign({ type: 'button' }, onClick && { onClick }), active && { 'aria-current': ariaCurrent }), disabled && { disabled: true });
        }
        if (Tag === 'a') {
            return disabled
                ? Object.assign({ role: 'link', 'aria-disabled': true, tabIndex: -1 }, active && { 'aria-current': ariaCurrent }) : Object.assign(Object.assign(Object.assign({}, href && { href }), onClick && { onClick }), active && { 'aria-current': ariaCurrent });
        }
        return Object.assign(Object.assign(Object.assign({}, onClick && { onClick }), active && { 'aria-current': ariaCurrent }), disabled && { 'aria-disabled': true });
    }, [Tag, href, onClick, active, ariaCurrent, disabled]);
    const content = (jsxRuntime.jsxs(jsxRuntime.Fragment, { children: [iconStart && (jsxRuntime.jsx(DIcon, { icon: iconStart, familyClass: iconStartFamilyClass !== null && iconStartFamilyClass !== void 0 ? iconStartFamilyClass : familyClass, familyPrefix: iconStartFamilyPrefix !== null && iconStartFamilyPrefix !== void 0 ? iconStartFamilyPrefix : familyPrefix, materialStyle: iconStartMaterialStyle !== null && iconStartMaterialStyle !== void 0 ? iconStartMaterialStyle : materialStyle })), children, iconEnd && (jsxRuntime.jsx(DIcon, { icon: iconEnd, familyClass: iconEndFamilyClass !== null && iconEndFamilyClass !== void 0 ? iconEndFamilyClass : familyClass, familyPrefix: iconEndFamilyPrefix !== null && iconEndFamilyPrefix !== void 0 ? iconEndFamilyPrefix : familyPrefix, materialStyle: iconEndMaterialStyle !== null && iconEndMaterialStyle !== void 0 ? iconEndMaterialStyle : materialStyle, className: "ms-auto" }))] }));
    if (isWrapped) {
        return (jsxRuntime.jsx("li", { className: classNames(generateClasses, className), style: style, children: jsxRuntime.jsx(Tag, Object.assign({ className: "d-list-group-item-link" }, interactiveProps, dataAttributes, { children: content })) }));
    }
    return (jsxRuntime.jsx(Tag, Object.assign({ className: classNames(generateClasses, className), style: style }, interactiveProps, dataAttributes, { children: content })));
}

function DListGroup$1({ as = 'ul', numbered, flush, horizontal, ariaLabel, ariaLabelledBy, children, className, style, dataAttributes, }) {
    const Tag = React.useMemo(() => {
        if (numbered) {
            return 'ol';
        }
        return as;
    }, [numbered, as]);
    const generateClasses = React.useMemo(() => {
        const listGroupHorizontalClass = typeof horizontal === 'string'
            ? `list-group-horizontal-${horizontal}`
            : 'list-group-horizontal';
        return {
            'list-group': true,
            'list-group-numbered': numbered,
            'list-group-flush': flush,
            [listGroupHorizontalClass]: !!horizontal,
        };
    }, [flush, horizontal, numbered]);
    const labelProps = React.useMemo(() => {
        if (!ariaLabelledBy && !ariaLabel)
            return {};
        return Object.assign(Object.assign({}, ariaLabelledBy
            ? { 'aria-labelledby': ariaLabelledBy }
            : { 'aria-label': ariaLabel }), Tag === 'div' && { role: 'group' });
    }, [ariaLabel, ariaLabelledBy, Tag]);
    return (jsxRuntime.jsx(ListGroupContext.Provider, { value: Tag, children: jsxRuntime.jsx(Tag, Object.assign({ className: classNames(generateClasses, className), style: style }, labelProps, dataAttributes, { children: children })) }));
}
var DListGroup = Object.assign(DListGroup$1, {
    Item: DListGroupItem,
});

function DPortalStack({ stack }) {
    return (jsxRuntime.jsx(framerMotion.AnimatePresence, { children: stack.flatMap(({ Component, name, payload, }) => [
            jsxRuntime.jsx(framerMotion.motion.div, { className: "backdrop", initial: { opacity: 0 }, animate: { opacity: 0.5 }, exit: { opacity: 0, transition: { delay: 0.3 } }, transition: { duration: 0.15, ease: 'linear' } }, `${name}-backdrop`),
            jsxRuntime.jsx(Component, { name: name, payload: payload }, name),
        ]) }));
}

/**
 * Id que el `aria-labelledby` de DModal espera en el título (`${name}Label`).
 * Lo provee DModal; fuera de un DModal no hay id.
 */
const DModalLabelContext = React.createContext(undefined);

function DModalHeader({ showCloseButton, onClose, children, className, style, iconFamilyClass, iconFamilyPrefix, icon: iconProp, iconMaterialStyle, materialStyle: materialStyleProp, }) {
    var _a;
    const { icon: { familyClass, familyPrefix, materialStyle, }, iconMap: { xLg, }, } = useDContext();
    const icon = React.useMemo(() => iconProp || xLg, [iconProp, xLg]);
    // El contenedor de children toma el id del título salvo que el consumidor ya
    // lo haya puesto en un descendiente; así no hay ids duplicados. El observer
    // cubre los títulos que añaden o quitan ese id por su propio estado.
    const labelId = React.useContext(DModalLabelContext);
    const titleRef = React.useRef(null);
    const [labelOnWrapper, setLabelOnWrapper] = React.useState(false);
    React.useLayoutEffect(() => {
        const title = titleRef.current;
        if (!labelId || !title) {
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
    }, [labelId]);
    return (jsxRuntime.jsxs(jsxRuntime.Fragment, { children: [jsxRuntime.jsxs("div", { className: classNames('modal-header', className), style: style, children: [jsxRuntime.jsx("div", { ref: titleRef, id: labelOnWrapper ? labelId : undefined, children: children }), showCloseButton && (jsxRuntime.jsx("button", { type: "button", className: "d-close", "aria-label": "Close", onClick: onClose, children: jsxRuntime.jsx(DIcon, { icon: icon, familyClass: iconFamilyClass !== null && iconFamilyClass !== void 0 ? iconFamilyClass : familyClass, familyPrefix: iconFamilyPrefix !== null && iconFamilyPrefix !== void 0 ? iconFamilyPrefix : familyPrefix, materialStyle: (_a = iconMaterialStyle !== null && iconMaterialStyle !== void 0 ? iconMaterialStyle : materialStyleProp) !== null && _a !== void 0 ? _a : materialStyle }) }))] }), jsxRuntime.jsx("div", { className: "d-modal-separator" })] }));
}

function DModalBody({ children, className, style, }) {
    return (jsxRuntime.jsx("div", { className: classNames('modal-body', className), style: style, children: children }));
}

function DModalFooter({ className, style, actionPlacement, children, }) {
    const generateClasses = React.useMemo(() => ({
        'modal-footer': true,
        [`d-modal-action-${actionPlacement}`]: !!actionPlacement,
    }), [actionPlacement]);
    return (jsxRuntime.jsxs(jsxRuntime.Fragment, { children: [jsxRuntime.jsx("div", { className: "d-modal-separator" }), jsxRuntime.jsx("div", { className: classNames(generateClasses, className), style: style, children: children })] }));
}

const defaultTransition$1 = {
    ease: 'easeInOut',
    duration: 0.3,
};
// Los portales que se renderizan con DContextProvider solo animan su salida
// cuando este módulo forma parte del bundle.
registerPortalStack(DPortalStack);
function DModal$1({ name, className, style, staticBackdrop, scrollable, centered, fullScreen, fullScreenFrom, size, transition, children, dataAttributes, ariaLabel, ariaLabelledby, }) {
    const labelId = `${name}Label`;
    // Con el nombre ya declarado, el header no debe adjudicarse `${name}Label`:
    // si el título vive fuera y usa ese mismo id, habría dos elementos con él y
    // el navegador resolvería con el del header, que puede estar vacío.
    const headerOwnsLabel = !ariaLabel && !ariaLabelledby;
    // Foco inicial: el contenedor recibe el foco al montar, salvo que ya esté
    // dentro (un hijo con autoFocus).
    const dialogRef = React.useRef(null);
    React.useEffect(() => {
        const dialog = dialogRef.current;
        if (dialog && !dialog.contains(document.activeElement)) {
            dialog.focus();
        }
    }, []);
    const labelledBy = ariaLabel ? undefined : (ariaLabelledby || labelId);
    // Con el foco en el contenedor, Shift+Tab iría a lo que hay antes del
    // diálogo: el bucle de Tab de DPortalContext solo actúa desde el primer y el
    // último enfocable. Tab desde el contenedor ya va al primero. Sin
    // enfocables, ninguna de las dos teclas saca el foco del contenedor.
    const handleKeyDown = React.useCallback((event) => {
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
    const fullScreenClass = React.useMemo(() => {
        if (fullScreen) {
            if (fullScreenFrom) {
                return `modal-fullscreen-${fullScreenFrom}-down`;
            }
            return 'modal-fullscreen';
        }
        return '';
    }, [fullScreenFrom, fullScreen]);
    const generateModalDialogClasses = React.useMemo(() => (Object.assign({ 'modal-dialog': true, 'modal-dialog-centered': !!centered, 'modal-dialog-scrollable': !!scrollable, [fullScreenClass]: !!fullScreen }, size && { [`modal-${size}`]: true })), [fullScreenClass, centered, fullScreen, scrollable, size]);
    return (jsxRuntime.jsx(framerMotion.motion.div, Object.assign({ ref: dialogRef, className: classNames('modal portal show', className), id: name, tabIndex: -1, onKeyDown: handleKeyDown, role: "dialog", "aria-modal": "true", "aria-label": ariaLabel, "aria-labelledby": labelledBy, "aria-hidden": "false", style: style, initial: { opacity: 0, scale: 0.95 }, animate: { opacity: 1, scale: 1 }, exit: { opacity: 0, scale: 0.95 }, transition: Object.assign(Object.assign({}, (transition !== null && transition !== void 0 ? transition : defaultTransition$1)), { delay: 0.15 }) }, staticBackdrop && ({
        [`data-${PREFIX_BS}backdrop`]: 'static',
        [`data-${PREFIX_BS}keyboard`]: 'false',
    }), dataAttributes, { children: jsxRuntime.jsx("div", { className: classNames(generateModalDialogClasses), children: jsxRuntime.jsx("div", { className: "modal-content", children: jsxRuntime.jsx(DModalLabelContext.Provider, { value: headerOwnsLabel ? labelId : undefined, children: children }) }) }) })));
}
var DModal = Object.assign(DModal$1, {
    Header: DModalHeader,
    Body: DModalBody,
    Footer: DModalFooter,
});

/**
 * Id que el `aria-labelledby` de DOffcanvas espera en el título
 * (`${name}Label`). Lo provee DOffcanvas; fuera de un DOffcanvas no hay id.
 */
const DOffcanvasLabelContext = React.createContext(undefined);

function DOffcanvasHeader({ showCloseButton, onClose, children, className, style, iconFamilyClass, iconFamilyPrefix, icon: iconProp, iconMaterialStyle, materialStyle: materialStyleProp, }) {
    var _a;
    const { icon: { familyClass, familyPrefix, materialStyle, }, iconMap: { xLg, }, } = useDContext();
    const icon = React.useMemo(() => iconProp || xLg, [iconProp, xLg]);
    // El contenedor de children toma el id del título salvo que el consumidor ya
    // lo haya puesto en un descendiente; así no hay ids duplicados. El observer
    // cubre los títulos que añaden o quitan ese id por su propio estado.
    const labelId = React.useContext(DOffcanvasLabelContext);
    const titleRef = React.useRef(null);
    const [labelOnWrapper, setLabelOnWrapper] = React.useState(false);
    React.useLayoutEffect(() => {
        const title = titleRef.current;
        if (!labelId || !title) {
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
    }, [labelId]);
    return (jsxRuntime.jsxs(jsxRuntime.Fragment, { children: [jsxRuntime.jsxs("div", { className: classNames('offcanvas-header', className), style: style, children: [jsxRuntime.jsx("div", { ref: titleRef, id: labelOnWrapper ? labelId : undefined, children: children }), showCloseButton && (jsxRuntime.jsx("button", { type: "button", className: "d-close", "aria-label": "Close", onClick: onClose, children: jsxRuntime.jsx(DIcon, { icon: icon, familyClass: iconFamilyClass !== null && iconFamilyClass !== void 0 ? iconFamilyClass : familyClass, familyPrefix: iconFamilyPrefix !== null && iconFamilyPrefix !== void 0 ? iconFamilyPrefix : familyPrefix, materialStyle: (_a = iconMaterialStyle !== null && iconMaterialStyle !== void 0 ? iconMaterialStyle : materialStyleProp) !== null && _a !== void 0 ? _a : materialStyle }) }))] }), jsxRuntime.jsx("div", { className: "d-offcanvas-separator" })] }));
}

function DOffcanvasBody({ children, className, style, }) {
    return (jsxRuntime.jsx("div", { className: classNames('offcanvas-body', className), style: style, children: children }));
}

function DOffcanvasFooter({ actionPlacement, children, className, style, }) {
    const generateClasses = React.useMemo(() => ({
        'd-offcanvas-footer': true,
        [`d-offcanvas-action-${actionPlacement}`]: !!actionPlacement,
    }), [actionPlacement]);
    return (jsxRuntime.jsxs(jsxRuntime.Fragment, { children: [jsxRuntime.jsx("div", { className: "d-offcanvas-separator" }), jsxRuntime.jsx("div", { className: classNames(generateClasses, className), style: style, children: children })] }));
}

const variants = {
    hidden: (openFrom) => {
        const properties = {};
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
const defaultTransition = {
    ease: 'easeInOut',
    duration: 0.3,
};
// Los portales que se renderizan con DContextProvider solo animan su salida
// cuando este módulo forma parte del bundle.
registerPortalStack(DPortalStack);
function DOffcanvas$1({ name, className, style, staticBackdrop, scrollable, openFrom = 'end', width, height, transition, children, dataAttributes, ariaLabel, ariaLabelledby, }) {
    const labelId = `${name}Label`;
    // Con el nombre ya declarado, el header no debe adjudicarse `${name}Label`:
    // si el título vive fuera y usa ese mismo id, habría dos elementos con él y
    // el navegador resolvería con el del header, que puede estar vacío.
    const headerOwnsLabel = !ariaLabel && !ariaLabelledby;
    // Foco inicial: el contenedor recibe el foco al montar, salvo que ya esté
    // dentro (un hijo con autoFocus).
    const dialogRef = React.useRef(null);
    React.useEffect(() => {
        const dialog = dialogRef.current;
        if (dialog && !dialog.contains(document.activeElement)) {
            dialog.focus();
        }
    }, []);
    const labelledBy = ariaLabel ? undefined : (ariaLabelledby || labelId);
    // Con el foco en el contenedor, Shift+Tab iría a lo que hay antes del
    // diálogo: el bucle de Tab de DPortalContext solo actúa desde el primer y el
    // último enfocable. Tab desde el contenedor ya va al primero. Sin
    // enfocables, ninguna de las dos teclas saca el foco del contenedor.
    const handleKeyDown = React.useCallback((event) => {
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
    const resolvedOpenFrom = React.useMemo(() => {
        var _a;
        if (typeof openFrom === 'string')
            return openFrom;
        return (_a = responsivePropValue(openFrom)) !== null && _a !== void 0 ? _a : 'end';
    }, [responsivePropValue, openFrom]);
    const resolvedWidth = React.useMemo(() => {
        if (!width)
            return undefined;
        if (typeof width === 'string')
            return width;
        return responsivePropValue(width);
    }, [responsivePropValue, width]);
    const resolvedHeight = React.useMemo(() => {
        if (!height)
            return undefined;
        if (typeof height === 'string')
            return height;
        return responsivePropValue(height);
    }, [responsivePropValue, height]);
    return (jsxRuntime.jsx(framerMotion.motion.div, Object.assign({ ref: dialogRef, className: classNames('offcanvas portal show', {
            [`offcanvas-${resolvedOpenFrom}`]: resolvedOpenFrom,
        }, className), style: Object.assign(Object.assign(Object.assign(Object.assign({}, style), { transition: 'none' }), (resolvedWidth && { [`--${PREFIX_BS}offcanvas-width`]: resolvedWidth })), (resolvedHeight && { [`--${PREFIX_BS}offcanvas-height`]: resolvedHeight })), id: name, tabIndex: -1, onKeyDown: handleKeyDown, role: "dialog", "aria-modal": "true", "aria-label": ariaLabel, "aria-labelledby": labelledBy, "aria-hidden": "false", custom: resolvedOpenFrom, variants: variants, initial: "hidden", animate: "visible", exit: "hidden", transition: Object.assign(Object.assign({}, (transition !== null && transition !== void 0 ? transition : defaultTransition)), { delay: 0.15 }) }, staticBackdrop && ({
        [`data-${PREFIX_BS}backdrop`]: 'static',
        [`data-${PREFIX_BS}keyboard`]: 'false',
    }), scrollable && ({
        [`data-${PREFIX_BS}scroll`]: 'true',
        [`data-${PREFIX_BS}keyboard`]: 'false',
    }), dataAttributes, { children: jsxRuntime.jsx(DOffcanvasLabelContext.Provider, { value: headerOwnsLabel ? labelId : undefined, children: children }) })));
}
var DOffcanvas = Object.assign(DOffcanvas$1, {
    Header: DOffcanvasHeader,
    Body: DOffcanvasBody,
    Footer: DOffcanvasFooter,
});

function DPaginator(_a) {
    var { navClassName } = _a, props = tslib.__rest(_a, ["navClassName"]);
    return (jsxRuntime.jsx(ResponsivePagination, Object.assign({ navClassName: classNames('page-item-arrow', navClassName) }, props)));
}

function DPopover({ children, renderComponent, open, setOpen, adjustContentToRender = false, className, style, dataAttributes, }) {
    const [isOpen, setIsOpen] = React.useState(false);
    React.useEffect(() => {
        setIsOpen(open);
    }, [open]);
    const onOpenChange = React.useCallback((value) => {
        setIsOpen(value);
        setOpen === null || setOpen === void 0 ? void 0 : setOpen(value);
    }, [setOpen]);
    const { refs, floatingStyles, context, } = react.useFloating({
        open: isOpen,
        onOpenChange,
        middleware: [
            react.offset(0),
            react.flip({ fallbackAxisSideDirection: 'none' }),
            react.shift(),
        ],
        whileElementsMounted: react.autoUpdate,
    });
    const click = react.useClick(context);
    const dismiss = react.useDismiss(context);
    const role = react.useRole(context);
    const { getReferenceProps, getFloatingProps } = react.useInteractions([
        click,
        dismiss,
        role,
    ]);
    const headingId = react.useId();
    const generateStyleVariables = React.useMemo(() => (Object.assign(Object.assign({}, style), (adjustContentToRender && {
        [`--${PREFIX_BS}popover-component-min-width`]: 'auto',
    }))), [style, adjustContentToRender]);
    const triggerElement = renderComponent(isOpen);
    if (!React.isValidElement(triggerElement)) {
        throw new Error('renderComponent must return a valid React element');
    }
    const reference = React.cloneElement(triggerElement, Object.assign({ ref: refs.setReference }, getReferenceProps(triggerElement.props)));
    return (jsxRuntime.jsxs("div", Object.assign({ className: classNames('d-popover', className), style: generateStyleVariables }, dataAttributes, { children: [reference, isOpen && (jsxRuntime.jsx(react.FloatingFocusManager, { context: context, modal: false, children: jsxRuntime.jsx("div", Object.assign({ className: classNames('d-popover-content', {
                        'd-popover-content-fill': adjustContentToRender,
                    }), ref: refs.setFloating, style: floatingStyles, "aria-labelledby": headingId }, getFloatingProps(), { children: children })) }))] })));
}

function DProgress({ className, style, currentValue, minValue = 0, maxValue = 100, hideCurrentValue = false, enableStripedAnimation = false, height, ariaLabel, ariaLabelledBy, dataAttributes, }) {
    const percentage = React.useMemo(() => {
        const range = maxValue - minValue;
        if (range <= 0) {
            return 0;
        }
        return Math.round(((currentValue - minValue) * 100) / range);
    }, [currentValue, minValue, maxValue]);
    const formatProgress = React.useMemo(() => `${percentage}%`, [percentage]);
    const generateClasses = React.useMemo(() => ({
        'progress-bar': true,
        'progress-bar-striped progress-bar-animated': enableStripedAnimation,
    }), [enableStripedAnimation]);
    return (jsxRuntime.jsx("div", Object.assign({ className: classNames('progress', className), style: Object.assign({ height }, style) }, dataAttributes, { children: jsxRuntime.jsx("div", { className: classNames(generateClasses), role: "progressbar", "aria-label": ariaLabelledBy ? undefined : (ariaLabel !== null && ariaLabel !== void 0 ? ariaLabel : 'Progress bar'), "aria-labelledby": ariaLabelledBy, style: { width: formatProgress }, "aria-valuenow": currentValue, "aria-valuemin": minValue, "aria-valuemax": maxValue, children: !hideCurrentValue && formatProgress }) })));
}

/** Numbers are treated as pixels; strings are passed as-is (`'50%'`, `'2rem'`). */
function toCssSize(value) {
    if (value === undefined)
        return undefined;
    return typeof value === 'number' ? `${value}px` : value;
}
/**
 * Upper bound for `items` and `lines`. A skeleton only needs to fill the
 * viewport, and an unbounded count would let `Array.from` throw or exhaust
 * memory.
 */
const MAX_SKELETON_COUNT = 100;
/**
 * Normalizes a repetition count to an integer between 0 and
 * `MAX_SKELETON_COUNT` so it can size an array. Non-finite values (`NaN`,
 * `Infinity`) render nothing.
 */
function toCount(value) {
    if (!Number.isFinite(value))
        return 0;
    return Math.min(Math.max(Math.floor(value), 0), MAX_SKELETON_COUNT);
}
/**
 * Maps `rounded` to Bootstrap's `rounded-*` utilities. `undefined` keeps the
 * radius from `--bs-skeleton-border-radius`.
 */
function roundedClass(rounded) {
    if (rounded === undefined)
        return undefined;
    if (rounded === true)
        return 'rounded';
    if (rounded === false)
        return 'rounded-0';
    return `rounded-${rounded}`;
}

function DSkeletonText({ lines = 3, size, widths, lastLineWidth = '60%', rounded, className, style, dataAttributes, }) {
    const lineWidths = React.useMemo(() => {
        const count = toCount(lines);
        return Array.from({ length: count }, (_, index) => {
            if (widths === null || widths === void 0 ? void 0 : widths.length)
                return toCssSize(widths[index % widths.length]);
            if (count > 1 && index === count - 1)
                return toCssSize(lastLineWidth);
            return '100%';
        });
    }, [lines, widths, lastLineWidth]);
    return (jsxRuntime.jsx("span", Object.assign({ className: classNames('d-skeleton-text', className), style: style, "aria-hidden": "true" }, dataAttributes, { children: lineWidths.map((width, index) => (jsxRuntime.jsx("span", { className: classNames('placeholder d-skeleton-item d-skeleton-line', size && `placeholder-${size}`, roundedClass(rounded)), style: { width } }, index))) })));
}

function DSkeletonBlock({ width = '100%', height = '1em', rounded, className, style, dataAttributes, }) {
    return (jsxRuntime.jsx("span", Object.assign({ className: classNames('placeholder d-skeleton-item d-skeleton-block', roundedClass(rounded), className), style: Object.assign({ width: toCssSize(width), height: toCssSize(height) }, style), "aria-hidden": "true" }, dataAttributes)));
}

function DSkeletonCircle({ size = 40, className, style, dataAttributes, }) {
    const diameter = toCssSize(size);
    return (jsxRuntime.jsx("span", Object.assign({ className: classNames('placeholder d-skeleton-item d-skeleton-circle rounded-circle', className), style: Object.assign({ width: diameter, height: diameter }, style), "aria-hidden": "true" }, dataAttributes)));
}

/**
 * `true` when a `DSkeleton` is rendered inside another one. Nested skeletons
 * only lay out their items: the outermost one owns the `role="status"` region
 * and the label announced by assistive technology, so composing skeletons made
 * of skeletons never duplicates the announcement.
 */
const SkeletonContext = React.createContext(false);

function DSkeleton$1({ animation, ariaLabel = 'Loading...', color, gap, direction = 'vertical', items, itemClassName, className, style, dataAttributes, children, }) {
    const isNested = React.useContext(SkeletonContext);
    // Nested skeletons without an explicit animation keep the one of their parent.
    const resolvedAnimation = animation !== null && animation !== void 0 ? animation : (isNested ? undefined : 'glow');
    const skeletonStyle = React.useMemo(() => (Object.assign(Object.assign(Object.assign({}, color && { [`--${PREFIX_BS}skeleton-bg`]: `var(--${PREFIX_BS}${color})` }), gap !== undefined && { [`--${PREFIX_BS}skeleton-gap`]: toCssSize(gap) }), style)), [color, gap, style]);
    const content = React.useMemo(() => {
        const isIterated = items !== undefined || typeof children === 'function';
        if (!isIterated)
            return children;
        return Array.from({ length: toCount(items !== null && items !== void 0 ? items : 1) }, (_, index) => (jsxRuntime.jsx("div", { className: classNames('d-skeleton-slot', itemClassName), children: typeof children === 'function' ? children(index) : children }, index)));
    }, [items, itemClassName, children]);
    const contentClassName = classNames('d-skeleton-content', direction === 'horizontal' && 'd-skeleton-content-horizontal');
    const animationClassName = resolvedAnimation && `d-skeleton-animation-${resolvedAnimation}`;
    if (isNested) {
        return (jsxRuntime.jsx("div", Object.assign({ className: classNames(contentClassName, animationClassName, className), style: skeletonStyle }, dataAttributes, { children: content })));
    }
    return (jsxRuntime.jsx(SkeletonContext.Provider, { value: true, children: jsxRuntime.jsxs("div", Object.assign({ className: classNames('d-skeleton', animationClassName, className), style: skeletonStyle }, dataAttributes, { children: [jsxRuntime.jsx("span", { className: "visually-hidden", role: "status", children: ariaLabel }), jsxRuntime.jsx("div", { className: contentClassName, "aria-hidden": "true", children: content })] })) }));
}
var DSkeleton = Object.assign(DSkeleton$1, {
    Text: DSkeletonText,
    Block: DSkeletonBlock,
    Circle: DSkeletonCircle,
});

function DStepper$2({ options, currentStep, iconSuccess: iconSuccessProp, iconSuccessFamilyClass, iconSuccessFamilyPrefix, iconSuccessMaterialStyle, vertical = false, completed, alignStart = false, className, style, }) {
    const { icon: { familyClass, familyPrefix, materialStyle, }, iconMap: { check, }, } = useDContext();
    const icon = React.useMemo(() => iconSuccessProp || check, [check, iconSuccessProp]);
    if (currentStep < 1 || currentStep > options.length) {
        throw new Error('Current step should be in the range from 1 to options length');
    }
    return (jsxRuntime.jsx("div", { className: classNames({
            'd-stepper-desktop': true,
            'is-vertical': vertical,
            'is-align-start': alignStart && !vertical,
        }, className), style: style, children: options.map(({ label, value, description }) => (jsxRuntime.jsxs("div", { className: classNames({
                'd-step': true,
                'd-step-current': value === currentStep && !completed,
            }), children: [jsxRuntime.jsx("div", { className: "d-step-value", children: jsxRuntime.jsxs("div", { className: classNames({
                            'd-step-icon-container': true,
                            'd-step-check': value < currentStep || completed,
                        }), children: [((value < currentStep) || completed) && (jsxRuntime.jsx(DIcon, { icon: icon, familyClass: iconSuccessFamilyClass !== null && iconSuccessFamilyClass !== void 0 ? iconSuccessFamilyClass : familyClass, familyPrefix: iconSuccessFamilyPrefix !== null && iconSuccessFamilyPrefix !== void 0 ? iconSuccessFamilyPrefix : familyPrefix, materialStyle: iconSuccessMaterialStyle !== null && iconSuccessMaterialStyle !== void 0 ? iconSuccessMaterialStyle : materialStyle, className: "d-step-icon" })), value] }) }), jsxRuntime.jsxs("div", { className: "d-step-text-container", children: [jsxRuntime.jsx("div", { className: "d-step-label", children: label }), description && (jsxRuntime.jsx("div", { className: "d-step-description", children: description }))] })] }, value))) }));
}

function DStepper$1({ options, currentStep, className, style, }) {
    if (currentStep < 1 || currentStep > options.length) {
        throw new Error('Current step should be in the range from 1 to options length');
    }
    const currentOption = React.useMemo(() => { var _a; return (_a = options[currentStep - 1]) !== null && _a !== void 0 ? _a : {}; }, [currentStep, options]);
    const [currentAngle, setCurrentAngle] = React.useState(0);
    React.useEffect(() => {
        const targetAngle = (currentStep / options.length) * 360;
        const animationInterval = setInterval(() => {
            const angleDifference = targetAngle - currentAngle;
            const step = Math.sign(angleDifference) * 5;
            if (Math.abs(angleDifference) <= Math.abs(step)) {
                setCurrentAngle(targetAngle);
                clearInterval(animationInterval);
            }
            else {
                setCurrentAngle(currentAngle + step);
            }
        }, 16);
        return () => {
            clearInterval(animationInterval);
        };
    }, [currentAngle, currentStep, options.length]);
    const progressStyle = React.useMemo(() => `conic-gradient(
      from 0deg,
      var(--${PREFIX_BS}step-progress-outter-fill-background-color) ${currentAngle}deg,
      var(--${PREFIX_BS}step-progress-outter-background-color) 0deg)`, [currentAngle]);
    return (jsxRuntime.jsxs("div", { className: classNames('d-stepper', className), style: style, children: [jsxRuntime.jsx("div", { className: "d-step-bar", style: { background: progressStyle }, children: jsxRuntime.jsx("p", { className: "d-step-number", children: `${currentStep}/${options.length}` }) }), jsxRuntime.jsx("div", { className: "d-step-info", children: Object.keys(currentOption).length > 0 && (jsxRuntime.jsxs(jsxRuntime.Fragment, { children: [jsxRuntime.jsx("div", { className: "d-step-label", children: currentOption.label }), jsxRuntime.jsx("div", { className: "d-step-description", children: currentOption.description || '' })] })) })] }));
}

function DStepper({ options, currentStep, iconSuccess, iconSuccessFamilyClass, iconSuccessFamilyPrefix, iconSuccessMaterialStyle, vertical = false, breakpoint = 'lg', className, completed = false, style, dataAttributes, }) {
    const { icon: { familyClass, familyPrefix, materialStyle, }, } = useDContext();
    return (jsxRuntime.jsxs("div", Object.assign({ className: className, style: style }, dataAttributes, { children: [jsxRuntime.jsx("div", { className: classNames('d-stepper-mobile', `d-block d-${breakpoint}-none`), children: jsxRuntime.jsx(DStepper$1, { options: options, currentStep: currentStep }) }), jsxRuntime.jsx("div", { className: classNames('d-stepper-desktop', `d-none d-${breakpoint}-block`), children: jsxRuntime.jsx(DStepper$2, { options: options, currentStep: currentStep, vertical: vertical, iconSuccess: iconSuccess, iconSuccessFamilyClass: iconSuccessFamilyClass !== null && iconSuccessFamilyClass !== void 0 ? iconSuccessFamilyClass : familyClass, iconSuccessFamilyPrefix: iconSuccessFamilyPrefix !== null && iconSuccessFamilyPrefix !== void 0 ? iconSuccessFamilyPrefix : familyPrefix, iconSuccessMaterialStyle: iconSuccessMaterialStyle !== null && iconSuccessMaterialStyle !== void 0 ? iconSuccessMaterialStyle : materialStyle, completed: completed }) })] })));
}

const ARROW_WIDTH = 8;
const ARROW_HEIGHT = 4;
const GAP$1 = 2;
/**
 * Tooltip is an abstraction component that wraps any element (`Component`) and displays
 * floating contextual content (`children`) positioned relative to it using Floating UI.
 * Use it to add short, non-critical hints or descriptions triggered by hover, focus, or
 * click, without altering the surrounding layout.
 */
function DTooltip({ className, childrenClassName, style, offSet = ARROW_HEIGHT + GAP$1, padding, withFocus = false, withClick = false, withHover = true, open = false, placement = 'top', size, Component, children, }) {
    const [isOpen, setIsOpen] = React.useState(open);
    const arrowRef = React.useRef(null);
    const { refs, context, floatingStyles, } = react.useFloating({
        open: isOpen,
        onOpenChange: setIsOpen,
        placement,
        whileElementsMounted: react.autoUpdate,
        middleware: [
            react.offset(offSet),
            react.flip(),
            react.shift({
                padding,
            }),
            react.arrow({
                element: arrowRef,
            }),
        ],
    });
    const hover = react.useHover(context, { move: false });
    const focus = react.useFocus(context);
    const dismiss = react.useDismiss(context, { ancestorScroll: true });
    const click = react.useClick(context);
    const role = react.useRole(context, { role: 'tooltip' });
    const { getReferenceProps, getFloatingProps } = react.useInteractions([
        withHover ? hover : undefined,
        withClick ? click : undefined,
        withFocus ? focus : undefined,
        dismiss,
        role,
    ]);
    const generateClasses = React.useMemo(() => (Object.assign({ 'tooltip show': true, [`tooltip-${size}`]: !!size }, className && { [className]: true })), [size, className]);
    return (jsxRuntime.jsxs(jsxRuntime.Fragment, { children: [jsxRuntime.jsx("div", Object.assign({ className: childrenClassName, ref: refs.setReference }, getReferenceProps(), { children: Component })), jsxRuntime.jsx(react.FloatingPortal, { children: isOpen && (jsxRuntime.jsxs("div", Object.assign({ className: classNames(generateClasses), ref: refs.setFloating, style: Object.assign(Object.assign({}, floatingStyles), style) }, getFloatingProps(), { children: [jsxRuntime.jsx(react.FloatingArrow, { ref: arrowRef, context: context, width: ARROW_WIDTH, height: ARROW_HEIGHT }), jsxRuntime.jsx("div", { className: "tooltip-inner", children: children })] }))) })] }));
}

function DTimeline({ className, style, dataAttributes, items, }) {
    return (jsxRuntime.jsx("div", Object.assign({ style: style, className: classNames('d-timeline', className) }, dataAttributes, { children: items.map((item, index) => (jsxRuntime.jsxs("div", { className: classNames('d-timeline-item', {
                [`d-timeline-item-${item.status}`]: item.status,
            }), children: [jsxRuntime.jsx("div", { className: "d-timeline-item-connector" }), jsxRuntime.jsx("div", { className: "d-timeline-item-icon", children: jsxRuntime.jsx(DIcon, { icon: item.icon || 'Check', size: "1rem" }) }), jsxRuntime.jsxs("div", { className: "d-timeline-item-content", children: [jsxRuntime.jsx("div", { className: "d-timeline-item-title", children: item.title }), item.description && jsxRuntime.jsx("div", { className: "d-timeline-item-description", children: item.description }), item.time && jsxRuntime.jsx("div", { className: "d-timeline-item-time", children: item.time }), item.children] })] }, index))) })));
}

const TabContext = React.createContext(undefined);
const TabsStateContext = React.createContext(undefined);
function useTabContext() {
    const context = React.useContext(TabContext);
    if (context === undefined) {
        throw new Error('useTabContext was used outside of DTabs');
    }
    return context;
}

function DTabContent({ tab, children, className, style, }) {
    const { isSelected } = useTabContext();
    if (!isSelected(tab)) {
        return null;
    }
    return (jsxRuntime.jsx("div", { className: classNames('tab-pane fade show active', className), id: `${tab}Pane`, role: "tabpanel", tabIndex: 0, "aria-labelledby": `${tab}Tab`, style: style, children: jsxRuntime.jsx(TabsStateContext.Provider, { value: undefined, children: children }) }));
}

/**
 * Owns the selected tab so the tab bar (`DTabs`) and its panels (`DTabs.Tab`)
 * can live anywhere inside it, e.g. the bar in a header and the panels in
 * another column.
 */
function DTabsProvider({ defaultSelected, children, }) {
    const [selected, setSelected] = React.useState(defaultSelected);
    React.useEffect(() => {
        setSelected(defaultSelected);
    }, [defaultSelected]);
    const isSelected = React.useCallback((tab) => (selected === tab), [selected]);
    const state = React.useMemo(() => ({ selected, setSelected }), [selected]);
    const value = React.useMemo(() => ({ isSelected }), [isSelected]);
    return (jsxRuntime.jsx(TabsStateContext.Provider, { value: state, children: jsxRuntime.jsx(TabContext.Provider, { value: value, children: children }) }));
}

function DTabs$1({ children, defaultSelected, onChange, options, className, classNameTab, classNameContent, style, vertical, variant = 'underline', dataAttributes, ariaLabel, ariaLabelledBy, }) {
    var _a;
    const shared = React.useContext(TabsStateContext);
    const [ownSelected, setOwnSelected] = React.useState(defaultSelected);
    const selected = shared
        ? shared.selected
        : ownSelected !== null && ownSelected !== void 0 ? ownSelected : (_a = options.find((opt) => !opt.disabled)) === null || _a === void 0 ? void 0 : _a.tab;
    const setSelected = shared ? shared.setSelected : setOwnSelected;
    const onSelect = React.useCallback((option) => {
        if (option.tab) {
            setSelected(option.tab);
        }
        onChange === null || onChange === void 0 ? void 0 : onChange(option);
    }, [onChange, setSelected]);
    React.useEffect(() => {
        setOwnSelected(defaultSelected);
    }, [defaultSelected]);
    const generateClasses = React.useMemo(() => (Object.assign({ nav: true, 'd-tabs-nav-vertical': vertical && variant !== 'tabs', [`nav-${variant}`]: true }, className && { [className]: true })), [vertical, variant, className]);
    const tabRefs = React.useRef([]);
    // Ensure selected is never disabled
    React.useEffect(() => {
        if (options.length === 0)
            return;
        const selectedOption = options.find((opt) => opt.tab === selected);
        if (selectedOption && selectedOption.disabled) {
            const firstEnabled = options.find((opt) => !opt.disabled);
            if (firstEnabled)
                setSelected(firstEnabled.tab);
        }
    }, [options, selected, setSelected]);
    // Focus only moves in response to the user: arrow keys and clicks call
    // this directly. Changes to `selected` that don't come from an interaction
    // (mount, a new `defaultSelected`, the disabled-tab fallback above) leave
    // focus where it is, so the page doesn't scroll to the tablist and no other
    // element (a search field, an OTP input) loses focus.
    const focusTab = React.useCallback((idx) => {
        var _a;
        (_a = tabRefs.current[idx]) === null || _a === void 0 ? void 0 : _a.focus();
    }, []);
    const handleKeyDown = React.useCallback((idx, e) => {
        const count = options.length;
        if (count === 0)
            return;
        let next = idx;
        let prev = idx;
        if (e.key === 'ArrowRight' || (vertical && e.key === 'ArrowDown')) {
            e.preventDefault();
            for (let i = 0; i < count; i += 1) {
                next = (next + 1) % count;
                if (!options[next].disabled) {
                    focusTab(next);
                    setSelected(options[next].tab);
                    break;
                }
            }
        }
        if (e.key === 'ArrowLeft' || (vertical && e.key === 'ArrowUp')) {
            e.preventDefault();
            for (let i = 0; i < count; i += 1) {
                prev = (prev - 1 + count) % count;
                if (!options[prev].disabled) {
                    focusTab(prev);
                    setSelected(options[prev].tab);
                    break;
                }
            }
        }
    }, [options, vertical, focusTab, setSelected]);
    let tablistProps = {};
    if (ariaLabelledBy) {
        tablistProps = { 'aria-labelledby': ariaLabelledBy };
    }
    else if (ariaLabel) {
        tablistProps = { 'aria-label': ariaLabel };
    }
    const isSelected = React.useCallback((tab) => (selected === tab), [selected]);
    const value = React.useMemo(() => ({
        isSelected,
    }), [isSelected]);
    return (jsxRuntime.jsx(TabContext.Provider, { value: value, children: jsxRuntime.jsxs("div", Object.assign({ className: classNames({
                'd-tabs': true,
                'd-tabs-column': !vertical || variant === 'tabs',
            }), style: style }, dataAttributes, { children: [jsxRuntime.jsx("ul", Object.assign({ className: classNames(generateClasses), role: "tablist", "aria-orientation": vertical ? 'vertical' : undefined }, tablistProps, { children: options.map((option, idx) => {
                        const isTabSelected = !!option.tab && option.tab === selected;
                        return (jsxRuntime.jsx("li", { role: "presentation", className: "nav-item", children: jsxRuntime.jsx("button", { ref: (element) => {
                                    tabRefs.current[idx] = element;
                                }, id: `${option.tab}Tab`, className: classNames('nav-link', { active: isTabSelected }, classNameTab), type: "button", role: "tab", "aria-controls": `${option.tab}Pane`, "aria-selected": isTabSelected, tabIndex: isTabSelected ? 0 : -1, disabled: option.disabled, onClick: () => {
                                    focusTab(idx);
                                    onSelect(option);
                                }, onKeyDown: (e) => handleKeyDown(idx, e), children: option.label }) }, option.tab));
                    }) })), React.Children.toArray(children).length > 0 && (jsxRuntime.jsx("div", { className: classNames('d-tabs-content tab-content', classNameContent), children: children }))] })) }));
}
var DTabs = Object.assign(DTabs$1, {
    Tab: DTabContent,
    Provider: DTabsProvider,
});

function DToastHeader({ children, className, style }) {
    return (jsxRuntime.jsx("div", { className: classNames('toast-header', className), style: style, children: children }));
}

function DToastBody({ children, className, style }) {
    return (jsxRuntime.jsx("div", { className: classNames('toast-body', className), style: style, children: children }));
}

const LIVE_REGION_ATTRIBUTES = {
    alert: { role: 'alert', 'aria-live': 'assertive', 'aria-atomic': 'true' },
    status: { role: 'status', 'aria-live': 'polite', 'aria-atomic': 'true' },
    none: {},
};
function DToast$1({ children, role = 'alert', className, style, dataAttributes, }) {
    return (jsxRuntime.jsx("div", Object.assign({ className: classNames('toast', className) }, LIVE_REGION_ATTRIBUTES[role], { style: style }, dataAttributes, { children: children })));
}
var DToast = Object.assign(DToast$1, {
    Header: DToastHeader,
    Body: DToastBody,
});

function DToastContainer({ containerClassName, position = 'bottom-center', reverseOrder = false, containerStyle, toastOptions, gutter = 8, }) {
    return (jsxRuntime.jsx(reactHotToast.Toaster, { containerClassName: containerClassName, position: position, reverseOrder: reverseOrder, containerStyle: containerStyle, gutter: gutter, toastOptions: toastOptions }));
}

/**
 * Hook that provides a `toast` function to dispatch DToast notifications.
 *
 * Prerequisites:
 * - The calling component must be inside `DContextProvider` (provides icon context).
 * - `DToastContainer` must be present somewhere in the component tree as a render target.
 *
 * @returns {{ toast }} Object containing a `toast` dispatcher function.
 * @requires DContextProvider
 * @requires DToastContainer
 * @example
 * const { toast } = useDToast();
 * toast({ title: 'Saved', color: 'success' });
 */
function useDToast() {
    const { iconMap: { xLg, }, } = useDContext();
    /**
     * Dispatches a toast notification rendered as a `DToast` component.
     * When `data` is a `ToastData` object, the default DToast layout is used.
     * When `data` is a render function, full custom content is rendered instead.
     * Returns the toast ID, which can be passed to `reactHotToast.dismiss(id)`.
     * @param data - Toast content as `ToastData` or a render function for custom layouts.
     * @param toastProps - Optional per-toast overrides: id, duration, position.
     */
    const toast = React.useCallback((data, toastProps) => {
        if (typeof data === 'function') {
            return reactHotToast.toast.custom(data, toastProps);
        }
        const { title, description, icon, closeIcon, timestamp, color, role, closeAriaLabel = 'Close', } = data;
        return reactHotToast.toast.custom(({ id, visible }) => {
            if (!visible) {
                return null;
            }
            if (!description) {
                return (jsxRuntime.jsx(DToast, { role: role, className: classNames({
                        [`toast-${color}`]: !!color,
                    }, 'show'), children: jsxRuntime.jsxs(DToast.Body, { children: [icon && (jsxRuntime.jsx(DIcon, { className: "toast-icon", icon: icon })), jsxRuntime.jsx("p", { className: "toast-title", children: title }), jsxRuntime.jsx("button", { type: "button", className: "d-close", "aria-label": closeAriaLabel, onClick: () => reactHotToast.toast.dismiss(id), children: jsxRuntime.jsx(DIcon, { icon: closeIcon || xLg }) })] }) }));
            }
            return (jsxRuntime.jsxs(DToast, { role: role, className: classNames({
                    [`toast-${color}`]: !!color,
                }, 'show'), children: [jsxRuntime.jsxs(DToast.Header, { children: [icon && (jsxRuntime.jsx(DIcon, { className: "toast-icon", icon: icon })), jsxRuntime.jsx("p", { className: "toast-title", children: title }), timestamp && (jsxRuntime.jsx("small", { className: "toast-timestamp", children: timestamp })), jsxRuntime.jsx("button", { type: "button", className: "d-close", "aria-label": closeAriaLabel, onClick: () => reactHotToast.toast.dismiss(id), children: jsxRuntime.jsx(DIcon, { icon: closeIcon || xLg }) })] }), jsxRuntime.jsx(DToast.Body, { children: jsxRuntime.jsx("span", { children: description }) })] }));
        }, toastProps);
    }, [xLg]);
    return {
        toast,
    };
}

async function configureI8n(resources, _a = {}) {
    var { lng = 'en', fallbackLng = 'en' } = _a, config = tslib.__rest(_a, ["lng", "fallbackLng"]);
    return i18n
        .use(reactI18next.initReactI18next)
        .init(Object.assign({ resources,
        lng,
        fallbackLng, interpolation: {
            escapeValue: false,
            prefix: '{',
            suffix: '}',
            // skipOnVariables: false,
        } }, config))
        .then((t) => t);
}

function getQueryString(value, config = {}) {
    const { useSearch = true, default: defaultValue } = config;
    const urlParams = new URLSearchParams(useSearch ? window.location.search : '');
    return urlParams.get(value) || defaultValue;
}

function changeQueryString(values, { useSearch = true, pushState = false, } = {}) {
    const searchParams = new URLSearchParams(useSearch ? window.location.search : '');
    Object.entries(values).forEach(([key, value]) => {
        if (!value) {
            searchParams.delete(key);
            return;
        }
        searchParams.set(key, String(value));
    });
    if (pushState) {
        const url = new URL(window.location.href);
        url.search = searchParams.toString();
        window.history.pushState(null, '', url.toString());
    }
    return searchParams.toString();
}

const phoneUtil = googleLibphonenumber.PhoneNumberUtil.getInstance();
function validatePhoneNumber(phone) {
    try {
        return phoneUtil.isValidNumber(phoneUtil.parseAndKeepRawInput(phone));
    }
    catch (error) {
        return false;
    }
}

const SAFE_SCHEMES = new Set(['http:', 'https:', 'mailto:', 'tel:']);
/**
 * Characters the URL parser drops before resolving a URL, so they cannot be used to hide a
 * scheme-relative prefix or a dangerous scheme (e.g. `/<TAB>/evil.com`, `java<TAB>script:`).
 */
const IGNORED_CHARS$1 = /[\t\n\r]/g;
/**
 * Two leading separators in any combination. Browsers treat a leading `\` exactly like a
 * leading `/`, so `//`, `/\`, `\/` and `\\` all resolve to a scheme-relative URL.
 */
const SCHEME_RELATIVE = /^[/\\]{2}/;
const LEADING_SEPARATOR = /^[/\\]/;
/**
 * Validates a `href` value and returns it only if it is safe to render as a link,
 * preventing XSS through unsafe URL schemes and scheme-relative URLs.
 *
 * Before validating, the value is trimmed and every tab, line feed and carriage return is
 * removed, because the URL parser ignores those characters too and they would otherwise
 * hide an unsafe value from the checks below.
 *
 * A `href` is considered safe when it is either:
 * - An absolute path starting with a single separator (e.g. `/accounts/42`). A leading `\`
 *   is normalized to `/` in the returned value, since that is how the browser resolves it.
 * - A URL using one of the allowed schemes: `http:`, `https:`, `mailto:`, `tel:`.
 *
 * A `href` is rejected (returns `undefined`) when it is:
 * - Empty or made only of whitespace/ignored characters (`''`, `'   '`).
 * - Scheme-relative (starts with two separators, e.g. `//evil.com`, `/\evil.com`,
 *   `/<TAB>/evil.com`), since the browser would resolve it using the current protocol and it
 *   can be used to redirect to an attacker-controlled host.
 * - Using a disallowed/dangerous scheme, such as `javascript:` or `data:`
 *   (e.g. `javascript:alert(1)`, `data:text/html,<script>...</script>`).
 * - Not parseable as an absolute URL and not an absolute path, such as bare fragments
 *   (`#anchor`) or scheme-less relative paths (`relative/path`). These cannot be validated
 *   against `SAFE_SCHEMES`, so they are rejected rather than assumed safe.
 *
 * @param href - The raw URL or path to validate, typically coming from user input,
 * a CMS, or an external API.
 * @returns The sanitized `href` when safe, `undefined` otherwise.
 *
 * @example
 * sanitizeHref('/accounts/42'); // '/accounts/42'
 * sanitizeHref('https://example.com'); // 'https://example.com'
 * sanitizeHref('mailto:test@example.com'); // 'mailto:test@example.com'
 * sanitizeHref('//evil.com'); // undefined
 * sanitizeHref('/\\evil.com'); // undefined
 * sanitizeHref('javascript:alert(1)'); // undefined
 */
function sanitizeHref(href) {
    const normalized = href.trim().replace(IGNORED_CHARS$1, '');
    if (!normalized)
        return undefined;
    if (SCHEME_RELATIVE.test(normalized))
        return undefined;
    if (LEADING_SEPARATOR.test(normalized))
        return `/${normalized.slice(1)}`;
    try {
        const { protocol } = new URL(normalized);
        return SAFE_SCHEMES.has(protocol) ? normalized : undefined;
    }
    catch (_a) {
        return undefined;
    }
}

/**
 * Characters the URL parser drops before resolving a URL, so they cannot be used to hide a
 * scheme-relative prefix (e.g. `/<TAB>/evil.com`).
 */
const IGNORED_CHARS = /[\t\n\r]/g;
/**
 * Leading separators. Browsers treat a leading `\` exactly like a leading `/`, so both have
 * to be stripped to prevent scheme-relative URLs (`//evil.com`, `/\evil.com`, `\\evil.com`).
 */
const LEADING_SEPARATORS = /^[/\\]+/;
/**
 * Builds an internal URL from a `path` and a set of query `params`, normalizing leading
 * separators to prevent scheme-relative URLs (e.g. `//accounts` and `/\accounts` both become
 * `/accounts`).
 *
 * The `path` is trimmed and every tab, line feed and carriage return is removed before
 * building the result, because the URL parser ignores those characters too and they would
 * otherwise hide a scheme-relative prefix (`/<TAB>/evil.com` resolves to `//evil.com`).
 *
 * Handles the special case where `path` is the literal string `'#'`, which happens when
 * a Liquid template variable used as a link target is left unconfigured; in that case the
 * params are ignored and `'#'` is returned as-is instead of building a broken URL.
 *
 * @param path - The path to build the URL from. Leading separators are stripped before
 * building the result (`/accounts`, `//accounts` and `\accounts` are all treated as `accounts`).
 * @param params - Key/value pairs serialized as the query string.
 * @returns The resulting URL:
 * - `'#'` when `path` normalizes to `'#'` (`'#'`, `'/#'`), ignoring the params.
 * - `'/'` when `path` is empty and there are no params.
 * - `'/?<query>'` when `path` is empty and there are params.
 * - `'<path>'` or `'<path>?<query>'` when `path` starts with `#`, since a fragment must not be
 *   prefixed with `/` (it would navigate away from the current document).
 * - `'/<path>'` or `'/<path>?<query>'` otherwise.
 *
 * @example
 * buildUrl('accounts', { account_id: '42' }); // '/accounts?account_id=42'
 * buildUrl('//accounts', {}); // '/accounts'
 * buildUrl('#', { account_id: '42' }); // '#'
 * buildUrl('#accounts', { account_id: '42' }); // '#accounts?account_id=42'
 * buildUrl('', { tab: 'movimientos' }); // '/?tab=movimientos'
 */
function buildUrl(path, params) {
    const normalizedPath = path
        .trim()
        .replace(IGNORED_CHARS, '')
        .replace(LEADING_SEPARATORS, '');
    if (normalizedPath === '#')
        return '#';
    const query = new URLSearchParams(Object.entries(params).map(([key, value]) => [key, String(value)])).toString();
    if (normalizedPath === '')
        return query ? `/?${query}` : '/';
    const prefix = normalizedPath.startsWith('#') ? '' : '/';
    return `${prefix}${normalizedPath}${query ? `?${query}` : ''}`;
}

function DInputPhone(_a, ref) {
    var { id: idProp, style, className, label = '', disabled = false, loading = false, iconFamilyClass, iconFamilyPrefix, iconMaterialStyle, iconEnd, iconEndDisabled, iconEndFamilyClass, iconEndFamilyPrefix, iconEndAriaLabel, iconEndTabIndex, iconEndMaterialStyle, hint, size, invalid = false, valid = false, floatingLabel = false, inputEnd, value, placeholder = '', dataAttributes, onChange, onIconEndClick, countrySelectorProps, filteredCountries, defaultCountry = 'cl' } = _a, inputProps = tslib.__rest(_a, ["id", "style", "className", "label", "disabled", "loading", "iconFamilyClass", "iconFamilyPrefix", "iconMaterialStyle", "iconEnd", "iconEndDisabled", "iconEndFamilyClass", "iconEndFamilyPrefix", "iconEndAriaLabel", "iconEndTabIndex", "iconEndMaterialStyle", "hint", "size", "invalid", "valid", "floatingLabel", "inputEnd", "value", "placeholder", "dataAttributes", "onChange", "onIconEndClick", "countrySelectorProps", "filteredCountries", "defaultCountry"]);
    const innerRef = useProvidedRefOrCreate(ref);
    const innerId = React.useId();
    const id = React.useMemo(() => idProp || innerId, [idProp, innerId]);
    const { icon: { familyClass, familyPrefix, materialStyle, }, } = useDContext();
    const handleOnIconEndClick = React.useCallback(() => {
        onIconEndClick === null || onIconEndClick === void 0 ? void 0 : onIconEndClick(value);
    }, [onIconEndClick, value]);
    const ariaDescribedby = React.useMemo(() => ([
        (invalid || valid) && !iconEnd && !loading && `${id}State`,
        (iconEnd && !loading) && `${id}End`,
        loading && `${id}Loading`,
        !!inputEnd && `${id}InputEnd`,
        !!hint && `${id}Hint`,
    ]
        .filter(Boolean)
        .join(' ')), [
        id,
        invalid,
        valid,
        iconEnd,
        loading,
        inputEnd,
        hint,
    ]);
    const countries = React.useMemo(() => {
        if (filteredCountries === undefined) {
            return reactInternationalPhone.defaultCountries;
        }
        return reactInternationalPhone.defaultCountries.filter((country) => {
            const { iso2 } = reactInternationalPhone.parseCountry(country);
            return filteredCountries.includes(iso2);
        });
    }, [filteredCountries]);
    const { inputValue, handlePhoneValueChange, inputRef, country, setCountry, } = reactInternationalPhone.usePhoneInput({
        inputRef: innerRef,
        defaultCountry,
        value,
        countries,
        onChange: (data) => {
            onChange === null || onChange === void 0 ? void 0 : onChange(Object.assign(Object.assign({}, data), { isValid: validatePhoneNumber(data.phone) }));
        },
    });
    const inputComponent = React.useMemo(() => (jsxRuntime.jsx("input", Object.assign({ ref: inputRef, id: id, className: classNames('form-control', {
            'is-invalid': invalid,
            'is-valid': valid,
        }), disabled: disabled, value: inputValue, onChange: handlePhoneValueChange, inputMode: "tel" }, (floatingLabel || placeholder) && { placeholder: floatingLabel ? '' : placeholder }, ariaDescribedby && { 'aria-describedby': ariaDescribedby }, loading && { 'aria-busy': true }, inputProps))), [
        ariaDescribedby,
        disabled,
        floatingLabel,
        handlePhoneValueChange,
        id,
        inputProps,
        inputRef,
        inputValue,
        invalid,
        loading,
        placeholder,
        valid,
    ]);
    const labelComponent = React.useMemo(() => (jsxRuntime.jsx(DFormLabel, { htmlFor: id, children: label })), [
        id,
        label,
    ]);
    const dynamicComponent = React.useMemo(() => {
        if (floatingLabel) {
            return (jsxRuntime.jsxs("div", { className: "form-floating", children: [inputComponent, labelComponent] }));
        }
        return inputComponent;
    }, [
        floatingLabel,
        inputComponent,
        labelComponent,
    ]);
    if (process.env.NODE_ENV !== 'production') {
        warnLabelUsage({
            component: 'DInputPhone',
            label,
            hasAccessibleName: !!inputProps['aria-label'] || !!inputProps['aria-labelledby'],
            accessibleNameProp: 'aria-label',
            floatingLabel,
        });
    }
    return (jsxRuntime.jsxs("div", Object.assign({ className: classNames('d-input-phone', className), style: style }, dataAttributes, { children: [hasLabelContent(label) && !floatingLabel && labelComponent, jsxRuntime.jsxs("div", { className: classNames({
                    [`input-group-${size}`]: !!size,
                    'input-group': true,
                    'has-validation': invalid || valid,
                }), children: [jsxRuntime.jsx(reactInternationalPhone.CountrySelector, Object.assign({}, countrySelectorProps, { selectedCountry: country.iso2, onSelect: ({ iso2 }) => setCountry(iso2), countries: countries, disabled: disabled, className: classNames('input-group-text', countrySelectorProps === null || countrySelectorProps === void 0 ? void 0 : countrySelectorProps.className) })), dynamicComponent, (iconEnd && !loading) && (jsxRuntime.jsx("button", { type: "button", className: "input-group-text", id: `${id}End`, onClick: handleOnIconEndClick, disabled: disabled || loading || iconEndDisabled, "aria-label": iconEndAriaLabel, tabIndex: onIconEndClick ? iconEndTabIndex : -1, children: jsxRuntime.jsx(DIcon, { icon: iconEnd, familyClass: iconEndFamilyClass !== null && iconEndFamilyClass !== void 0 ? iconEndFamilyClass : familyClass, familyPrefix: iconEndFamilyPrefix !== null && iconEndFamilyPrefix !== void 0 ? iconEndFamilyPrefix : familyPrefix, materialStyle: iconEndMaterialStyle !== null && iconEndMaterialStyle !== void 0 ? iconEndMaterialStyle : materialStyle }) })), loading && (jsxRuntime.jsx("div", { className: "input-group-text", id: `${id}Loading`, children: jsxRuntime.jsx("span", { className: "spinner-border spinner-border-sm", role: "status", "aria-hidden": "true", children: jsxRuntime.jsx("span", { className: "visually-hidden", children: "Loading..." }) }) })), !!inputEnd && (jsxRuntime.jsx("div", { className: "input-group-text", id: `${id}InputEnd`, children: inputEnd }))] }), hint && (jsxRuntime.jsx("div", { className: "form-text", id: `${id}Hint`, children: hint }))] })));
}
const ForwardedDInputPhone = React.forwardRef(DInputPhone);
ForwardedDInputPhone.displayName = 'DInputPhone';

const DEFAULT_IMAGE = 'https://cdn.modyo.cloud/uploads/06b434f7-b943-4f54-9543-84a904e189aa/original/Visa_Logo_1_.png';
const CHIP_IMAGE = 'https://cdn.modyo.cloud/uploads/4660ad00-e5d8-477e-8919-52b53d0a26fb/original/chip-debit-svgrepo-com_1_.png';
const BRAND_LOGOS = {
    visa: DEFAULT_IMAGE,
    mastercard: 'https://cdn.modyo.cloud/uploads/f686b9aa-65ab-4369-9db3-89ceece84f29/original/mastercard.png',
};
function DCreditCard({ brand = 'visa', name, number, holderText = 'Card Holder', logoImage, isChipVisible = true, className, isVertical = false, }) {
    return (jsxRuntime.jsxs("div", { className: classNames('d-credit-card', isVertical && 'is-vertical', className), children: [jsxRuntime.jsxs("div", { className: "d-credit-card-header", children: [jsxRuntime.jsx("img", { src: logoImage || BRAND_LOGOS[brand] || DEFAULT_IMAGE, alt: brand, className: "d-credit-card-logo", width: 100 }), isChipVisible && (jsxRuntime.jsx("div", { className: "d-credit-card-chip", children: jsxRuntime.jsx("img", { src: CHIP_IMAGE, alt: "chip", width: 30, className: "d-credit-card-chip-image" }) }))] }), jsxRuntime.jsxs("div", { className: "d-credit-card-details", children: [jsxRuntime.jsx("div", { className: "d-credit-card-number", children: number }), jsxRuntime.jsx("small", { className: "d-credit-card-holder-text", children: holderText }), jsxRuntime.jsx("span", { className: "d-credit-card-name", children: name })] })] }));
}

// Gap between the toggle and the menu.
const GAP = 4;
// Minimum distance the menu should keep from the viewport edges.
const VIEWPORT_PADDING = 8;
// Minimum usable height left for the menu before we consider a side unusable.
const MIN_USABLE_SPACE = 120;
const getItemClass = (action) => classNames({
    'dropdown-item d-flex align-items-center': true,
    [`dropdown-item-${action.color}`]: !!action.color,
    disabled: action.disabled,
});
const clamp = (value, min, max) => {
    if (max < min)
        return min;
    return Math.min(Math.max(value, min), max);
};
/**
 * `position: fixed` is normally relative to the viewport, but any ancestor
 * with a `transform`, `perspective`, `filter`, `will-change` (of those) or a
 * non-trivial `contain` establishes a new containing block, making `fixed`
 * behave like `absolute` relative to that ancestor instead (e.g. Storybook's
 * docs canvas wrapper, animated cards, sticky containers, etc.). We detect
 * that ancestor so the computed coordinates can be adjusted accordingly,
 * keeping the menu correctly anchored to the toggle in every context.
 */
const getFixedPositioningOffset = (fromEl) => {
    var _a;
    let node = (_a = fromEl === null || fromEl === void 0 ? void 0 : fromEl.parentElement) !== null && _a !== void 0 ? _a : null;
    while (node && node !== document.body) {
        const cs = window.getComputedStyle(node);
        // Treat empty/undefined values as "unset" (jsdom returns "" rather than
        // the CSS initial value like "none" for some of these properties).
        const isSet = (value) => !!value && value !== 'none';
        const establishesContainingBlock = isSet(cs.transform)
            || isSet(cs.perspective)
            || isSet(cs.filter)
            || isSet(cs.backdropFilter)
            || ['transform', 'perspective', 'filter'].some((prop) => { var _a; return (_a = cs.willChange) === null || _a === void 0 ? void 0 : _a.includes(prop); })
            || cs.contain.split(' ').some((value) => ['layout', 'paint', 'strict', 'content'].includes(value));
        if (establishesContainingBlock) {
            const rect = node.getBoundingClientRect();
            return { top: rect.top, left: rect.left };
        }
        node = node.parentElement;
    }
    return { top: 0, left: 0 };
};
/**
 * Resolves where the menu should render (flip) and where it should sit along
 * the cross axis (shift), so it always stays fully inside the viewport
 * regardless of where the toggle is placed or how the viewport is resized.
 * This mimics floating-ui's `flip` + `shift` middlewares without adding the
 * dependency, keeping the existing Bootstrap markup/classes.
 */
const computeCoords = (toggleRect, menuSize, placement, alignment) => {
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;
    const spaceBelow = viewportHeight - toggleRect.bottom;
    const spaceAbove = toggleRect.top;
    const spaceLeft = toggleRect.left;
    const spaceRight = viewportWidth - toggleRect.right;
    let side = placement === 'auto'
        ? 'down'
        : placement;
    if (placement === 'auto') {
        side = spaceBelow >= menuSize.height + GAP || spaceBelow >= spaceAbove ? 'down' : 'up';
    }
    // Flip within the current axis if the chosen side can't fit the menu but
    // the opposite side (same axis) can.
    if (side === 'down' && spaceBelow < menuSize.height + GAP && spaceAbove > spaceBelow) {
        side = 'up';
    }
    else if (side === 'up' && spaceAbove < menuSize.height + GAP && spaceBelow > spaceAbove) {
        side = 'down';
    }
    else if (side === 'start' && spaceLeft < menuSize.width + GAP && spaceRight > spaceLeft) {
        side = 'end';
    }
    else if (side === 'end' && spaceRight < menuSize.width + GAP && spaceLeft > spaceRight) {
        side = 'start';
    }
    // Cross-axis fallback: e.g. a horizontally-centered toggle on a narrow
    // viewport can't open sideways (neither `start` nor `end` fit), but there
    // is plenty of room above/below — switch the whole axis in that case
    // (and vice versa for `down`/`up` squeezed against a short viewport).
    const bestVerticalSpace = Math.max(spaceBelow, spaceAbove);
    const bestHorizontalSpace = Math.max(spaceLeft, spaceRight);
    if (side === 'down' || side === 'up') {
        if (bestVerticalSpace < MIN_USABLE_SPACE && bestHorizontalSpace > bestVerticalSpace) {
            side = spaceRight >= spaceLeft ? 'end' : 'start';
        }
    }
    else if (bestHorizontalSpace < menuSize.width + GAP
        && bestVerticalSpace > bestHorizontalSpace) {
        side = spaceBelow >= spaceAbove ? 'down' : 'up';
    }
    if (side === 'down' || side === 'up') {
        const top = side === 'down'
            ? toggleRect.bottom + GAP
            : toggleRect.top - menuSize.height - GAP;
        // Align horizontally per the requested `alignment` (start/end/center), then
        // fall back to the opposite edge if the preferred alignment would overflow
        // the viewport, and clamp as a final safety net so it never overflows.
        let left;
        if (alignment === 'end') {
            left = toggleRect.right - menuSize.width;
        }
        else if (alignment === 'center') {
            left = toggleRect.left + (toggleRect.width / 2) - (menuSize.width / 2);
        }
        else {
            left = toggleRect.left;
        }
        if (left + menuSize.width > viewportWidth - VIEWPORT_PADDING && alignment !== 'end') {
            const altLeft = toggleRect.right - menuSize.width;
            if (altLeft >= VIEWPORT_PADDING)
                left = altLeft;
        }
        else if (left < VIEWPORT_PADDING && alignment !== 'start') {
            const altLeft = toggleRect.left;
            if (altLeft + menuSize.width <= viewportWidth - VIEWPORT_PADDING)
                left = altLeft;
        }
        left = clamp(left, VIEWPORT_PADDING, Math.max(viewportWidth - menuSize.width - VIEWPORT_PADDING, VIEWPORT_PADDING));
        const availableHeight = side === 'down' ? spaceBelow : spaceAbove;
        // Cap strictly to the space actually available on the resolved side —
        // MIN_USABLE_SPACE is only meant to influence the flip/shift decision
        // above, not to force a taller box than what physically fits and
        // overflow the viewport.
        const maxUsableHeight = Math.max(availableHeight - GAP - VIEWPORT_PADDING, 0);
        return {
            top,
            left,
            minWidth: Math.max(toggleRect.width, 160),
            maxHeight: `${maxUsableHeight}px`,
            resolvedSide: side,
        };
    }
    // side is 'start' or 'end'
    let left = side === 'start'
        ? toggleRect.left - menuSize.width - GAP
        : toggleRect.right + GAP;
    // Safety-net clamp: in rare cases where the toggle is squeezed so tightly
    // that no side of any axis has enough room, keep the menu inside the
    // viewport rather than letting it render off-screen.
    left = clamp(left, VIEWPORT_PADDING, Math.max(viewportWidth - menuSize.width - VIEWPORT_PADDING, VIEWPORT_PADDING));
    // Shift vertically: align with the toggle's top edge by default, but switch
    // to the bottom edge (or clamp) if that would overflow the viewport.
    let { top } = toggleRect;
    if (top + menuSize.height > viewportHeight - VIEWPORT_PADDING) {
        top = toggleRect.bottom - menuSize.height;
    }
    top = clamp(top, VIEWPORT_PADDING, Math.max(viewportHeight - menuSize.height - VIEWPORT_PADDING, VIEWPORT_PADDING));
    return {
        top,
        left,
        minWidth: Math.max(toggleRect.width, 160),
        maxHeight: `${Math.max(viewportHeight - top - VIEWPORT_PADDING, 0)}px`,
        resolvedSide: side,
    };
};
function DDropdown({ actions, dropdownToggle, className, classNameMenu, asPortal = false, placement = 'auto', alignment = 'start', }) {
    const [open, setOpen] = React.useState(false);
    const [coords, setCoords] = React.useState(null);
    // Initialize from `placement` (falling back to 'down' for 'auto') so the
    // wrapper's `drop-*` class reflects the requested side even before the
    // first open/measurement, matching the previous `drop-${placement}` class
    // behavior (relevant for Bootstrap caret/orientation styling).
    const [resolvedSide, setResolvedSide] = React.useState(placement === 'auto' ? 'down' : placement);
    // Wraps the toggle in both modes — used to read its viewport-relative rect.
    const toggleRef = React.useRef(null);
    // Ref on the rendered <ul> — used to measure its size and for outside-click detection.
    const menuRef = React.useRef(null);
    const toggle = () => {
        setCoords(null);
        setOpen((prev) => !prev);
    };
    // Measures the toggle + menu and (re)computes fixed, pixel-perfect coords
    // with collision detection, so the menu never overflows the viewport.
    const updatePosition = React.useCallback(() => {
        if (!toggleRef.current || !menuRef.current)
            return;
        const toggleRect = toggleRef.current.getBoundingClientRect();
        // If the toggle itself has scrolled completely out of the viewport
        // (regardless of `placement`), close the menu instead of leaving it
        // rendered detached from the toggle that opened it.
        const toggleIsMeasured = toggleRect.width > 0 || toggleRect.height > 0;
        const toggleIsOutOfView = toggleRect.bottom <= 0
            || toggleRect.top >= window.innerHeight
            || toggleRect.right <= 0
            || toggleRect.left >= window.innerWidth;
        if (toggleIsMeasured && toggleIsOutOfView) {
            setOpen(false);
            return;
        }
        const menuRect = menuRef.current.getBoundingClientRect();
        const _a = computeCoords(toggleRect, { width: menuRect.width, height: menuRect.height }, placement, alignment), { resolvedSide: side } = _a, menuCoords = tslib.__rest(_a, ["resolvedSide"]);
        // In portal mode the menu is appended to document.body, whose containing
        // block for `fixed` is always the viewport (no adjustment needed). In
        // inline mode the menu stays next to the toggle, so we must look for a
        // containing-block-establishing ancestor starting from the toggle.
        const offset = asPortal
            ? { top: 0, left: 0 }
            : getFixedPositioningOffset(toggleRef.current);
        setResolvedSide(side);
        setCoords(Object.assign(Object.assign({}, menuCoords), { top: menuCoords.top - offset.top, left: menuCoords.left - offset.left }));
    }, [placement, alignment, asPortal]);
    // Throttles scroll/resize-triggered updates to at most once per frame,
    // avoiding repeated forced reflows on busy/high-frequency scroll events.
    const rafIdRef = React.useRef(null);
    const scheduleUpdatePosition = React.useCallback(() => {
        if (rafIdRef.current !== null)
            return;
        rafIdRef.current = window.requestAnimationFrame(() => {
            rafIdRef.current = null;
            updatePosition();
        });
    }, [updatePosition]);
    // Outside-click detection (checks both the toggle and the floating menu,
    // since in portal mode the menu isn't a DOM descendant of the toggle).
    React.useLayoutEffect(() => {
        if (!open)
            return () => { };
        const handler = (event) => {
            var _a, _b;
            const target = event.target;
            if (!((_a = toggleRef.current) === null || _a === void 0 ? void 0 : _a.contains(target)) && !((_b = menuRef.current) === null || _b === void 0 ? void 0 : _b.contains(target))) {
                setOpen(false);
            }
        };
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, [open]);
    // Computes the initial position synchronously (before paint, to avoid a
    // flicker) and keeps it fresh while the menu is open and the viewport
    // scrolls or resizes (throttled to one update per frame, see above).
    React.useLayoutEffect(() => {
        if (!open)
            return () => { };
        updatePosition();
        window.addEventListener('scroll', scheduleUpdatePosition, { passive: true, capture: true });
        window.addEventListener('resize', scheduleUpdatePosition, { passive: true });
        return () => {
            window.removeEventListener('scroll', scheduleUpdatePosition, { capture: true });
            window.removeEventListener('resize', scheduleUpdatePosition);
            if (rafIdRef.current !== null) {
                window.cancelAnimationFrame(rafIdRef.current);
                rafIdRef.current = null;
            }
        };
    }, [open, updatePosition, scheduleUpdatePosition]);
    let ToggleElement;
    if (dropdownToggle) {
        ToggleElement = typeof dropdownToggle === 'function'
            ? dropdownToggle({ open, toggle })
            : dropdownToggle;
    }
    else {
        ToggleElement = (jsxRuntime.jsx(DButtonIcon, { variant: "link", stopPropagationEnabled: false, "aria-label": "Toggle Dropdown", "aria-haspopup": "menu", "aria-expanded": open, onClick: toggle, icon: "MoreVertical" }));
    }
    // Until the first measurement is available, keep the menu off-screen but
    // measurable (visibility: hidden preserves layout, unlike display: none).
    const menuStyle = coords
        ? {
            position: 'fixed',
            top: coords.top,
            left: coords.left,
            minWidth: coords.minWidth,
            maxHeight: coords.maxHeight,
            overflowY: 'auto',
            zIndex: 1050,
            transform: 'none',
            visibility: 'visible',
        }
        : {
            position: 'fixed',
            top: 0,
            left: 0,
            visibility: 'hidden',
            pointerEvents: 'none',
            zIndex: 1050,
            transform: 'none',
        };
    const menuItems = (jsxRuntime.jsx("ul", { ref: menuRef, role: "menu", className: classNames('dropdown-menu p-2', { show: open }, classNameMenu), style: menuStyle, children: actions.map((action, index) => {
            if (action.isDivider) {
                return jsxRuntime.jsx("hr", { className: "dropdown-divider" }, index);
            }
            return (jsxRuntime.jsx("li", { children: action.href ? (jsxRuntime.jsxs("a", { className: getItemClass(action), href: action.href, onClick: (e) => {
                        if (action.disabled) {
                            e.preventDefault();
                        }
                        else {
                            setOpen(false);
                        }
                    }, children: [action.icon && jsxRuntime.jsx(DIcon, { icon: action.icon, className: "me-2", size: "1rem" }), action.label] })) : (jsxRuntime.jsxs("button", { className: getItemClass(action), type: "button", onClick: () => {
                        var _a;
                        if (!action.disabled) {
                            (_a = action.onClick) === null || _a === void 0 ? void 0 : _a.call(action);
                            setOpen(false);
                        }
                    }, disabled: action.disabled, children: [action.icon && jsxRuntime.jsx(DIcon, { icon: action.icon, className: "me-2", size: "1rem" }), action.label] })) }, index));
        }) }));
    return (jsxRuntime.jsxs("div", { ref: toggleRef, className: classNames(`dropdown drop-${resolvedSide} d-inline-block`, className), children: [ToggleElement, open && (asPortal ? reactDom.createPortal(menuItems, document.body) : menuItems)] }));
}

function useScreenshot() {
    const clipRef = React.useRef(null);
    const takeBlob = React.useCallback(async (type) => {
        if (!clipRef.current) {
            throw new Error('set the clipRef');
        }
        const canvas = await html2canvas(clipRef === null || clipRef === void 0 ? void 0 : clipRef.current, {
            allowTaint: true,
            useCORS: true,
        });
        return (new Promise((resolve, reject) => {
            canvas.toBlob((innerBlob) => {
                if (!innerBlob) {
                    return reject();
                }
                return resolve(innerBlob);
            }, type);
        }));
    }, []);
    return {
        clipRef,
        takeBlob,
    };
}

function useScreenshotDownload() {
    const { clipRef, takeBlob } = useScreenshot();
    const download = React.useCallback(async (fileName = 'voucher') => {
        const blob = await takeBlob('image/jpeg');
        const url = window.URL.createObjectURL(blob);
        const link = window.document.createElement('a');
        link.style.display = 'none';
        link.href = url;
        // Fall back to the default base name when the caller passes a blank/whitespace value,
        // so the file is never named just ".jpg".
        const safeFileName = fileName.trim() || 'voucher';
        // The extension is always appended by the hook to guarantee a valid image file,
        // regardless of what fileName the caller passes (e.g. "receipt.png" -> "receipt.png.jpg").
        link.download = `${safeFileName}.jpg`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
    }, [takeBlob]);
    return {
        download,
        downloadRef: clipRef,
    };
}

function useScreenshotWebShare() {
    const { takeBlob, clipRef } = useScreenshot();
    const share = React.useCallback(async (fileName = 'voucher') => {
        const blob = await takeBlob('image/jpeg');
        // Fall back to the default base name when the caller passes a blank/whitespace value,
        // so the file is never named just ".jpeg".
        const safeFileName = fileName.trim() || 'voucher';
        // The extension is always appended by the hook to guarantee a valid image file,
        // regardless of what fileName the caller passes (e.g. "receipt.png" -> "receipt.png.jpeg").
        const image = new File([blob], `${safeFileName}.jpeg`, { type: 'image/jpeg' });
        if (!navigator.canShare || !navigator.canShare({ files: [image] })) {
            window.print();
            return;
        }
        await navigator.share({ files: [image] });
    }, [takeBlob]);
    return {
        share,
        shareRef: clipRef,
    };
}

function DVoucher({ amount, amountDetails, icon, title, onError, message, downloadText = 'Download', shareText = 'Share', fileName = 'voucher', hideActions = false, className, children, }) {
    const { shareRef, share } = useScreenshotWebShare();
    const { downloadRef, download } = useScreenshotDownload();
    const handleShare = () => {
        share(fileName)
            .catch(async (err) => {
            if (onError) {
                await onError(err);
            }
        })
            .catch(() => {
            // Error already handled by onError
        });
    };
    const handleDownload = () => {
        download(fileName)
            .catch(async (err) => {
            if (onError) {
                await onError(err);
            }
        })
            .catch(() => {
            // Error already handled by onError
        });
    };
    const defaultIconProps = {
        icon: 'CircleCheckBig',
        color: 'success',
        size: '2rem',
        hasCircle: true,
    };
    const resolvedIconProps = (() => {
        if (icon === false || icon == null)
            return null;
        if (typeof icon === 'string')
            return Object.assign(Object.assign({}, defaultIconProps), { icon });
        if (typeof icon === 'object')
            return Object.assign(Object.assign({}, defaultIconProps), icon);
        return defaultIconProps;
    })();
    return (jsxRuntime.jsx("div", { className: classNames('d-voucher', className), ref: (el) => {
            shareRef.current = el;
            downloadRef.current = el;
        }, children: jsxRuntime.jsxs("div", { children: [jsxRuntime.jsxs("div", { className: "d-voucher-header", children: [resolvedIconProps && (jsxRuntime.jsx(DIcon, Object.assign({}, resolvedIconProps))), jsxRuntime.jsxs("div", { className: "d-voucher-title-group", children: [jsxRuntime.jsx("h3", { className: "d-voucher-title", children: title }), jsxRuntime.jsx("p", { className: "d-voucher-message", children: message })] })] }), amount && (jsxRuntime.jsxs("div", { className: "d-voucher-amount", children: [jsxRuntime.jsx("div", { className: classNames('d-voucher-amount-value', { 'd-voucher-amount-value-with-details': !!amountDetails }), children: amount }), amountDetails] })), jsxRuntime.jsx("hr", { className: "d-voucher-divider" }), children, !hideActions && (jsxRuntime.jsxs(jsxRuntime.Fragment, { children: [jsxRuntime.jsx("hr", { className: "my-4" }), jsxRuntime.jsxs("div", { className: "d-voucher-footer", children: [jsxRuntime.jsx(DButton, { onClick: handleShare, iconStart: "Share2", text: shareText, variant: "outline", size: "sm" }), jsxRuntime.jsx(DButton, { onClick: handleDownload, iconStart: "Download", text: downloadText, variant: "outline", size: "sm" })] })] }))] }) }));
}

const defaultMessage = (secs) => (secs > 0
    ? `Didn't get any code? Resend in: ${secs}s`
    : "Didn't get any code?");
function OtpCountdown({ secondsLeft, restartCountdown, resendText, message, }) {
    return (jsxRuntime.jsxs("div", { className: "d-otp-countdown", children: [jsxRuntime.jsx("p", { className: "d-otp-countdown-text", children: message ? message(secondsLeft) : defaultMessage(secondsLeft) }), jsxRuntime.jsx(DButton, { text: resendText, variant: "link", className: "text-nowrap", disabled: secondsLeft > 0, onClick: restartCountdown })] }));
}

const TEXT_PROPS = {
    resendText: 'Resend',
    submit: 'Authorize and continue',
    title: 'We will send you a 6-digit code to your associated phone number so you can continue with your request.',
    invalidCode: 'Invalid code, please try again.',
    contact: 'Problems with your digital token? Contact us',
};
function DOtp({ className, action, isLoading, otpSize = 6, texts: textsProp, seconds = 15, }) {
    const texts = Object.assign(Object.assign({}, TEXT_PROPS), textsProp);
    const { otp, setOtp, invalid, submit, isLoading: isSubmitting, secondsLeft, restartCountdown, } = useOtp({
        action: () => action(otp),
        otpSize,
        seconds,
    });
    return (jsxRuntime.jsxs("div", { className: className, children: [jsxRuntime.jsx("p", { children: texts.title }), jsxRuntime.jsxs("div", { className: "d-otp d-otp-content", children: [jsxRuntime.jsxs("div", { className: "d-otp-fields", children: [jsxRuntime.jsx(DInputPin, { className: "modal-otp-pin", characters: otpSize, onChange: (e) => setOtp(e), invalid: invalid, hint: invalid ? texts.invalidCode : undefined, placeholder: "0" }), jsxRuntime.jsx(OtpCountdown, { secondsLeft: secondsLeft, restartCountdown: restartCountdown, resendText: texts.resendText })] }), jsxRuntime.jsx("hr", { className: "d-otp-divider" }), jsxRuntime.jsxs("div", { className: "d-otp-footer", children: [jsxRuntime.jsx(DButton, { text: texts.submit, onClick: () => {
                                    submit().catch((err) => {
                                        // eslint-disable-next-line no-console
                                        console.error('Error in DOtp action:', err);
                                    });
                                }, loading: isLoading || isSubmitting }), jsxRuntime.jsx("p", { className: "d-otp-contact", children: texts.contact })] })] })] }));
}

function DefaultErrorBoundary({ resetErrorBoundary, message = 'An unexpected error occurred.', retryMessage = 'Retry', }) {
    return (jsxRuntime.jsx(DAlert, { color: "danger", showClose: false, children: jsxRuntime.jsxs("div", { className: "d-error-boundary-content", children: [jsxRuntime.jsx("span", { children: message }), jsxRuntime.jsx(DButton, { color: "secondary", variant: "outline", size: "sm", onClick: resetErrorBoundary, children: retryMessage })] }) }));
}

function DErrorBoundary({ name, fallback, resetKeys, onReset, onError, messages, children, }) {
    const handleError = React.useCallback((error, info) => {
        // eslint-disable-next-line no-console
        console.error(`[DErrorBoundary${name ? `:${name}` : ''}]`, reactErrorBoundary.getErrorMessage(error), info);
        onError === null || onError === void 0 ? void 0 : onError(error, info);
    }, [name, onError]);
    const FallbackRender = React.useCallback((props) => {
        if (fallback)
            return fallback(props);
        return (jsxRuntime.jsx(DefaultErrorBoundary, { resetErrorBoundary: props.resetErrorBoundary, message: messages === null || messages === void 0 ? void 0 : messages.error, retryMessage: messages === null || messages === void 0 ? void 0 : messages.retry }));
    }, [fallback, messages]);
    return (jsxRuntime.jsx(reactErrorBoundary.ErrorBoundary, { resetKeys: resetKeys, onReset: onReset, onError: handleError, fallbackRender: FallbackRender, children: children }));
}

function ErrorState({ message, onRetry, retryMessage = 'Retry', color = 'danger', }) {
    return (jsxRuntime.jsxs(DAlert, { color: color, className: "d-error-state", children: [jsxRuntime.jsx("div", { className: "d-error-state-content", children: jsxRuntime.jsx("p", { className: "d-error-state-message", children: message !== null && message !== void 0 ? message : 'An unexpected error occurred.' }) }), onRetry && (jsxRuntime.jsx(DButton, { onClick: onRetry, text: retryMessage, variant: "outline", iconStart: "RefreshCw" }))] }));
}

function EmptyState({ message, icon = 'FileText', actionText, onAction, }) {
    return (jsxRuntime.jsxs("div", { className: "d-empty-state", children: [jsxRuntime.jsx(DIcon, { icon: icon, size: "3rem", className: "d-empty-state-icon" }), jsxRuntime.jsx("p", { className: "d-empty-state-message", children: message !== null && message !== void 0 ? message : 'No data available.' }), actionText && onAction && (jsxRuntime.jsx(DButton, { onClick: onAction, text: actionText, variant: "outline" }))] }));
}

function LoadingState({ ariaLabel = 'Loading...', className }) {
    return (jsxRuntime.jsx("div", { className: `d-loading-state ${className || ''}`.trim(), "aria-busy": "true", "aria-live": "polite", children: jsxRuntime.jsx("span", { className: "spinner-border", role: "status", "aria-label": ariaLabel }) }));
}

function render(renderable) {
    if (renderable === undefined)
        return null;
    return typeof renderable === 'function' ? renderable() : renderable;
}
function isEmpty(data) {
    if (Array.isArray(data))
        return data.length === 0;
    return data === null || data === undefined;
}
function DDataStateWrapper({ isLoading, isError, data, onRetry, messages, renderLoading, renderEmpty, renderError, children, }) {
    // 1. Loading
    if (isLoading) {
        if (renderLoading)
            return render(renderLoading);
        return jsxRuntime.jsx(LoadingState, { ariaLabel: messages === null || messages === void 0 ? void 0 : messages.loading });
    }
    // 2. Error
    if (isError) {
        if (renderError)
            return render(renderError);
        return (jsxRuntime.jsx(ErrorState, { onRetry: onRetry, message: messages === null || messages === void 0 ? void 0 : messages.error, retryMessage: messages === null || messages === void 0 ? void 0 : messages.retry }));
    }
    // 3. Empty: no items for a collection, null/undefined for a single resource
    if (isEmpty(data)) {
        if (renderEmpty)
            return render(renderEmpty);
        return (jsxRuntime.jsx(EmptyState, { message: messages === null || messages === void 0 ? void 0 : messages.empty }));
    }
    // 4. Success: the render prop gets the same shape it was given
    // Both overloads pair `data` with its own `children` signature, so the
    // value is handed back exactly as it was received.
    return jsxRuntime.jsx(jsxRuntime.Fragment, { children: children(data) });
}

function DConfirmModalUI({ entry }) {
    const { title = 'Are you sure you want to proceed?', message = 'Please confirm if you want to continue with this action.', confirmLabel = 'Confirm', cancelLabel = 'Cancel', confirmColor = 'primary', critical, onConfirmAction, onCloseAction, } = entry;
    const [confirmationCode, setConfirmationCode] = React.useState('');
    const [internalLoading, setInternalLoading] = React.useState(false);
    const isMountedRef = React.useRef(true);
    React.useEffect(() => {
        const cleanup = () => {
            isMountedRef.current = false;
        };
        return cleanup;
    }, []);
    const handleClose = React.useCallback(() => {
        onCloseAction();
    }, [onCloseAction]);
    const isConfirmDisabled = Boolean(internalLoading
        || (critical && confirmationCode !== critical.code));
    const handleConfirmClick = React.useCallback(() => {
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
    return (jsxRuntime.jsxs(DModal, { name: entry.id, size: "lg", className: `confirm-modal ${critical ? 'critical-modal' : ''}`, children: [jsxRuntime.jsx(DModal.Header, { onClose: handleClose, showCloseButton: true, children: jsxRuntime.jsx("h5", { className: "fw-bold", children: title }) }), jsxRuntime.jsxs(DModal.Body, { className: "d-confirm-modal-body", children: [jsxRuntime.jsx("p", { className: "d-confirm-modal-message", children: message }), critical && (jsxRuntime.jsx(ForwardedDInput, { type: "text", label: critical.codeLabel || 'Confirmation code', placeholder: critical.inputPlaceholder, value: confirmationCode, onChange: (value) => setConfirmationCode(value), className: "d-confirm-modal-field", autoFocus: true }))] }), jsxRuntime.jsxs(DModal.Footer, { children: [jsxRuntime.jsx(DButton, { text: cancelLabel, variant: "outline", color: "secondary", onClick: handleClose, disabled: internalLoading }), jsxRuntime.jsx(DButton, { text: confirmLabel, color: confirmColor, onClick: handleConfirmClick, disabled: isConfirmDisabled, loading: internalLoading })] })] }));
}

/**
 * Container that renders confirm modals into the specified portal node.
 *
 * Must be explicitly mounted by the user (typically as a sibling of app content
 * within `DContextProvider`). The container floats above the portal stack and
 * intercepts Escape key events to close the top confirm modal without affecting
 * underlying modals or overlays.
 *
 * @example
 * <DContextProvider>
 *   <App />
 *   <DConfirmModalContainer nodeId="d-portal" />
 * </DContextProvider>
 */
function DConfirmModalContainer({ nodeId }) {
    const store = useConfirmModalStore();
    const [entries, setEntries] = React.useState([]);
    React.useEffect(() => {
        const unsubscribe = store.subscribe((next) => {
            setEntries(next);
        });
        return unsubscribe;
    }, [store]);
    // Capture Escape keydown to close the top confirm modal without affecting
    // the underlying portal stack (which also handles Escape).
    React.useEffect(() => {
        if (entries.length === 0) {
            return () => { };
        }
        const handleEscapeCapture = (event) => {
            if (event.key === 'Escape') {
                // Close the top (last) confirm modal
                entries[entries.length - 1].onCloseAction();
                // Prevent the event from reaching other handlers (e.g., DPortalContextProvider)
                event.stopPropagation();
                event.preventDefault();
            }
        };
        document.addEventListener('keydown', handleEscapeCapture, true);
        return () => {
            document.removeEventListener('keydown', handleEscapeCapture, true);
        };
    }, [entries]);
    const portalNode = document.getElementById(nodeId);
    if (!portalNode || entries.length === 0) {
        return null;
    }
    return reactDom.createPortal(jsxRuntime.jsx(framerMotion.AnimatePresence, { children: entries.map((entry) => (jsxRuntime.jsxs(framerMotion.motion.div, { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0, transition: { delay: 0.3 } }, transition: { duration: 0.15, ease: 'linear' }, children: [jsxRuntime.jsx("div", { className: "backdrop backdrop-confirm-modal", onClick: entry.onCloseAction, role: "presentation" }), jsxRuntime.jsx(DConfirmModalUI, { entry: entry })] }, entry.id))) }), portalNode);
}

/**
 * The lucide-react icons Dynamic UI renders on its own, without the consumer
 * asking for them by name.
 *
 * Two sources feed this list:
 *
 * - The `iconMap` defaults of `DContextProvider` (`src/contexts/DContext.tsx`),
 *   used by close buttons, chevrons, alert states, input adornments and the
 *   stepper checkmark.
 * - Names hard-coded in component JSX or in a prop default, such as
 *   `DDropdown`'s toggle or `DVoucher`'s action buttons.
 *
 * Any bundler-level optimisation that narrows lucide-react down to the icons a
 * widget actually uses must keep this set, or Dynamic UI components break for
 * reasons the widget author cannot see in their own source. That is why the
 * list ships in the package as `dist/icons-core.json` and is exported here.
 *
 * `src/icons/coreIcons.spec.ts` scans `src/components/**` and fails when an
 * internally used icon name is missing from this list or absent from
 * lucide-react, so the two cannot drift apart.
 */
const CORE_LUCIDE_ICONS = [
    // iconMap defaults — src/contexts/DContext.tsx
    'AlertCircle',
    'AlertTriangle',
    'Calendar',
    'Check',
    'CheckCircle',
    'ChevronDown',
    'ChevronLeft',
    'ChevronRight',
    'ChevronUp',
    'Eye',
    'EyeOff',
    'Info',
    'Minus',
    'Plus',
    'Search',
    'Upload',
    'X',
    // Hard-coded in component JSX or in a prop default
    'Circle',
    'CircleCheck',
    'CircleCheckBig',
    'Download',
    'FileText',
    'MoreVertical',
    'Paperclip',
    'RefreshCw',
    'Share2',
    'Trash',
];

Object.defineProperty(exports, "getErrorMessage", {
    enumerable: true,
    get: function () { return reactErrorBoundary.getErrorMessage; }
});
Object.defineProperty(exports, "useErrorBoundary", {
    enumerable: true,
    get: function () { return reactErrorBoundary.useErrorBoundary; }
});
exports.CORE_LUCIDE_ICONS = CORE_LUCIDE_ICONS;
exports.DAlert = DAlert;
exports.DAvatar = DAvatar;
exports.DBadge = DBadge;
exports.DBox = DBox;
exports.DBoxFile = DBoxFile;
exports.DButton = DButton;
exports.DButtonIcon = DButtonIcon;
exports.DCard = DCard;
exports.DCardBody = DCardBody;
exports.DCardFooter = DCardFooter;
exports.DCardHeader = DCardHeader;
exports.DCarousel = DCarousel;
exports.DCarouselSlide = DCarouselSlide;
exports.DChip = DChip;
exports.DCollapse = DCollapse;
exports.DConfirmModalContainer = DConfirmModalContainer;
exports.DContext = DContext;
exports.DContextProvider = DContextProvider;
exports.DCreditCard = DCreditCard;
exports.DCurrencyText = DCurrencyText;
exports.DDataStateWrapper = DDataStateWrapper;
exports.DDatePicker = DDatePicker;
exports.DDropdown = DDropdown;
exports.DErrorBoundary = DErrorBoundary;
exports.DIcon = DIcon;
exports.DIconBase = DIconBase;
exports.DInput = ForwardedDInput;
exports.DInputCheck = DInputCheck;
exports.DInputCounter = ForwardedDInputCounter;
exports.DInputCurrency = ForwardedDInputCurrency;
exports.DInputMask = ForwardedDInputMask;
exports.DInputPassword = ForwardedDInputPassword;
exports.DInputPhone = ForwardedDInputPhone;
exports.DInputPin = DInputPin;
exports.DInputRange = ForwardedDInputRange;
exports.DInputSearch = ForwardedDInputSearch;
exports.DInputSelect = DInputSelect;
exports.DInputSwitch = DInputSwitch;
exports.DLayout = DLayout;
exports.DLayoutPane = DLayoutPane;
exports.DListGroup = DListGroup;
exports.DListGroupItem = DListGroupItem;
exports.DModal = DModal;
exports.DModalBody = DModalBody;
exports.DModalFooter = DModalFooter;
exports.DModalHeader = DModalHeader;
exports.DOffcanvas = DOffcanvas;
exports.DOffcanvasBody = DOffcanvasBody;
exports.DOffcanvasFooter = DOffcanvasFooter;
exports.DOffcanvasHeader = DOffcanvasHeader;
exports.DOtp = DOtp;
exports.DPaginator = DPaginator;
exports.DPasswordStrengthMeter = DPasswordStrengthMeter;
exports.DPopover = DPopover;
exports.DProgress = DProgress;
exports.DSelect = DSelect;
exports.DSkeleton = DSkeleton;
exports.DSkeletonBlock = DSkeletonBlock;
exports.DSkeletonCircle = DSkeletonCircle;
exports.DSkeletonText = DSkeletonText;
exports.DStepper = DStepper;
exports.DStepperDesktop = DStepper$2;
exports.DStepperMobile = DStepper$1;
exports.DTabContent = DTabContent;
exports.DTabs = DTabs;
exports.DTabsProvider = DTabsProvider;
exports.DTimeline = DTimeline;
exports.DToast = DToast;
exports.DToastContainer = DToastContainer;
exports.DTooltip = DTooltip;
exports.DVoucher = DVoucher;
exports.EmptyState = EmptyState;
exports.ErrorState = ErrorState;
exports.LoadingState = LoadingState;
exports.buildUrl = buildUrl;
exports.changeQueryString = changeQueryString;
exports.checkMediaQuery = checkMediaQuery;
exports.configureI18n = configureI8n;
exports.formatCurrency = formatCurrency;
exports.getCssVariable = getCssVariable;
exports.getQueryString = getQueryString;
exports.sanitizeHref = sanitizeHref;
exports.subscribeToMediaQuery = subscribeToMediaQuery;
exports.useConfirmModal = useConfirmModal;
exports.useCountdown = useCountdown;
exports.useDContext = useDContext;
exports.useDPortalContext = useDPortalContext;
exports.useDToast = useDToast;
exports.useDisableBodyScrollEffect = useDisableBodyScrollEffect;
exports.useDisableInputWheel = useDisableInputWheel;
exports.useFormatCurrency = useFormatCurrency;
exports.useInputCurrency = useInputCurrency;
exports.useItemSelection = useItemSelection;
exports.useMediaBreakpointUpLg = useMediaBreakpointUpLg;
exports.useMediaBreakpointUpMd = useMediaBreakpointUpMd;
exports.useMediaBreakpointUpSm = useMediaBreakpointUpSm;
exports.useMediaBreakpointUpXl = useMediaBreakpointUpXl;
exports.useMediaBreakpointUpXs = useMediaBreakpointUpXs;
exports.useMediaBreakpointUpXxl = useMediaBreakpointUpXxl;
exports.useMediaQuery = useMediaQuery;
exports.useOtp = useOtp;
exports.useProvidedRefOrCreate = useProvidedRefOrCreate;
exports.useScreenshot = useScreenshot;
exports.useScreenshotDownload = useScreenshotDownload;
exports.useScreenshotWebShare = useScreenshotWebShare;
exports.useStackState = useStackState;
exports.useTabContext = useTabContext;
exports.validatePhoneNumber = validatePhoneNumber;
//# sourceMappingURL=index.js.map
