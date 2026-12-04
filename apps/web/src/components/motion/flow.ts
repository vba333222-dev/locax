import { motionValue } from "motion/react";

/**
 * How much "money" is flowing, 0..1. The calculator sets it from the typed amount; the shader eases towards it.
 * A motion value, so writing it never re-renders React.
 */
export const flow = motionValue(0.35);

/**
 * The current's mood, 0..1, set per section of the home page (components/home/Mood.tsx): glow is how much light the
 * current gives off (low where you read numbers), warmth moves it from sea teal (0) towards ember (1).
 */
export const glow = motionValue(1);
export const warmth = motionValue(0.5);

export const VERT = `#version 300 es
in vec2 p;
void main() { gl_Position = vec4(p, 0.0, 1.0); }`;

/**
 * Dusk flow: domain-warped noise drifting left to right (USDT in, Rupiah out), night ink through sea teal to an ember
 * current. The brightest band stays low and to the right, away from where the calculator panel sits on wide screens.
 */
export const FRAG = `#version 300 es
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
}`;
