/** The choice if it is still offered, else the first option (live config can drop a network after the first render). */
export const chosen = (ids: string[], v: string) => (ids.includes(v) ? v : ids[0]!);
