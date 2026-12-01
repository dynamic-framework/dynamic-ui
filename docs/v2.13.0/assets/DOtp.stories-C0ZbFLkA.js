import{j as e}from"./jsx-runtime-D_zvdyIk.js";import{r as q}from"./iframe-BPEly1n8.js";import{D as O}from"./DButton-DL_lRcVP.js";import{D as V}from"./DInputPin-BZaEH4E-.js";import{u as I}from"./useOtp-BDjO601P.js";import{D as f}from"./DCard-DzUNv4h_.js";import"./preload-helper-Dp1pzeXC.js";import"./index-C_qvS3Q4.js";import"./DIcon-DYouCaAU.js";import"./index-BPJnJB5S.js";import"./config-7dXXkQRG.js";import"./useMediaBreakpointUp-C9doKZsZ.js";import"./DContext-itQSRhpU.js";import"./index-DLr9WJc2.js";import"./index-Cq_535vd.js";import"./hasLabelContent-BvUhf6Nb.js";import"./useCountdown-0-YDa12n.js";const k=t=>t>0?`Didn't get any code? Resend in: ${t}s`:"Didn't get any code?";function p({secondsLeft:t,restartCountdown:o,resendText:s,message:n}){return e.jsxs("div",{className:"d-otp-countdown",children:[e.jsx("p",{className:"d-otp-countdown-text",children:n?n(t):k(t)}),e.jsx(O,{text:s,variant:"link",className:"text-nowrap",disabled:t>0,onClick:o})]})}try{p.displayName="OtpCountdown",p.__docgenInfo={description:"",displayName:"OtpCountdown",props:{secondsLeft:{defaultValue:null,description:"",name:"secondsLeft",required:!0,type:{name:"number"}},restartCountdown:{defaultValue:null,description:"",name:"restartCountdown",required:!0,type:{name:"() => void"}},resendText:{defaultValue:null,description:"",name:"resendText",required:!1,type:{name:"string | undefined"}},message:{defaultValue:null,description:"",name:"message",required:!1,type:{name:"((secondsLeft: number) => string) | undefined"}}}}}catch{}const z={resendText:"Resend",submit:"Authorize and continue",title:"We will send you a 6-digit code to your associated phone number so you can continue with your request.",invalidCode:"Invalid code, please try again.",contact:"Problems with your digital token? Contact us"};function c({className:t,action:o,isLoading:s,otpSize:n=6,texts:l,seconds:j=15}){const r={...z,...l},{otp:D,setOtp:N,invalid:m,submit:_,isLoading:P,secondsLeft:L,restartCountdown:S}=I({action:()=>o(D),otpSize:n,seconds:j});return e.jsxs("div",{className:t,children:[e.jsx("p",{children:r.title}),e.jsxs("div",{className:"d-otp d-otp-content",children:[e.jsxs("div",{className:"d-otp-fields",children:[e.jsx(V,{className:"modal-otp-pin",characters:n,onChange:u=>N(u),invalid:m,hint:m?r.invalidCode:void 0,placeholder:"0"}),e.jsx(p,{secondsLeft:L,restartCountdown:S,resendText:r.resendText})]}),e.jsx("hr",{className:"d-otp-divider"}),e.jsxs("div",{className:"d-otp-footer",children:[e.jsx(O,{text:r.submit,onClick:()=>{_().catch(u=>{console.error("Error in DOtp action:",u)})},loading:s||P}),e.jsx("p",{className:"d-otp-contact",children:r.contact})]})]})]})}try{c.displayName="DOtp",c.__docgenInfo={description:"",displayName:"DOtp",props:{action:{defaultValue:null,description:`Called with the entered OTP when the user submits a code of the expected
length. Use the received value to verify it.`,name:"action",required:!0,type:{name:"(otp: string) => void | Promise<void>"}},isLoading:{defaultValue:null,description:"",name:"isLoading",required:!1,type:{name:"boolean | undefined"}},className:{defaultValue:null,description:"",name:"className",required:!1,type:{name:"string | undefined"}},otpSize:{defaultValue:{value:"6"},description:"",name:"otpSize",required:!1,type:{name:"number | undefined"}},seconds:{defaultValue:{value:"15"},description:"",name:"seconds",required:!1,type:{name:"number | undefined"}},texts:{defaultValue:null,description:"",name:"texts",required:!1,type:{name:"{ submit?: string | undefined; title?: string | undefined; contact?: ReactNode; resendText?: string | undefined; invalidCode?: string | undefined; } | undefined"}}}}}catch{}const ee={title:"Design System/Components/Otp",component:c,parameters:{docs:{description:{component:`
**DOtp** is a reusable One-Time Password (OTP) component for secure authentication flows.
It includes:
- A configurable PIN input.
- Countdown timer with resend action.
- Submit button with async handling.
- Customizable texts and layout.

Ideal for **banking**, **insurance**, and **financial** applications.
        `}}},argTypes:{action:{description:"Function called with the entered OTP when submitting it.",control:!1,table:{category:"Events"}},isLoading:{control:"boolean",description:"Shows a loading spinner on the button.",table:{category:"Behavior"}},otpSize:{control:{type:"number",min:4,max:8},description:"Number of digits in the OTP input.",table:{category:"Appearance"}},seconds:{control:{type:"number",min:5,max:60},description:"Countdown seconds before resend becomes available.",table:{category:"Behavior"}},texts:{control:"object",description:"Customizable texts for labels, buttons, and messages.",table:{category:"Content"}},className:{control:"text",description:"Custom classes",table:{category:"Appearance"}}},tags:["autodocs"]};function a(t){const[o,s]=q.useState(!1);return e.jsx(f,{children:e.jsx(f.Body,{children:e.jsx(c,{isLoading:o,...t,action:async n=>{s(!0),await new Promise(l=>setTimeout(()=>{alert(`OTP submitted: ${n}`),s(!1),l(!0)},1e3))}})})})}const i={render:a,args:{}},d={render:a,args:{seconds:30,otpSize:4,texts:{title:"We’ve sent a 4-digit code to your registered email address.",resendText:"Request new code",submit:"Verify and continue",contact:e.jsxs(e.Fragment,{children:["Having issues?"," ",e.jsx("a",{href:"https://www.modyo.com",className:"link-primary text-nowrap",target:"_blank",rel:"noreferrer",children:"Contact support"})]})}}};var g,x,y;a.parameters={...a.parameters,docs:{...(g=a.parameters)==null?void 0:g.docs,source:{originalSource:`function Template(args: PropsOtp) {
  const [isLoading, setIsLoading] = useState(false);
  return <DCard>
      <DCard.Body>
        <DOtp isLoading={isLoading} {...args} action={async otp => {
        setIsLoading(true);
        await new Promise(resolve => setTimeout(() => {
          alert(\`OTP submitted: \${otp}\`);
          setIsLoading(false);
          resolve(true);
        }, 1000));
      }} />
      </DCard.Body>
    </DCard>;
}`,...(y=(x=a.parameters)==null?void 0:x.docs)==null?void 0:y.source}}};var h,b,w;i.parameters={...i.parameters,docs:{...(h=i.parameters)==null?void 0:h.docs,source:{originalSource:`{
  render: Template,
  args: {}
}`,...(w=(b=i.parameters)==null?void 0:b.docs)==null?void 0:w.source}}};var v,C,T;d.parameters={...d.parameters,docs:{...(v=d.parameters)==null?void 0:v.docs,source:{originalSource:`{
  render: Template,
  args: {
    seconds: 30,
    otpSize: 4,
    texts: {
      title: 'We’ve sent a 4-digit code to your registered email address.',
      resendText: 'Request new code',
      submit: 'Verify and continue',
      contact: <>
          Having issues?
          {' '}
          <a href="https://www.modyo.com" className="link-primary text-nowrap" target="_blank" rel="noreferrer">
            Contact support
          </a>
        </>
    }
  }
}`,...(T=(C=d.parameters)==null?void 0:C.docs)==null?void 0:T.source}}};const te=["Template","Default","CustomTexts"];export{d as CustomTexts,i as Default,a as Template,te as __namedExportsOrder,ee as default};
