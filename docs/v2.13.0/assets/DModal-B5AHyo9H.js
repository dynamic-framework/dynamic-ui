import{j as o}from"./jsx-runtime-D_zvdyIk.js";import{useMDXComponents as a}from"./index-C0HUIO8A.js";import{M as i,U as d,a as l,C as c,b as m,S as p}from"./blocks-DeimWi2F.js";import{D as h,a as s}from"./DModal.stories-ZXz-u9lu.js";import{P as t}from"./config-7dXXkQRG.js";import{D as x}from"./DAlert-CeNIJwO_.js";import"./iframe-BPEly1n8.js";import"./preload-helper-Dp1pzeXC.js";import"./index-DLr9WJc2.js";import"./index-Cq_535vd.js";import"./DButton-DL_lRcVP.js";import"./index-C_qvS3Q4.js";import"./DIcon-DYouCaAU.js";import"./index-BPJnJB5S.js";import"./useMediaBreakpointUp-C9doKZsZ.js";import"./DContext-itQSRhpU.js";import"./DModal-TZWEumPL.js";import"./DPortalStack-IUHKLv4Y.js";import"./constants-Cykb4qS-.js";import"./DSelect-B1yu-Qd_.js";import"./hoist-non-react-statics.cjs-C-Qo8PK8.js";import"./floating-ui.dom-DdXqV6k1.js";import"./hasLabelContent-BvUhf6Nb.js";import"./isTextLabel-ewSINUcE.js";function n(r){const e={a:"a",code:"code",h1:"h1",h2:"h2",p:"p",strong:"strong",...a(),...r.components};return o.jsxs(o.Fragment,{children:[o.jsx(i,{of:h}),`
`,o.jsx(e.h1,{id:"modal",children:"Modal"}),`
`,o.jsxs(e.p,{children:["This section provides guidance specifically for using ",o.jsx(e.code,{children:"DModal"})," in ",o.jsx(e.strong,{children:"inline"})," scenarios."]}),`
`,o.jsx(d,{children:o.jsx(x,{color:"warning",children:o.jsx("span",{children:o.jsxs(e.p,{children:[`To achieve the behavior of a modal it is necessary to use the
`,o.jsx(e.strong,{children:o.jsx(e.code,{children:"DContextProvider"})})," and the ",o.jsx(e.strong,{children:o.jsx(e.code,{children:"useDPortalContext"})}),` hook. For detailed
guidance on the `,o.jsx(e.strong,{children:"correct usage"})," of modals, please refer to the ",o.jsx(e.a,{href:"/docs/design-system-components-modal-usage--docs",children:`Modal
Usage`}),` page of the
documentation.`]})})})}),`
`,o.jsx(e.h2,{id:"css-variables",children:"CSS Variables"}),`
`,o.jsx(l,{children:`
| Variable                               | Class  | Type            | Description                  |
|----------------------------------------|--------|-----------------|------------------------------|
| --${t}modal-header-gap         | .modal | css length unit | Space between header items   |
| --${t}modal-footer-padding     | .modal | css length unit | Footer padding               |
| --${t}modal-separator-margin-x | .modal | css length unit | Separator horizontal padding |
| --${t}modal-separator-height   | .modal | css length unit | Separator height (size)      |
| --${t}modal-separator-bg       | .modal | css color unit  | Separator background (color) |
`}),`
`,o.jsx(c,{of:s}),`
`,o.jsx(m,{of:s}),`
`,o.jsx(p,{})]})}function A(r={}){const{wrapper:e}={...a(),...r.components};return e?o.jsx(e,{...r,children:o.jsx(n,{...r})}):n(r)}export{A as default};
