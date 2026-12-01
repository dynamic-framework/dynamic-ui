import{j as c}from"./jsx-runtime-D_zvdyIk.js";import{r}from"./iframe-BPEly1n8.js";import{r as F}from"./index-DLr9WJc2.js";import{D as U,a as $,P as g}from"./config-7dXXkQRG.js";function V(e){r.useEffect(()=>{let t,o;const s=()=>{const{clientWidth:l}=document.documentElement,{innerWidth:d}=window,u=l?d-l:0;document.body.style.overflow="hidden",document.body.style.paddingRight=`${Math.max(0,u)}px`},n=()=>{document.body.style.overflow="unset",document.body.style.paddingRight="0px"};return e?s():document.querySelector(".portal")?(t=new MutationObserver(()=>{document.querySelector(".portal")||(n(),t==null||t.disconnect())}),t.observe(document.body,{childList:!0,subtree:!0}),o=window.setTimeout(()=>{n(),t==null||t.disconnect()},300)):n(),()=>{t&&t.disconnect(),o&&window.clearTimeout(o)}},[e])}function j(e){const[t,o]=r.useState(!1);return r.useEffect(()=>{const s=document.querySelector(`#${e}`);s&&s.remove();const n=document.createElement("div");n.id=e,n.className="d-portal",document.body.appendChild(n),o(!0)},[e]),{created:t}}function O(e=[]){const[t,o]=r.useState(e),s=r.useCallback(f=>o(p=>[...p,f]),[]),n=r.useCallback(()=>o(f=>f.slice(0,f.length-1)),[]),l=r.useCallback(()=>t.at(-1),[t]),d=r.useCallback(()=>o([]),[]),u=r.useCallback(()=>t.length===0,[t.length]),C=r.useMemo(()=>({clear:d,isEmpty:u,length:t.length,peek:l,pop:n,push:s}),[d,u,t.length,l,n,s]);return[t,C]}const B="a, button, input, textarea, select, details, [tabindex]";function X(e,t){if(e.hasAttribute("disabled")||e.getAttribute("tabindex")==="-1"||e instanceof HTMLInputElement&&e.type==="hidden"||e.closest("[hidden], [inert]")||getComputedStyle(e).visibility==="hidden")return!1;let o=e;for(;o&&o!==t;){if(getComputedStyle(o).display==="none")return!1;o=o.parentElement}return!0}function K(e){return e?[...e.querySelectorAll(B)].filter(t=>X(t,e)):[]}function S({stack:e}){return c.jsx(c.Fragment,{children:e.flatMap(({Component:t,name:o,payload:s})=>[c.jsx("div",{className:"backdrop show"},`${o}-backdrop`),c.jsx(t,{name:o,payload:s},o)])})}try{S.displayName="DPortalStackStatic",S.__docgenInfo={description:"Portal stack without animations. Default renderer until an overlay component\nregisters the animated `DPortalStack`.",displayName:"DPortalStackStatic",props:{stack:{defaultValue:null,description:"",name:"stack",required:!0,type:{name:"{ name: string; Component: FC<{ name: string; payload: any; }>; payload: unknown; }[]"}}}}}catch{}let w=S;const I=new Set;function Q(e){w!==e&&(w=e,I.forEach(t=>t()))}function H(e){return I.add(e),()=>{I.delete(e)}}function N(){return w}const _=r.createContext(void 0);function M({portalName:e,children:t,availablePortals:o}){const{created:s}=j(e),[n,{push:l,pop:d}]=O([]),u=r.useRef([]);V(!!n.length);const C=r.useSyncExternalStore(H,N,N),f=Object.keys(o??{}).length>0||n.length>0,p=r.useCallback(function(i,P){var b;if(!o)throw new Error("openPortal was called but DContextProvider has no availablePortals configured. Pass an availablePortals map to DContextProvider.");const y=o[i];if(!y)throw new Error(`No component registered for portal "${String(i)}". Ensure "${String(i)}" has an entry in the availablePortals map on DContextProvider.`);u.current.push(document.activeElement),l({name:i,Component:y,payload:P}),(b=document.activeElement)==null||b.blur()},[o,l]),m=r.useCallback(()=>{const a=u.current.pop();d(),a!=null&&a.isConnected&&a.focus()},[d]),D=r.useMemo(()=>n.map(({name:a,payload:i})=>({name:a,payload:i})),[n]),E=r.useMemo(()=>({stack:D,openPortal:p,closePortal:m}),[D,p,m]),v=r.useCallback(a=>{if(a instanceof HTMLDivElement){if(a.classList.contains("portal")&&!("bsBackdrop"in a.dataset)){m();return}if(a.classList.contains("backdrop")){const i=a.nextElementSibling;i&&i.classList.contains("portal")&&!("bsBackdrop"in i.dataset)&&m()}}},[m]);return r.useEffect(()=>{const a=i=>{const P=document.querySelector(`#${e} > div > div:last-child`);if(i.key==="Escape"&&P){v(P);return}if(i.key==="Tab"){const y=K(P);if(y.length===0)return;const b=y[0],L=y[y.length-1];i.shiftKey&&document.activeElement===b?(i.preventDefault(),L.focus()):!i.shiftKey&&document.activeElement===L&&(i.preventDefault(),b.focus())}};return n.length!==0&&window.addEventListener("keydown",a),()=>{window.removeEventListener("keydown",a)}},[v,e,n.length]),c.jsxs(_.Provider,{value:E,children:[t,s&&f&&F.createPortal(c.jsx("div",{onClick:({target:a})=>v(a),onKeyDown:()=>{},children:c.jsx(C,{stack:n})}),document.getElementById(e))]})}function A(){const e=r.useContext(_);if(e===void 0)throw new Error("useDPortalContext was used outside of DPortalContextProvider");return e}try{M.displayName="DPortalContextProvider",M.__docgenInfo={description:"",displayName:"DPortalContextProvider",props:{portalName:{defaultValue:null,description:"DOM element id used as the portal mount point.",name:"portalName",required:!0,type:{name:"string"}},availablePortals:{defaultValue:null,description:"Map of portal name to the component that renders it.",name:"availablePortals",required:!1,type:{name:"PortalAvailableList<T> | undefined"}}}}}catch{}try{A.displayName="useDPortalContext",A.__docgenInfo={description:"Hook to open/close registered portals (modals, offcanvas, etc.).\n\n**Prerequisite**: must be called inside a `DContextProvider` configured with\n`portalName` and `availablePortals`. `DContextProvider` mounts\n`DPortalContextProvider` internally — consumers never use\n`DPortalContextProvider` directly.",displayName:"useDPortalContext",props:{}}}catch{}try{_.displayName="DPortalContext",_.__docgenInfo={description:"",displayName:"DPortalContext",props:{}}}catch{}function W(){const e=new Set;let t=[];function o(){e.forEach(n=>n([...t]))}return{subscribe(n){return e.add(n),n([...t]),()=>{e.delete(n)}},push(n){t=[...t,n],o()},remove(n){t=t.filter(l=>l.id!==n),o()}}}const q=r.createContext(null);function Z(){const e=r.useContext(q);if(!e)throw new Error("useConfirmModal must be used within a <DContextProvider>.");return e}function x(e){return getComputedStyle(document.documentElement).getPropertyValue(e).trim()}const h={language:"en",currency:{symbol:"$",precision:2,separator:",",decimal:"."},icon:{familyClass:$,familyPrefix:U,materialStyle:!1},iconRegistry:void 0,iconMap:{x:"X",xLg:"X",chevronUp:"ChevronUp",chevronDown:"ChevronDown",chevronLeft:"ChevronLeft",chevronRight:"ChevronRight",upload:"Upload",calendar:"Calendar",check:"Check",alert:{warning:"AlertCircle",danger:"AlertTriangle",success:"CheckCircle",info:"Info"},input:{search:"Search",show:"Eye",hide:"EyeOff",increase:"Plus",decrease:"Minus"}},breakpoints:{xs:"",sm:"",md:"",lg:"",xl:"",xxl:""},setContext:()=>{}},k=r.createContext(h);function T({language:e=h.language,currency:t=h.currency,icon:o=h.icon,iconRegistry:s=h.iconRegistry,iconMap:n=h.iconMap,portalName:l="d-portal",availablePortals:d,children:u}){const[C,f]=r.useState({language:e,currency:t,icon:o,iconRegistry:s,iconMap:n,breakpoints:h.breakpoints}),p=r.useCallback(E=>f(v=>({...v,...E})),[]);r.useLayoutEffect(()=>{p({breakpoints:{xs:x(`--${g}breakpoint-xs`),sm:x(`--${g}breakpoint-sm`),md:x(`--${g}breakpoint-md`),lg:x(`--${g}breakpoint-lg`),xl:x(`--${g}breakpoint-xl`),xxl:x(`--${g}breakpoint-xxl`)}})},[p]);const m=r.useMemo(()=>({...C,setContext:p}),[C,p]),D=r.useMemo(()=>W(),[]);return c.jsx(q.Provider,{value:D,children:c.jsx(k.Provider,{value:m,children:c.jsx(M,{portalName:l,availablePortals:d,children:u})})})}function R(){return r.useContext(k)}try{T.displayName="DContextProvider",T.__docgenInfo={description:`Root context provider for Dynamic UI. Wrap your application with this
component to configure icons, currency, language, and portal settings
for all descendant Dynamic UI components.

To enable confirmation modals you must also mount \`DConfirmModalContainer\`
somewhere inside this provider (typically right before the closing tag of
your root layout), similar to how \`DToastContainer\` works:

\`\`\`tsx
// Default: portalName="d-portal"
<DContextProvider>
  <App />
  <DConfirmModalContainer nodeId="d-portal" />
</DContextProvider>
\`\`\`

If you customize \`portalName\`, match it in \`DConfirmModalContainer.nodeId\`:

\`\`\`tsx
// Custom portalName
<DContextProvider portalName="my-custom-portal">
  <App />
  <DConfirmModalContainer nodeId="my-custom-portal" />
</DContextProvider>
\`\`\``,displayName:"DContextProvider",props:{language:{defaultValue:{value:"en"},description:"",name:"language",required:!1,type:{name:"string | undefined"}},currency:{defaultValue:{value:`{
    symbol: '$',
    precision: 2,
    separator: ',',
    decimal: '.',
  }`},description:"",name:"currency",required:!1,type:{name:"CurrencyProps | undefined"}},icon:{defaultValue:{value:`{
    familyClass: DEFAULT_ICON_FAMILY_CLASS,
    familyPrefix: DEFAULT_ICON_FAMILY_PREFIX,
    materialStyle: false,
  }`},description:"",name:"icon",required:!1,type:{name:"IconProps | undefined"}},iconRegistry:{defaultValue:{value:"undefined"},description:"",name:"iconRegistry",required:!1,type:{name:"Record<string, IconComponent> | undefined"}},iconMap:{defaultValue:{value:`{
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
  }`},description:"",name:"iconMap",required:!1,type:{name:"IconMapProps | undefined"}},breakpoints:{defaultValue:null,description:`@deprecated No effect since 2.11.0: breakpoints are read from the
--bs-breakpoint-* custom properties`,name:"breakpoints",required:!1,type:{name:"BreakpointProps | undefined"}},portalName:{defaultValue:{value:"d-portal"},description:"DOM element id used as the portal mount point.",name:"portalName",required:!1,type:{name:"string | undefined"}},availablePortals:{defaultValue:null,description:"Map of portal name to the component that renders it.",name:"availablePortals",required:!1,type:{name:"PortalAvailableList<T> | undefined"}}}}}catch{}try{R.displayName="useDContext",R.__docgenInfo={description:"Returns the Dynamic UI context value set by `DContextProvider`.\nFalls back to the library's built-in defaults when no `DContextProvider`\nis present in the tree — wrap your application with `DContextProvider`\nto customise icons, currency, language, and portal settings.",displayName:"useDContext",props:{}}}catch{}try{k.displayName="DContext",k.__docgenInfo={description:"",displayName:"DContext",props:{}}}catch{}export{T as D,A as a,Z as b,K as c,x as g,Q as r,R as u};
