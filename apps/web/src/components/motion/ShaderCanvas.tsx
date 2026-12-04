"use client";

import { useEffect, useRef } from "react";
import { FRAG, VERT, flow, glow, warmth } from "./flow";

/**
 * Full-bleed WebGL2 fragment shader. Loaded only on the client (see Shader.tsx).
 * Budget: the noise is soft, so it renders at half resolution (a third on touch screens, which also draw every
 * other frame) and is upscaled by the browser; the loop starts only once the browser is idle after hydration, and
 * pauses off screen or in a hidden tab. Reduced motion: one still frame. Any WebGL failure leaves the CSS gradient.
 * shortcut: raw WebGL2, no three/ogl. Upgrade only if a scene needs real geometry.
 */
export default function ShaderCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const gl = canvas?.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "low-power" });
    if (!canvas || !gl) return;

    const compile = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);

    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const u = (n: string) => gl.getUniformLocation(prog, n);
    const uRes = u("uRes"), uTime = u("uTime"), uPointer = u("uPointer"), uFlow = u("uFlow"), uGlow = u("uGlow"), uWarm = u("uWarm");

    // No real GPU (blocklisted drivers, VMs, headless): the shader would run on the CPU and starve the page.
    // Such devices get one still frame, the same as reduced motion.
    const info = gl.getExtension("WEBGL_debug_renderer_info");
    const renderer = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
    const software = /swiftshader|llvmpipe|softpipe|software|basic render/i.test(renderer);
    const reduce = software || matchMedia("(prefers-reduced-motion: reduce)").matches;
    const coarse = matchMedia("(pointer: coarse)").matches;
    let scale = Math.min(devicePixelRatio, 1.5) * (coarse ? 0.35 : 0.5);

    // transient values live here, not in React state; each eases towards its target every frame
    const pointer = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 };
    const s = { flow: flow.get(), glow: glow.get(), warm: warmth.get(), time: 8, lastY: scrollY, last: 0, frame: 0, slow: 0, drops: 0 };
    let raf = 0, visible = true, started = false;

    const draw = () => {
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uTime, s.time);
      gl.uniform2f(uPointer, pointer.x, pointer.y);
      gl.uniform1f(uFlow, s.flow);
      gl.uniform1f(uGlow, s.glow);
      gl.uniform1f(uWarm, s.warm);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      canvas.dataset.ready = "";
    };
    const resize = () => {
      canvas.width = Math.max(1, Math.round(canvas.clientWidth * scale));
      canvas.height = Math.max(1, Math.round(canvas.clientHeight * scale));
      gl.viewport(0, 0, canvas.width, canvas.height);
      if ((reduce || s.drops > 1) && started) draw();
    };
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (coarse && s.frame++ % 2) return; // touch screens: 30 fps is plenty for a slow current
      const gap = s.last ? now - s.last : 16;
      const dt = Math.min(0.1, gap / 1000);
      s.last = now;
      // a weak GPU: frames that keep taking far longer than they should first halve the resolution, then freeze
      s.slow = gap > (coarse ? 60 : 45) ? s.slow + 1 : Math.max(0, s.slow - 1);
      if (s.slow > 30) {
        s.slow = 0;
        if (s.drops++ === 0) {
          scale /= 2;
          resize();
        } else {
          draw();
          stop();
          return;
        }
      }
      // scrolling stirs the current: speed follows scroll velocity, then settles
      const v = Math.abs(scrollY - s.lastY) / Math.max(dt, 0.001);
      s.lastY = scrollY;
      s.time += dt * (1 + Math.min(5, v / 600));
      pointer.x += (pointer.tx - pointer.x) * 0.05;
      pointer.y += (pointer.ty - pointer.y) * 0.05;
      s.flow += (flow.get() - s.flow) * 0.04;
      s.glow += (glow.get() - s.glow) * 0.035;
      s.warm += (warmth.get() - s.warm) * 0.035;
      draw();
    };
    const start = () => {
      if (!started || reduce || s.drops > 1 || raf || !visible || document.hidden) return;
      s.last = 0;
      raf = requestAnimationFrame(loop);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };

    const onPointer = (e: PointerEvent) => {
      pointer.tx = e.clientX / innerWidth;
      pointer.ty = 1 - e.clientY / innerHeight;
    };
    const onVisibility = () => (document.hidden ? stop() : start());
    const ro = new ResizeObserver(resize);
    const io = new IntersectionObserver(([e]) => {
      visible = !!e?.isIntersecting;
      if (visible) start();
      else stop();
    });
    const onLost = (e: Event) => {
      e.preventDefault();
      stop();
      delete canvas.dataset.ready;
    };

    // first frame only once the page is interactive: hydration and the first input come before the current
    const begin = () => {
      started = true;
      resize();
      if (reduce) draw();
      else start();
    };
    const hasIdle = typeof requestIdleCallback === "function"; // Safari has no idle callback
    const idle = hasIdle ? requestIdleCallback(begin, { timeout: 1500 }) : setTimeout(begin, 400);

    ro.observe(canvas);
    io.observe(canvas);
    addEventListener("pointermove", onPointer, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);
    canvas.addEventListener("webglcontextlost", onLost);

    return () => {
      if (hasIdle) cancelIdleCallback(idle as number);
      else clearTimeout(idle);
      stop();
      ro.disconnect();
      io.disconnect();
      removeEventListener("pointermove", onPointer);
      document.removeEventListener("visibilitychange", onVisibility);
      canvas.removeEventListener("webglcontextlost", onLost);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, []);

  return <canvas ref={ref} aria-hidden className="shader-canvas absolute inset-0 size-full" />;
}
