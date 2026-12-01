import{j as a}from"./jsx-runtime-D_zvdyIk.js";import{I as z}from"./constants-Cykb4qS-.js";import{P as t}from"./config-7dXXkQRG.js";import{r as n}from"./iframe-BPEly1n8.js";import{c as G}from"./index-C_qvS3Q4.js";import{D as U}from"./DIcon-DYouCaAU.js";import{i as Oe}from"./isTextLabel-ewSINUcE.js";import{D as Te,h as $e}from"./hasLabelContent-BvUhf6Nb.js";import"./preload-helper-Dp1pzeXC.js";import"./index-BPJnJB5S.js";import"./useMediaBreakpointUp-C9doKZsZ.js";import"./DContext-itQSRhpU.js";import"./index-DLr9WJc2.js";import"./index-Cq_535vd.js";function q({id:o,name:j,label:i="",ariaLabel:M,className:ye,style:ve,options:p=[],disabled:m=!1,loading:r=!1,iconStart:s,iconStartFamilyClass:he,iconStartFamilyPrefix:xe,iconStartAriaLabel:Se,iconEnd:d,iconEndFamilyClass:Ve,iconEndFamilyPrefix:Ee,iconEndAriaLabel:Ie,hint:b,value:C,size:w,floatingLabel:c=!1,invalid:k=!1,valid:N=!1,dataAttributes:Le,valueExtractor:O,labelExtractor:T,onChange:f,onBlur:g,onIconStartClick:y,onIconEndClick:v}){const B=n.useId(),l=n.useMemo(()=>o||B,[o,B]),u=n.useCallback(e=>{if(O)return O(e);if("value"in e)return e==null?void 0:e.value;throw new Error("Must provide a valueExtractor for custom object forms")},[O]),H=n.useCallback(e=>{if(T)return T(e);if("label"in e)return e==null?void 0:e.label;throw new Error("Must provide a labelExtractor for custom object forms")},[T]),P=n.useCallback(e=>{const R=p.find(we=>u(we).toString()===e.currentTarget.value);R&&(f==null||f(R))},[f,p,u]),_=n.useCallback(e=>{g==null||g(e)},[g]),Ae=n.useCallback(e=>{y==null||y(e)},[y]),qe=n.useCallback(e=>{v==null||v(e)},[v]),$=n.useMemo(()=>[s&&`${l}Start`,b&&`${l}Hint`,d&&`${l}End`].filter(Boolean).join(" "),[l,s,d,b]),D=n.useMemo(()=>a.jsx("select",{id:l,name:j,className:G({"form-select":!0,[`form-select-${w}`]:!!w,"floating-label":c,"is-invalid":k,"is-valid":N}),"aria-label":M??(Oe(i)?String(i):void 0),disabled:m,onChange:P,onBlur:_,...$&&{"aria-describedby":$},...r&&{"aria-busy":!0},...C&&{value:C},children:p.map(e=>a.jsx("option",{value:u(e),children:H(e)},u(e)))}),[$,M,_,P,m,l,H,u,i,r,j,p,C,c,k,N,w]),F=n.useMemo(()=>a.jsx(Te,{htmlFor:l,children:i}),[l,i]),Ce=n.useMemo(()=>c?a.jsxs("div",{className:"form-floating",children:[D,F]}):D,[c,F,D]);return a.jsxs("div",{className:ye,style:ve,...Le,children:[$e(i)&&!c&&F,a.jsxs("div",{className:G({"input-group":!0}),children:[s&&a.jsx("button",{type:"button",className:"input-group-text",id:`${l}Start`,onClick:Ae,disabled:m||r,"aria-label":Se,children:s&&a.jsx(U,{icon:s,familyClass:he,familyPrefix:xe})}),Ce,d&&!r&&a.jsx("button",{type:"button",className:"input-group-text",id:`${l}End`,onClick:qe,disabled:m||r,"aria-label":Ie,children:d&&a.jsx(U,{icon:d,familyClass:Ve,familyPrefix:Ee})}),r&&a.jsx("div",{className:"input-group-text form-control-icon loading",children:a.jsx("span",{className:"spinner-border spinner-border-sm",role:"status","aria-hidden":"true",children:a.jsx("span",{className:"visually-hidden",children:"Loading..."})})})]}),b&&a.jsx("div",{className:"form-text",id:`${l}Hint`,children:b})]})}try{q.displayName="DInputSelect",q.__docgenInfo={description:"",displayName:"DInputSelect",props:{style:{defaultValue:null,description:"",name:"style",required:!1,type:{name:"CSSProperties | undefined"}},className:{defaultValue:null,description:"",name:"className",required:!1,type:{name:"string | undefined"}},dataAttributes:{defaultValue:null,description:"",name:"dataAttributes",required:!1,type:{name:"DataAttributes | undefined"}},iconFamilyClass:{defaultValue:null,description:"",name:"iconFamilyClass",required:!1,type:{name:"string | undefined"}},iconFamilyPrefix:{defaultValue:null,description:"",name:"iconFamilyPrefix",required:!1,type:{name:"string | undefined"}},iconMaterialStyle:{defaultValue:null,description:"",name:"iconMaterialStyle",required:!1,type:{name:"boolean | undefined"}},iconStart:{defaultValue:null,description:"",name:"iconStart",required:!1,type:{name:"IconValue | undefined"}},iconStartDisabled:{defaultValue:null,description:"",name:"iconStartDisabled",required:!1,type:{name:"boolean | undefined"}},iconStartFamilyClass:{defaultValue:null,description:"",name:"iconStartFamilyClass",required:!1,type:{name:"string | undefined"}},iconStartFamilyPrefix:{defaultValue:null,description:"",name:"iconStartFamilyPrefix",required:!1,type:{name:"string | undefined"}},iconStartAriaLabel:{defaultValue:null,description:"",name:"iconStartAriaLabel",required:!1,type:{name:"string | undefined"}},iconStartTabIndex:{defaultValue:null,description:"",name:"iconStartTabIndex",required:!1,type:{name:"number | undefined"}},iconStartMaterialStyle:{defaultValue:null,description:"",name:"iconStartMaterialStyle",required:!1,type:{name:"boolean | undefined"}},iconEnd:{defaultValue:null,description:"",name:"iconEnd",required:!1,type:{name:"IconValue | undefined"}},iconEndDisabled:{defaultValue:null,description:"",name:"iconEndDisabled",required:!1,type:{name:"boolean | undefined"}},iconEndFamilyClass:{defaultValue:null,description:"",name:"iconEndFamilyClass",required:!1,type:{name:"string | undefined"}},iconEndFamilyPrefix:{defaultValue:null,description:"",name:"iconEndFamilyPrefix",required:!1,type:{name:"string | undefined"}},iconEndAriaLabel:{defaultValue:null,description:"",name:"iconEndAriaLabel",required:!1,type:{name:"string | undefined"}},iconEndTabIndex:{defaultValue:null,description:"",name:"iconEndTabIndex",required:!1,type:{name:"number | undefined"}},iconEndMaterialStyle:{defaultValue:null,description:"",name:"iconEndMaterialStyle",required:!1,type:{name:"boolean | undefined"}},id:{defaultValue:null,description:"",name:"id",required:!1,type:{name:"string | undefined"}},name:{defaultValue:null,description:"",name:"name",required:!1,type:{name:"string | undefined"}},label:{defaultValue:{value:""},description:`The label of the control. Any node is accepted, so it can carry a link, an
info trigger or other markup.

Text doubles as the control's accessible name. A richer label does not, so
pass \`ariaLabel\` alongside it; a development-only warning says so when it
is missing. A rich label also does not fit \`floatingLabel\`, whose layout
animates a single line of text.`,name:"label",required:!1,type:{name:"ReactNode"}},ariaLabel:{defaultValue:null,description:"Accessible name of the control, needed when `label` is not plain text.\nWithout it the name becomes whatever the label subtree computes to, which\nfor a label carrying a link or an icon reads as the wrong name or as none.",name:"ariaLabel",required:!1,type:{name:"string | undefined"}},disabled:{defaultValue:{value:"false"},description:"",name:"disabled",required:!1,type:{name:"boolean | undefined"}},loading:{defaultValue:{value:"false"},description:"",name:"loading",required:!1,type:{name:"boolean | undefined"}},invalid:{defaultValue:{value:"false"},description:"",name:"invalid",required:!1,type:{name:"boolean | undefined"}},valid:{defaultValue:{value:"false"},description:"",name:"valid",required:!1,type:{name:"boolean | undefined"}},hint:{defaultValue:null,description:"",name:"hint",required:!1,type:{name:"string | undefined"}},floatingLabel:{defaultValue:{value:"false"},description:"",name:"floatingLabel",required:!1,type:{name:"boolean | undefined"}},onBlur:{defaultValue:null,description:"",name:"onBlur",required:!1,type:{name:"((event: FocusEvent<Element, Element>) => void) | undefined"}},onIconStartClick:{defaultValue:null,description:"",name:"onIconStartClick",required:!1,type:{name:"((event: MouseEvent<Element, MouseEvent>) => void) | undefined"}},onIconEndClick:{defaultValue:null,description:"",name:"onIconEndClick",required:!1,type:{name:"((event: MouseEvent<Element, MouseEvent>) => void) | undefined"}},options:{defaultValue:{value:"[]"},description:"",name:"options",required:!1,type:{name:"T[]"}},value:{defaultValue:null,description:"",name:"value",required:!1,type:{name:"string | number | undefined"}},size:{defaultValue:null,description:"",name:"size",required:!1,type:{name:"enum",value:[{value:"undefined"},{value:'"sm"'},{value:'"lg"'}]}},onChange:{defaultValue:null,description:"",name:"onChange",required:!1,type:{name:"((selectedOption: T) => void) | undefined"}},valueExtractor:{defaultValue:null,description:"",name:"valueExtractor",required:!1,type:{name:"((item: T) => string | number) | undefined"}},labelExtractor:{defaultValue:null,description:"",name:"labelExtractor",required:!1,type:{name:"((item: T) => string) | undefined"}}}}}catch{}const We={title:"Design System/Components/Input Select",component:q,parameters:{docs:{description:{component:`
Customize the native \`<select>s\` with custom CSS that changes the element’s initial appearance, with a partial API of \`d-input\` over the HTML select component.

To understand in more detail the aspects covered by this component, review the following documentation:

+ [Bootstrap Select](https://getbootstrap.com/docs/5.3/forms/select/)
+ [Bootstrap Custom Select](https://getbootstrap.com/docs/5.3/forms/input-group/#custom-select)

## CSS Variables

The Bootstrap documentation provides details on the default [Select CSS Variables](https://getbootstrap.com/docs/5.3/forms/select/#css)

| Variable                                  | Class        | Type            | Description                 |
|-------------------------------------------|--------------|-----------------|-----------------------------|
| --${t}label-color                 | :root        | css color unit  | Label color                 |
| --${t}label-font-weight           | :root        | css font weight | Label font weight           |
| --${t}label-font-size             | :root        | css length unit | Label font size             |
| --${t}label-padding-x             | :root        | css length unit | Label horizontal padding    |
| --${t}label-padding-y             | :root        | css length unit | Label vertical padding      |
| --${t}input-border-color          | .input-group | css color unit  | Input border color          |
| --${t}input-border-width          | .input-group | css length unit | Input border width          |
| --${t}input-border-radius         | .input-group | css length unit | Input border radius         |
| --${t}input-focus-border-color    | .input-group | css color unit  | Input focus border color    |
| --${t}input-focus-box-shadow      | .input-group | css shadow      | Input focus box shadow      |
| --${t}input-disabled-bg           | .input-group | css color unit  | Input disable background    |
| --${t}input-disabled-color        | .input-group | css color unit  | Input disable color         |
| --${t}input-disabled-border-color | .input-group | css color unit  | Input disable border color  |
| --${t}form-text-padding           | .form-text   | css length unit | Hint padding                |
| --${t}form-text-gap               | .form-text   | css length unit | Space between hint elements |
| --${t}form-text-color             | .form-text   | css color unit  | Hint color                  |

### Icon

The chevron on the right of the control is an SVG served as a data URL, declared on \`:root\`:
overriding it there changes every native select at once.

| Variable                           | Class  | Type         | Description            |
|------------------------------------|--------|--------------|------------------------|
| --${t}form-select-icon     | :root  | data url svg | Chevron of the select  |

\`\`\`css
/* After dynamic-ui.css */
:root {
  /* A thicker chevron, in the brand gray */
  --${t}form-select-icon:
    url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'><path fill='none' stroke='%236d6d82' stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='m2 5 6 6 6-6'/></svg>");
}
\`\`\`

Two things to keep in mind when writing the value:

+ **The color inside the SVG has to be a literal.** A \`var()\` there does not resolve: the browser
renders an SVG used as an image as a separate document, which does not inherit the page's custom
properties, so the stroke falls back to its initial value. Write \`%236d6d82\`,
\`rgb(109 109 130)\` or a named color — not \`var(--${t}gray-500)\`.
+ **Percent-encode \`#\`.** Inside a URL it starts a fragment, so a hex color has to be written as
\`%236d6d82\`. Using \`rgb()\` or a named color avoids the question.

\`:root\` is the place to theme every select. For a single one, \`.form-select\` exposes
\`--${t}form-select-bg-img\`, which reads the variable above and can be set on the element
instead. The drawn size is not a CSS variable: it is fixed at build time by the
\`$form-select-bg-size\` Sass variable, so the SVG has to be authored to fit it.
        `}}},argTypes:{id:{control:"text",type:"string",description:"The id of the input",table:{category:"HTML Attributes"}},name:{control:"text",type:"string",description:"Name of the input",table:{category:"HTML Attributes"}},className:{control:"text",type:"string",table:{category:"Appearance"}},style:{control:"object",table:{category:"Appearance"}},value:{control:"text",type:"string",table:{category:"Content"}},size:{control:{type:"radio",labels:{undefined:"empty"}},type:"string",options:[void 0,"sm","lg"],table:{category:"Appearance"}},label:{control:"text",description:"Accepts any ReactNode. A text label doubles as the accessible name; a richer one needs an explicit ariaLabel.",table:{category:"Content",type:{summary:"ReactNode"}}},ariaLabel:{control:"text",type:"string",description:"Accessible name of the control. Required when `label` is not plain text.",table:{category:"Content"}},iconStart:{control:{type:"select",labels:{undefined:"empty"}},type:"string",options:[void 0,...z],table:{category:"Icon"}},iconStartDisabled:{control:"boolean",type:"boolean",table:{category:"Behavior"}},iconStartFamilyClass:{control:"text",type:"string",table:{category:"Icon"}},iconStartFamilyPrefix:{control:"text",type:"string",table:{category:"Icon"}},iconStartAriaLabel:{control:"text",type:"string",table:{category:"Content"}},iconStartTabIndex:{control:"number",type:"number",table:{category:"HTML Attributes"}},iconEnd:{control:{type:"select",labels:{undefined:"empty"}},type:"string",options:[void 0,...z],table:{category:"Icon"}},iconEndDisabled:{control:"boolean",type:"boolean",table:{category:"Behavior"}},iconEndFamilyClass:{control:"text",type:"string",table:{category:"Icon"}},iconEndFamilyPrefix:{control:"text",type:"string",table:{category:"Icon"}},iconEndAriaLabel:{control:"text",type:"string",table:{category:"Content"}},iconEndTabIndex:{control:"number",type:"number",table:{category:"HTML Attributes"}},invalid:{control:"boolean",type:"boolean",table:{defaultValue:{summary:"false"},category:"Behavior"}},valid:{control:"boolean",type:"boolean",table:{defaultValue:{summary:"false"},category:"Behavior"}},hint:{control:"text",type:"string",description:"Hint to display, also used to display validity feedback",table:{category:"Content"}},disabled:{control:"boolean",type:"boolean",table:{defaultValue:{summary:"false"},category:"Behavior"}},loading:{control:"boolean",type:"boolean",table:{defaultValue:{summary:"false"},category:"Behavior"}},labelExtractor:{table:{defaultValue:{summary:"(item: any) => item?.label"},category:"Behavior"}},valueExtractor:{table:{defaultValue:{summary:"(item: any) => item?.value"},category:"Behavior"}},onIconStartClick:{action:"onIconStartClick",table:{category:"Events"}},onIconEndClick:{action:"onIconEndClick",table:{category:"Events"}},onChange:{action:"onChange",table:{category:"Events"}},onBlur:{action:"onBlur",table:{category:"Events"}},floatingLabel:{control:"boolean",type:"boolean",table:{defaultValue:{summary:"false"},category:"Appearance"}}},tags:["autodocs"]},h={args:{label:"Label",options:[{label:"Option 1",value:"1"},{label:"Option 2",value:"2"}],hint:"Assistive text"}},x={args:{id:"componentId2",label:"Label",options:[{label:"Option 1",value:"1"},{label:"Option 2",value:"2"}],value:"2",hint:"Assistive text"}},S={args:{id:"componentId3",label:"Label",options:[{label:"Option 1",value:"1"},{label:"Option 2",value:"2"}],hint:"Assistive text",disabled:!0}},V={args:{id:"componentId4",label:"Label",options:[{label:"Option 1",value:"1"},{label:"Option 2",value:"2"}],hint:"Assistive text",invalid:!0}},E={args:{id:"componentId5",label:"Label",options:[{label:"Option 1",value:"1"},{label:"Option 2",value:"2"}],hint:"Assistive text",valid:!0}},I={args:{id:"componentId6",label:"Label",options:[{label:"Option 1",value:"1"},{label:"Option 2",value:"2"}],hint:"Assistive text",iconStart:"Smile",iconEnd:"Smile",iconStartAriaLabel:"start action",iconEndAriaLabel:"end action"}},L={render:o=>a.jsx(q,{...o}),args:{id:"componentId7",label:"Label",options:[{id:"1",text:"Option 1"},{id:"2",text:"Option 2"}],labelExtractor:o=>o.text,valueExtractor:o=>o.id,hint:"Assistive text"}},A={args:{id:"componentId8",label:"Label",options:[{label:"Option 1",value:"1"},{label:"Option 2",value:"2"}],hint:"Assistive text",floatingLabel:!0}};var W,X,J;h.parameters={...h.parameters,docs:{...(W=h.parameters)==null?void 0:W.docs,source:{originalSource:`{
  args: {
    label: 'Label',
    options: [{
      label: 'Option 1',
      value: '1'
    }, {
      label: 'Option 2',
      value: '2'
    }],
    hint: 'Assistive text'
  }
}`,...(J=(X=h.parameters)==null?void 0:X.docs)==null?void 0:J.source}}};var K,Q,Y;x.parameters={...x.parameters,docs:{...(K=x.parameters)==null?void 0:K.docs,source:{originalSource:`{
  args: {
    id: 'componentId2',
    label: 'Label',
    options: [{
      label: 'Option 1',
      value: '1'
    }, {
      label: 'Option 2',
      value: '2'
    }],
    value: '2',
    hint: 'Assistive text'
  }
}`,...(Y=(Q=x.parameters)==null?void 0:Q.docs)==null?void 0:Y.source}}};var Z,ee,te;S.parameters={...S.parameters,docs:{...(Z=S.parameters)==null?void 0:Z.docs,source:{originalSource:`{
  args: {
    id: 'componentId3',
    label: 'Label',
    options: [{
      label: 'Option 1',
      value: '1'
    }, {
      label: 'Option 2',
      value: '2'
    }],
    hint: 'Assistive text',
    disabled: true
  }
}`,...(te=(ee=S.parameters)==null?void 0:ee.docs)==null?void 0:te.source}}};var ae,ne,le;V.parameters={...V.parameters,docs:{...(ae=V.parameters)==null?void 0:ae.docs,source:{originalSource:`{
  args: {
    id: 'componentId4',
    label: 'Label',
    options: [{
      label: 'Option 1',
      value: '1'
    }, {
      label: 'Option 2',
      value: '2'
    }],
    hint: 'Assistive text',
    invalid: true
  }
}`,...(le=(ne=V.parameters)==null?void 0:ne.docs)==null?void 0:le.source}}};var oe,ie,re;E.parameters={...E.parameters,docs:{...(oe=E.parameters)==null?void 0:oe.docs,source:{originalSource:`{
  args: {
    id: 'componentId5',
    label: 'Label',
    options: [{
      label: 'Option 1',
      value: '1'
    }, {
      label: 'Option 2',
      value: '2'
    }],
    hint: 'Assistive text',
    valid: true
  }
}`,...(re=(ie=E.parameters)==null?void 0:ie.docs)==null?void 0:re.source}}};var se,de,ce;I.parameters={...I.parameters,docs:{...(se=I.parameters)==null?void 0:se.docs,source:{originalSource:`{
  args: {
    id: 'componentId6',
    label: 'Label',
    options: [{
      label: 'Option 1',
      value: '1'
    }, {
      label: 'Option 2',
      value: '2'
    }],
    hint: 'Assistive text',
    iconStart: 'Smile',
    iconEnd: 'Smile',
    iconStartAriaLabel: 'start action',
    iconEndAriaLabel: 'end action'
  }
}`,...(ce=(de=I.parameters)==null?void 0:de.docs)==null?void 0:ce.source}}};var ue,pe,me;L.parameters={...L.parameters,docs:{...(ue=L.parameters)==null?void 0:ue.docs,source:{originalSource:`{
  render: args => <DInputSelect<{
    id: string;
    text: string;
  }> {...args} />,
  args: {
    id: 'componentId7',
    label: 'Label',
    options: [{
      id: '1',
      text: 'Option 1'
    }, {
      id: '2',
      text: 'Option 2'
    }],
    labelExtractor: (item: {
      text: string;
    }) => item.text,
    valueExtractor: (item: {
      id: string;
    }) => item.id,
    hint: 'Assistive text'
  }
}`,...(me=(pe=L.parameters)==null?void 0:pe.docs)==null?void 0:me.source}}};var be,fe,ge;A.parameters={...A.parameters,docs:{...(be=A.parameters)==null?void 0:be.docs,source:{originalSource:`{
  args: {
    id: 'componentId8',
    label: 'Label',
    options: [{
      label: 'Option 1',
      value: '1'
    }, {
      label: 'Option 2',
      value: '2'
    }],
    hint: 'Assistive text',
    floatingLabel: true
  }
}`,...(ge=(fe=A.parameters)==null?void 0:fe.docs)==null?void 0:ge.source}}};const Xe=["Default","Selected","Disabled","Invalid","Valid","Icon","Extractors","Floating"];export{h as Default,S as Disabled,L as Extractors,A as Floating,I as Icon,V as Invalid,x as Selected,E as Valid,Xe as __namedExportsOrder,We as default};
