/**
 * The guide's demo addresses. Visibly fake ("ExampLe…DoNotSend") and both fail the TRON checksum,
 * so even if someone copied one, no wallet would send to it. They differ in one character in the middle.
 */
export const EXAMPLE = {
  order: "TQ7nExampLeLocaXAddrDoNotSendXy4Ws",
  pasted: "TQ7nExampLeLocaXAbdrDoNotSendXy4Ws",
  diffAt: 17,
} as const;
