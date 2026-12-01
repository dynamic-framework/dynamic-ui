import{j as h}from"./jsx-runtime-D_zvdyIk.js";import{r as _}from"./iframe-BPEly1n8.js";import{P as a}from"./config-7dXXkQRG.js";import{D as F}from"./DInputCheck-e-L2QVVN.js";import"./preload-helper-Dp1pzeXC.js";import"./index-C_qvS3Q4.js";import"./hasLabelContent-BvUhf6Nb.js";const ee={title:"Design System/Components/Input Radio",component:F,parameters:{docs:{description:{component:`
Consistent cross-browser and cross-device radios built on Bootstrap's checks component.

**Radio:** It is a type of graphical interface widget that allows the user to choose an option from a predefined set of options.

To understand in more detail the aspects covered by this component, review the following documentation:

+ [Bootstrap Checks and Radios](https://getbootstrap.com/docs/5.3/forms/overview/)
+ [Bootstrap Radios](https://getbootstrap.com/docs/5.3/forms/checks-radios/#radios)

## Controlled and uncontrolled

The control works in both modes.

**Controlled** — pass \`checked\` *and* \`onChange\`. The control then renders exactly what the prop
says, so when the parent rejects a change — a selection cap, an async call that fails and reverts, a
reducer that drops a duplicate — it snaps back on its own instead of drifting away from the state
behind it.

**Uncontrolled** — pass \`defaultChecked\` for a starting point, or nothing at all, and the control
keeps toggling by itself.

\`checked\` on its own, with no \`onChange\`, keeps its historical meaning: a starting value that a
later change from outside still lands on, while the control goes on toggling by itself. That is what
makes \`<DInputCheck type="radio" name="plan" checked />\` work, and nothing about it changed. Prefer
\`defaultChecked\` in new code, it says so out loud.

The examples on this page pass \`defaultChecked\` rather than \`checked\`: Storybook injects an action
handler for every \`on*\` arg, so a fixed \`checked\` would put them in controlled mode and freeze
them in the canvas. The \`Controlled\` story below drives the value from real state instead.

## CSS Variables

The Bootstrap documentation provides details on the default [Radio CSS Variables](https://getbootstrap.com/docs/5.3/forms/checks-radios/#css)

| Variable                                            | Class               | Type            | Description                 |
|-----------------------------------------------------|---------------------|-----------------|-----------------------------|
| --${a}form-check-input-focus-border-color   | .form-check-input   | css color unit  | Focus border color          |
| --${a}form-check-input-focus-box-shadow     | .form-check-input   | css box shadow  | Focus box shadow            |

### Icon

The dot drawn inside a checked radio is an SVG served as a data URL, declared on \`:root\`:
overriding it there changes every radio at once.

| Variable                              | Class  | Type         | Description            |
|---------------------------------------|--------|--------------|------------------------|
| --${a}form-check-icon-radio   | :root  | data url svg | Dot of a checked radio |

\`\`\`css
/* After dynamic-ui.css */
:root {
  /* A smaller dot */
  --${a}form-check-icon-radio:
    url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='-4 -4 8 8'><circle r='1.5' fill='%23fff'/></svg>");
}
\`\`\`

Two things to keep in mind when writing the value:

+ **The color inside the SVG has to be a literal.** A \`var()\` there does not resolve: the browser
renders an SVG used as an image as a separate document, which does not inherit the page's custom
properties, so the fill falls back to its initial value. Write \`%23fff\`, \`rgb(255 255 255)\` or a
named color — not \`var(--${a}white)\`.
+ **Percent-encode \`#\`.** Inside a URL it starts a fragment, so a hex color has to be written as
\`%23fff\`. Using \`rgb()\` or a named color avoids the question.

The circle itself is not part of the icon: its fill and border come from \`background-color\` and
\`border-color\` on \`.form-check-input\`, which follow the theme on their own.
        `}}},argTypes:{id:{control:"text",type:"string",description:"The id of the input",table:{category:"HTML Attributes"}},name:{control:"text",type:"string",description:"The name of the input",table:{category:"HTML Attributes"}},className:{control:"text",type:"string",description:"The class name for the wrapper div",table:{category:"Appearance"}},style:{control:"object",table:{category:"Appearance"}},inputClassName:{control:"text",type:"string",description:"The class name for the input element",table:{category:"Appearance"}},type:{control:"select",type:"string",options:["checkbox","radio"],defaultValue:"radio",table:{category:"HTML Attributes"}},value:{control:"text",type:"string",description:"The value of the input",table:{category:"Content"}},label:{control:"text",type:"string",table:{category:"Content"}},ariaLabel:{control:"text",type:"string",description:"The ARIA label for the input, used when there is no visible label",table:{category:"HTML Attributes"}},checked:{control:"boolean",type:"boolean",description:"Checked state. With `onChange` the control is fully controlled; on its own it is the starting value.",table:{category:"Behavior"}},defaultChecked:{control:"boolean",type:"boolean",description:"Starting checked state for uncontrolled usage.",table:{category:"Behavior"}},disabled:{control:"boolean",type:"boolean",table:{category:"Behavior"}},hint:{control:"text",type:"string",table:{category:"Content"}},valid:{control:"boolean",type:"boolean",table:{category:"Behavior"}},invalid:{control:"boolean",type:"boolean",table:{category:"Behavior"}},onChange:{action:"onChange",table:{category:"Events"}}},tags:["autodocs"]},t={args:{id:"componentId1",type:"radio",label:"Label",defaultChecked:!1,disabled:!1,hint:"Assistive text",valid:!1,invalid:!1,name:"defaultRadio",className:"",value:"value",inputClassName:""}},o={args:{id:"componentId2",type:"radio",defaultChecked:!1,disabled:!1,ariaLabel:"Label"}},s={args:{id:"componentId3",type:"radio",label:"Label",hint:"Assistive text",defaultChecked:!1,disabled:!1}},r={args:{id:"componentId4",type:"radio",label:"Label",defaultChecked:!1,disabled:!1,valid:!0,hint:"Assistive text"}},n={args:{id:"componentId5",type:"radio",label:"Label",defaultChecked:!1,disabled:!1,invalid:!0,hint:"Assistive text"}},i={args:{id:"componentId6",type:"radio",label:"Label",defaultChecked:!0,disabled:!1}},l={args:{id:"componentId7",type:"radio",label:"Label",defaultChecked:!1,disabled:!0}},d={args:{id:"componentId8",type:"radio",label:"Label",defaultChecked:!0,disabled:!0}},c={parameters:{docs:{description:{story:`
A radio group whose parent only accepts upgrades. Picking a cheaper plan is rejected, and the
click snaps back instead of leaving the group showing an option the state never took.
        `}}},render:function(){const p=["basic","pro","enterprise"],u={basic:"Basic",pro:"Pro",enterprise:"Enterprise"},[m,G]=_.useState("basic");return h.jsxs("div",{className:"d-flex flex-column gap-2",children:[p.map(e=>h.jsx(F,{type:"radio",name:"controlledPlan",label:u[e],value:e,checked:m===e,onChange:()=>G(f=>p.indexOf(e)>p.indexOf(f)?e:f)},e)),h.jsx("p",{className:"form-text",children:`Downgrades are rejected — selected: ${u[m]}`})]})}};var b,g,y;t.parameters={...t.parameters,docs:{...(b=t.parameters)==null?void 0:b.docs,source:{originalSource:`{
  args: {
    id: 'componentId1',
    type: 'radio',
    label: 'Label',
    defaultChecked: false,
    disabled: false,
    hint: 'Assistive text',
    valid: false,
    invalid: false,
    name: 'defaultRadio',
    className: '',
    value: 'value',
    inputClassName: ''
  }
}`,...(y=(g=t.parameters)==null?void 0:g.docs)==null?void 0:y.source}}};var v,k,C;o.parameters={...o.parameters,docs:{...(v=o.parameters)==null?void 0:v.docs,source:{originalSource:`{
  args: {
    id: 'componentId2',
    type: 'radio',
    defaultChecked: false,
    disabled: false,
    ariaLabel: 'Label'
  }
}`,...(C=(k=o.parameters)==null?void 0:k.docs)==null?void 0:C.source}}};var w,x,L;s.parameters={...s.parameters,docs:{...(w=s.parameters)==null?void 0:w.docs,source:{originalSource:`{
  args: {
    id: 'componentId3',
    type: 'radio',
    label: 'Label',
    hint: 'Assistive text',
    defaultChecked: false,
    disabled: false
  }
}`,...(L=(x=s.parameters)==null?void 0:x.docs)==null?void 0:L.source}}};var A,S,I;r.parameters={...r.parameters,docs:{...(A=r.parameters)==null?void 0:A.docs,source:{originalSource:`{
  args: {
    id: 'componentId4',
    type: 'radio',
    label: 'Label',
    defaultChecked: false,
    disabled: false,
    valid: true,
    hint: 'Assistive text'
  }
}`,...(I=(S=r.parameters)==null?void 0:S.docs)==null?void 0:I.source}}};var T,B,P;n.parameters={...n.parameters,docs:{...(T=n.parameters)==null?void 0:T.docs,source:{originalSource:`{
  args: {
    id: 'componentId5',
    type: 'radio',
    label: 'Label',
    defaultChecked: false,
    disabled: false,
    invalid: true,
    hint: 'Assistive text'
  }
}`,...(P=(B=n.parameters)==null?void 0:B.docs)==null?void 0:P.source}}};var D,N,R;i.parameters={...i.parameters,docs:{...(D=i.parameters)==null?void 0:D.docs,source:{originalSource:`{
  args: {
    id: 'componentId6',
    type: 'radio',
    label: 'Label',
    defaultChecked: true,
    disabled: false
  }
}`,...(R=(N=i.parameters)==null?void 0:N.docs)==null?void 0:R.source}}};var E,j,V;l.parameters={...l.parameters,docs:{...(E=l.parameters)==null?void 0:E.docs,source:{originalSource:`{
  args: {
    id: 'componentId7',
    type: 'radio',
    label: 'Label',
    defaultChecked: false,
    disabled: true
  }
}`,...(V=(j=l.parameters)==null?void 0:j.docs)==null?void 0:V.source}}};var $,H,O;d.parameters={...d.parameters,docs:{...($=d.parameters)==null?void 0:$.docs,source:{originalSource:`{
  args: {
    id: 'componentId8',
    type: 'radio',
    label: 'Label',
    defaultChecked: true,
    disabled: true
  }
}`,...(O=(H=d.parameters)==null?void 0:H.docs)==null?void 0:O.source}}};var M,U,W;c.parameters={...c.parameters,docs:{...(M=c.parameters)==null?void 0:M.docs,source:{originalSource:`{
  parameters: {
    docs: {
      description: {
        story: \`
A radio group whose parent only accepts upgrades. Picking a cheaper plan is rejected, and the
click snaps back instead of leaving the group showing an option the state never took.
        \`
      }
    }
  },
  render: function Render() {
    const PLANS = ['basic', 'pro', 'enterprise'];
    const LABELS = {
      basic: 'Basic',
      pro: 'Pro',
      enterprise: 'Enterprise'
    };
    const [plan, setPlan] = useState('basic');
    return <div className="d-flex flex-column gap-2">
        {PLANS.map(id => <DInputCheck key={id} type="radio" name="controlledPlan" label={LABELS[id as keyof typeof LABELS]} value={id} checked={plan === id} onChange={() => setPlan(prev => PLANS.indexOf(id) > PLANS.indexOf(prev) ? id : prev)} />)}
        <p className="form-text">
          {\`Downgrades are rejected — selected: \${LABELS[plan as keyof typeof LABELS]}\`}
        </p>
      </div>;
  }
}`,...(W=(U=c.parameters)==null?void 0:U.docs)==null?void 0:W.source}}};const ae=["Default","WithoutLabel","Hint","Valid","Invalid","Checked","Disabled","CheckedDisabled","Controlled"];export{i as Checked,d as CheckedDisabled,c as Controlled,t as Default,l as Disabled,s as Hint,n as Invalid,r as Valid,o as WithoutLabel,ae as __namedExportsOrder,ee as default};
