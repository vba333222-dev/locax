import { z } from "zod";
import { bankNames, ewalletNames } from "@/lib/payout";

export const text = (max: number) => z.string().trim().min(1).max(max);
/** Where IDR is sent, shared by orders and balance withdrawals. */
export const bankDetails = z.object({ bankName: z.enum(bankNames), accountNumber: z.string().regex(/^\d{5,24}$/), accountHolder: text(100) }).strict();
export const ewalletDetails = z.object({ provider: z.enum(ewalletNames), phoneNumber: z.string().regex(/^\+?\d{8,16}$/), accountHolder: text(100) }).strict();
