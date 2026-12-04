/**
 * The banks and e-wallets LocaX pays out to. One list for the form, the logos and the API's validation, so a name
 * outside it is refused by the server. Logos: Wikimedia Commons (public domain), served locally (CSP 'self').
 */
export const BANKS = [
  { name: "BCA", logo: "/payout/bca.svg" },
  { name: "Mandiri", logo: "/payout/mandiri.svg" },
  { name: "Permata", logo: "/payout/permata.svg" },
] as const;

export const EWALLETS = [
  { name: "GoPay", logo: "/payout/gopay.svg" },
  { name: "OVO", logo: "/payout/ovo.svg" },
  { name: "DANA", logo: "/payout/dana.svg" },
] as const;

export type PayoutOption = { name: string; logo: string };
export const bankNames = BANKS.map((b) => b.name) as [string, ...string[]];
export const ewalletNames = EWALLETS.map((w) => w.name) as [string, ...string[]];
