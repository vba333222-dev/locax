(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,13472,e=>{"use strict";var t=e.i(71645),i=e.i(63589);e.s(["Mood",0,function(){return(0,t.useEffect)(()=>{let e=new IntersectionObserver(e=>{for(let t of e){if(!t.isIntersecting)continue;let e=t.target;i.c.set(Number(e.dataset.glow??1)),i.f.set(Number(e.dataset.warm??.5))}},{rootMargin:"-48% 0px -48% 0px"});return document.querySelectorAll("[data-glow]").forEach(t=>e.observe(t)),()=>{e.disconnect(),i.c.set(1),i.f.set(.5)}},[]),null}])},53942,e=>{"use strict";var t=e.i(43476),i=e.i(7670);let r=(0,e.i(70703).default)(()=>e.A(80122),{loadableGenerated:{modules:[53925]},ssr:!1});e.s(["Shader",0,function({fixed:e,className:n}){return(0,t.jsx)("div",{"aria-hidden":!0,className:(0,i.f)("shader-fallback pointer-events-none inset-0 overflow-hidden",e?"fixed -z-10":"absolute",n),children:(0,t.jsx)(r,{})})}])},80122,e=>{e.v(t=>Promise.all(["static/chunks/31-m9laxbkd2v.js"].map(t=>e.l(t))).then(()=>t(53925)))},63589,e=>{"use strict";var t=e.i(86427);let i=(0,t.o)(.35),r=(0,t.o)(1),n=(0,t.o)(.5),s=`#version 300 es
in vec2 p;
void main() { gl_Position = vec4(p, 0.0, 1.0); }`,o=`#version 300 es
precision mediump float;
uniform vec2 uRes;
uniform float uTime;
uniform vec2 uPointer;
uniform float uFlow;
uniform float uGlow;
uniform float uWarm;
out vec4 o;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int k = 0; k < 4; k++) { v += a * noise(p); p = p * 2.03 + 17.0; a *= 0.5; }
  return v;
}

void main() {
  vec2 uv = gl_FragCoord.xy / uRes;
  vec2 p = (gl_FragCoord.xy - 0.5 * uRes) / uRes.y;
  // uTime is integrated on the CPU: it runs faster while the page is being scrolled
  float t = uTime * (0.05 + 0.07 * uFlow);

  // the pointer bends the current a little
  p += (uPointer - 0.5) * vec2(0.08, -0.06) * smoothstep(0.9, 0.0, length(uv - uPointer));

  vec2 q = vec2(fbm(p * 1.4 + vec2(-t * 2.0, 0.0)), fbm(p * 1.4 + vec2(5.2, 1.3) - t));
  vec2 r = vec2(fbm(p * 1.6 + 2.2 * q + vec2(1.7 - t * 3.0, 9.2)), fbm(p * 1.6 + 2.2 * q + vec2(8.3, 2.8)));
  float n = fbm(p * 1.8 + 2.6 * r);

  vec3 night = vec3(0.027, 0.035, 0.047);
  vec3 deep = vec3(0.047, 0.075, 0.10);
  vec3 teal = vec3(0.17, 0.54, 0.54);
  vec3 ember = vec3(1.0, 0.54, 0.24);

  vec3 col = mix(night, deep, smoothstep(0.2, 0.8, n));
  col = mix(col, teal, 0.7 * smoothstep(0.45, 0.95, r.x) * (0.6 + 0.4 * uFlow) * (1.15 - 0.6 * uWarm));
  // the ember current: a band that runs low and to the right, wider as the flow grows
  float band = smoothstep(0.55 + 0.1 * uFlow, 1.0, n + 0.35 * uv.x - 0.25 * uv.y);
  col = mix(col, ember, band * (0.25 + 0.4 * uFlow) * (0.4 + 0.9 * uWarm));

  // the section's light: low where numbers are read, full in the hero and the close
  col *= mix(0.26, 1.0, uGlow);
  // vignette and a fine grain, so large flat areas do not band
  col *= 0.7 + 0.3 * smoothstep(1.25, 0.2, length(uv - vec2(0.55, 0.45)));
  col += (hash(gl_FragCoord.xy + fract(uTime)) - 0.5) * 0.018;
  o = vec4(col, 1.0);
}`;e.s(["$",0,o,"I",0,s,"u",0,i,"c",0,r,"f",0,n])},54790,e=>{"use strict";var t=e.i(43476),i=e.i(7670),r=e.i(22016);let n={primary:"rounded-full bg-ember-500 text-night-950 font-bold hover:bg-ember-600 hover:shadow-[0_12px_32px_-12px_var(--color-ember-500)]",secondary:"rounded-full bg-mist-50/10 text-mist-50 hover:bg-mist-50/[0.16]",ghost:"rounded-full text-mist-50 ring-1 ring-inset ring-mist-200 hover:bg-mist-50 hover:text-night-950"},s={sm:"px-4 text-sm",md:"px-6 text-[1.175rem]",lg:"px-8 text-[1.25rem] min-h-14"};function o(e,t,r){return(0,i.f)("inline-flex items-center justify-center gap-2 font-semibold transition-[transform,background-color,box-shadow] duration-200 motion-safe:hover:-translate-y-0.5 active:translate-y-px active:scale-[0.99] disabled:hover:translate-y-0 disabled:cursor-not-allowed disabled:opacity-50 min-h-12",n[e],s["primary"===e&&"sm"===t?"md":t],r)}e.s(["K",0,function({variant:e="secondary",size:i="md",className:r,children:n,...s}){return(0,t.jsx)("button",{className:o(e,i,r),...s,children:n})},"L",0,function({variant:e="secondary",size:i="md",className:n,children:s,href:a,...l}){return(0,t.jsx)(r.default,{href:a,className:o(e,i,n),...l,children:s})}])},87701,e=>{"use strict";var t=e.i(43476),i=e.i(7670);e.s(["f",0,function({className:e,...r}){return(0,t.jsx)("div",{className:(0,i.f)("rounded-[2rem] bg-night-900 p-6 ring-1 ring-inset ring-mist-50/10 sm:p-8",e),...r})}])},22267,e=>{"use strict";var t=e.i(43476),i=e.i(7670),r=e.i(71645);function n({id:e,label:i,hint:r,error:s,className:o,children:a}){return(0,t.jsxs)("div",{className:o,children:[(0,t.jsx)("label",{htmlFor:e,className:"mb-2 block text-sm font-medium text-mist-200",children:i}),a,s?(0,t.jsx)("p",{id:`${e}-err`,role:"alert",className:"err-in mt-2 rounded-xl bg-mist-50 px-3 py-2 text-sm font-medium text-error",children:s}):r?(0,t.jsx)("p",{id:`${e}-hint`,className:"mt-2 text-sm text-mist-300",children:r}):null]})}let s=e=>(0,i.f)("field flex min-h-14 items-center rounded-2xl bg-night-950/60 px-4 ring-1 ring-inset transition-[box-shadow,background-color] duration-200 hover:bg-night-950/80 focus-within:bg-night-950/80 focus-within:ring-2 focus-within:ring-ember-500",e?"ring-2 ring-mist-50":"ring-mist-400"),o="w-full min-w-0 bg-transparent py-2.5 text-mist-50 outline-none placeholder:text-mist-300";e.s(["e",0,function({label:e,hint:a,error:l,suffix:c,className:d,inputClassName:m,id:u,...h}){let f=(0,r.useId)(),v=u??f,x=l?`${v}-err`:a?`${v}-hint`:void 0;return(0,t.jsx)(n,{id:v,label:e,hint:a,error:l,className:d,children:(0,t.jsxs)("div",{className:s(l),children:[(0,t.jsx)("input",{id:v,"aria-invalid":!!l||void 0,"aria-describedby":x,className:(0,i.f)(o,"text-lg font-medium",m),...h}),c&&(0,t.jsx)("span",{className:"ml-3 shrink-0 text-sm font-semibold text-mist-200",children:c})]})})},"d",0,function({label:e,hint:a,error:l,className:c,id:d,children:m,...u}){let h=(0,r.useId)(),f=d??h,v=l?`${f}-err`:a?`${f}-hint`:void 0;return(0,t.jsx)(n,{id:f,label:e,hint:a,error:l,className:c,children:(0,t.jsx)("div",{className:s(l),children:(0,t.jsx)("select",{id:f,"aria-invalid":!!l||void 0,"aria-describedby":v,className:(0,i.f)(o,"cursor-pointer text-base font-medium [&>option]:bg-night-900 [&>option]:text-mist-50"),...u,children:m})})})}])},11568,e=>{"use strict";var t=e.i(56420);let i={name:"loader-circle",size:24,node:[["path",{d:"M21 12a9 9 0 1 1-6.219-8.56",key:"13zald"}]],aliases:["loader-2"]};i.node;let r=(0,t.f)(i);e.s(["f",0,r],11568)}]);