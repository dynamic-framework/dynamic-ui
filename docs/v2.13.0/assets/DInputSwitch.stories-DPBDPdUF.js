import{j as a}from"./jsx-runtime-D_zvdyIk.js";import{r as X}from"./iframe-BPEly1n8.js";import{P as e}from"./config-7dXXkQRG.js";import{D as O}from"./DInputSwitch-s077gerg.js";import"./preload-helper-Dp1pzeXC.js";import"./index-C_qvS3Q4.js";import"./hasLabelContent-BvUhf6Nb.js";import"./useControlledState-Ct2l__gi.js";const re={title:"Design System/Components/Input Switch",component:O,parameters:{docs:{description:{component:`
Graphical control element that allows the user to choose between two mutually exclusive states.

To understand in more detail the aspects covered by this component, review the following documentation:

+ [Bootstrap Switch](https://getbootstrap.com/docs/5.3/forms/checks-radios/#switches)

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
makes \`<DInputSwitch checked />\` work, and nothing about it changed. Prefer \`defaultChecked\` in new code,
it says so out loud.

The examples on this page pass \`defaultChecked\` rather than \`checked\`: Storybook injects an action
handler for every \`on*\` arg, so a fixed \`checked\` would put them in controlled mode and freeze
them in the canvas. The \`Controlled\` story below drives the value from real state instead.

## CSS Variables

The Bootstrap documentation provides details on the default [Checks CSS Variables](https://getbootstrap.com/docs/5.3/forms/checks-radios/#css)

| Variable                                            | Class               | Type              | Description                |
|-----------------------------------------------------|---------------------|-------------------|----------------------------|
| --${e}form-switch-width                     | .form-switch        | css length unit   | Switch width               |
| --${e}form-switch-padding-start             | .form-switch        | css length unit   | Padding start              |
| --${e}form-switch-border-radius             | .form-switch        | css length unit   | Border radius              |
| --${e}form-switch-bg                        | .form-switch        | data url svg      | Regular image background   |
| --${e}form-switch-focus-bg-image            | .form-switch        | data url svg      | Focus image background     |
| --${e}form-switch-checked-bg-image          | .form-switch        | data url svg      | Checked image backgound    |
| --${e}form-check-input-focus-border-color   | .form-check-input   | css color unit    | Focus border color         |
| --${e}form-check-input-focus-box-shadow     | .form-check-input   | css box shadow    | Focus box shadow           |

### Icons

The knob is an SVG served as a data URL, one per state. The variables above live on
\`.form-switch\` and are good for a single switch; these live on \`:root\` and feed them, so
overriding them there themes every switch at once.

| Variable                                     | Class  | Type         | Description                                    |
|----------------------------------------------|--------|--------------|------------------------------------------------|
| --${e}form-switch-icon               | :root  | data url svg | Knob at rest                                   |
| --${e}form-switch-icon-focus         | :root  | data url svg | Knob while the switch has focus                |
| --${e}form-switch-icon-checked       | :root  | data url svg | Knob while the switch is on                    |
| --${e}form-switch-icon-valid         | :root  | data url svg | Knob of an unchecked \`.is-valid\` switch       |
| --${e}form-switch-icon-invalid       | :root  | data url svg | Knob of an unchecked \`.is-invalid\` switch     |

Rest, focus and checked also have a component-level variable on \`.form-switch\`
(\`--${e}form-switch-bg\`, \`--${e}form-switch-focus-bg-image\`,
\`--${e}form-switch-checked-bg-image\`) for a one-off switch. The validation knobs have
none, so \`:root\` is where you theme those.

\`\`\`css
/* After dynamic-ui.css */
:root {
  /* A smaller knob, in the brand gray */
  --${e}form-switch-icon:
    url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='-4 -4 8 8'><circle r='2.5' fill='%23a7a7b4'/></svg>");

  /* On: white, full size */
  --${e}form-switch-icon-checked:
    url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='-4 -4 8 8'><circle r='3' fill='%23fff'/></svg>");

  /* Validation knobs: swap these two for your brand's success and danger.
     The values below are the defaults, written as rgb() so no escaping is needed. */
  --${e}form-switch-icon-valid:
    url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='-4 -4 8 8'><circle r='3' fill='rgb(25 135 84)'/></svg>");
  --${e}form-switch-icon-invalid:
    url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='-4 -4 8 8'><circle r='3' fill='rgb(220 53 69)'/></svg>");
}
\`\`\`

Two things to keep in mind when writing the value:

+ **The color inside the SVG has to be a literal.** A \`var()\` there does not resolve: the browser
renders an SVG used as an image as a separate document, which does not inherit the page's custom
properties, so the fill falls back to its initial value. Write \`%23fff\`, \`rgb(255 255 255)\` or a
named color — not \`var(--${e}white)\`.
+ **Percent-encode \`#\`.** Inside a URL it starts a fragment, so a hex color has to be written as
\`%23fff\`. Using \`rgb()\` or a named color avoids the question.

The track behind the knob is not part of the icon: it is \`background-color\` on
\`.form-check-input\`, and it follows the theme on its own.
        `}}},argTypes:{id:{control:"text",type:"string",description:"The id of the input",table:{category:"HTML Attributes"}},name:{control:"text",type:"string",description:"The name of the input",table:{category:"HTML Attributes"}},className:{control:"text",type:"string",description:"The class name for the wrapper div",table:{category:"Appearance"}},style:{control:"object",table:{category:"Appearance"}},inputClassName:{control:"text",type:"string",description:"The class name for the input element",table:{category:"Appearance"}},label:{control:"text",description:"Accepts any ReactNode. A text label doubles as the accessible name; a richer one needs an explicit ariaLabel.",table:{category:"Content",type:{summary:"ReactNode"}}},ariaLabel:{control:"text",type:"string",description:"The ARIA label for the input, used when there is no visible label",table:{category:"HTML Attributes"}},checked:{control:"boolean",type:"boolean",description:"Checked state. With `onChange` the control is fully controlled; on its own it is the starting value.",table:{category:"Behavior"}},defaultChecked:{control:"boolean",type:"boolean",description:"Starting checked state for uncontrolled usage.",table:{category:"Behavior"}},readonly:{control:"boolean",type:"boolean",table:{category:"Behavior"}},disabled:{control:"boolean",type:"boolean",table:{category:"Behavior"}},invalid:{control:"boolean",type:"boolean",table:{category:"Behavior"}},valid:{control:"boolean",type:"boolean",table:{category:"Behavior"}},hint:{control:"text",type:"string",table:{category:"Content"}},onChange:{action:"onChange",table:{category:"Events"}}},tags:["autodocs"]},t={args:{defaultChecked:!1,disabled:!1,ariaLabel:"Label"}},s={args:{id:"componentId2",label:"Label",defaultChecked:!1,disabled:!1}},o={args:{id:"componentId3",label:"Label",defaultChecked:!1,disabled:!1,valid:!0,hint:"Assistive text"}},r={args:{id:"componentId4",label:"Label",defaultChecked:!1,disabled:!1,invalid:!0,hint:"Assistive text"}},n={args:{id:"componentId5",label:"Label",defaultChecked:!0,disabled:!1}},i={args:{id:"componentId6",label:"Label",defaultChecked:!1,readonly:!0}},l={args:{id:"componentId7",label:"Label",defaultChecked:!1,disabled:!0}},c={args:{id:"componentId8",label:"Label",defaultChecked:!0,disabled:!0}},d={args:{id:"componentId9",label:"Custom styled input",defaultChecked:!1,inputClassName:"border-2"}},h={name:"See More Examples",parameters:{controls:{disable:!0},docs:{description:{story:""},canvas:{sourceState:"hidden"},source:{code:null}}},render:()=>a.jsxs("div",{className:"alert d-flex align-items-start gap-3 p-4 rounded border border-primary-subtle bg-primary-subtle",role:"note","aria-label":"See more examples",children:[a.jsx("span",{className:"fs-4","aria-hidden":"true",children:"💡"}),a.jsxs("div",{children:[a.jsx("strong",{className:"d-block mb-1",children:"Looking for more examples?"}),a.jsxs("span",{className:"text-secondary",children:["To see more examples, you can review the"," ",a.jsx("a",{href:"/?path=/docs/patterns-input-switch--docs",target:"_parent",children:a.jsx("strong",{children:"Patterns / Input Switch"})})," ","stories, where you will find real-world usage patterns with descriptions and full-row highlighting using CSS"," ",a.jsx("code",{children:":has()"}),"."]})]})]})},p={parameters:{docs:{description:{story:`
A parent that refuses to turn the switch on. The switch snaps back instead of staying on while the
state says otherwise.
        `}}},render:function(){const[m,q]=X.useState(!1);return a.jsxs("div",{className:"d-flex flex-column gap-2",children:[a.jsx(O,{label:"Notifications",checked:m,onChange:()=>q(!1)}),a.jsx("p",{className:"form-text",children:`Rejected by the parent — state: ${m?"on":"off"}`})]})}};var u,b,g;t.parameters={...t.parameters,docs:{...(u=t.parameters)==null?void 0:u.docs,source:{originalSource:`{
  args: {
    defaultChecked: false,
    disabled: false,
    ariaLabel: 'Label'
  }
}`,...(g=(b=t.parameters)==null?void 0:b.docs)==null?void 0:g.source}}};var f,w,v;s.parameters={...s.parameters,docs:{...(f=s.parameters)==null?void 0:f.docs,source:{originalSource:`{
  args: {
    id: 'componentId2',
    label: 'Label',
    defaultChecked: false,
    disabled: false
  }
}`,...(v=(w=s.parameters)==null?void 0:w.docs)==null?void 0:v.source}}};var y,k,x;o.parameters={...o.parameters,docs:{...(y=o.parameters)==null?void 0:y.docs,source:{originalSource:`{
  args: {
    id: 'componentId3',
    label: 'Label',
    defaultChecked: false,
    disabled: false,
    valid: true,
    hint: 'Assistive text'
  }
}`,...(x=(k=o.parameters)==null?void 0:k.docs)==null?void 0:x.source}}};var C,S,I;r.parameters={...r.parameters,docs:{...(C=r.parameters)==null?void 0:C.docs,source:{originalSource:`{
  args: {
    id: 'componentId4',
    label: 'Label',
    defaultChecked: false,
    disabled: false,
    invalid: true,
    hint: 'Assistive text'
  }
}`,...(I=(S=r.parameters)==null?void 0:S.docs)==null?void 0:I.source}}};var L,T,$;n.parameters={...n.parameters,docs:{...(L=n.parameters)==null?void 0:L.docs,source:{originalSource:`{
  args: {
    id: 'componentId5',
    label: 'Label',
    defaultChecked: true,
    disabled: false
  }
}`,...($=(T=n.parameters)==null?void 0:T.docs)==null?void 0:$.source}}};var N,A,j;i.parameters={...i.parameters,docs:{...(N=i.parameters)==null?void 0:N.docs,source:{originalSource:`{
  args: {
    id: 'componentId6',
    label: 'Label',
    defaultChecked: false,
    readonly: true
  }
}`,...(j=(A=i.parameters)==null?void 0:A.docs)==null?void 0:j.source}}};var R,B,D;l.parameters={...l.parameters,docs:{...(R=l.parameters)==null?void 0:R.docs,source:{originalSource:`{
  args: {
    id: 'componentId7',
    label: 'Label',
    defaultChecked: false,
    disabled: true
  }
}`,...(D=(B=l.parameters)==null?void 0:B.docs)==null?void 0:D.source}}};var E,V,M;c.parameters={...c.parameters,docs:{...(E=c.parameters)==null?void 0:E.docs,source:{originalSource:`{
  args: {
    id: 'componentId8',
    label: 'Label',
    defaultChecked: true,
    disabled: true
  }
}`,...(M=(V=c.parameters)==null?void 0:V.docs)==null?void 0:M.source}}};var P,W,K;d.parameters={...d.parameters,docs:{...(P=d.parameters)==null?void 0:P.docs,source:{originalSource:`{
  args: {
    id: 'componentId9',
    label: 'Custom styled input',
    defaultChecked: false,
    inputClassName: 'border-2'
  }
}`,...(K=(W=d.parameters)==null?void 0:W.docs)==null?void 0:K.source}}};var _,F,G;h.parameters={...h.parameters,docs:{...(_=h.parameters)==null?void 0:_.docs,source:{originalSource:`{
  name: 'See More Examples',
  parameters: {
    controls: {
      disable: true
    },
    docs: {
      description: {
        story: ''
      },
      canvas: {
        sourceState: 'hidden'
      },
      source: {
        code: null
      }
    }
  },
  render: () => <div className="alert d-flex align-items-start gap-3 p-4 rounded border border-primary-subtle bg-primary-subtle" role="note" aria-label="See more examples">
      <span className="fs-4" aria-hidden="true">💡</span>
      <div>
        <strong className="d-block mb-1">Looking for more examples?</strong>
        <span className="text-secondary">
          To see more examples, you can review the
          {' '}
          <a href="/?path=/docs/patterns-input-switch--docs" target="_parent">
            <strong>Patterns / Input Switch</strong>
          </a>
          {' '}
          stories, where you will find real-world usage patterns with descriptions
          and full-row highlighting using CSS
          {' '}
          <code>:has()</code>
          .
        </span>
      </div>
    </div>
}`,...(G=(F=h.parameters)==null?void 0:F.docs)==null?void 0:G.source}}};var U,H,z;p.parameters={...p.parameters,docs:{...(U=p.parameters)==null?void 0:U.docs,source:{originalSource:`{
  parameters: {
    docs: {
      description: {
        story: \`
A parent that refuses to turn the switch on. The switch snaps back instead of staying on while the
state says otherwise.
        \`
      }
    }
  },
  render: function Render() {
    const [enabled, setEnabled] = useState(false);
    return <div className="d-flex flex-column gap-2">
        <DInputSwitch label="Notifications" checked={enabled} onChange={() => setEnabled(false)} />
        <p className="form-text">
          {\`Rejected by the parent — state: \${enabled ? 'on' : 'off'}\`}
        </p>
      </div>;
  }
}`,...(z=(H=p.parameters)==null?void 0:H.docs)==null?void 0:z.source}}};const ne=["WithoutLabel","Default","Valid","Invalid","Checked","Readonly","Disabled","CheckedDisabled","WithInputClassName","SeeMoreExamples","Controlled"];export{n as Checked,c as CheckedDisabled,p as Controlled,s as Default,l as Disabled,r as Invalid,i as Readonly,h as SeeMoreExamples,o as Valid,d as WithInputClassName,t as WithoutLabel,ne as __namedExportsOrder,re as default};
