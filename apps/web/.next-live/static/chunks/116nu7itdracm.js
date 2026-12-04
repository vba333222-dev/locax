(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,90402,e=>{"use strict";var t=e.i(43476),o=e.i(71645),r=e.i(63589);e.s(["default",0,function(){let e=(0,o.useRef)(null);return(0,o.useEffect)(()=>{let t=e.current,o=t?.getContext("webgl2",{antialias:!1,alpha:!1,powerPreference:"low-power"});if(!t||!o)return;let i=(e,t)=>{let r=o.createShader(e);return o.shaderSource(r,t),o.compileShader(r),r},a=o.createProgram();if(o.attachShader(a,i(o.VERTEX_SHADER,r.I)),o.attachShader(a,i(o.FRAGMENT_SHADER,r.$)),o.linkProgram(a),!o.getProgramParameter(a,o.LINK_STATUS))return;o.useProgram(a),o.bindBuffer(o.ARRAY_BUFFER,o.createBuffer()),o.bufferData(o.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),o.STATIC_DRAW);let n=o.getAttribLocation(a,"p");o.enableVertexAttribArray(n),o.vertexAttribPointer(n,2,o.FLOAT,!1,0,0);let l=o.getUniformLocation(a,"uRes"),s=o.getUniformLocation(a,"uTime"),c=o.getUniformLocation(a,"uPointer"),u=o.getUniformLocation(a,"uFlow"),m=o.getUniformLocation(a,"uGlow"),f=o.getUniformLocation(a,"uWarm"),h=o.getExtension("WEBGL_debug_renderer_info"),d=String(o.getParameter(h?h.UNMASKED_RENDERER_WEBGL:o.RENDERER)),v=/swiftshader|llvmpipe|softpipe|software|basic render/i.test(d)||matchMedia("(prefers-reduced-motion: reduce)").matches,g=matchMedia("(pointer: coarse)").matches,p=Math.min(devicePixelRatio,1.5)*(g?.35:.5),w={x:.5,y:.5,tx:.5,ty:.5},b={flow:r.u.get(),glow:r.c.get(),warm:r.f.get(),time:8,lastY:scrollY,last:0,frame:0,slow:0,drops:0},x=0,R=!0,E=!1,A=()=>{o.uniform2f(l,t.width,t.height),o.uniform1f(s,b.time),o.uniform2f(c,w.x,w.y),o.uniform1f(u,b.flow),o.uniform1f(m,b.glow),o.uniform1f(f,b.warm),o.drawArrays(o.TRIANGLES,0,3),t.dataset.ready=""},y=()=>{t.width=Math.max(1,Math.round(t.clientWidth*p)),t.height=Math.max(1,Math.round(t.clientHeight*p)),o.viewport(0,0,t.width,t.height),(v||b.drops>1)&&E&&A()},F=e=>{if(x=requestAnimationFrame(F),g&&b.frame++%2)return;let t=b.last?e-b.last:16,o=Math.min(.1,t/1e3);if(b.last=e,b.slow=t>(g?60:45)?b.slow+1:Math.max(0,b.slow-1),b.slow>30)if(b.slow=0,0==b.drops++)p/=2,y();else{A(),T();return}let i=Math.abs(scrollY-b.lastY)/Math.max(o,.001);b.lastY=scrollY,b.time+=o*(1+Math.min(5,i/600)),w.x+=(w.tx-w.x)*.05,w.y+=(w.ty-w.y)*.05,b.flow+=(r.u.get()-b.flow)*.04,b.glow+=(r.c.get()-b.glow)*.035,b.warm+=(r.f.get()-b.warm)*.035,A()},L=()=>{!E||v||b.drops>1||x||!R||document.hidden||(b.last=0,x=requestAnimationFrame(F))},T=()=>{cancelAnimationFrame(x),x=0},P=e=>{w.tx=e.clientX/innerWidth,w.ty=1-e.clientY/innerHeight},_=()=>document.hidden?T():L(),M=new ResizeObserver(y),S=new IntersectionObserver(([e])=>{(R=!!e?.isIntersecting)?L():T()}),U=e=>{e.preventDefault(),T(),delete t.dataset.ready},C=()=>{E=!0,y(),v?A():L()},I="function"==typeof requestIdleCallback,W=I?requestIdleCallback(C,{timeout:1500}):setTimeout(C,400);return M.observe(t),S.observe(t),addEventListener("pointermove",P,{passive:!0}),document.addEventListener("visibilitychange",_),t.addEventListener("webglcontextlost",U),()=>{I?cancelIdleCallback(W):clearTimeout(W),T(),M.disconnect(),S.disconnect(),removeEventListener("pointermove",P),document.removeEventListener("visibilitychange",_),t.removeEventListener("webglcontextlost",U),o.getExtension("WEBGL_lose_context")?.loseContext()}},[]),(0,t.jsx)("canvas",{ref:e,"aria-hidden":!0,className:"shader-canvas absolute inset-0 size-full"})}])},53925,function(e){e.n(e.i(90402))},63589,e=>{"use strict";var t=e.i(86427);let o=(0,t.o)(.35),r=(0,t.o)(1),i=(0,t.o)(.5),a=`#version 300 es
in vec2 p;
void main() { gl_Position = vec4(p, 0.0, 1.0); }`,n=`#version 300 es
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
}`;e.s(["$",0,n,"I",0,a,"u",0,o,"c",0,r,"f",0,i])}]);