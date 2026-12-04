/** Motion tokens, mirrored from the --ease-* / --duration-* variables in globals.css. Seconds, as motion expects. */
export const ease = {
  outExpo: [0.16, 1, 0.3, 1],
  inOutQuart: [0.76, 0, 0.24, 1],
} as const;

export const duration = { fast: 0.2, base: 0.45, slow: 0.8 } as const;

/** The one spring for things that follow the pointer or a value (magnetic buttons, sliding highlights). */
export const spring = { type: "spring", stiffness: 260, damping: 26, mass: 0.6 } as const;
