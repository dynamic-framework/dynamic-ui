import{j as e}from"./jsx-runtime-D_zvdyIk.js";import{useMDXComponents as s}from"./index-C0HUIO8A.js";import{M as a,k as d,U as l}from"./blocks-DeimWi2F.js";import{r as m}from"./iframe-BPEly1n8.js";import{v as h}from"./validatePhoneNumber-C8JVGE3Z.js";import{D as o}from"./DCard-DzUNv4h_.js";import{F as c}from"./DInput-BShPQlO-.js";import"./preload-helper-Dp1pzeXC.js";import"./index-DLr9WJc2.js";import"./index-Cq_535vd.js";import"./index-C_qvS3Q4.js";import"./DIcon-DYouCaAU.js";import"./index-BPJnJB5S.js";import"./config-7dXXkQRG.js";import"./useMediaBreakpointUp-C9doKZsZ.js";import"./DContext-itQSRhpU.js";import"./useProvidedRefOrCreate-RbMfQ-_-.js";import"./hasLabelContent-BvUhf6Nb.js";function u(){const[r,n]=m.useState("+1 650-253-0000"),t=h(r);return e.jsxs(o,{children:[e.jsx(o.Header,{children:"validatePhoneNumber"}),e.jsxs(o.Body,{children:[e.jsx(c,{label:"Phone number",value:r,onChange:n,invalid:!t}),e.jsx("p",{className:`mt-3 mb-0 ${t?"text-success":"text-danger"}`,children:t?"Valid phone number":"Invalid phone number"})]})]})}function x(){return e.jsx(u,{})}function i(r){const n={code:"code",h1:"h1",h2:"h2",li:"li",p:"p",strong:"strong",ul:"ul",...s(),...r.components};return e.jsxs(e.Fragment,{children:[e.jsx(a,{title:"Design System/Utils/validatePhoneNumber"}),`
`,e.jsx(n.h1,{id:"validatephonenumber",children:"validatePhoneNumber"}),`
`,e.jsxs(n.p,{children:["Validates whether a string is a valid phone number, using ",e.jsx(n.code,{children:"google-libphonenumber"}),"."]}),`
`,e.jsx(n.h2,{id:"parameters",children:"Parameters"}),`
`,e.jsxs(n.ul,{children:[`
`,e.jsxs(n.li,{children:[e.jsx(n.strong,{children:"phone"})," (",e.jsx(n.code,{children:"string"}),"): The phone number to validate. It should include the country code (e.g. ",e.jsx(n.code,{children:"+1 650-253-0000"}),")."]}),`
`]}),`
`,e.jsx(n.h2,{id:"returns",children:"Returns"}),`
`,e.jsxs(n.ul,{children:[`
`,e.jsxs(n.li,{children:["(",e.jsx(n.code,{children:"boolean"}),"): ",e.jsx(n.code,{children:"true"})," when the number is valid, ",e.jsx(n.code,{children:"false"})," otherwise (including when the number cannot be parsed)."]}),`
`]}),`
`,e.jsx(n.h2,{id:"example-of-use",children:"Example of use"}),`
`,e.jsx(d,{code:`
import { validatePhoneNumber } from '@dynamic-framework/ui-react';

const isValid = validatePhoneNumber('+1 650-253-0000');
`,language:"tsx",dark:!0}),`
`,e.jsx(n.h2,{id:"example-render",children:"Example Render"}),`
`,e.jsx(l,{children:e.jsx(x,{})})]})}function F(r={}){const{wrapper:n}={...s(),...r.components};return n?e.jsx(n,{...r,children:e.jsx(i,{...r})}):i(r)}export{F as default};
