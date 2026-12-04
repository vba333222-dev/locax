"use client";

import { useEffect, useRef } from "react";
import { FRAG, VERT, flow } from "./flow";

/**
 * Full-bleed WebGL2 fragment shader. Loaded only on the client (see Shader.tsx).
 * Budget: device pixel ratio capped at 1.5, half resolution on touch screens, paused when off screen or in a hidden tab,
 * a single still frame under reduced motion. Any WebGL failure leaves the CSS gradient behind it showing, silently.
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
    const uRes = u("uRes"), uTime = u("uTime"), uPointer = u("uPointer"), uScroll = u("uScroll"), uFlow = u("uFlow");

    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const scale = Math.min(devicePixelRatio, 1.5) * (matchMedia("(pointer: coarse)").matches ? 0.5 : 1);
    const resize = () => {
      canvas.width = Math.max(1, Math.round(canvas.clientWidth * scale));
      canvas.height = Math.max(1, Math.round(canvas.clientHeight * scale));
      gl.viewport(0, 0, canvas.width, canvas.height);
      if (reduce) draw(8);
    };

    // transient values live here, not in React state
    const pointer = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 };
    let f = flow.get();
    let raf = 0, visible = true, t0 = performance.now();

    function draw(time: number) {
      const rect = canvas!.getBoundingClientRect();
      gl!.uniform2f(uRes, canvas!.width, canvas!.height);
      gl!.uniform1f(uTime, time);
      gl!.uniform2f(uPointer, pointer.x, pointer.y);
      gl!.uniform1f(uScroll, Math.min(1, Math.max(0, -rect.top / Math.max(1, rect.height))));
      gl!.uniform1f(uFlow, f);
      gl!.drawArrays(gl!.TRIANGLES, 0, 3);
      canvas!.dataset.ready = "";
    }
    const loop = (now: number) => {
      pointer.x += (pointer.tx - pointer.x) * 0.05;
      pointer.y += (pointer.ty - pointer.y) * 0.05;
      f += (flow.get() - f) * 0.04;
      draw((now - t0) / 1000);
      raf = requestAnimationFrame(loop);
    };
    const start = () => {
      if (reduce || raf || !visible || document.hidden) return;
      raf = requestAnimationFrame(loop);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };

    const onPointer = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      pointer.tx = (e.clientX - r.left) / r.width;
      pointer.ty = 1 - (e.clientY - r.top) / r.height;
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

    ro.observe(canvas);
    io.observe(canvas);
    addEventListener("pointermove", onPointer, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);
    canvas.addEventListener("webglcontextlost", onLost);
    resize();
    start();

    return () => {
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
